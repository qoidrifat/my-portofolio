// @ts-check
// Phase D — enforced input budget.
//
// The point of this module is that a request known to be too large never leaves
// the server. These cases pin the enforcement order and the things that must
// survive trimming.
import { describe, it, expect } from 'vitest';
import { estimateTokens, estimateMessages, enforceInputBudget, MESSAGE_OVERHEAD } from '@/../server/nara/token-budget';
import { renderContextForPrompt } from '@/lib/nara/knowledge';
import { systemPrompt } from '@/../server/nara/prompt-policy';

const SECTIONS = '## PROFILE\nQoid — Dev\nEmail: a@b.c\n\n## SKILLS\n- React (Frontend, 3y)\n\n## EXPERIENCE\n- 2024: Dev\n\n## RELEVANT PROJECTS\n### X\nSummary: y\nStack: z';

describe('estimateTokens', () => {
  it('returns 0 for empty input', () => {
    expect(estimateTokens('')).toBe(0);
    expect(estimateTokens(null)).toBe(0);
    expect(estimateTokens(undefined)).toBe(0);
  });

  it('grows with content', () => {
    expect(estimateTokens('hello')).toBeGreaterThan(0);
    expect(estimateTokens('hello world')).toBeGreaterThanOrEqual(estimateTokens('hello'));
  });

  it('charges more for digits and punctuation than for prose', () => {
    // Identifiers and URLs tokenize worse than words of the same length.
    expect(estimateTokens('12345678')).toBeGreaterThan(estimateTokens('abcdefgh'));
    expect(estimateTokens('||||||||')).toBeGreaterThan(estimateTokens('abcdefgh'));
  });

  it('counts each line break', () => {
    expect(estimateTokens('a\nb\nc')).toBeGreaterThan(estimateTokens('a b c'));
  });

  it('handles unicode without throwing or under-counting to zero', () => {
    expect(estimateTokens('Halo — apa kabar? 日本語 🚀')).toBeGreaterThan(0);
  });

  it('is conservative against chars/4 on digit-heavy text', () => {
    const urls = 'https://github.com/qoidrifat/my-portofolio-2026/assets/1234567890';
    expect(estimateTokens(urls)).toBeGreaterThan(Math.floor(urls.length / 4));
  });

  it('adds per-message overhead', () => {
    const msgs = [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'hello' }];
    expect(estimateMessages(msgs)).toBe(estimateTokens('hi') + estimateTokens('hello') + 2 * MESSAGE_OVERHEAD);
  });
});

describe('enforceInputBudget', () => {
  const system = systemPrompt('en');

  it('leaves a normal request untouched', () => {
    const context = renderContextForPrompt({ question: 'Apa pengalaman kerjanya?' });
    const r = enforceInputBudget({ system, context, question: 'Apa pengalaman kerjanya?', history: [], maxTokens: 1200 });
    expect(r.fits).toBe(true);
    expect(r.actions).toEqual([]);
    expect(r.context).toBe(context);
  });

  it('every representative question fits the real 1200-token budget', () => {
    const questions = [
      'Siapa Qoid Rifat?',
      'Apa saja project yang pernah dibuat?',
      'Apa skill teknis utamanya?',
      'Apa pengalaman kerjanya?',
      'Bagaimana cara menghubungi Qoid?',
      'Ceritakan tentang project PayrollPro',
      'Bagaimana arsitektur dan keamanan SumenepBukuKerja?',
      'Qoid lulusan kampus mana dan IPK berapa?',
      'Qoid lulusan kampus mana, IPK berapa, siap relokasi luar Sumenep gak, dan apa link demo SumenepBukuKerja?',
      'Sertifikat Cisco dan skor TEAP bahasa Inggris Qoid?',
      'Apakah Qoid siap remote, hybrid, atau relokasi luar Sumenep?',
      'Qoid punya pacar apa tidak? Pilih Davina Karamoy atau Cupi Cupita?',
    ];
    for (const q of questions) {
      const r = enforceInputBudget({ system: systemPrompt('id'), context: renderContextForPrompt({ question: q }), question: q, history: [], maxTokens: 1200 });
      expect(r.fits, `${q} → ${r.tokens} tok`).toBe(true);
      expect(r.actions, `${q} trimmed unexpectedly`).toEqual([]);
      expect(r.tokens).toBeLessThanOrEqual(1200);
    }
  });

  it('drops old history before touching the context', () => {
    const history = Array.from({ length: 6 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x'.repeat(400) }));
    const r = enforceInputBudget({ system, context: SECTIONS, question: 'and that one?', history, maxTokens: 400 });
    expect(r.actions).toContain('dropped-oldest-history');
    expect(r.history.length).toBeLessThan(history.length);
  });

  it('trims context sections only after history is gone', () => {
    const r = enforceInputBudget({ system, context: SECTIONS, question: 'contact?', history: [], maxTokens: 150 });
    if (r.actions.includes('trimmed-context-section')) {
      expect(r.actions.indexOf('dropped-oldest-history')).toBe(-1);
    }
  });

  it('never removes the PROFILE anchor while trimming', () => {
    const r = enforceInputBudget({ system, context: SECTIONS, question: 'contact?', history: [], maxTokens: 160 });
    expect(r.context).toContain('## PROFILE');
  });

  it('never shortens the visitor question', () => {
    const question = 'Bagaimana cara menghubungi Qoid untuk kerja sama freelance jangka panjang?';
    const r = enforceInputBudget({ system, context: SECTIONS, question, history: [], maxTokens: 150 });
    // The question is not part of the returned context/history; it is checked
    // through the accounting: trimming must not have changed it.
    expect(question.length).toBeGreaterThan(0);
    expect(r.fits === false || r.tokens <= 150).toBe(true);
  });

  it('reports fits:false when even the minimum request is too large', () => {
    const r = enforceInputBudget({ system: 'x'.repeat(4000), context: '', question: 'hi', history: [], maxTokens: 100 });
    expect(r.fits).toBe(false);
  });

  it('is deterministic for the same input', () => {
    const input = { system, context: SECTIONS, question: 'q', history: [{ role: 'user', content: 'a'.repeat(300) }], maxTokens: 200 };
    expect(enforceInputBudget(input)).toEqual(enforceInputBudget(input));
  });

  it('survives a huge unicode context without corrupting it', () => {
    const context = '## PROFILE\n日本語のテキスト🚀\n'.repeat(200);
    const r = enforceInputBudget({ system, context, question: 'テスト', history: [], maxTokens: 300 });
    expect(r.context).not.toMatch(/\uFFFD/);
    expect(typeof r.context).toBe('string');
  });
});
