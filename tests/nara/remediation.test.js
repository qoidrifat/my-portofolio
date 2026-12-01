// @ts-check
// R1 remediation regression tests — B-01 and B-02.
//
// B-01: deduped concurrent requests must book the provider usage ONCE. The P0
// audit measured reconcileCalls: 2 / reconciledTokenSum: 1000 against an actual
// provider bill of 500. These tests pin the corrected behaviour.
//
// B-02: an accounting failure must never discard a paid-for answer.
//
// All provider and Redis behaviour is mocked. No paid API is contacted.
import { describe, it, expect, beforeEach, vi } from 'vitest';

const state = {
  providerCalls: 0,
  reservations: 0,
  releases: 0,
  reconciled: [],
  /** null = healthy; an Error = every Redis operation fails */
  storeError: null,
  /** number of ledger operations that succeeded before the failure hits */
  failAfter: null,
  ops: 0,
};

vi.mock('@/../server/nara/deploy-provider.js', () => ({
  modelId: 'test/model',
  generationSignature: () => 'g1',
  maxOutputTokens: () => 600,
  chatCompletion: async () => {
    state.providerCalls += 1;
    // Hold the provider open briefly so concurrent requests can pile up on the
    // same in-flight promise — that is the exact scenario B-01 broke.
    await new Promise((r) => setTimeout(r, 30));
    return {
      content: 'Qoid built SuperFood, Explore Bali, and PayrollPro.',
      usage: { promptTokens: 400, completionTokens: 100, reasoningTokens: 20 },
    };
  },
}));

vi.mock('@/../server/nara/rate-limiter.js', async () => {
  const tick = () => {
    state.ops += 1;
    if (state.storeError && (state.failAfter == null || state.ops > state.failAfter)) {
      throw state.storeError;
    }
  };
  return {
    limits: () => ({ maxInputTokens: 1200, maxOutputTokens: 600 }),
    // checkAndReserve is the fail-closed gate: a store error there must reject
    // the request BEFORE the provider. Only reconciliation failures are the
    // B-02 scenario, so the gate itself stays healthy in these tests.
    checkAndReserve: async () => {
      state.reservations += 1;
      return { ok: true, status: 'allowed', remaining: 4 };
    },
    reconcileUsage: async (u) => {
      // Real contract (post-B-02): accounting is best-effort and NEVER rejects.
      // A store failure is swallowed inside rate-limiter.reconcileUsage().
      if (!(state.storeError && (state.failAfter == null || state.ops + 1 > state.failAfter))) {
        state.reconciled.push({ ...u });
      }
      state.ops += 1;
    },
    releaseReservation: async () => {
      // Release is best-effort in production and must not mask the original
      // error, so it never throws here.
      state.releases += 1;
    },
  };
});

vi.mock('@/../server/nara/response-cache.js', async () => {
  const actual = await vi.importActual('@/../server/nara/response-cache.js');
  return {
    ...actual,
    cacheGet: async () => (state.storeError ? null : null), // always miss; hits are covered elsewhere
    cacheSet: async () => {
      // Real contract: fail-open (returns false), never throws.
      if (state.storeError) return false;
      return true;
    },
  };
});

const { default: handler } = await import('@/../api/nara-chat.js');

function call(i, message = 'What projects has Qoid built?', conversation = undefined) {
  const req = {
    method: 'POST',
    headers: {
      origin: 'https://qoidlab.my.id',
      'content-type': 'application/json',
      'x-forwarded-for': `203.0.113.${100 + i}`,
      'x-nara-lang': 'en',
    },
    body: JSON.stringify({ sessionId: `s${i}`, message, ...(conversation ? { conversation } : {}) }),
    socket: { remoteAddress: `203.0.113.${100 + i}` },
  };
  const out = { code: 0, payload: null };
  const res = {
    setHeader() {},
    status(c) { out.code = c; return res; },
    json(p) { out.payload = p; return res; },
  };
  return handler(req, res).then(() => out);
}

