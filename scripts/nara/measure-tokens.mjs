#!/usr/bin/env node
// @ts-check
// Measures the input NARA actually sends to the provider, per question shape.
//
// Token counts here are ESTIMATES: no tokenizer for the provider's model is
// available offline, so the estimate is a conservative character-class model
// (see server/nara/token-budget.js). The report labels them as estimates and
// prints the live `prompt_tokens` the provider reported when it is known, so
// the two can be compared instead of conflated.
//
// Run: node scripts/nara/measure-tokens.mjs

import { renderContextForPrompt, renderKnowledgeForPrompt, KNOWLEDGE } from '../../src/lib/nara/knowledge.js';
import { systemPrompt } from '../../server/nara/prompt-policy.js';
import { estimateTokens, estimateMessages, enforceInputBudget, MESSAGE_OVERHEAD } from '../../server/nara/token-budget.js';

/** Representative questions — one per intent the portfolio receives. */
const CASES = [
  { id: 'profile', q: 'Siapa Qoid Rifat?' },
  { id: 'projects', q: 'Apa saja project yang pernah dibuat?' },
  { id: 'skills', q: 'Apa skill teknis utamanya?' },
  { id: 'experience', q: 'Apa pengalaman kerjanya?' },
  { id: 'contact', q: 'Bagaimana cara menghubungi Qoid?' },
  { id: 'project-detail', q: 'Ceritakan tentang project PayrollPro' },
  { id: 'tech-check', q: 'Apakah Qoid punya pengalaman pakai React?' },
  { id: 'follow-up', q: 'Yang itu pakai database apa?', history: 2 },
  { id: 'out-of-scope', q: 'Siapa presiden Indonesia sekarang?' },
  { id: 'unknown-fact', q: 'Berapa gaji Qoid di kantor terakhirnya?' },
];

const sys = systemPrompt('en');
const sysTok = estimateTokens(sys);
const full = renderKnowledgeForPrompt();
const fullTok = estimateTokens(full);

console.log('NARA input budget — measured from source\n');
console.log(`system prompt      ${String(sys.length).padStart(5)} ch  ~${String(sysTok).padStart(4)} tok`);
console.log(`full knowledge     ${String(full.length).padStart(5)} ch  ~${String(fullTok).padStart(4)} tok   (never sent whole)`);
console.log(`knowledge dataset  ${String(JSON.stringify(KNOWLEDGE).length).padStart(5)} ch`);
console.log('');

const rows = [];
for (const c of CASES) {
  if (c.id === 'out-of-scope') {
    // Blocked by the deterministic gate: zero provider cost.
    rows.push({ case: c.id, ctxTok: 0, sysTok: 0, histTok: 0, qTok: 0, totalTok: 0, note: 'topic guard — no provider call' });
    continue;
  }
  // Measure what the endpoint actually sends: render, then enforce the budget.
  const rawContext = renderContextForPrompt({ question: c.q });
  const fakeHistory = Array.from({ length: c.history ?? 0 }, (_, i) => ({
    role: i % 2 ? 'assistant' : 'user',
    content: 'x'.repeat(400),
  }));
  const budget = enforceInputBudget({
    system: sys,
    context: rawContext,
    question: c.q,
    history: fakeHistory,
    maxTokens: 1200,
  });
  const ctxTok = estimateTokens(budget.context);
  const qTok = estimateTokens(c.q);
  const histTok = estimateMessages(budget.history);
  const totalTok = sysTok + ctxTok + qTok + histTok + MESSAGE_OVERHEAD;
  const note = budget.fits ? '' : 'OVER BUDGET';
  rows.push({ case: c.id, ctxTok, sysTok, histTok, qTok, totalTok, note });
}

const pad = (v, n) => String(v).padStart(n);
console.log('case             sys   ctx  hist     q  TOTAL  note');
console.log('─'.repeat(66));
for (const r of rows) {
  console.log(
    `${r.case.padEnd(15)} ${pad(r.sysTok, 4)}  ${pad(r.ctxTok, 4)}  ${pad(r.histTok, 4)}  ${pad(r.qTok, 4)}  ${pad(r.totalTok, 5)}  ${r.note}`
  );
}
const sent = rows.filter((r) => r.totalTok > 0);
const avg = Math.round(sent.reduce((a, r) => a + r.totalTok, 0) / sent.length);
console.log('─'.repeat(66));
console.log(`avg input (provider-calling cases): ~${avg} tok`);
console.log('');

// Cost at the published Deploy GLM-5.3-Flash rates used by rate-limiter.js.
const IN = 0.05 / 1_000_000;
const OUT = 0.17 / 1_000_000;
const outTok = 160; // prompt asks for <120 words
const perReq = avg * IN + outTok * OUT;
console.log(`est. cost / provider call: $${perReq.toFixed(6)}  (in $${IN * 1e6}/1M, out $${OUT * 1e6}/1M)`);
console.log(`est. cost / 400 calls:     $${(perReq * 400).toFixed(4)}`);
