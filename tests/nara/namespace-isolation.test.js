// @ts-check
// R1 — Redis namespace isolation (F2/F3) and hash salt behaviour (F4).
//
// These tests read/write only the ENVIRONMENT VARIABLES that select the key
// prefix. No Redis connection is made — the store functions are fully mocked —
// so nothing here can touch a real keyspace.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const CACHE = await import('@/../server/nara/response-cache.js');

/** Import the limiter fresh so module-level state is re-read where needed. */
async function limiter() {
  return await import('@/../server/nara/rate-limiter.js');
}

beforeEach(() => {
  delete process.env.NARA_CACHE_PREFIX;
  delete process.env.NARA_RATELIMIT_PREFIX;
  delete process.env.NARA_RATELIMIT_KV_REST_API_URL;
  delete process.env.NARA_RATELIMIT_KV_REST_API_TOKEN;
});

afterEach(() => {
  delete process.env.NARA_CACHE_PREFIX;
  delete process.env.NARA_RATELIMIT_PREFIX;
});

const base = {
  question: 'What projects has Qoid built?',
  language: /** @type {'en'} */ ('en'),
  knowledgeVersion: 'k1',
  promptVersion: 'p2',
  modelId: 'm1',
  generation: 'g1',
};

describe('readKeyPrefix validation (F3)', () => {
  it('accepts the documented charset', () => {
    expect(CACHE.readKeyPrefix('nara:cache:preview', 'fb')).toBe('nara:cache:preview');
    expect(CACHE.readKeyPrefix('nara_production.v2', 'fb')).toBe('nara_production.v2');
    expect(CACHE.readKeyPrefix('a-b_c.d:e', 'fb')).toBe('a-b_c.d:e');
  });

  it('falls back on empty, whitespace, or missing values', () => {
    expect(CACHE.readKeyPrefix(undefined, 'fb')).toBe('fb');
    expect(CACHE.readKeyPrefix(null, 'fb')).toBe('fb');
    expect(CACHE.readKeyPrefix('', 'fb')).toBe('fb');
    expect(CACHE.readKeyPrefix('   ', 'fb')).toBe('fb');
  });

  it('falls back on glob metacharacters, separators, and oversized values', () => {
    expect(CACHE.readKeyPrefix('nara*prod', 'fb')).toBe('fb');       // glob star
    expect(CACHE.readKeyPrefix('nara?x', 'fb')).toBe('fb');          // glob question
    expect(CACHE.readKeyPrefix('nara[env]', 'fb')).toBe('fb');       // glob class
    expect(CACHE.readKeyPrefix('na ra', 'fb')).toBe('fb');           // whitespace
    expect(CACHE.readKeyPrefix(':leading', 'fb')).toBe('fb');
    expect(CACHE.readKeyPrefix('trailing:', 'fb')).toBe('fb');
    expect(CACHE.readKeyPrefix('double::colon', 'fb')).toBe('fb');
    expect(CACHE.readKeyPrefix('x'.repeat(65), 'fb')).toBe('fb');
    expect(CACHE.readKeyPrefix('x'.repeat(64), 'fb')).toBe('x'.repeat(64)); // boundary OK
  });

  it('never returns an empty prefix', () => {
    for (const v of ['', ' ', '///', ':::', '-', '.', ':a:b']) {
      const out = CACHE.readKeyPrefix(v, 'nara:cache');
      expect(out.length).toBeGreaterThan(0);
      expect(out).toMatch(/^[A-Za-z0-9:._-]{1,64}$/);
      expect(out.startsWith(':')).toBe(false);
      expect(out.endsWith(':')).toBe(false);
    }
  });
});

