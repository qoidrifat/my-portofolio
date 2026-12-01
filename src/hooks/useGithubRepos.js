// @ts-check
import { useQuery } from '@tanstack/react-query';
import { logError } from '@/lib/errors';

const GITHUB_USERNAME = 'qoidrifat';
const STORAGE_PREFIX = 'gh-cache-v1:';
const FRESH_CACHE_MS = 15 * 60 * 1000;      // 15 min — skip network if fresh in localStorage
const STALE_FALLBACK_MS = 24 * 60 * 60 * 1000; // 24 hr — serve stale cache on 403/429

// ── GitHub API ────────────────────────────────────────────────────────────
// Production (Vercel) routes through GET /api/github (1 aggregated request
// cached at the Vercel Edge CDN + optional server-side GITHUB_TOKEN).
// Local dev / preview falls back to direct api.github.com with localStorage
// persistence, zero retries on 403/429, and a verified fallback snapshot so
// visitors never hit an empty rate-limit error screen.

// ── Language color map ──────────────────────────────────────────────────────
const LANGUAGE_COLORS = {
  JavaScript:  '#f1e05a',
  TypeScript:  '#3178c6',
  Python:      '#3572A5',
  HTML:        '#e34c26',
  CSS:         '#563d7c',
  PHP:         '#4F5D95',
  Java:        '#b07219',
  Kotlin:      '#A97BFF',
  'C++':       '#f34b7d',
  C:           '#555555',
  'C#':        '#178600',
  Go:          '#00ADD8',
  Rust:        '#dea584',
  Swift:       '#F05138',
  Ruby:        '#701516',
  Dart:        '#00B4AB',
  Shell:       '#89e051',
  'Jupyter Notebook': '#DA5B0B',
  Vue:         '#41b883',
  SCSS:        '#c6538c',
  Less:        '#1d365d',
  Dockerfile:  '#384d54',
};

export function getLanguageColor(lang) {
  return LANGUAGE_COLORS[lang] || '#8b8b8b';
}

// ── Curated descriptions ─────────────────────────────────────────────────────
const CURATED_DESCRIPTIONS = {
  'my-portofolio':
    'Interactive full-stack developer portfolio featuring NARA AI guide, Inset-Tray Navbar, holographic Developer Pass, CLI terminal, and strict performance budgets.',
  'cashflow':
    'AI-powered personal finance platform with Vertex AI receipt scanning, Gmail API transaction extraction, and real-time budget analytics.',
  'agent_status':
    'Local-first observability and monitoring platform for AI coding agents with real-time WebSocket dashboards, token analytics, and MCP discovery.',
  'superfood-ofd-scraper':
    'Enterprise data acquisition platform for Indonesian online food delivery — four-tier scraping strategy, merchant portal integration, FastAPI + Celery + Svelte dashboard.',
  'payrollpro':
    'Modern HR, attendance & payroll management system for Indonesian companies — Laravel 12 + Vue 3 + Inertia.js, QR & mobile attendance, BPJS/PPh 21 tax engine, payslip PDFs, self-service portal.',
  'explore-bali':
    'PHP-native Bali travel & tour booking platform — 6 destinations with detail galleries, flight/hotel/bus/car search flows, tiket.com booking deep-links, and a 14-table MySQL schema. Zero framework, shared-hosting ready.',
  'sumenepbukukerja':
    'Local service directory & community marketplace for Sumenep — React 19, TypeScript, Tailwind v4 & Convex with AES-GCM-256 phone vault and opaque WhatsApp contact handoff.',
  'facial-expression-recognition-system':
    'Undergraduate thesis research on facial expression recognition (FER-2013) using VGG16 + SE-Block attention, deployed on Hugging Face Spaces.',
};

