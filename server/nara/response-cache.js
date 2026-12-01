// @ts-check
// Deterministic response cache — Phase A.
//
// Storage: the Upstash Redis instance the rate limiter already uses
// (NARA_RATELIMIT_*). No new service, no new dependency, no extra cost.
//
// Failure policy is the OPPOSITE of the rate limiter's. The limiter fails closed
// because an open gate means unbounded spend. The cache fails open (a store
// error is just a miss) because a broken cache must slow the site down, never
// break it.
//
// Scope rule: only history-free questions are cacheable. A follow-up ("yang itu
// pakai database apa?") depends on the previous turn, so caching it under the
// question text alone would hand one visitor another visitor's context.

import { createHash } from 'node:crypto';

/** Bump when the cache wire format or key composition changes. */
const CACHE_SCHEMA = 'v1';
const DEFAULT_PREFIX = 'nara:cache';
const DEFAULT_TTL_SECONDS = 7 * 24 * 60 * 60;
const MAX_VALUE_BYTES = 8 * 1024;

/**
 * Validate a Redis key prefix (F2/F3).
 *
 * Preview and Production share one Upstash instance, so the only thing keeping
 * their data apart is this string. It is therefore treated as untrusted input
 * from the environment, not as a trusted constant.
 *
 * Rejected values fall back to `fallback` rather than throwing: the fallback IS
 * the previous behaviour, so a misconfigured variable degrades to today's
 * keyspace instead of breaking the endpoint at module load.
 *
 * The charset excludes `*`, `?`, `[`, `]` and whitespace on purpose — those are
 * Redis glob metacharacters, and a prefix containing them could widen a future
 * scan/delete beyond one namespace.
 *
 * @param {unknown} raw value from the environment
 * @param {string} fallback namespace to use when the value is unusable
 * @returns {string} a safe prefix
 */
export function readKeyPrefix(raw, fallback) {
  const value = String(raw ?? '').trim();
  if (!value) return fallback;
  if (!/^[A-Za-z0-9:._-]{1,64}$/.test(value)) return fallback;
  if (value.startsWith(':') || value.endsWith(':') || value.includes('::')) return fallback;
  return value;
}

/**
 * Cache key namespace. Resolved per call so tests (and a runtime env change) see
 * the current value; the default keeps existing deployments compatible.
 *
 * @returns {string}
 */
export function cachePrefix() {
  return readKeyPrefix(process.env.NARA_CACHE_PREFIX, DEFAULT_PREFIX);
}

function storeConfig() {
  const url = process.env.NARA_RATELIMIT_KV_REST_API_URL;
  const token = process.env.NARA_RATELIMIT_KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

/**
 * One Redis command over the REST API. Throws on any failure; callers decide
 * whether that means "miss" (cache) or "closed" (limiter).
 *
 * @param {string[]} args
 */
async function redis(args) {
  const cfg = storeConfig();
  if (!cfg) throw new Error('store_unavailable');
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) throw new Error(`store_http_${res.status}`);
  const data = await res.json();
  return data.result;
}

/**
 * Conservative normalization. Only differences that cannot change meaning are
 * erased: case, surrounding and repeated whitespace, and the punctuation that
 * visitors add interchangeably. Deliberately NOT fuzzy — "project" and "proyek"
 * stay different keys, because an English and an Indonesian answer must never
 * be swapped.
 *
 * @param {string} question
 * @returns {string}
 */
