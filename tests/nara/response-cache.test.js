// @ts-check
// Phase A — response cache.
//
// The cache is the single biggest lever on provider spend, so its boundaries
// matter more than its happy path: what must NEVER be shared, and what must
// never be stored.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  cacheKey,
  normalizeQuestion,
  cacheGet,
  cacheSet,
  dedupe,
  __clearInflight,
  readCacheMetrics,
} from '@/../server/nara/response-cache';

/** A minimal in-memory stand-in for the Upstash REST API. */
function installFakeRedis() {
  const store = new Map();
  process.env.NARA_RATELIMIT_KV_REST_API_URL = 'https://fake.upstash.test';
  process.env.NARA_RATELIMIT_KV_REST_API_TOKEN = 'fake-token';
  const calls = [];
  vi.stubGlobal('fetch', async (_url, init) => {
    const args = JSON.parse(init.body);
    calls.push(args);
    const [cmd, key, value, , ex] = args;
    let result = null;
    if (cmd === 'GET') result = store.has(key) ? store.get(key) : null;
    else if (cmd === 'SET') {
      store.set(key, value);
      result = 'OK';
      if (ex) store.set(`${key}\u0000ttl`, Number(ex));
    }
    return { ok: true, json: async () => ({ result }) };
  });
  return { store, calls };
}

const base = {
  question: 'What projects has Qoid built?',
  language: /** @type {'en'} */ ('en'),
  knowledgeVersion: 'k1',
  promptVersion: 'p2',
  modelId: 'zai-org/glm-5.3-flash',
  generation: 'm=x|t=0.3|o=600|s=0',
};

beforeEach(() => {
  __clearInflight();
  for (const k of Object.keys(readCacheMetrics())) {
    // reset counters between cases
    // @ts-ignore — test-only mutation of the exported counters
    readCacheMetrics()[k] = 0;
  }
});

describe('cache key composition', () => {
  it('is deterministic for the same question', () => {
    expect(cacheKey(base)).toBe(cacheKey({ ...base }));
  });

  it('ignores differences that cannot change meaning', () => {
    const a = cacheKey({ ...base, question: '  What   projects has Qoid built?  ' });
    const b = cacheKey({ ...base, question: 'what projects has Qoid built' });
    expect(a).toBe(b);
  });

  it('keeps a different language on a different key', () => {
    expect(cacheKey({ ...base, language: 'id' })).not.toBe(cacheKey(base));
  });

  it('separates identical questions phrased in another language', () => {
    // Same meaning, different text — must not collide, the answer language differs.
    const en = cacheKey({ ...base, question: 'What projects has Qoid built?' });
    const id = cacheKey({ ...base, question: 'Apa saja project yang pernah dibuat?', language: 'id' });
    expect(en).not.toBe(id);
  });

  it('retires entries when knowledge, prompt, model, or generation changes', () => {
    const key = cacheKey(base);
    expect(cacheKey({ ...base, knowledgeVersion: 'k2' })).not.toBe(key);
    expect(cacheKey({ ...base, promptVersion: 'p3' })).not.toBe(key);
    expect(cacheKey({ ...base, modelId: 'other/model' })).not.toBe(key);
    expect(cacheKey({ ...base, generation: 'm=x|t=0.7|o=600|s=0' })).not.toBe(key);
  });

  it('never embeds the raw question in the key', () => {
    const key = cacheKey({ ...base, question: 'my email is someone@example.com' });
    expect(key).not.toContain('someone@example.com');
    expect(key).toMatch(/^nara:cache:en:[0-9a-f]{40}$/);
  });
});

describe('normalizeQuestion', () => {
  it('collapses whitespace and case only', () => {
    expect(normalizeQuestion('  Hello   World?!  ')).toBe('hello world');
  });

  it('does not merge questions with different meaning', () => {
    expect(normalizeQuestion('qoid freelance?')).not.toBe(normalizeQuestion('qoid full-time?'));
  });

  it('survives unicode input', () => {
    expect(normalizeQuestion('Apa itu NARA — asisten?')).toBe('apa itu nara — asisten');
  });
});

