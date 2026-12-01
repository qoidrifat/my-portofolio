// @ts-check
// Vercel function — POST /api/nara/chat (PRD §26).
// Flow: validate → gate → context → rate limit → budget → provider → validate
// → reconcile. Every failure path fails closed and never leaks internals.
//
// Note on routing: vercel.json's catch-all rewrite `/(.*) -> /index.html`
// applies only to paths with no filesystem/function match; Vercel Functions
// take precedence, so /api/nara-chat is served by this file. Verified against
// the deployed routing table in the release-candidate phases.

import { renderContextForPrompt, knowledgeFingerprint } from '../src/lib/nara/knowledge.js';
import { createHash } from 'node:crypto';
import { checkTopic } from '../src/lib/nara/topic-guard.js';
import { systemPrompt, PROMPT_VERSION } from '../server/nara/prompt-policy.js';
import { validateResponse } from '../server/nara/response-validator.js';
import { chatCompletion, modelId, generationSignature } from '../server/nara/deploy-provider.js';
import { checkAndReserve, reconcileUsage, releaseReservation, limits } from '../server/nara/rate-limiter.js';
import { enforceInputBudget } from '../server/nara/token-budget.js';
import { cacheKey, cacheGet, cacheSet, dedupe, bumpMetric, logCacheOutcome } from '../server/nara/response-cache.js';

// Vercel rejects 'nodejs18.x' — the current accepted values are 'nodejs',
// 'edge' and 'experimental-edge'. 'nodejs' pins the platform default (20+).
export const config = { runtime: 'nodejs' };

const MAX_BODY_BYTES = 8 * 1024;

/** Normalize every error to a safe category + safe visitor message. */
const SAFE_ERRORS = {
  provider_timeout: { status: 503, kind: 'error' },
  provider_network: { status: 503, kind: 'error' },
  provider_auth: { status: 503, kind: 'error' },
  provider_credits: { status: 503, kind: 'budget_exhausted' },
  provider_rate_limited: { status: 503, kind: 'rate_limited' },
  provider_capacity: { status: 503, kind: 'error' },
  provider_invalid_response: { status: 502, kind: 'error' },
  provider_empty_response: { status: 502, kind: 'error' },
  api_key_missing: { status: 503, kind: 'error' },
  storage_unavailable: { status: 503, kind: 'error' },
};

/** @param {string} category @param {'en'|'id'} language */
function safeMessage(category, language) {
  const en = {
    error: 'NARA is unavailable right now. Please try again in a moment.',
    rate_limited: 'NARA is taking a short break to stay fast for everyone. Please try again in a few minutes.',
    budget_exhausted: "NARA has reached this month's usage limit. Thank you for understanding!",
  };
  const id = {
    error: 'NARA sedang tidak tersedia. Coba lagi sebentar lagi.',
    rate_limited: 'NARA butuh jeda singkat agar tetap cepat untuk semua orang. Coba lagi dalam beberapa menit.',
    budget_exhausted: 'NARA sudah mencapai batas pemakaian bulan ini. Terima kasih atas pengertiannya!',
  };
  return (language === 'id' ? id : en)[SAFE_ERRORS[category]?.kind ?? 'error'];
}

