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
    expect(detectIntent("Tell me about Qoid's experience.").experience).toBe(true);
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

describe('new intents, aliases, and strict FUN FACTS isolation', () => {
  it('detects education, certifications, hiring, and fun intents', () => {
    expect(detectIntent('Qoid kuliah di kampus mana dan IPK berapa?').education).toBe(true);
    expect(detectIntent('Sertifikat Cisco dan skor TEAP bahasa Inggris Qoid?').certifications).toBe(true);
    expect(detectIntent('Apakah Qoid siap remote, hybrid, atau relokasi luar Sumenep?').hiring).toBe(true);
    expect(detectIntent('Qoid punya pacar apa tidak?').fun).toBe(true);
    expect(detectIntent('Qoid pilih Davina Karamoy atau Cupi Cupita?').fun).toBe(true);
  });

  it('resolves project aliases (buku kerja, fer, gaji, aurex) to project intent', () => {
    expect(detectIntent('Ceritakan soal buku kerja UMKM dengan Convex').projects).toBe(true);
    expect(detectIntent('Gimana akurasi skripsi ekspresi wajah FER?').projects).toBe(true);
    expect(detectIntent('Sistem hitung gaji BPJS dan PPh 21 gimana?').projects).toBe(true);
    expect(detectIntent('Apa itu AUREX di CV Qoid?').projects).toBe(true);
  });

  it('renders verified education, certifications, and hiring relocation facts', () => {
    const edu = renderContextForPrompt({ question: 'Qoid lulusan kampus mana dan IPK berapa?' });
    expect(sections(edu)).toContain('EDUCATION');
    expect(edu).toContain('Universitas Trunojoyo Madura');
    expect(edu).toContain('3.20 / 4.00');

    const cert = renderContextForPrompt({ question: 'Sertifikasi Cisco dan TEAP bahasa Inggris?' });
    expect(sections(cert)).toContain('CERTIFICATIONS');
    expect(cert).toContain('Ethical Hacker');
    expect(cert).toContain('TEAP score 450');

    const hiring = renderContextForPrompt({ question: 'Domisili Qoid dan apakah siap relokasi remote hybrid?' });
    expect(sections(hiring)).toContain('HIRING');
    expect(hiring).toContain('Sumenep');
    expect(hiring).toContain('relocating outside Sumenep');
  });

  it('injects FUN FACTS only when fun intent is triggered, never on recruiter queries', () => {
    const recruiterQuestions = [
      "Tell me about Qoid's experience.",
      'Apa skill teknis utamanya?',
      'Apa saja project yang pernah dibuat?',
      'Qoid lulusan kampus mana dan IPK berapa?',
      'Sertifikasi Cisco apa saja?',
      'Apakah Qoid siap remote atau relokasi?',
    ];
    for (const q of recruiterQuestions) {
      const ctx = renderContextForPrompt({ question: q });
      expect(sections(ctx), q).not.toContain('FUN FACTS');
      expect(ctx, q).not.toContain('Davina Karamoy');
    }

    const funCtx = renderContextForPrompt({ question: 'Qoid punya pacar apa tidak? Pilih Davina Karamoy atau Cupi Cupita?' });
    expect(sections(funCtx)).toContain('FUN FACTS');
    expect(funCtx).toContain('Taken');
    expect(funCtx).toContain('Davina Karamoy');
  });
});