describe('store read/write', () => {
  it('round-trips a reply', async () => {
    installFakeRedis();
    const key = cacheKey(base);
    expect(await cacheSet(key, 'Qoid built SuperFood and Explore Bali.')).toBe(true);
    expect(await cacheGet(key)).toBe('Qoid built SuperFood and Explore Bali.');
  });

  it('misses on an unknown key', async () => {
    installFakeRedis();
    expect(await cacheGet(cacheKey(base))).toBeNull();
  });

  it('refuses to store an empty reply', async () => {
    installFakeRedis();
    expect(await cacheSet(cacheKey(base), '   ')).toBe(false);
    expect(await cacheGet(cacheKey(base))).toBeNull();
  });

  it('writes a TTL so entries cannot live forever', async () => {
    const { calls } = installFakeRedis();
    await cacheSet(cacheKey(base), 'answer');
    const setCall = calls.find((c) => c[0] === 'SET');
    expect(setCall).toBeTruthy();
    expect(setCall[3]).toBe('EX');
    expect(Number(setCall[4])).toBeGreaterThan(0);
  });

  it('treats a store error as a miss instead of throwing', async () => {
    process.env.NARA_RATELIMIT_KV_REST_API_URL = 'https://fake.upstash.test';
    process.env.NARA_RATELIMIT_KV_REST_API_TOKEN = 'fake-token';
    vi.stubGlobal('fetch', async () => ({ ok: false, status: 500, json: async () => ({}) }));
    await expect(cacheGet(cacheKey(base))).resolves.toBeNull();
    await expect(cacheSet(cacheKey(base), 'x')).resolves.toBe(false);
  });

  it('treats unconfigured storage as a miss (cache must fail open)', async () => {
    delete process.env.NARA_RATELIMIT_KV_REST_API_URL;
    delete process.env.NARA_RATELIMIT_KV_REST_API_TOKEN;
    await expect(cacheGet(cacheKey(base))).resolves.toBeNull();
  });

  it('rejects a value written by another schema version', async () => {
    const { store } = installFakeRedis();
    const key = cacheKey(base);
    store.set(key, JSON.stringify({ s: 'v0', m: 'stale answer' }));
    expect(await cacheGet(key)).toBeNull();
  });

  it('refuses a reply too large for the value cap', async () => {
    installFakeRedis();
    expect(await cacheSet(cacheKey(base), 'x'.repeat(9000))).toBe(false);
  });
});

describe('in-flight deduplication', () => {
  // R1: dedupe resolves to { result, owner } — owner is true for the caller that
  // ran the work, false for followers sharing the same provider promise (B-01).
  it('collapses concurrent identical questions into one call', async () => {
    let runs = 0;
    const work = () => new Promise((r) => setTimeout(() => { runs += 1; r('answer'); }, 20));
    const [a, b, c] = await Promise.all([dedupe('k', work), dedupe('k', work), dedupe('k', work)]);
    expect(runs).toBe(1);
    expect([a.result, b.result, c.result]).toEqual(['answer', 'answer', 'answer']);
    // Exactly one owner: the bill belongs to that request alone.
    expect([a.owner, b.owner, c.owner].filter(Boolean)).toHaveLength(1);
  });

  it('does not share results between different keys', async () => {
    const one = dedupe('k1', async () => 'first');
    const two = dedupe('k2', async () => 'second');
    const [r1, r2] = await Promise.all([one, two]);
    expect([r1.result, r2.result]).toEqual(['first', 'second']);
    expect(r1.owner).toBe(true);
    expect(r2.owner).toBe(true);
  });

  it('removes a failed run so the next attempt really retries', async () => {
    await expect(dedupe('k', async () => { throw new Error('boom'); })).rejects.toThrow('boom');
    let ran = false;
    const retry = await dedupe('k', async () => { ran = true; return 'ok'; });
    expect(retry.result).toBe('ok');
    expect(ran).toBe(true);
  });

  it('never keeps an error as a cached result', async () => {
    await expect(dedupe('k', async () => { throw new Error('provider_timeout'); })).rejects.toThrow();
    await expect(dedupe('k', async () => 'good')).resolves.toMatchObject({ result: 'good', owner: true });
  });

  it('flags ownership only for the first caller (B-01)', async () => {
    const gate = new Promise((r) => setTimeout(r, 30));
    const work = async () => { await gate; return 'shared'; };
    const owner = dedupe('k', work);
    const followers = [dedupe('k', work), dedupe('k', work)];
    const [o, f1, f2] = await Promise.all([owner, ...followers]);
    expect(o.owner).toBe(true);
    expect(f1.owner).toBe(false);
    expect(f2.owner).toBe(false);
  });
});
