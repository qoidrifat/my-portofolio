// @ts-check
// NARA knowledge base — the ONLY facts the assistant is allowed to state.
//
// Derived mechanically from src/lib/data.js, src/lib/projects-data.js, and
// verified CV / owner-approved facts in src/lib/nara/cv-facts.js.
// Nothing here is fabricated: every field traces to published portfolio data,
// public/Qoid-Rifat-CV.pdf, or explicit owner preferences.
//
// All relative imports MUST keep explicit `.js` extensions for Node.js 24
// native ESM compatibility on Vercel Serverless Functions.

import { profile, techCategories, journey, contactChannels } from '../data.js';
import { projects } from '../projects-data.js';
import {
  EDUCATION,
  INTERNSHIP_VERIFIED,
  CERTIFICATIONS,
  LANGUAGES,
  ENGINEERING_WORKFLOW,
  CV_ADDITIONAL_PROJECTS,
  HIRING_FAQ,
  FUN_FACTS,
} from './cv-facts.js';

const SITE_ORIGIN = 'https://qoidlab.my.id';

/** @param {any} p */
function summarizeProject(p) {
  if (typeof p.description === 'string' && p.description.trim()) {
    return p.description.trim();
  }
  if (typeof p.longDescription === 'string' && p.longDescription.trim()) {
    const firstPara = p.longDescription
      .trim()
      .split(/\n\s*\n/)[0]
      .replace(/\s+/g, ' ')
      .trim();
    return firstPara.length > 260 ? `${firstPara.slice(0, 257)}…` : firstPara;
  }
  return null;
}

/** @param {unknown} challenges */
function summarizeChallenges(challenges) {
  if (typeof challenges !== 'string' || !challenges.trim()) return null;
  const clean = challenges.replace(/\s+/g, ' ').trim();
  return clean.length > 320 ? `${clean.slice(0, 317)}…` : clean;
}

/** Public contact channels only — no private data. */
const PUBLIC_CONTACT = Object.freeze({
  email: profile.email,
  phone: profile.phone,
  location: profile.location,
  resumePath: profile.resumeUrl,
  channels: contactChannels
    .filter((c) => c && typeof c.href === 'string')
    .map((c) => ({ label: c.label || c.name, href: c.href })),
});

/** Flatten the tech taxonomy into queryable rows. */
const SKILLS = Object.freeze(
  techCategories.flatMap((cat) =>
    (cat.items || []).map((item) => ({
      name: item.name,
      category: cat.label,
      years: item.years ?? null,
      // Kept because the portfolio publishes it; never extrapolated beyond it.
      level: item.experience_level ?? null,
      projectIds: item.projectIds ?? [],
    }))
  )
);

/** Timeline entries as published. */
const EXPERIENCE = Object.freeze(
  journey.map((j) => ({
    year: j.year,
    title: j.title,
    organization: j.organization ?? null,
    category: j.category ?? null,
    description: j.description ?? null,
    details: j.details ?? null,
    technologies: j.technologies ?? [],
  }))
);

/** Project facts, trimmed to what is safe to quote, including deep-dive fields. */
const PROJECTS = Object.freeze(
  projects.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    year: p.year ?? null,
    role: p.role ?? null,
    description: summarizeProject(p),
    impact: Array.isArray(p.impact) ? p.impact : [],
    technologies: p.technologies ?? [],
    githubUrl: p.githubUrl && p.githubUrl !== '#' ? p.githubUrl : null,
    demoUrl: p.demoUrl && p.demoUrl !== '#' ? p.demoUrl : null,
    caseStudyUrl: `${SITE_ORIGIN}/projects/${p.slug}`,
    architectureSummary: p.architecture?.summary ?? null,
    metrics: Array.isArray(p.metrics)
      ? p.metrics
          .slice(0, 4)
          .map((m) => (m && typeof m === 'object' ? `${m.value} ${m.label}`.trim() : String(m)))
      : [],
    features: Array.isArray(p.features)
      ? p.features.slice(0, 6).map((f) => String(f).replace(/api[-_]key/gi, 'API key'))
      : [],
    challenges: summarizeChallenges(p.challenges),
    lessons: Array.isArray(p.lessons)
      ? p.lessons
          .map((l) => (typeof l === 'string' ? l : l?.title))
          .filter(Boolean)
          .slice(0, 4)
      : [],
    isPlaceholder: Boolean(p.isPlaceholder),
  }))
);

export const PROFILE = Object.freeze({
  name: profile.name,
  role: profile.role,
  tagline: profile.tagline,
  location: profile.location,
  status: profile.status,
});

