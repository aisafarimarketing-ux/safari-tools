import { useEffect, useState } from 'react';

export type Today = {
  at: string;
  rates: { date: string; perUsd: Record<string, number> } | null;
  weather: { place: string; temp: number; sky: string }[];
};

// One request per page load, shared by the home rail and the currency tool.
let once: Promise<Today> | null = null;
const load = () =>
  (once ??= fetch('/api/today').then((r) => {
    if (!r.ok || !r.headers.get('content-type')?.includes('json'))
      throw new Error('today');
    return r.json() as Promise<Today>;
  }));

export function useToday() {
  const [s, setS] = useState<{
    state: 'loading' | 'ready' | 'off';
    data?: Today;
  }>({ state: 'loading' });
  useEffect(() => {
    let live = true;
    load().then(
      (data) => live && setS({ state: 'ready', data }),
      () => live && setS({ state: 'off' })
    );
    return () => {
      live = false;
    };
  }, []);
  return s;
}
