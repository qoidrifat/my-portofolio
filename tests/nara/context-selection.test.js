// @ts-check
// Phase C — selective knowledge context.
//
// The risk with trimming context is not saving too little, it is saving tokens
// by removing the one fact the answer needed. So each intent is asserted both
// ways: its own facts present, unrelated sections absent.
import { describe, it, expect } from 'vitest';
import { renderContextForPrompt, detectIntent, knowledgeFingerprint } from '@/lib/nara/knowledge';

/** Which '## SECTION' headings the rendered context contains. */
const sections = (text) => (text.match(/^## (.+)$/gm) ?? []).map((s) => s.replace('## ', ''));

describe('intent detection', () => {
  it('recognises contact questions in both languages', () => {
    expect(detectIntent('How can I contact Qoid?').contact).toBe(true);
    expect(detectIntent('Bagaimana cara menghubungi Qoid?').contact).toBe(true);
  });

  it('recognises skills, experience, projects, and profile intents', () => {
    expect(detectIntent('What are his technical skills?').skills).toBe(true);
    expect(detectIntent('Apa pengalaman kerjanya?').experience).toBe(true);
    expect(detectIntent('Apa saja project yang pernah dibuat?').projects).toBe(true);
    expect(detectIntent('Siapa Qoid Rifat?').profile).toBe(true);
  });

  it('treats a named project as a project intent even without the word "project"', () => {
    expect(detectIntent('Ceritakan tentang PayrollPro').projects).toBe(true);
  });

  it('treats a named technology as a skills intent', () => {
    expect(detectIntent('Apakah dia pernah pakai React?').skills).toBe(true);
  });

  it('falls back to profile rather than nothing for an unrecognised question', () => {
    const intent = detectIntent('zzz qqq xxx');
    expect(intent.profile).toBe(true);
  });

  it('handles a combined question without dropping either side', () => {
    const intent = detectIntent('Project mana yang pakai React dan bagaimana cara menghubungi Qoid?');
    expect(intent.projects || intent.skills).toBe(true);
    expect(intent.contact).toBe(true);
  });
});

describe('context rendering is selective', () => {
  it('a contact question carries contact facts and no skills/experience dump', () => {
    const text = renderContextForPrompt({ question: 'How can I contact Qoid?' });
    expect(text).toContain('qoidrifat23@gmail.com');
    expect(sections(text)).not.toContain('SKILLS');
    expect(sections(text)).not.toContain('EXPERIENCE');
  });

  it('a skills question carries skills but not the whole experience timeline', () => {
    const text = renderContextForPrompt({ question: 'Apa skill teknis utamanya?' });
    expect(sections(text)).toContain('SKILLS');
    expect(sections(text)).not.toContain('EXPERIENCE');
  });

  it('an experience question carries the timeline', () => {
    const text = renderContextForPrompt({ question: 'Apa pengalaman kerjanya?' });
    expect(sections(text)).toContain('EXPERIENCE');
  });

  it('a projects question carries real project facts', () => {
    const text = renderContextForPrompt({ question: 'Apa saja project yang pernah dibuat?' });
    expect(sections(text)).toContain('RELEVANT PROJECTS');
    expect(text).toMatch(/PayrollPro|SuperFood|Explore Bali|CashFlow|Aurex/i);
    // A "coming soon" entry must never be the only project fact shipped.
    expect(text).not.toContain('qoid-ra-psd');
  });

  it('a profile question still names the stack so the answer is not hollow', () => {
    const text = renderContextForPrompt({ question: 'Siapa Qoid?' });
    expect(text).toContain('Core stack');
  });

  it('never ships every section at once to a single-intent question', () => {
    for (const q of ['How can I contact Qoid?', 'Apa skill teknis utamanya?', 'Apa pengalaman kerjanya?']) {
      const s = sections(renderContextForPrompt({ question: q }));
      expect(s.length, `${q} → ${s.join('+')}`).toBeLessThanOrEqual(2);
    }
  });

  it('keeps the answer language independent of the context language', () => {
    // Context is English by design; the prompt carries the language instruction.
    expect(renderContextForPrompt({ question: 'Bagaimana cara menghubungi Qoid?' })).toContain('Email:');
  });
});

describe('knowledge fingerprint', () => {
  it('is stable across calls', () => {
    expect(knowledgeFingerprint()).toBe(knowledgeFingerprint());
  });

  it('is a short hex token suitable for a cache key', () => {
    expect(knowledgeFingerprint()).toMatch(/^[0-9a-f]{8}$/);
  });
});