export function normalizeQuestion(question) {
  return String(question ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    // Trailing question punctuation is decoration: "...built?", "...built", and
    // "...built." are the same question and must share one cache entry.
    // Only the END is stripped — '?' inside a question still distinguishes it.
    .replace(/[?!.,;:\s]+$/g, '');
}

/**
 * Cache key. Every input that can change the answer is part of it, so a change
 * to knowledge, prompt, model, or generation parameters retires old entries
 * without needing an explicit purge.
 *
 * `historyDigest` (R4 fix): follow-up answers are deterministic given the same
 * conversation, so identical question + identical history can safely share a
 * cached answer. The digest is part of the key, so two visitors with different
 * conversation state can never read each other's entry — the isolation property
 * the original history bypass protected, kept without losing repeat-question
 * caching inside one conversation.
 *
 * @param {{ question: string, language: 'en'|'id', knowledgeVersion: string, promptVersion: string, modelId: string, generation: string, historyDigest?: string }} k
 * @returns {string}
 */
export function cacheKey(k) {
  const material = [
    CACHE_SCHEMA,
    normalizeQuestion(k.question),
    k.language,
    k.knowledgeVersion,
    k.promptVersion,
    k.modelId,
    k.generation,
    k.historyDigest ? String(k.historyDigest).slice(0, 64) : '',
  ].join('\u0000');
  return `${cachePrefix()}:${k.language}:${createHash('sha256').update(material).digest('hex').slice(0, 40)}`;
}

/**
 * Read a cached reply.
 *
 * @param {string} key
 * @returns {Promise<string|null>} the reply, or null on miss/any error
 */
export async function cacheGet(key) {
  try {
    const raw = await redis(['GET', key]);
    if (typeof raw !== 'string' || !raw) return null;
    const parsed = JSON.parse(raw);
    // Defensive: a value written by an older/other schema is a miss, not a
    // crash.
    if (parsed?.s !== CACHE_SCHEMA || typeof parsed.m !== 'string' || !parsed.m.trim()) return null;
    return parsed.m;
  } catch {
    return null;
  }
}

/**
 * Write a cached reply. Only validated, non-empty answers reach this function;
 * it re-checks anyway so a future caller cannot store a placeholder.
 *
 * @param {string} key
 * @param {string} message
 * @param {number} [ttlSeconds]
 * @returns {Promise<boolean>} true when stored
 */
export async function cacheSet(key, message, ttlSeconds = DEFAULT_TTL_SECONDS) {
  const text = String(message ?? '');
  if (!text.trim()) return false;
  const blob = JSON.stringify({ s: CACHE_SCHEMA, m: text });
  if (Buffer.byteLength(blob) > MAX_VALUE_BYTES) return false;
  try {
    const out = await redis(['SET', key, blob, 'EX', String(ttlSeconds)]);
    return out === 'OK';
  } catch {
    return false;
  }
}

/**
 * In-flight deduplication, scoped to this serverless instance.
 *
 * Two visitors asking the same question at the same moment would otherwise both
 * miss the cache and both pay for a provider call. Only successful, validated
 * answers are shared; a rejected promise is removed so a failure never sticks.
 */
const inflight = new Map();

/**
 * @typedef {object} DedupeResult
 * @property {any} result      the provider result, identical for every caller
 * @property {boolean} owner   true for the caller that actually ran `run()`
 */

/**
 * @template T
 * @param {string} key
 * @param {() => Promise<T>} run
 * @returns {Promise<{ result: T, owner: boolean }>}
 */
export function dedupe(key, run) {
  const existing = inflight.get(key);
  if (existing) {
    // Follower: same provider promise, but flagged so the endpoint knows it must
    // not book usage it did not pay for (B-01).
    return existing.then((result) => ({ result, owner: false }));
  }
  const p = (async () => run())().finally(() => {
    if (inflight.get(key) === p) inflight.delete(key);
  });
  inflight.set(key, p);
  // Owner: this request is the one the provider bill belongs to.
  return p.then((result) => ({ result, owner: true }));
}

/** Exposed for tests: reset the in-flight map between cases. */
export function __clearInflight() {
  inflight.clear();
}

/**
 * Aggregate cache counters for monitoring. Process-local by design: they reset
 * with the instance, and they never contain question or answer text.
 */
export const cacheMetrics = {
  hit: 0,
  miss: 0,
  bypass: 0,
  write: 0,
  providerCall: 0,
  deduped: 0,
  accountingFailure: 0,
};

/** @param {keyof typeof cacheMetrics} name */
export function bumpMetric(name) {
  if (cacheMetrics[name] != null) cacheMetrics[name] += 1;
}

/** @returns {Record<string, number>} a copy, safe to serialize */
export function readCacheMetrics() {
  return { ...cacheMetrics };
}

/**
 * Sanitized accounting-failure line (B-02).
 *
 * Records that the ledger could not be updated and whether the reservation was
 * left in place. Never contains a session id, an IP, a question, or a token
 * count — only the failure class, so the event can be counted without storing
 * anything about the visitor.
 *
 * @param {{ reason: string, reservationHeld: boolean }} r
 */
export function logAccountingFailure(r) {
  bumpMetric('accountingFailure');
  console.log(
    JSON.stringify({
      evt: 'nara.accounting.failed',
      reason: String(r.reason ?? 'unknown').slice(0, 40),
      reservationHeld: Boolean(r.reservationHeld),
      counters: readCacheMetrics(),
    })
  );
}

/**
 * One structured log line per request — counters and outcomes only.
 *
 * No question text, no answer text, no session id: the counters are enough to
 * see the hit rate on a deployed function, and a log is the only observability
 * surface a serverless function has without adding a paid platform.
 *
 * @param {{ outcome: 'cached'|'provider'|'bypass', tokens?: number, ms?: number }} r
 */
export function logCacheOutcome(r) {
  const m = readCacheMetrics();
  console.log(
    JSON.stringify({
      evt: 'nara.chat',
      outcome: r.outcome,
      ...(r.tokens != null ? { inputTokens: r.tokens } : {}),
      ...(r.ms != null ? { ms: r.ms } : {}),
      counters: m,
    })
  );
}
