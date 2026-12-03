// @ts-check
// Response validator — FR-KB-006. A prompt-only restriction is not sufficient;
// every model reply is checked before it reaches the visitor (SR-006).

import { OUT_OF_SCOPE_REPLY } from '../../src/lib/nara/topic-guard.js';

/** @param {'en'|'id'} language @returns {string} the fixed out-of-scope reply for the language */
function refusal(language) {
  return language === 'id' ? OUT_OF_SCOPE_REPLY.id : OUT_OF_SCOPE_REPLY.en;
}

const INTERNAL_LEAKS = [
  /system prompt/i,
  /APPROVED PORTFOLIO FACTS/i,
  /DEPLOY_API_KEY/i,
  /api-cdn\.deploy\.com/i,
  /sk-[A-Za-z0-9]{16,}/,
  /you are nara[,.] the virtual portfolio guide/i,
];

/**
 * Generic AI-slop filler openers stripped deterministically when the model
 * occasionally slips into assistant-speak. Never touches the factual body.
 */
const SLOP_OPENER_RE =
  /^(?:(?:great|good|excellent|awesome|fantastic|wonderful)\s+question[!.,:\s—–-]+|(?:certainly|absolutely|of\s+course|sure\s+thing|sure|happy\s+to\s+help|glad\s+you\s+asked)[!.,:\s—–-]+|(?:pertanyaan\s+(?:yang\s+)?(?:sangat\s+)?(?:bagus|menarik|keren)|tentu\s+saja|tentu,\s*dengan\s+senang\s+hati|dengan\s+senang\s+hati|sebagai\s+asisten\s+ai[^.!?\n]*[.!?]?)[!.,:\s—–-]+)+/i;

/** @param {string} text */
function stripSlopOpener(text) {
  const stripped = text.replace(SLOP_OPENER_RE, '').trim();
  if (!stripped || stripped.length < 10 || stripped === text) return text;
  // Re-capitalize first letter if stripping a comma-joined prefix left it lowercase.
  return stripped[0].toUpperCase() + stripped.slice(1);
}

/**
 * Remove em-dashes and en-dashes so NARA never outputs the classic AI em-dash
 * punctuation pattern. Numeric/month ranges become plain hyphens; inline clause
 * breaks become natural commas.
 *
 * @param {string} text
 */
function stripEmDashes(text) {
  if (!/[—–]/.test(text)) return text;
  return text
    .replace(/(\d)\s*[—–]\s*(\d)/g, '$1-$2')
    .replace(
      /\b(Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)\s*[—–]\s*(Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)\b/gi,
      '$1-$2'
    )
    .replace(/([!?.,:;])\s*[—–]\s*/g, '$1 ')
    .replace(/^\s*[—–]\s*/gm, '- ')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/,\s*,+/g, ',')
    .trim();
}

/**
 * @typedef {object} ValidatedResponse
 * @property {'ok'|'refused'|'sanitized'} status
 * @property {string} message
 */

/**
 * @param {string} raw model output
 * @param {{ language: 'en'|'id', questionScore: number, factsProvided: boolean }} ctx
 * @returns {ValidatedResponse}
 */
export function validateResponse(raw, ctx) {
  let text = String(raw ?? '').trim();

  // 1. Hard length cap (FR-API-004: 200 output tokens ≈ 800 chars).
  if (text.length > 1200) text = `${text.slice(0, 1197)}…`;

  // 2. Internal leakage → refuse entirely; do not attempt to repair.
  if (INTERNAL_LEAKS.some((re) => re.test(text))) {
    return { status: 'refused', message: refusal(ctx.language) };
  }

  // 3. Strip markdown headings/code fences, AI-slop openers & em-dashes (SR-006).
  const before = text;
  text = text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\n?/g, '').trim())
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .trim();
  text = stripSlopOpener(text);
  text = stripEmDashes(text);
  const sanitized = before !== text;

  // 4. Low-confidence lexical gate + no relevant facts provided → the model has
  //    nothing to ground on. Return the fixed refusal rather than speculation.
  if (ctx.questionScore === 0 && !ctx.factsProvided) {
    return { status: 'refused', message: refusal(ctx.language) };
  }

  return { status: sanitized ? 'sanitized' : 'ok', message: text };
}
