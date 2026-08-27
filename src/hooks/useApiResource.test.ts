import { test, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useApiResource } from './useApiResource';
import { getData } from '../api/client';

vi.mock('../api/client');
const mockGetData = vi.mocked(getData);

beforeEach(() => {
  mockGetData.mockReset();
});

test('loads data on success', async () => {
  mockGetData.mockResolvedValue({ ok: true });
  const { result } = renderHook(() => useApiResource<{ ok: boolean }>('station'));
  expect(result.current.loading).toBe(true);
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toEqual({ ok: true });
  expect(result.current.error).toBe('');
});

test('retries the configured number of times, then surfaces the error', async () => {
  mockGetData.mockRejectedValue(new Error('boom'));
  const { result } = renderHook(() => useApiResource('station', { attempts: 2, delayMs: 1 }));
  await waitFor(() => expect(result.current.error).toBe('boom'));
  expect(mockGetData).toHaveBeenCalledTimes(3); // initial try + 2 retries
  expect(result.current.loading).toBe(false);
});

test('resolves to the fallback on terminal failure instead of erroring', async () => {
  mockGetData.mockRejectedValue(new Error('boom'));
  const fallback = { items: [] as string[] };
  const { result } = renderHook(() => useApiResource('incidents', { attempts: 1, delayMs: 1, fallback }));
  await waitFor(() => expect(result.current.data).toBe(fallback));
  expect(result.current.error).toBe('');
});

test('reload refetches', async () => {
  mockGetData.mockResolvedValue({ n: 1 });
  const { result } = renderHook(() => useApiResource<{ n: number }>('station'));
  await waitFor(() => expect(result.current.data).toEqual({ n: 1 }));
  mockGetData.mockResolvedValue({ n: 2 });
  act(() => result.current.reload());
  await waitFor(() => expect(result.current.data).toEqual({ n: 2 }));
});
