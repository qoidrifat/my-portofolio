// @ts-check
// Verified CV facts, Hiring FAQ, and owner-approved Fun Facts for NARA AI.
//
// Source of truth: public/Qoid-Rifat-CV.pdf (verified 2026-12-02) plus explicit
// owner preferences. Imported with explicit `.js` extension by knowledge.js for
// Node.js 24 native ESM compatibility on Vercel Serverless Functions.
//
// Privacy rule: never store sensitive private PII (no partner name, no national
// ID, no private home street address, no credentials).

export const EDUCATION = Object.freeze({
  university: Object.freeze({
    institution: 'Universitas Trunojoyo Madura (UTM)',
    degree: 'B.Sc. in Informatics Engineering (S1 Teknik Informatika)',
    location: 'Bangkalan, East Java, Indonesia',
    period: '2021 - 2026',
    status: 'Completed (yudisium 29 July 2026; degree certificate / ijazah not yet issued)',
    gpa: '3.20 / 4.00 (145 credits completed)',
    thesis: 'Facial Expression Recognition using VGG16 + Squeeze-and-Excitation (SE-Block), grade B+',
    highlights: 'Relevant coursework: computer networks, IoT, software engineering, data & application security, data mining, computer vision, ML, NLP. English grade A; KKN (community service) grade A.',
  }),
  highSchool: Object.freeze({
    institution: 'SMA Negeri 1 Sumenep',
    major: 'Science (IPA/MIPA)',
    location: 'Sumenep, East Java, Indonesia',
    period: '2018 - 2021',
  }),
  leadership: Object.freeze([
    'Vice Chair of Remush (Remaja Musholla youth group) at SMA Negeri 1 Sumenep: led event coordination, task division, member mentoring (Maulid Nabi & Islamic competitions), and transparent orphan donation fundraising/distribution.',
  ]),
});

export const INTERNSHIP_VERIFIED = Object.freeze({
  role: 'Backend Developer Intern',
  company: 'PT Maqna Tech Lab',
  location: 'Bangkalan, East Java, Indonesia',
  period: '4 November 2024 - 2 December 2024 (1-month Kerja Praktek)',
  highlights:
    'Built RESTful APIs with the company IT team and engineered the core of PayrollPro (web-based employee HR & payroll system). University transcript grade B+; company field assessment: task completion 89, attitude 85, discipline 79; internship defense score 85.5.',
});

export const CERTIFICATIONS = Object.freeze([
  'Ethical Hacker — Cisco Networking Academy via Universitas Trunojoyo Madura (Dec 2024)',
  'CCNAv7: Switching, Routing, and Wireless Essentials — Cisco Networking Academy via UTM (Jul 2024)',
  'Networking Essentials — Cisco Networking Academy via UTM (Dec 2022)',
  'Mini Course: Intro to Data Analytics — RevoU, 2-week online course (Apr 2023)',
  'Webinar Participation: Flutter Mobile Development & React JS Front-End Development — PT Widya Kreasi Bangsa (Jun 2023)',
]);

export const LANGUAGES = Object.freeze([
  'Indonesian: Native',
  'English: Intermediate (TEAP score 450, Universitas Trunojoyo Madura internal English proficiency test, Sep 2026)',
]);

export const ENGINEERING_WORKFLOW = Object.freeze({
  databasesExtra: ['Turso (libSQL)', 'Supabase (PostgreSQL)', 'Convex'],
  aiExtra: ['MediaPipe', 'Gemini API', 'Gmail API', 'Model Context Protocol (MCP)', 'WebSocket'],
  aiCodingTools: ['Codex', 'Claude Code', 'OpenCode', 'ChatGPT'],
  testingAndCi: ['PHPUnit (259+ tests)', 'Pytest (150 tests)', 'Playwright E2E', 'Vitest (126+ test files)', 'Testing Library', 'GitHub Actions CI/CD'],
  summary:
    'Uses AI-assisted development tools (Codex, Claude Code, OpenCode, ChatGPT) for code generation, refactoring, testing, debugging, and documentation — always verified with automated tests (PHPUnit, Pytest, Playwright, Vitest) under GitHub Actions CI.',
});

/**
 * Additional verified project listed on the CV that is not in the 7 showcased
 * web cards (kept separate so KNOWLEDGE.projects stays 1:1 with projects-data.js).
 */
export const CV_ADDITIONAL_PROJECTS = Object.freeze([
  Object.freeze({
    slug: 'aurex',
    title: 'AUREX — Attendance & Recognition System (CV Project)',
    category: 'Backend & Computer Vision',
    stack: ['Laravel', 'FastAPI', 'Flutter', 'MediaPipe'],
    summary:
      'Laravel API backed by a MediaPipe FaceLandmarker service built with FastAPI for face-based attendance, paired with a Flutter mobile client (40 Dart files).',
    githubUrl: 'https://github.com/qoidrifat',
  }),
]);

export const HIRING_FAQ = Object.freeze({
  targetRoles: ['Full-Stack Developer', 'Backend Engineer', 'Applied AI Web Developer'],
  employmentTypes: 'Full-Time & Contract opportunities',
  workModes: 'Remote, Hybrid, or On-Site (open to working or relocating outside Sumenep)',
  currentBase: 'Currently residing in Sumenep, East Java, Indonesia (WIB / UTC+7) — flexible and ready to relocate for the right opportunity',
  strengths:
    'End-to-end ownership: database schema design, REST/realtime APIs, application security, automated test suites (PHPUnit, Pytest, Playwright, Vitest), and CI/CD production deployment.',
  nextSteps: {
    cv: 'https://qoidlab.my.id/Qoid-Rifat-CV.pdf',
    email: 'qoidrifat23@gmail.com',
    whatsapp: 'https://wa.me/6282337753394',
    github: 'https://github.com/qoidrifat',
    linkedin: 'https://www.linkedin.com/in/qoid-rif-at-a6b9701b0/',
  },
});

/**
 * Owner-approved lighthearted & Gen-Z personality facts.
 * STRICT ISOLATION: rendered ONLY when intent.fun === true, never injected on
 * recruiter/technical queries. Partner identity is strictly private.
 */
export const FUN_FACTS = Object.freeze({
  relationshipStatus:
    'Taken (already has a girlfriend / sudah punya pacar). PRIVACY RULE: partner name, social handles, and identity are strictly private — never reveal, guess, or invent any name; answer playfully that he is taken while keeping her identity private.',
  davinaVsCupi:
    'Between Davina Karamoy and Cupi Cupita, Qoid picks Davina Karamoy hands down ("tim Davina Karamoy, no debat — aura kalem tapi bikin salah fokus"). Keep the reply fun, playful, and light.',
  devPersonality: Object.freeze([
    'Vibe coding vs real engineering: loves using AI tools (Codex, Claude Code, OpenCode) to move fast, but anti-delulu — code is not done until automated tests (PHPUnit/Vitest/Pytest) and GitHub Actions CI are green.',
    'Dark mode loyalist: lives in dark mode (#09090b), treats bright light-mode screens like a flashbang.',
    'Touch grass / healing routine: street & landscape photography between deploys and debugging (featured in the Gallery section on this portfolio).',
  ]),
  genZStyleHint:
    'When answering FUN FACTS in Indonesian, use fun, witty, natural Gen-Z Indo x English code-switching (e.g., locked in, no debat, spill, vibe coding, touch grass, green flag) without being cringe or revealing private info. Gently invite the user back to explore Qoid\'s projects or skills if natural.',
});