export const KNOWLEDGE = Object.freeze({
  profile: PROFILE,
  contact: PUBLIC_CONTACT,
  skills: SKILLS,
  experience: EXPERIENCE,
  projects: PROJECTS,
  education: EDUCATION,
  internship: INTERNSHIP_VERIFIED,
  certifications: CERTIFICATIONS,
  languages: LANGUAGES,
  workflow: ENGINEERING_WORKFLOW,
  additionalProjects: CV_ADDITIONAL_PROJECTS,
  hiring: HIRING_FAQ,
});

/** Stopwords excluded from lexical project/skill scoring so filler words never distort matches. */
const STOPWORDS = new Set([
  'about', 'tell', 'what', 'which', 'where', 'when', 'does', 'have', 'has',
  'his', 'her', 'the', 'and', 'for', 'with', 'from', 'that', 'this', 'can',
  'you', 'your', 'are', 'was', 'were', 'qoid', 'rifat', 'nara', 'yang', 'apa',
  'saja', 'bisa', 'punya', 'ada', 'dari', 'untuk', 'dengan', 'tentang',
  'bagaimana', 'gimana', 'berapa', 'siapa', 'mana', 'dia', 'nya', 'ini', 'itu',
  'adalah', 'pernah', 'dibuat', 'buat', 'pakai', 'menggunakan', 'tolong',
  'jelaskan', 'ceritakan', 'kasih', 'tahu', 'dong', 'nih', 'sih', 'gak', 'nggak',
]);

/** Natural-language aliases → canonical project slug (includes CV project AUREX). */
const PROJECT_ALIASES = Object.freeze({
  'facial-expression-recognition': [
    'fer', 'fer-2013', 'fer2013', 'vgg16', 'se-block', 'ekspresi',
    'ekspresi wajah', 'skripsi', 'thesis', 'huggingface', 'gradio',
  ],
  'agent-status': [
    'agent status', 'agent_status', 'observability', 'mcp',
    'model context protocol', 'coding agents',
  ],
  cashflow: [
    'cashflow', 'cash flow', 'struk', 'receipt', 'gmail api',
    'vertex ai', 'keuangan', 'expense',
  ],
  payrollpro: [
    'payrollpro', 'payroll pro', 'payroll', 'gaji', 'penggajian',
    'bpjs', 'pph', 'pph 21', 'absensi', 'payslip', 'maqna',
  ],
  'explore-bali': [
    'explore bali', 'bali', 'wisata', 'tourism', 'peta wisata',
  ],
  'superfood-ofd-scraper': [
    'superfood', 'ofd', 'scraper', 'scraping', 'gofood',
    'grabfood', 'shopeefood', '4-tier', 'four-tier',
  ],
  'sumenep-buku-kerja': [
    'sumenep buku kerja', 'sumenepbukukerja', 'buku kerja', 'umkm',
    'convex', 'kasir', 'pembukuan', 'katalog', 'freebuff',
  ],
  aurex: [
    'aurex', 'mediapipe', 'facelandmarker', 'face attendance', 'absensi wajah',
  ],
});

/** Common abbreviations / tech aliases → canonical skill or workflow token. */
const TECH_ALIASES = Object.freeze({
  ts: 'TypeScript',
  typescript: 'TypeScript',
  js: 'JavaScript',
  javascript: 'JavaScript',
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  reactjs: 'React',
  'react.js': 'React',
  vuejs: 'Vue.js',
  'vue.js': 'Vue.js',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  supabase: 'PostgreSQL',
  tf: 'TensorFlow',
  tensorflow: 'TensorFlow',
  opencv: 'OpenCV',
  convex: 'Convex',
  turso: 'Turso',
  libsql: 'Turso',
  phpunit: 'PHPUnit',
  pytest: 'Pytest',
  playwright: 'Playwright',
  vitest: 'Vitest',
  mediapipe: 'MediaPipe',
  gemini: 'Gemini API',
});

/**
 * Render the full knowledge base as compact, deterministic text.
 *
 * @param {object} [opts]
 * @param {number} [opts.maxProjects] cap to keep the prompt inside the token budget
 * @returns {string}
 */
