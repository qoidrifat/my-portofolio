// @ts-check
// Input token accounting for NARA — FR-API-004 / §7.3.
//
// Why an estimator instead of a real tokenizer: the provider's tokenizer is not
// published and no tokenizer dependency is installed (adding a 2-10 MB WASM/JS
// tokenizer for one serverless function was rejected as unjustified). So this
// module provides a CONSERVATIVE estimate — it deliberately rounds up, because
// the estimate's only job is to keep requests inside a hard budget. Every number
// it produces is an estimate, never a provider-reported count.
//
// Calibration note: `chars / 4` under-counts JSON-ish and digit-heavy text
// (project URLs, technology lists) and over-counts long English prose. The
// character-class model below splits those cases. Measured against the same
// strings, it sits at or above `chars / 4` for every NARA context, which is the
// direction a budget guard needs.

/** Per-message overhead in the provider's wire format (role, separators). */
export const MESSAGE_OVERHEAD = 4;

/**
 * Conservative token estimate for one string.
 *
 * Rules, chosen to round up:
 * - a run of letters: ceil(len / 4) — English prose averages ~4.2 chars/token
 * - a run of digits: ceil(len / 2) — digit runs tokenize considerably worse
 * - a run mixing letters+digits (identifiers, versions): ceil(len / 3)
 * - each punctuation/symbol run: 1 token per character
 * - each newline: 1 token (each line break costs a token in practice)
 *
 * @param {string} text
 * @returns {number} estimated tokens, 0 for empty input
 */
export function estimateTokens(text) {
  const s = String(text ?? '');
  if (!s) return 0;

  let tokens = 0;
  // Split on whitespace but keep newlines so they can be counted.
  for (const line of s.split('\n')) {
    tokens += 1; // the newline itself
    for (const word of line.split(/\s+/)) {
      if (!word) continue;
      for (const chunk of word.match(/[A-Za-z]+|\d+|[^\sA-Za-z\d]+/g) ?? []) {
        if (/^[A-Za-z]+$/.test(chunk)) tokens += Math.ceil(chunk.length / 4);
        else if (/^\d+$/.test(chunk)) tokens += Math.ceil(chunk.length / 2);
        else if (/^[^\sA-Za-z\d]+$/.test(chunk)) tokens += chunk.length;
        else tokens += Math.ceil(chunk.length / 3);
      }
    }
  }
  return tokens;
}

/** @param {Array<{role: string, content: string}>} messages */
export function estimateMessages(messages) {
  let total = 0;
  for (const m of messages ?? []) total += estimateTokens(m.content) + MESSAGE_OVERHEAD;
  return total;
}

/**
 * @typedef {object} BudgetInput
 * @property {string} system      system prompt (identity + rules)
 * @property {string} context     selected knowledge facts
 * @property {string} question    the visitor's message (never trimmed)
 * @property {Array<{role: string, content: string}>} [history]
 * @property {number} maxTokens   hard ceiling for the whole request
 */

/**
 * @typedef {object} BudgetResult
 * @property {string} context
 * @property {Array<{role: string, content: string}>} history
 * @property {number} tokens        estimated total after enforcement
 * @property {boolean} fits         false when even the minimum request overflows
 * @property {string[]} actions     what was dropped, in order
 */

/**
 * Make the outgoing request fit `maxTokens`, dropping the cheapest thing first:
 * old history, then trailing context sections. The system prompt and the
 * visitor's question are never shortened — losing them changes the answer,
 * while losing the fourth skill row or the oldest turn usually does not.
 *
 * Deterministic: same input always produces the same output, so it is testable
 * and a cached answer stays valid.
 *
 * @param {BudgetInput} input
 * @returns {BudgetResult}
 */
export function enforceInputBudget(input) {
  const maxTokens = Number(input.maxTokens) || 1200;
  const actions = [];

  let history = Array.isArray(input.history) ? [...input.history] : [];
  let context = String(input.context ?? '');
  const question = String(input.question ?? '');
  const system = String(input.system ?? '');

  const total = () =>
    estimateTokens(system) +
    estimateTokens(context) +
    estimateTokens(question) +
    estimateMessages(history) +
    MESSAGE_OVERHEAD;

  // 1. Oldest history turns go first: a follow-up needs the recent turn, not
  //    the one from four questions ago.
  while (history.length > 0 && total() > maxTokens) {
    history = history.slice(2);
    actions.push('dropped-oldest-history');
  }

  // 2. Trailing context sections go next. Sections are marked by '## HEADING';
  //    the PROFILE block carries contact facts and stays as long as possible.
  while (total() > maxTokens) {
    const parts = context.split(/\n(?=## )/);
    if (parts.length <= 1) break;
    // Drop from the end, but never the PROFILE block (index 0).
    let dropAt = -1;
    for (let i = parts.length - 1; i > 0; i -= 1) {
      if (/^## (SKILLS|EXPERIENCE|RELEVANT PROJECTS|PROJECTS|EDUCATION|CERTIFICATIONS|HIRING|FUN FACTS)/.test(parts[i])) {
        dropAt = i;
        break;
      }
    }
    if (dropAt === -1) dropAt = parts.length - 1;
    parts.splice(dropAt, 1);
    context = parts.join('\n').trim();
    actions.push('trimmed-context-section');
  }

  // 3. Still over budget: the context is gone and history is gone, so the
  //    request cannot be made smaller without damaging the answer. Report it
  //    instead of silently truncating the question.
  const tokens = total();
  return {
    context,
    history,
    tokens,
    fits: tokens <= maxTokens,
    actions,
  };
}
