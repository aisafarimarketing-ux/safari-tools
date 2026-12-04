import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import stl from '../config/stlApps.json';

type App = { id: string; name: string; line: string; url: string };

export function appsFor(category: string): App[] {
  const by = stl.byCategory as Record<string, string[]>;
  const all = stl.apps as Record<string, Omit<App, 'id'>>;
  return (by[category] || by.default).map((id) => ({ id, ...all[id] }));
}

export function leadAppFor(path: string): string {
  return path.startsWith('/pdf/') ? stl.leadApp.pdf : stl.leadApp.default;
}

// Privacy-light counter: path + event only. No cookies, no ids, no file data.
export function hit(kind: 'view' | 'use', path = location.pathname) {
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

// One success per page view opens the optional lead panel.
type Listener = () => void;
const listeners = new Set<Listener>();
let usedOn = '';
export function markToolUsed() {
  if (usedOn === location.pathname) return;
  usedOn = location.pathname;
  hit('use');
  listeners.forEach((l) => l());
}
export function onToolUsed(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
