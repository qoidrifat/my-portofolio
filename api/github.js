// @ts-check
// Vercel Serverless Function — GET /api/github
// Aggregates GitHub profile, repos, PR/issue counts, and push events behind a
// single cached endpoint so visitors share Vercel Edge CDN cache (15m TTL + 1h
// SWR) instead of burning per-IP unauthenticated 60 req/hr quotas.
// Optional: set GITHUB_TOKEN in Vercel env vars to raise upstream limit to 5,000 req/hr.

export const config = { runtime: 'nodejs' };

const GITHUB_USERNAME = 'qoidrifat';
const CACHE_TTL_MS = 15 * 60 * 1000;

/** @type {{ data: any, ts: number } | null} */
let warmCache = null;

function buildHeaders() {
  /** @type {Record<string, string>} */
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'qoidlab-portfolio-api',
  };
  const token = process.env.GITHUB_TOKEN;
  if (token && token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

/** @param {string} url @param {Record<string, string>} headers */
async function safeJson(url, headers) {
  const res = await fetch(url, { headers });
  if (!res.ok) return { ok: false, status: res.status, data: null };
  const data = await res.json();
  return { ok: true, status: res.status, data };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  // Serve warm in-memory cache if still fresh.
  if (warmCache && Date.now() - warmCache.ts < CACHE_TTL_MS) {
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    return res.status(200).json(warmCache.data);
  }

  const headers = buildHeaders();
  const base = `https://api.github.com/users/${GITHUB_USERNAME}`;

  try {
    const [profileRes, reposRes, prRes, issueRes, eventsRes] = await Promise.all([
      safeJson(base, headers),
      safeJson(`${base}/repos?sort=updated&per_page=20&type=public`, headers),
      safeJson(
        `https://api.github.com/search/issues?q=${encodeURIComponent(`author:${GITHUB_USERNAME} type:pr`)}&per_page=1`,
        headers
      ),
      safeJson(
        `https://api.github.com/search/issues?q=${encodeURIComponent(`author:${GITHUB_USERNAME} type:issue`)}&per_page=1`,
        headers
      ),
      safeJson(`${base}/events?per_page=100`, headers),
    ]);

    if (!profileRes.ok || !reposRes.ok || !Array.isArray(reposRes.data)) {
      // Return warm cache on upstream rate-limit/outage if we have one.
      if (warmCache) {
        res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
        return res.status(200).json({ ...warmCache.data, stale: true });
      }
      const status = profileRes.status === 403 || reposRes.status === 403 ? 429 : 502;
      return res.status(status).json({
        ok: false,
        error: status === 429 ? 'rate_limited' : 'upstream_error',
      });
    }

    const p = profileRes.data;
    const payload = {
      ok: true,
      fetchedAt: new Date().toISOString(),
      profile: {
        login: p.login,
        name: p.name,
        avatarUrl: p.avatar_url,
        bio: p.bio,
        publicRepos: p.public_repos,
        followers: p.followers,
        following: p.following,
        htmlUrl: p.html_url,
        location: p.location,
        createdAt: p.created_at,
      },
      repos: reposRes.data
        .filter((repo) => !repo.fork && !repo.archived)
        .map((repo) => ({
          id: repo.id,
          name: repo.name,
          description: repo.description || null,
          language: repo.language,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          htmlUrl: repo.html_url,
          updatedAt: repo.updated_at,
          topics: repo.topics || [],
        })),
      prCount: prRes.ok ? (prRes.data?.total_count ?? null) : null,
      issueCount: issueRes.ok ? (issueRes.data?.total_count ?? null) : null,
      pushEvents:
        eventsRes.ok && Array.isArray(eventsRes.data)
          ? eventsRes.data.filter((e) => e.type === 'PushEvent').length
          : null,
    };

    warmCache = { data: payload, ts: Date.now() };
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    return res.status(200).json(payload);
  } catch {
    if (warmCache) {
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
      return res.status(200).json({ ...warmCache.data, stale: true });
    }
    return res.status(502).json({ ok: false, error: 'upstream_unreachable' });
  }
}