// ── Verified Fallback Snapshot (used only if live API + cache are rate-limited) ─
const FALLBACK_PROFILE = {
  login: 'qoidrifat',
  name: "Qoid Rif'at",
  avatarUrl: '/profile.webp',
  bio: 'Full-Stack Developer building useful web products with React, TypeScript, PHP, and Python. Exploring AI-powered applications and reliable software engineering.',
  publicRepos: 34,
  followers: 7,
  following: 6,
  htmlUrl: 'https://github.com/qoidrifat',
  location: 'Sumenep, East Java, Indonesia',
  createdAt: '2023-02-13T00:47:50Z',
};

const FALLBACK_REPOS = [
  {
    id: 1151714363,
    name: 'my-portofolio',
    description: CURATED_DESCRIPTIONS['my-portofolio'],
    language: 'JavaScript',
    stars: 0,
    forks: 0,
    htmlUrl: 'https://github.com/qoidrifat/my-portofolio',
    updatedAt: '2026-11-25T07:55:27Z',
    topics: ['react', 'vite', 'portfolio'],
  },
  {
    id: 1398536025,
    name: 'sumenepbukukerja',
    description: CURATED_DESCRIPTIONS['sumenepbukukerja'],
    language: 'TypeScript',
    stars: 0,
    forks: 0,
    htmlUrl: 'https://github.com/qoidrifat/sumenepbukukerja',
    updatedAt: '2026-10-11T08:49:40Z',
    topics: ['react-19', 'typescript', 'convex'],
  },
  {
    id: 1321638488,
    name: 'cashflow',
    description: CURATED_DESCRIPTIONS['cashflow'],
    language: 'TypeScript',
    stars: 0,
    forks: 0,
    htmlUrl: 'https://github.com/qoidrifat/cashflow',
    updatedAt: '2026-09-05T07:26:26Z',
    topics: ['typescript', 'vertex-ai', 'finance'],
  },
  {
    id: 1317898763,
    name: 'payrollpro',
    description: CURATED_DESCRIPTIONS['payrollpro'],
    language: 'PHP',
    stars: 0,
    forks: 0,
    htmlUrl: 'https://github.com/qoidrifat/payrollpro',
    updatedAt: '2026-07-31T05:58:16Z',
    topics: ['laravel', 'vue', 'payroll'],
  },
  {
    id: 1224704030,
    name: 'superfood-ofd-scraper',
    description: CURATED_DESCRIPTIONS['superfood-ofd-scraper'],
    language: 'Python',
    stars: 0,
    forks: 0,
    htmlUrl: 'https://github.com/qoidrifat/superfood-ofd-scraper',
    updatedAt: '2026-07-29T13:36:48Z',
    topics: ['python', 'fastapi', 'data-engineering'],
  },
  {
    id: 1301066407,
    name: 'agent_status',
    description: CURATED_DESCRIPTIONS['agent_status'],
    language: 'TypeScript',
    stars: 0,
    forks: 0,
    htmlUrl: 'https://github.com/qoidrifat/agent_status',
    updatedAt: '2026-07-15T00:54:33Z',
    topics: ['typescript', 'mcp', 'observability'],
  },
  {
    id: 1152948154,
    name: 'explore-bali',
    description: CURATED_DESCRIPTIONS['explore-bali'],
    language: 'PHP',
    stars: 0,
    forks: 0,
    htmlUrl: 'https://github.com/qoidrifat/explore-bali',
    updatedAt: '2026-02-08T17:40:31Z',
    topics: ['php', 'mysql', 'travel'],
  },
  {
    id: 1151266260,
    name: 'facial-expression-recognition-system',
    description: CURATED_DESCRIPTIONS['facial-expression-recognition-system'],
    language: 'Python',
    stars: 0,
    forks: 0,
    htmlUrl: 'https://github.com/qoidrifat/facial-expression-recognition-system',
    updatedAt: '2026-02-06T09:00:39Z',
    topics: ['deep-learning', 'vgg16', 'tensorflow'],
  },
];

// ── localStorage cache helpers ──────────────────────────────────────────────
function readCache(key, maxAgeMs) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== 'number') return null;
    if (Date.now() - parsed.ts > maxAgeMs) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    /* private browsing or quota full */
  }
}