export function renderKnowledgeForPrompt(opts = {}) {
  const { maxProjects = PROJECTS.length } = opts;
  const lines = [];

  lines.push('## PROFILE');
  lines.push(`Name: ${PROFILE.name}`);
  lines.push(`Role: ${PROFILE.role}`);
  lines.push(`Tagline: ${PROFILE.tagline}`);
  lines.push(`Location: ${PROFILE.location}`);
  lines.push(`Status: ${PROFILE.status}`);

  lines.push('');
  lines.push('## CONTACT (public)');
  lines.push(`Email: ${PUBLIC_CONTACT.email}`);
  lines.push(`Phone: ${PUBLIC_CONTACT.phone}`);
  lines.push(`Location: ${PUBLIC_CONTACT.location}`);
  lines.push(`CV: ${SITE_ORIGIN}${PUBLIC_CONTACT.resumePath}`);

  lines.push('');
  lines.push('## SKILLS');
  for (const s of SKILLS) {
    const yrs = s.years != null ? `, ${s.years}y` : '';
    lines.push(`- ${s.name} (${s.category}${yrs})`);
  }

  lines.push('');
  lines.push('## EXPERIENCE');
  for (const e of [...EXPERIENCE].reverse()) {
    const org = e.organization ? ` — ${e.organization}` : '';
    const desc = e.description ? `: ${e.description}` : '';
    lines.push(`- ${e.year}: ${e.title}${org}${desc}`);
  }

  lines.push('');
  lines.push('## PROJECTS');
  for (const p of PROJECTS.slice(0, maxProjects)) {
    lines.push(`### ${p.title} (${p.slug})`);
    lines.push(`Category: ${p.category}`);
    if (p.year) lines.push(`Year: ${p.year}`);
    if (p.role) lines.push(`Role: ${p.role}`);
    if (p.description) lines.push(`Summary: ${p.description}`);
    if (p.technologies.length) lines.push(`Stack: ${p.technologies.join(', ')}`);
    if (p.impact.length) lines.push(`Impact: ${p.impact.join(' | ')}`);
    if (p.githubUrl) lines.push(`Source: ${p.githubUrl}`);
    if (p.demoUrl) lines.push(`Demo: ${p.demoUrl}`);
    lines.push(`Case Study: ${p.caseStudyUrl}`);
    if (p.isPlaceholder) lines.push('Note: upcoming project, no details published yet.');
  }

  return lines.join('\n');
}

