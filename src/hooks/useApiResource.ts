// The single shared data-fetching hook. Replaces the three (diverged) copies of
// the fetch/retry/loading dance that used to live in the panel components.
import { useCallback, useEffect, useState } from 'react';
import { getData } from '../api/client';
import type { ApiPath } from '../api/types';
import { API_RETRY } from '../config';

export interface ApiResourceState<T> {
  data: T | null;
  loading: boolean;
  error: string;
}

export interface UseApiResourceOptions<T> {
  attempts?: number;
  delayMs?: number;
  pollMs?: number;
  // If provided, a terminal failure resolves to this value instead of surfacing
  // an error (preserves IncidentFeed's historical "swallow to empty" behavior).
  // Must be a stable reference (module constant), not an inline object.
  fallback?: T;
}

export function useApiResource<T>(
  path: ApiPath,
  options: UseApiResourceOptions<T> = {}
): ApiResourceState<T> & { reload: () => void } {
  const { attempts = API_RETRY.attempts, delayMs = API_RETRY.delayMs, pollMs, fallback } = options;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    setLoading(true);
    setError('');

    const run = (): void => {
      getData<T>(path)
        .then((result) => {
          if (cancelled) return;
          setData(result);
          setLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          if (attempt < attempts) {
            attempt++;
            timer = setTimeout(run, delayMs);
          } else if (fallback !== undefined) {
            setData(fallback);
            setLoading(false);
          } else {
            setError(messageOf(err));
            setLoading(false);
          }
        });
    };
    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [path, attempts, delayMs, fallback, reloadKey]);

  useEffect(() => {
    if (!pollMs) return;
    const id = setInterval(reload, pollMs);
    return () => clearInterval(id);
  }, [pollMs, reload]);

  return { data, loading, error, reload };
}

function messageOf(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}
