// @ts-check
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { useGithubProfile, useGithubRepos } from '@/hooks/useGithubRepos';

const wrapper = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }) => createElement(QueryClientProvider, { client }, children);
};

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('GitHub resilience against 403/429 rate limits', () => {
  it('falls back to verified profile snapshot on HTTP 403 rate limit', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    const { result } = renderHook(() => useGithubProfile(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.login).toBe('qoidrifat');
    expect(result.current.data?.publicRepos).toBeGreaterThan(0);
  });

  it('falls back to verified repos snapshot on HTTP 429 rate limit', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    const { result } = renderHook(() => useGithubRepos(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(Array.isArray(result.current.data)).toBe(true);
    expect(result.current.data.length).toBeGreaterThanOrEqual(5);
    expect(result.current.data.some((r) => r.name === 'cashflow')).toBe(true);
  });

  it('serves fresh localStorage cache without hitting network', async () => {
    const cached = {
      login: 'qoidrifat',
      name: "Qoid Rif'at",
      avatarUrl: '/profile.webp',
      bio: 'Cached bio',
      publicRepos: 99,
      followers: 10,
      following: 5,
      htmlUrl: 'https://github.com/qoidrifat',
      location: 'Surabaya',
      createdAt: '2023-02-13T00:47:50Z',
    };
    localStorage.setItem('gh-cache-v1:profile', JSON.stringify({ ts: Date.now(), data: cached }));
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useGithubProfile(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.publicRepos).toBe(99);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