describe('cache prefix isolation (F3)', () => {
  it('defaults to nara:cache when the variable is absent', () => {
    expect(CACHE.cachePrefix()).toBe('nara:cache');
    expect(CACHE.cacheKey(base)).toMatch(/^nara:cache:en:[0-9a-f]{40}$/);
  });

  it('uses NARA_CACHE_PREFIX when valid', () => {
    process.env.NARA_CACHE_PREFIX = 'nara:cache:preview';
    expect(CACHE.cachePrefix()).toBe('nara:cache:preview');
    expect(CACHE.cacheKey(base)).toMatch(/^nara:cache:preview:en:[0-9a-f]{40}$/);
  });

  it('keeps preview and production keyspaces apart', () => {
    process.env.NARA_CACHE_PREFIX = 'nara:cache:preview';
    const preview = CACHE.cacheKey(base);
    process.env.NARA_CACHE_PREFIX = 'nara:cache:production';
    const production = CACHE.cacheKey(base);
    expect(preview).not.toBe(production);
    expect(preview.startsWith('nara:cache:preview:')).toBe(true);
    expect(production.startsWith('nara:cache:production:')).toBe(true);
  });

  it('an invalid prefix falls back to the default instead of production namespace', () => {
    process.env.NARA_CACHE_PREFIX = 'nara:cache:production*leak';
    expect(CACHE.cachePrefix()).toBe('nara:cache');
    expect(CACHE.cacheKey(base)).toMatch(/^nara:cache:en:/);
  });

  it('a prefix change never alters response semantics (same hash core)', () => {
    const withoutEnv = CACHE.cacheKey(base);
    process.env.NARA_CACHE_PREFIX = 'nara:cache:preview';
    const withEnv = CACHE.cacheKey(base);
    const tail = (k) => k.split(':').slice(-1)[0];
    // Same question + same versions → same digest under any namespace.
    expect(tail(withEnv)).toBe(tail(withoutEnv));
  });
});

describe('rate limiter prefix isolation (F2)', () => {
  it('defaults to nara', async () => {
    const { featurePrefixForTest } = await limiter();
    expect(featurePrefixForTest()).toBe('nara');
  });

  it('uses NARA_RATELIMIT_PREFIX when valid', async () => {
    process.env.NARA_RATELIMIT_PREFIX = 'nara:preview';
    const { featurePrefixForTest } = await limiter();
    expect(featurePrefixForTest()).toBe('nara:preview');
  });

  it('keeps preview and production limiter keyspaces apart', async () => {
    process.env.NARA_RATELIMIT_PREFIX = 'nara:preview';
    const { featurePrefixForTest: preview } = await limiter();
    const a = preview();
    process.env.NARA_RATELIMIT_PREFIX = 'nara:production';
    const { featurePrefixForTest: production } = await limiter();
    const b = production();
    expect(a).toBe('nara:preview');
    expect(b).toBe('nara:production');
    expect(a.startsWith('nara:preview')).toBe(true);
    expect(b.startsWith('nara:production')).toBe(true);
  });

  it('falls back on an invalid limiter prefix', async () => {
    process.env.NARA_RATELIMIT_PREFIX = 'nara:production*';
    const { featurePrefixForTest } = await limiter();
    expect(featurePrefixForTest()).toBe('nara');
  });
});

describe('hash salt compatibility (F4)', () => {
  it('hashId works without NARA_HASH_SALT (documented fallback)', async () => {
    const { hashIdForTest } = await limiter();
    const h = await hashIdForTest('203.0.113.5');
    expect(h).toMatch(/^[0-9a-f]{64}$/);
  });

  it('produces a different hash with a salt set', async () => {
    const { hashIdForTest } = await limiter();
    const bare = await hashIdForTest('203.0.113.5');
    process.env.NARA_HASH_SALT = 'test-salt-value';
    const salted = await hashIdForTest('203.0.113.5');
    expect(salted).not.toBe(bare);
    expect(salted).toMatch(/^[0-9a-f]{64}$/);
    delete process.env.NARA_HASH_SALT;
  });

  it('never exposes the salt in cache outcome logs', async () => {
    process.env.NARA_HASH_SALT = 'super-secret-salt-XYZ';
    const { cachePrefix } = CACHE;
    const lines = [];
    vi.spyOn(console, 'log').mockImplementation((...a) => lines.push(a.join(' ')));
    CACHE.logCacheOutcome({ outcome: 'provider' });
    CACHE.logAccountingFailure({ reason: 'store_http_500', reservationHeld: true });
    vi.restoreAllMocks();
    const all = lines.join('\n');
    expect(all).not.toContain('super-secret-salt-XYZ');
    expect(cachePrefix()).toBe('nara:cache'); // env untouched by logging
    delete process.env.NARA_HASH_SALT;
  });
});