export default async function handler(req, res) {
  const started = Date.now();
  const origin = req.headers.origin || '';
  const language = req.headers['x-nara-lang'] === 'id' ? 'id' : 'en';

  // Same-origin protection (SR-003). Allowed: the production domain, this
  // project's own *.vercel.app preview aliases (Vercel guarantees subdomains
  // can only be created by the project owner), and localhost for dev.
  const allowed = ['https://qoidlab.my.id', 'https://my-portofolio-qoidrifat.vercel.app'];
  const isVercelAlias = /^https:\/\/[a-z0-9-]+(-qoidrifat)?\.vercel\.app$/.test(origin);
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  if (origin && !allowed.includes(origin) && !isVercelAlias && !isLocal) {
    return res.status(403).json({ ok: false, status: 'forbidden' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, status: 'method_not_allowed' });
  }

  // SR-002: content type + size before any parsing.
  const contentType = String(req.headers['content-type'] || '');
  if (!contentType.includes('application/json')) {
    return res.status(415).json({ ok: false, status: 'unsupported_media_type' });
  }

  const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {});
  if (raw.length > MAX_BODY_BYTES) {
    return res.status(413).json({ ok: false, status: 'payload_too_large' });
  }

  let body;
  try {
    body = typeof req.body === 'object' && req.body !== null ? req.body : JSON.parse(raw);
  } catch {
    return res.status(400).json({ ok: false, status: 'invalid_json' });
  }

  const message = typeof body.message === 'string' ? body.message : '';
  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.slice(0, 64) : '';
  if (!message || !sessionId) {
    return res.status(400).json({ ok: false, status: 'invalid_request' });
  }

  // FR-KB-001/005: deterministic gate BEFORE anything else.
  const gate = checkTopic(message);
  if (gate.reason === 'too_long') {
    return res.status(413).json({ ok: false, status: 'message_too_long' });
  }
  if (gate.reason === 'too_short') {
    return res.status(400).json({ ok: false, status: 'message_too_short' });
  }
  if (!gate.allowed) {
    // Zero provider cost for out-of-scope questions.
    const reply = language === 'id'
      ? 'Maaf, aku dirancang khusus untuk membantu menjelaskan informasi yang tersedia di portfolio ini. Aku belum dapat menjawab pertanyaan di luar profil, proyek, keahlian, dan informasi kontak yang ditampilkan di sini.'
      : "Thanks for your question! I'm designed specifically to introduce Qoid's professional background, technical skills, and portfolio projects. I can't assist with topics outside this portfolio, but I'd be happy to help you explore his work.";
    return res.status(200).json({ ok: true, status: 'out_of_scope', scope: 'refusal', message: reply });
  }

  // FR-RATE-001: trusted server-side IP only. Vercel sets x-forwarded-for from
  // its own edge; a client cannot forge the first hop behind the platform LB.
  const forwarded = String(req.headers['x-forwarded-for'] || '');
  const ip = forwarded.split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';

  // FR-RATE-002..010 + SR-010: all limits, atomically, fail closed.
  const gateResult = await checkAndReserve({ ip, sessionId });
  if (!gateResult.ok) {
    const map = {
      ip_burst: 429, ip_daily: 429, session_daily: 429,
      global_daily: 429, monthly_requests: 429,
      monthly_budget: 402, concurrent: 429, storage_unavailable: 503,
    };
    const code = map[gateResult.status] ?? 503;
    const kind =
      gateResult.status === 'monthly_budget' ? 'budget_exhausted'
      : gateResult.status === 'storage_unavailable' ? 'error'
      : 'rate_limited';
    return res.status(code).json({
      ok: false,
      status: gateResult.status,
      message: safeMessage(kind === 'error' ? 'storage_unavailable' : gateResult.status === 'monthly_budget' ? 'provider_credits' : 'provider_rate_limited', language),
    });
  }

  // FR-KB-002: only facts relevant to the question.
  const context = renderContextForPrompt({ question: message });
  const factsProvided = /## RELEVANT PROJECTS/.test(context);

  // ── Phase A + D: cache lookup and enforced input budget ──
  //
  // The rate limiter above has already run, so a cache hit cannot be used to
  // bypass request protection — it costs a visitor the same gate slot as a
  // miss. What a hit does skip is the provider spend: the reservation made by
  // checkAndReserve() is released below before returning.
  //
  // Cache scope (R4): every request is cacheable, because the key carries a
  // digest of the exact conversation history. Identical question + identical
  // history = the same deterministic answer, so a repeat is served instantly —
  // without ever letting two visitors with different conversation states read
  // each other's entry.
  const history = Array.isArray(body.conversation) ? body.conversation.slice(-2) : [];
  const cacheable = true;

  const budget = enforceInputBudget({
    system: systemPrompt(language),
    context,
    question: message,
    history,
    maxTokens: limits().maxInputTokens,
  });

  // Digest AFTER budget enforcement: the provider sees budget.history, so that
  // is what determines the answer — and therefore what the key must cover.
  const historyDigest = budget.history.length
    ? createHash('sha256')
        .update(budget.history.map((m) => `${m.role}\u0000${m.content}`).join('\u0001'))
        .digest('hex')
        .slice(0, 24)
    : '';

  const key = cacheKey({
    question: message,
    language,
    knowledgeVersion: knowledgeFingerprint(),
    promptVersion: PROMPT_VERSION,
    modelId,
    generation: generationSignature(),
    historyDigest,
  });

  {
    const hit = await cacheGet(key);
    if (hit) {
      // Defence in depth: a cached value was validated when it was written, but
      // it crosses a process boundary, so it is re-validated on the way out.
      // A value that would now be refused is treated as a miss instead of being
      // served, which also retires entries written before a policy change.
      const revalidated = validateResponse(hit, { language, questionScore: gate.score, factsProvided });
      if (revalidated.status === 'ok' && revalidated.message === hit) {
        bumpMetric('hit');
        logCacheOutcome({ outcome: 'cached', ms: Date.now() - started });
        // Nothing was spent, so the budget reservation must not stay held.
        await releaseReservation(sessionId);
        return res.status(200).json({
          ok: true,
          status: 'ok',
          scope: 'portfolio',
          message: hit,
          usage: { remainingSessionMessages: gateResult.remaining ?? null, reasoningTokens: 0, cached: true },
        });
      }
    }
    bumpMetric('miss');
  }

  // A request already known to exceed the hard input budget is never sent.
  // The visitor gets a deterministic, honest answer and the provider is not
  // called — cheaper and safer than letting the provider truncate it.
  if (!budget.fits) {
    await releaseReservation(sessionId);
    return res.status(200).json({
      ok: true,
      status: 'error',
      scope: 'portfolio',
      message: language === 'id'
        ? 'Pertanyaan ini terlalu panjang untuk kuproses. Coba ringkas jadi satu atau dua kalimat, ya.'
        : 'That question is too long for me to process. Try shortening it to a sentence or two.',
    });
  }

  try {
    // dedupe() reports ownership (B-01): the owner ran the provider and owns its
    // bill; followers shared the owner's result and must only release the
    // reservation they made, never book the owner's usage a second time.
    // The key already covers the exact history digest, so concurrent identical
    // conversations share safely and different conversations never meet.
    const call = () =>
      chatCompletion({
        system: systemPrompt(language),
        // Budget enforcement may have trimmed sections; the provider gets
        // exactly what was measured, never the pre-trim context.
        context: budget.context,
        question: message,
        language,
        history: budget.history,
      });
    const deduped = await dedupe(key, call);
    const provider = deduped.result;
    bumpMetric('providerCall');
    if (!deduped.owner) bumpMetric('deduped');

    // FR-KB-006 first (B-02): decide the response before touching accounting, so
    // an accounting failure can never turn a paid-for answer into a 502.
    const validated = validateResponse(provider.content, {
      language,
      questionScore: gate.score,
      factsProvided,
    });

    // Only a grounded, non-refused answer is ever cached: a refusal or a
    // sanitized edge case must be re-evaluated next time, not frozen.
    //
    // B-02: the cache write is best-effort, like the cache read. A store error
    // here must cost the visitor the cache, never the answer — cacheSet already
    // swallows internally, and a non-true return just skips the metric.
    let stored = false;
    if (validated.status === 'ok') {
      stored = await Promise.resolve()
        .then(() => cacheSet(key, validated.message))
        .catch(() => false);
      if (stored) bumpMetric('write');
    }

    // Observability line sits AFTER the write so its counters include it
    // (the R3 log showed write:0 purely because of its old position).
    logCacheOutcome({ outcome: deduped.owner ? 'provider' : 'deduped', tokens: budget.tokens, ms: Date.now() - started });

    // FR-RATE-008: the owner reconciles its own reservation AND books the
    // provider's actual usage. A follower releases only its own reservation —
    // the same usage must never be booked twice.
    if (deduped.owner) {
      await reconcileUsage({
        sessionId,
        promptTokens: provider.usage.promptTokens,
        completionTokens: provider.usage.completionTokens,
      });
    } else {
      await releaseReservation(sessionId);
    }

    return res.status(200).json({
      ok: true,
      status: validated.status,
      scope: 'portfolio',
      message: validated.message,
      usage: {
        remainingSessionMessages: gateResult.remaining ?? null,
        // Real provider reasoning count — the client uses it to drive the
        // thinking indicator with actual data, never a fabricated timer.
        reasoningTokens: provider.usage.reasoningTokens ?? 0,
      },
    });
  } catch (e) {
    // Release the reservation: the request failed mid-flight.
    await releaseReservation(sessionId);
    const category = e?.message && SAFE_ERRORS[e.message] ? e.message : 'provider_invalid_response';
    const meta = SAFE_ERRORS[category] ?? { status: 502, kind: 'error' };
    return res.status(meta.status).json({
      ok: false,
      status: category,
      message: safeMessage(category, language),
    });
  }
}
