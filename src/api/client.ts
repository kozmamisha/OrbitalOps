// Generic typed fetch client. Single fetch abstraction for the whole app.
import type { ApiPath } from './types';

export async function getData<T>(path: ApiPath): Promise<T> {
  const url = '/api/' + path + '.json';
  // simulated network latency so loading states are visible
  await new Promise<void>((resolve) => setTimeout(resolve, 200 + Math.random() * 200));
  if (typeof window !== 'undefined' && window.location.search.indexOf('fail=1') !== -1) {
    throw new Error('Simulated uplink failure (remove ?fail=1 from the URL)');
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Request failed: ' + res.status);
  }
  return (await res.json()) as T;
}