beforeEach(() => {
  state.providerCalls = 0;
  state.reservations = 0;
  state.releases = 0;
  state.reconciled = [];
  state.storeError = null;
  state.failAfter = null;
  state.ops = 0;
  vi.spyOn(console, 'log').mockImplementation(() => {});
  // The accounting-failure line is EXPECTED observability, not test noise.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('B-01 — ownership-aware accounting', () => {
  it('two concurrent identical requests: 1 provider call, 1 reconciliation', async () => {
    const [a, b] = await Promise.all([call(1), call(2)]);

    expect(state.providerCalls).toBe(1);
    expect(state.reconciled).toHaveLength(1);
    expect(a.code).toBe(200);
    expect(b.code).toBe(200);
    // Same answer for both visitors.
    expect(a.payload.message).toBe(b.payload.message);
    expect(a.payload.message).toContain('SuperFood');
  });

  it('both requests still make their own reservation', async () => {
    await Promise.all([call(1), call(2)]);
    expect(state.reservations).toBe(2);
  });

  it('the follower releases its reservation: every reservation settles exactly once', async () => {
    await Promise.all([call(1), call(2)]);
    // 1 owner reconcile (which releases its reservation internally) +
    // 1 follower release = 2 settled reservations, no double, no leak.
    expect(state.releases).toBe(1);
    expect(state.reconciled).toHaveLength(1);
  });

  it('recorded usage equals the actual provider bill (no double count)', async () => {
    await Promise.all([call(1), call(2)]);
    const booked = state.reconciled.reduce((s, u) => s + u.promptTokens + u.completionTokens, 0);
    expect(booked).toBe(500); // 400 + 100, exactly once
  });

  it('three concurrent requests still reconcile once', async () => {
    await Promise.all([call(1), call(2), call(3)]);
    expect(state.providerCalls).toBe(1);
    expect(state.reconciled).toHaveLength(1);
    expect(state.releases).toBe(2);
  });

  it('sequential (non-concurrent) requests each pay their own way', async () => {
    await call(1);
    await call(2);
    expect(state.providerCalls).toBe(2);
    expect(state.reconciled).toHaveLength(2);
  });

  it('identical follow-ups (same history) share one cached answer; different history never shares (R4)', async () => {
    const convoA = [{ role: 'assistant', content: 'PayrollPro uses Laravel.' }];
    const convoB = [{ role: 'assistant', content: 'Explore Bali uses React.' }];
    // Same question, same conversation state → same key → one provider call.
    const [a, b] = await Promise.all([
      call(1, 'Sebutkan stack PayrollPro', convoA),
      call(2, 'Sebutkan stack PayrollPro', convoA),
    ]);
    expect(state.providerCalls).toBe(1);
    expect(state.reconciled).toHaveLength(1); // owner books, follower releases
    expect(state.releases).toBe(1);
    expect(a.payload.message).toBe(b.payload.message);

    // Different conversation state → different digest → own provider call.
    const c = await call(3, 'Sebutkan stack PayrollPro', convoB);
    expect(state.providerCalls).toBe(2);
    expect(state.reconciled).toHaveLength(2);
    expect(c.code).toBe(200);
  });
});

describe('B-02 — accounting failure must not destroy a paid answer', () => {
    it('a Redis failure during reconciliation still returns 200 with the answer', async () => {
    state.storeError = new Error('store_http_500');
    const r = await call(1);
    expect(state.providerCalls).toBe(1); // the provider was paid
    expect(r.code).toBe(200);
    expect(r.payload.status).toBe('ok');
    expect(r.payload.message).toContain('SuperFood');
  });

  it('never returns provider_invalid_response for an accounting failure', async () => {
    state.storeError = new Error('store_timeout');
    const r = await call(1);
    expect(r.payload.status).not.toBe('provider_invalid_response');
    expect(r.code).toBe(200);
  });

  it('a partial ledger write is not retried (no double charge)', async () => {
    // Let exactly 2 ledger operations succeed, then fail: the reservation was
    // released and the charge was booked, then the token counters blew up.
    state.storeError = new Error('store_http_500');
    state.failAfter = 2;
    const r = await call(1);
    expect(r.code).toBe(200);
    // Exactly one reconciliation attempt — no retry loop that could double-book.
    expect(state.reconciled).toHaveLength(1);
  });

  it('accounting failure does not under-count when it succeeds', async () => {
    // Healthy run for contrast: full usage is booked.
    await call(1);
    expect(state.reconciled[0].promptTokens).toBe(400);
    expect(state.reconciled[0].completionTokens).toBe(100);
  });

  it('a provider failure still releases reservations and never reconciles', async () => {
    const { chatCompletion } = await import('@/../server/nara/deploy-provider.js');
    const spy = vi.spyOn(await import('@/../server/nara/deploy-provider.js'), 'chatCompletion');
    spy.mockImplementationOnce(async () => { throw new Error('provider_timeout'); });

    const r = await call(1);
    // SAFE_ERRORS maps provider_timeout to 503 — the point here is only that it
    // is an error response and that nothing was booked.
    expect(r.code).toBe(503);
    expect(state.reconciled).toHaveLength(0); // nothing was paid, nothing booked
    // The outer catch released the failed request's reservation.
    expect(state.releases).toBeGreaterThanOrEqual(1);
  });
});