/** Every searchable token, used by the deterministic topic gate. */
export const VOCABULARY = Object.freeze(
  [
    ...Object.values(PROFILE).filter((v) => typeof v === 'string'),
    PUBLIC_CONTACT.email,
    PUBLIC_CONTACT.location,
    ...SKILLS.map((s) => s.name),
    ...SKILLS.map((s) => s.category),
    ...EXPERIENCE.map((e) => e.title),
    ...EXPERIENCE.map((e) => e.organization).filter(Boolean),
    ...PROJECTS.map((p) => p.title),
    ...PROJECTS.map((p) => p.slug),
    ...PROJECTS.map((p) => p.category),
    ...PROJECTS.flatMap((p) => p.technologies),
    // Verified CV facts, aliases, hiring & approved fun-fact keywords
    EDUCATION.university.institution,
    EDUCATION.university.degree,
    EDUCATION.highSchool.institution,
    'utm', 'trunojoyo', 'sumenep', 'bangkalan', 'ipk', 'gpa', 'yudisium', 'skripsi', 'remush',
    INTERNSHIP_VERIFIED.company,
    INTERNSHIP_VERIFIED.role,
    'maqna', 'magang', 'internship',
    ...CERTIFICATIONS,
    ...LANGUAGES,
    'cisco', 'ccna', 'revou', 'teap',
    ...ENGINEERING_WORKFLOW.databasesExtra,
    ...ENGINEERING_WORKFLOW.aiExtra,
    ...ENGINEERING_WORKFLOW.aiCodingTools,
    ...ENGINEERING_WORKFLOW.testingAndCi,
    ...CV_ADDITIONAL_PROJECTS.flatMap((p) => [p.slug, p.title, ...p.stack]),
    ...HIRING_FAQ.targetRoles,
    'remote', 'hybrid', 'relokasi', 'relocate', 'onsite', 'fulltime', 'contract',
    ...Object.values(PROJECT_ALIASES).flat(),
    ...Object.keys(TECH_ALIASES),
    'pacar', 'davina', 'karamoy', 'cupi', 'cupita', 'taken', 'jomblo',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
);

/**
 * Check whether flat text contains a phrase on word boundaries.
 * @param {string} flat space-padded normalized lowercase string
 * @param {string} phrase
 */
function hasPhrase(flat, phrase) {
  const clean = phrase.toLowerCase().replace(/[^a-z0-9\s+#.-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return false;
  return flat.includes(` ${clean} `);
}

/**
 * Find project slugs explicitly referenced by title, slug, or alias.
 * @param {string} flat
 * @returns {{ portfolioSlugs: string[], additionalSlugs: string[] }}
 */
function findExplicitProjects(flat) {
  /** @type {Set<string>} */
  const portfolioSlugs = new Set();
  /** @type {Set<string>} */
  const additionalSlugs = new Set();

  for (const p of PROJECTS) {
    if (hasPhrase(flat, p.slug) || hasPhrase(flat, p.slug.replace(/-/g, ' ')) || hasPhrase(flat, p.title)) {
      portfolioSlugs.add(p.slug);
    }
  }
  for (const [slug, aliases] of Object.entries(PROJECT_ALIASES)) {
    if (aliases.some((a) => hasPhrase(flat, a))) {
      if (PROJECTS.some((p) => p.slug === slug)) {
        portfolioSlugs.add(slug);
      } else if (CV_ADDITIONAL_PROJECTS.some((p) => p.slug === slug)) {
        additionalSlugs.add(slug);
      }
    }
  }

  return { portfolioSlugs: [...portfolioSlugs], additionalSlugs: [...additionalSlugs] };
}

/**
 * Deterministic relevance scoring — FR-KB-002.
 *
 * Uses alias resolution + stopword filtering so project/skill scoring is not
 * distorted by generic words ("about", "qoid", "yang", "apa"). Distinguishes
 * specific project matches (`deepDive: true`) from broad overview questions.
 *
 * @param {string} question
 * @returns {{
 *   projects: typeof PROJECTS,
 *   additionalProjects: typeof CV_ADDITIONAL_PROJECTS,
 *   skills: typeof SKILLS,
 *   experience: typeof EXPERIENCE,
 *   focused: boolean,
 *   deepDive: boolean,
 *   intent: ReturnType<typeof detectIntent>,
 * }}
 */
export function selectContext(question) {
  const raw = String(question || '').toLowerCase();
  const rawWords = raw
    .split(/[^a-z0-9+#.-]+/i)
    .map((w) => w.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((w) => w.length > 1);
  const flat = ` ${rawWords.join(' ')} `;
  const intent = detectIntent(question);

  const words = rawWords.filter((w) => w.length > 2 && !STOPWORDS.has(w));
  const aliasMatchedTechs = new Set(
    rawWords
      .map((w) => TECH_ALIASES[w])
      .filter(Boolean)
      .map((name) => name.toLowerCase())
  );
  const { portfolioSlugs, additionalSlugs } = findExplicitProjects(flat);

  /** @param {string} haystack */
  const score = (haystack) => {
    const h = haystack.toLowerCase();
    let n = 0;
    for (const w of words) if (h.includes(w)) n++;
    return n;
  };

  const scoredProjects = PROJECTS.map((p) => {
    let s = score([p.title, p.slug, p.category, p.description, p.technologies.join(' '), p.architectureSummary].filter(Boolean).join(' '));
    if (portfolioSlugs.includes(p.slug)) s += 5;
    return { p, s };
  });

  const scoredSkills = SKILLS.map((k) => {
    let s = score(`${k.name} ${k.category}`);
    if (aliasMatchedTechs.has(k.name.toLowerCase())) s += 4;
    return { k, s };
  });

  const scoredExp = EXPERIENCE.map((e) => ({
    e,
    s: score([e.title, e.organization, e.description, e.details, e.technologies.join(' ')].filter(Boolean).join(' ')),
  }));

  const matchedAdditional = CV_ADDITIONAL_PROJECTS.filter((p) => additionalSlugs.includes(p.slug));

  const best = Math.max(
    ...scoredProjects.map((x) => x.s),
    ...scoredSkills.map((x) => x.s),
    ...scoredExp.map((x) => x.s),
    matchedAdditional.length ? 5 : 0,
    0
  );

  // No lexical overlap at all: fall back to compact overview rather than
  // shipping the whole dataset.
  if (best === 0 && !intent.projects) {
    return {
      projects: [],
      additionalProjects: [],
      skills: [],
      experience: [],
      focused: false,
      deepDive: false,
      intent,
    };
  }

  const top = (arr, key, limit) =>
    arr
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, limit)
      .map((x) => x[key]);

  let matchedProjects = portfolioSlugs.length
    ? PROJECTS.filter((p) => portfolioSlugs.includes(p.slug) && !p.isPlaceholder).slice(0, 2)
    : top(scoredProjects, 'p', 3);

  // Placeholder entries ("coming soon") must never be the only project facts
  // shown.
  if (matchedProjects.length && matchedProjects.every((p) => p.isPlaceholder)) {
    matchedProjects = PROJECTS.filter((p) => !p.isPlaceholder).slice(0, 3);
  }

  // A general "what projects has Qoid built?" query still returns real projects
  // in sel.projects (contract tested by knowledge.test.js), while keeping
  // deepDive=false so the renderer emits the Tier 1 overview of all 7 projects.
  if (!matchedProjects.length && intent.projects && !matchedAdditional.length) {
    matchedProjects = PROJECTS.filter((p) => !p.isPlaceholder).slice(0, 3);
  }

  const deepDive =
    portfolioSlugs.length > 0 ||
    matchedAdditional.length > 0 ||
    scoredProjects.some((x) => x.s >= 2 && !x.p.isPlaceholder);

  return {
    projects: matchedProjects,
    additionalProjects: matchedAdditional,
    skills: top(scoredSkills, 'k', 8),
    experience: top(scoredExp, 'e', 3),
    focused: best > 0 || matchedProjects.length > 0,
    deepDive,
    intent,
  };
}

/**
 * Intent buckets — deterministic keyword matching, zero model calls.
 */
const INTENT_KEYWORDS = Object.freeze({
  contact: [
    'contact', 'kontak', 'hubung', 'hubungi', 'email', 'phone', 'telepon',
    'wa', 'whatsapp', 'reach', 'linkedin', 'github', 'collaborate', 'kolaborasi',
    'cv', 'resume',
  ],
  skills: [
    'skill', 'skills', 'keahlian', 'kemampuan', 'tech', 'technology', 'technologies',
    'teknologi', 'stack', 'tools', 'framework', 'expertise', 'menguasai', 'mampu',
    'testing', 'phpunit', 'pytest', 'vitest', 'playwright', 'ai tools',
    'codex', 'claude code', 'opencode',
  ],
  experience: [
    'experience', 'pengalaman', 'career', 'karier', 'journey', 'timeline', 'riwayat',
    'kerja', 'worked', 'work', 'job', 'posisi', 'role', 'peran', 'magang',
    'internship', 'intern', 'kerja praktek', 'maqna',
  ],
  projects: [
    'project', 'projects', 'proyek', 'portfolio', 'portofolio', 'built', 'membuat',
    'karya', 'showcase', 'case study', 'studi kasus', 'demo', 'arsitektur',
    'architecture', 'keamanan', 'security', 'fitur', 'feature', 'repo',
    'repository', 'repositories',
  ],
  profile: [
    'who', 'siapa', 'about', 'tentang', 'profile', 'profil', 'bio', 'background',
    'latar', 'summary', 'ringkasan', 'qoid',
  ],
  education: [
    'education', 'pendidikan', 'kuliah', 'kampus', 'universitas', 'jurusan',
    'ipk', 'gpa', 'lulus', 'lulusan', 'yudisium', 'skripsi', 'thesis', 'utm',
    'trunojoyo', 'sma', 'sman', 'remush', 'organisasi', 'sks', 'ijazah',
  ],
  certifications: [
    'certification', 'certifications', 'certificate', 'sertifikat', 'sertifikasi',
    'cisco', 'ccna', 'ethical hacker', 'revou', 'kursus', 'pelatihan', 'webinar',
    'bahasa', 'language', 'languages', 'english', 'inggris', 'teap',
  ],
  hiring: [
    'hire', 'hiring', 'recruit', 'recruiter', 'rekrut', 'rekruter', 'hr',
    'remote', 'hybrid', 'onsite', 'on-site', 'relokasi', 'relocate', 'domisili',
    'lokasi', 'location', 'available', 'availability', 'siap kerja', 'lowongan',
    'fulltime', 'full-time', 'contract', 'kontrak', 'freelance', 'open to work',
    'sumenep',
  ],
  fun: [
    'pacar', 'girlfriend', 'pasangan', 'taken', 'jomblo', 'single', 'status hubungan',
    'davina', 'karamoy', 'cupi', 'cupita', 'fun fact', 'fun facts', 'fakta unik',
    'hobi', 'hobby', 'dark mode', 'light mode', 'vibe coding', 'touch grass',
    'healing', 'fotografi', 'photography', 'kepribadian',
  ],
});

const ID_PREFIX = /^(me|mem|men|meng|meny|ber|ter|di|ke|pe|per)ng?/;
const ID_SUFFIX = /(nya|kan|lah|kah|an|i)$/;

/**
 * @param {string} word
 * @returns {string[]} the word plus its Indonesian stem candidates
 */
function stemVariants(word) {
  const out = new Set([word]);
  const stripped = word.replace(ID_PREFIX, '');
  if (stripped.length >= 3) out.add(stripped);
  for (const base of [...out]) {
    const noSuffix = base.replace(ID_SUFFIX, '');
    if (noSuffix.length >= 3) out.add(noSuffix);
  }
  return [...out];
}

/**
 * Which sections a question can be answered from.
 *
 * @param {string} question
 * @returns {{
 *   contact: boolean,
 *   skills: boolean,
 *   experience: boolean,
 *   projects: boolean,
 *   profile: boolean,
 *   education: boolean,
 *   certifications: boolean,
 *   hiring: boolean,
 *   fun: boolean,
 * }}
 */
export function detectIntent(question) {
  const q = String(question ?? '').toLowerCase().replace(/[^a-z0-9\s+#.-]/g, ' ');
  const words = q
    .split(/\s+/)
    .map((w) => w.replace(/^[.-]+|[.-]+$/g, ''))
    .filter(Boolean);
  const stems = new Set(words.flatMap(stemVariants));
  const flat = ` ${words.join(' ')} `;

  const { portfolioSlugs, additionalSlugs } = findExplicitProjects(flat);
  const namedProject = portfolioSlugs.length > 0 || additionalSlugs.length > 0;
  const namedTech =
    SKILLS.some((s) => s.name.length > 2 && hasPhrase(flat, s.name)) ||
    words.some((w) => Boolean(TECH_ALIASES[w]));

  /** @param {keyof typeof INTENT_KEYWORDS} bucket */
  const hit = (bucket) =>
    INTENT_KEYWORDS[bucket].some((k) =>
      k.includes(' ') ? flat.includes(` ${k} `) : stems.has(k) || stems.has(k.replace(/s$/, ''))
    );

  const contact = hit('contact');
  const skills = hit('skills') || namedTech;
  const experience = hit('experience');
  const projects = hit('projects') || namedProject;
  const profile = hit('profile');
  const education = hit('education');
  const certifications = hit('certifications');
  const hiring = hit('hiring');
  const fun = hit('fun');

  if (!contact && !skills && !experience && !projects && !profile && !education && !certifications && !hiring && !fun) {
    return {
      contact: true,
      skills: false,
      experience: false,
      projects: false,
      profile: true,
      education: false,
      certifications: false,
      hiring: false,
      fun: false,
    };
  }

  return { contact, skills, experience, projects, profile, education, certifications, hiring, fun };
}

/** Group all 23 skills by category in 1 compact line per category. */
function renderGroupedSkills() {
  /** @type {Map<string, string[]>} */
  const grouped = new Map();
  for (const s of SKILLS) {
    const label = `${s.name}${s.years != null ? ` (${s.years}y)` : ''}`;
    if (!grouped.has(s.category)) grouped.set(s.category, []);
    grouped.get(s.category)?.push(label);
  }
  const lines = [];
  for (const [category, items] of grouped.entries()) {
    lines.push(`- ${category}: ${items.join(', ')}`);
  }
  lines.push(`- Extra Databases & AI/APIs (CV): ${ENGINEERING_WORKFLOW.databasesExtra.join(', ')}, ${ENGINEERING_WORKFLOW.aiExtra.join(', ')}`);
  lines.push(`- Testing & CI: ${ENGINEERING_WORKFLOW.testingAndCi.join(', ')}`);
  lines.push(`- AI-Assisted Workflow: ${ENGINEERING_WORKFLOW.summary}`);
  return lines;
}

/**
 * Render only what the question needs, inside the input budget.
 *
 * - Skills: grouped compactly so ALL 23 skills + CV workflow fit without slicing.
 * - Experience: reverse-chronological with descriptions + verified internship.
 * - Projects: 2-tier — Tier 1 lists all 7 projects + AUREX on broad queries;
 *   Tier 2 emits technical deep-dive (architecture, metrics, challenges, demo,
 *   caseStudyUrl) for the top 1-2 matched projects.
 * - Fun Facts: STRICTLY isolated to `intent.fun === true` — never injected on
 *   recruiter/technical questions.
 *
 * @param {object} [opts]
 * @param {string} [opts.question] visitor question used for context selection
 * @param {number} [opts.maxChars] hard ceiling, default 3800 (~950 tokens)
 * @returns {string}
 */
/** @param {string | null} s @param {number} max */
function clip(s, max) {
  if (!s) return '';
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

export function renderContextForPrompt(opts = {}) {
  const { question = '', maxChars = 3800 } = opts;
  const sel = selectContext(question);
  const intent = sel.intent ?? detectIntent(question);

  const activeSections =
    Number(intent.skills) +
    Number(intent.experience) +
    Number(intent.projects) +
    Number(intent.education) +
    Number(intent.certifications) +
    Number(intent.hiring) +
    Number(intent.fun);
  const compactMode = activeSections >= 2;

  const lines = [];
  lines.push('## PROFILE');
  lines.push(`${PROFILE.name} — ${PROFILE.role} (${PROFILE.location})`);
  lines.push(`Status: ${PROFILE.status} | Tagline: ${PROFILE.tagline}`);

  if (intent.contact || intent.profile || intent.hiring) {
    lines.push(`Email: ${PUBLIC_CONTACT.email} | Phone: ${PUBLIC_CONTACT.phone} | CV: ${HIRING_FAQ.nextSteps.cv}`);
  }

  if (intent.profile && !intent.skills) {
    lines.push(`Core stack: ${SKILLS.slice(0, 8).map((s) => s.name).join(', ')}`);
  }

  if (intent.skills) {
    lines.push('');
    lines.push('## SKILLS');
    if (sel.skills.length) {
      lines.push(`Matched: ${sel.skills.map((s) => `${s.name} (${s.category}${s.years != null ? `, ${s.years}y` : ''})`).join('; ')}`);
    }
    lines.push(...renderGroupedSkills());
  }

  if (intent.experience) {
    lines.push('');
    lines.push('## EXPERIENCE');
    lines.push(
      `- Verified Internship (${INTERNSHIP_VERIFIED.period}): ${INTERNSHIP_VERIFIED.role} at ${INTERNSHIP_VERIFIED.company} (${INTERNSHIP_VERIFIED.location}). ${INTERNSHIP_VERIFIED.highlights}`
    );
    for (const e of [...EXPERIENCE].reverse()) {
      const org = e.organization ? ` — ${e.organization}` : '';
      const tech = e.technologies.length ? ` [${e.technologies.slice(0, 4).join(', ')}]` : '';
      const desc = e.description ? `: ${clip(e.description, compactMode ? 105 : 155)}` : '';
      lines.push(`- ${e.year}: ${e.title}${org}${desc}${tech}`);
    }
  }

  if (intent.projects) {
    const realProjects = PROJECTS.filter((p) => !p.isPlaceholder);
    lines.push('');
    lines.push('## RELEVANT PROJECTS');

    if (sel.deepDive) {
      const deepPool = sel.projects.filter((p) => !p.isPlaceholder).slice(0, compactMode ? 1 : 2);
      for (const p of deepPool) {
        lines.push(`### ${p.title}${p.year ? ` (${p.year})` : ''}`);
        lines.push(`Category: ${p.category}${p.role ? ` | Role: ${p.role}` : ''}`);
        if (p.description) lines.push(`Summary: ${clip(p.description, compactMode ? 160 : 240)}`);
        if (p.technologies.length) lines.push(`Stack: ${p.technologies.slice(0, compactMode ? 8 : 14).join(', ')}`);
        if (p.metrics.length) lines.push(`Metrics: ${p.metrics.join(' | ')}`);
        if (p.architectureSummary) lines.push(`Architecture: ${clip(p.architectureSummary, compactMode ? 220 : 340)}`);
        if (p.impact.length) lines.push(`Impact: ${p.impact.slice(0, compactMode ? 2 : 3).join(' | ')}`);
        if (!compactMode && p.features.length && !p.architectureSummary) {
          lines.push(`Features: ${p.features.slice(0, 4).join(' | ')}`);
        }
        if (!compactMode && p.challenges) lines.push(`Challenges: ${clip(p.challenges, 260)}`);
        if (!compactMode && p.lessons.length) lines.push(`Lessons: ${p.lessons.join(' | ')}`);
        if (p.demoUrl) lines.push(`Demo: ${p.demoUrl}`);
        if (p.githubUrl) lines.push(`Source: ${p.githubUrl}`);
        lines.push(`Case Study: ${p.caseStudyUrl}`);
      }
      for (const ap of sel.additionalProjects) {
        lines.push(`### ${ap.title}`);
        lines.push(`Category: ${ap.category} | Stack: ${ap.stack.join(', ')}`);
        lines.push(`Summary: ${ap.summary}`);
        lines.push(`Source: ${ap.githubUrl}`);
      }
    } else {
      // Tier 1: compact 1-line overview of ALL 7 portfolio projects + CV project AUREX
      for (const p of realProjects) {
        const shortDesc = clip(p.description, compactMode ? 80 : 105);
        const link = p.demoUrl ? `Demo: ${p.demoUrl}` : `Case Study: ${p.caseStudyUrl}`;
        lines.push(`- ${p.title} (${p.year ?? 'n/a'} | ${p.technologies.slice(0, 4).join(', ')}): ${shortDesc} ${link}`);
      }
      for (const ap of CV_ADDITIONAL_PROJECTS) {
        lines.push(`- ${ap.title} (${ap.stack.join(', ')}): ${clip(ap.summary, 110)}`);
      }
    }
  }

  if (intent.education) {
    const u = EDUCATION.university;
    const hs = EDUCATION.highSchool;
    lines.push('');
    lines.push('## EDUCATION');
    lines.push(`- ${u.degree}, ${u.institution} (${u.period}) | GPA: ${u.gpa} | Status: ${u.status}`);
    lines.push(`- Thesis: ${u.thesis}`);
    if (!compactMode) lines.push(`- Highlights: ${u.highlights}`);
    lines.push(`- High School: ${hs.institution} (${hs.major}, ${hs.period}) | Leadership: Vice Chair Remush SMAN 1 Sumenep`);
  }

  if (intent.certifications) {
    lines.push('');
    lines.push('## CERTIFICATIONS');
    for (const c of CERTIFICATIONS) {
      lines.push(`- ${c}`);
    }
    lines.push(`- Languages: ${LANGUAGES.join(' | ')}`);
  }

  if (intent.hiring) {
    lines.push('');
    lines.push('## HIRING');
    lines.push(`- Roles: ${HIRING_FAQ.targetRoles.join(', ')} (${HIRING_FAQ.employmentTypes})`);
    lines.push(`- Work Modes & Relocation: ${HIRING_FAQ.workModes}. Base: Sumenep, East Java (WIB) — open to relocating outside Sumenep.`);
    if (!compactMode) lines.push(`- Strengths: ${HIRING_FAQ.strengths}`);
    lines.push(`- Links: CV ${HIRING_FAQ.nextSteps.cv} | WhatsApp ${HIRING_FAQ.nextSteps.whatsapp} | GitHub ${HIRING_FAQ.nextSteps.github}`);
  }

  // STRICT ISOLATION: FUN FACTS are ONLY emitted when the visitor explicitly
  // asks a fun/personal-vibe question. Never injected on recruiter/tech queries.
  if (intent.fun) {
    lines.push('');
    lines.push('## FUN FACTS');
    lines.push(`- Relationship Status: ${FUN_FACTS.relationshipStatus}`);
    lines.push(`- Davina Karamoy vs Cupi Cupita: ${FUN_FACTS.davinaVsCupi}`);
    for (const vibe of FUN_FACTS.devPersonality) {
      lines.push(`- Dev Vibe: ${vibe}`);
    }
    lines.push(`- Style Note: ${FUN_FACTS.genZStyleHint}`);
  }

  let text = lines.join('\n');
  if (text.length > maxChars) text = text.slice(0, maxChars - 1) + '…';
  return text;
}

/**
 * Fingerprint of every fact NARA may state. Part of the response cache key, so
 * editing data.js / projects-data.js / cv-facts.js retires cached answers
 * automatically without a manual Redis purge.
 *
 * @returns {string} 8 hex chars
 */
export function knowledgeFingerprint() {
  const material = JSON.stringify({
    profile: PROFILE,
    contact: PUBLIC_CONTACT,
    skills: SKILLS.map((s) => [s.name, s.category, s.years]),
    experience: EXPERIENCE.map((e) => [e.year, e.title, e.organization, e.description]),
    projects: PROJECTS.map((p) => [
      p.slug, p.title, p.category, p.year, p.description, p.technologies,
      p.impact, p.demoUrl, p.architectureSummary, p.metrics,
    ]),
    education: EDUCATION,
    internship: INTERNSHIP_VERIFIED,
    certifications: CERTIFICATIONS,
    languages: LANGUAGES,
    workflow: ENGINEERING_WORKFLOW,
    additionalProjects: CV_ADDITIONAL_PROJECTS,
    hiring: HIRING_FAQ,
    funFacts: FUN_FACTS,
  });
  let h = 0x811c9dc5;
  for (let i = 0; i < material.length; i += 1) {
    h ^= material.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