// ── Enrich repo descriptions consistently ───────────────────────────────────
function normalizeRepos(rawRepos) {
  return rawRepos
    .filter((repo) => !repo.fork && !repo.archived)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description:
        CURATED_DESCRIPTIONS[repo.name] ||
        repo.description ||
        'No description provided.',
      language: repo.language,
      stars: repo.stars ?? repo.stargazers_count ?? 0,
      forks: repo.forks ?? repo.forks_count ?? 0,
      htmlUrl: repo.htmlUrl ?? repo.html_url,
      updatedAt: repo.updatedAt ?? repo.updated_at,
      topics: repo.topics || [],
    }));
}

// ── Single-flight Vercel /api/github proxy loader ───────────────────────────
// Only attempted in non-test browser environments. If /api/github is absent
// (e.g. local Vite dev/preview returning index.html or 404), it marks the proxy
// unavailable for the session and falls back cleanly to direct GitHub API.
/** @type {Promise<any> | null} */
let proxyPromise = null;
let proxyChecked = false;
/** @type {any} */
let proxyData = null;

function shouldTryProxy() {
  return (
    typeof window !== 'undefined' &&
    import.meta.env.MODE !== 'test' &&
    /^https?:$/.test(window.location?.protocol || '')
  );
}

async function getProxyBundle() {
  if (!shouldTryProxy()) return null;
  if (proxyChecked) return proxyData;
  if (!proxyPromise) {
    proxyPromise = (async () => {
      try {
        const res = await fetch('/api/github', {
          headers: { Accept: 'application/json' },
        });
        const ct = res.headers?.get?.('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) {
          return null;
        }
        const json = await res.json();
        if (!json?.ok || !json.profile || !Array.isArray(json.repos)) {
          return null;
        }
        const normalized = {
          ...json,
          repos: normalizeRepos(json.repos),
        };
        writeCache('profile', normalized.profile);
        writeCache('repos', normalized.repos);
        if (normalized.pushEvents != null) writeCache('events', normalized.pushEvents);
        return normalized;
      } catch {
        return null;
      } finally {
        proxyChecked = true;
      }
    })();
  }
  proxyData = await proxyPromise;
  return proxyData;
}

// ── Smart retry: never retry rate-limit (403/429) or client (4xx) responses ─
function shouldRetry(failureCount, error) {
  const status = error?.status;
  if (status === 403 || status === 429 || status === 422 || status === 404) {
    return false;
  }
  return failureCount < 1;
}

// ── Fetch profile ───────────────────────────────────────────────────────────
async function fetchProfile() {
  const fresh = readCache('profile', FRESH_CACHE_MS);
  if (fresh) return fresh;

  const proxy = await getProxyBundle();
  if (proxy?.profile) return proxy.profile;

  const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`);
  if (!res.ok) {
    logError('GitHub', 'profile request failed', { status: res.status, extra: { step: 'profile' } });
    if (res.status === 403 || res.status === 429) {
      return readCache('profile', STALE_FALLBACK_MS) || FALLBACK_PROFILE;
    }
    const err = /** @type {Error & { status?: number }} */ (
      new Error(`Failed to fetch GitHub profile (HTTP ${res.status})`)
    );
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const profile = {
    login: data.login,
    name: data.name,
    avatarUrl: data.avatar_url,
    bio: data.bio,
    publicRepos: data.public_repos,
    followers: data.followers,
    following: data.following,
    htmlUrl: data.html_url,
    location: data.location,
    createdAt: data.created_at,
  };
  writeCache('profile', profile);
  return profile;
}

// ── Fetch repos ─────────────────────────────────────────────────────────────
async function fetchRepos() {
  const fresh = readCache('repos', FRESH_CACHE_MS);
  if (fresh) return fresh;

  const proxy = await getProxyBundle();
  if (proxy?.repos) return proxy.repos;

  const res = await fetch(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=20&type=public`
  );
  if (!res.ok) {
    logError('GitHub', 'repos request failed', { status: res.status, extra: { step: 'repos' } });
    if (res.status === 403 || res.status === 429) {
      return readCache('repos', STALE_FALLBACK_MS) || FALLBACK_REPOS;
    }
    const err = /** @type {Error & { status?: number }} */ (
      new Error(`Failed to fetch GitHub repos (HTTP ${res.status})`)
    );
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const repos = normalizeRepos(data);
  writeCache('repos', repos);
  return repos;
}

