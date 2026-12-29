import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Privacy-light counter: path + event only. No cookies, no ids, no file data.
export function hit(kind: 'view' | 'use' | 'door' | 'join' | 'offer', path = location.pathname) {
  try {
    const body = JSON.stringify({ kind, path });
    if (!navigator.sendBeacon?.('/api/hit', new Blob([body], { type: 'application/json' })))
      fetch('/api/hit', { method: 'POST', body, keepalive: true }).catch(() => {});
  } catch {
    /* counting must never break a tool */
  }
}

export function useHitCounter() {
  const { pathname } = useLocation();
  useEffect(() => hit('view', pathname), [pathname]);
}

// One success per page view shows the "what next" line.
type Listener = () => void;
const listeners = new Set<Listener>();
let usedOn = '';
export function markToolUsed() {
  if (usedOn !== location.pathname) hit('use');
  usedOn = location.pathname;
  listeners.forEach((l) => l());
}
export function onToolUsed(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