// ── Search API helper ────────────────────────────────────────────────────────
// GitHub search treats `+` as a literal character, so encoding it as %2B turns
// `author:x+type:pr` into one nonsense term and the API answers 422. Use a
// real space between qualifiers and let encodeURIComponent turn it into %20.
async function fetchSearchCount(query) {
  const res = await fetch(
    `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=1`
  );
  // null, not 0: a failed lookup must render as "unavailable", not a real count.
  if (!res.ok) {
    logError('GitHub', 'search request failed', { status: res.status, extra: { step: 'search', query } });
    return null;
  }
  const data = await res.json();
  return data.total_count ?? null;
}

// ── Fetch PR count ──────────────────────────────────────────────────────────
async function fetchPRs() {
  const proxy = await getProxyBundle();
  if (proxy && 'prCount' in proxy) return proxy.prCount;
  return fetchSearchCount(`author:${GITHUB_USERNAME} type:pr`);
}

// ── Fetch issue count ───────────────────────────────────────────────────────
async function fetchIssues() {
  const proxy = await getProxyBundle();
  if (proxy && 'issueCount' in proxy) return proxy.issueCount;
  return fetchSearchCount(`author:${GITHUB_USERNAME} type:issue`);
}

// ── Fetch recent push events (proxy for contributions) ───────────────────────
async function fetchEvents() {
  const proxy = await getProxyBundle();
  if (proxy && 'pushEvents' in proxy) return proxy.pushEvents;

  const res = await fetch(
    `https://api.github.com/users/${GITHUB_USERNAME}/events?per_page=100`
  );
  if (!res.ok) {
    logError('GitHub', 'events request failed', { status: res.status, extra: { step: 'events' } });
    if (res.status === 403 || res.status === 429) {
      return readCache('events', STALE_FALLBACK_MS);
    }
    return null;
  }
  const data = await res.json();
  if (!Array.isArray(data)) return null;
  const count = data.filter((e) => e.type === 'PushEvent').length;
  writeCache('events', count);
  return count;
}

// ── Hooks ───────────────────────────────────────────────────────────────────
export function useGithubProfile() {
  return useQuery({
    queryKey: ['github-profile', GITHUB_USERNAME],
    queryFn: fetchProfile,
    staleTime: 1000 * 60 * 15,     // 15 min
    gcTime: 1000 * 60 * 60,        // 1 hr
    retry: shouldRetry,
    retryDelay: 1000,
  });
}

export function useGithubRepos() {
  return useQuery({
    queryKey: ['github-repos', GITHUB_USERNAME],
    queryFn: fetchRepos,
    staleTime: 1000 * 60 * 15,    // 15 min
    gcTime: 1000 * 60 * 60,       // 1 hr
    retry: shouldRetry,
    retryDelay: 1000,
  });
}

export function useGithubPRs() {
  return useQuery({
    queryKey: ['github-prs', GITHUB_USERNAME],
    queryFn: fetchPRs,
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 60,
    retry: shouldRetry,
    retryDelay: 1000,
  });
}

export function useGithubIssues() {
  return useQuery({
    queryKey: ['github-issues', GITHUB_USERNAME],
    queryFn: fetchIssues,
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 60,
    retry: shouldRetry,
    retryDelay: 1000,
  });
}

export function useGithubEvents() {
  return useQuery({
    queryKey: ['github-events', GITHUB_USERNAME],
    queryFn: fetchEvents,
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 60,
    retry: shouldRetry,
    retryDelay: 1000,
  });
}
