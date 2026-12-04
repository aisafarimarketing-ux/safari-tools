import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import stl from '../config/stlApps.json';

export type App = { id: string; name: string; line: string; url: string; icon: string; colour: string };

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

// Category tile colours (pastels from the reference, green ones left out on purpose).
const CAT_COLOURS: Record<string, string> = {
  'image-generic': 'var(--blue)', png: 'var(--lavender)', gif: 'var(--pink)', pdf: 'var(--coral)',
  video: 'var(--magenta)', audio: 'var(--rose)', converters: 'var(--orange)', csv: 'var(--tan)',
  json: 'var(--lavender)', xml: 'var(--tan)', list: 'var(--yellow)', string: 'var(--yellow)',
  number: 'var(--orange)', time: 'var(--pink)'
};
export const catColour = (type: string) => CAT_COLOURS[type] || 'var(--yellow)';

// "Drop anything": file kind -> the tools that take it.
export const FILE_KINDS: { kind: string; test: (f: File) => boolean; tools: string[] }[] = [
  { kind: 'PDF', test: (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name),
    tools: ['pdf/compress-pdf', 'pdf/merge-pdf', 'pdf/split-pdf', 'pdf/pdf-to-png', 'pdf/rotate-pdf', 'pdf/protect-pdf'] },
  { kind: 'Image', test: (f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name),
    tools: ['image-generic/compress', 'image-generic/resize', 'image-generic/crop', 'converters/convert-to-jpg', 'converters/convert-to-webp', 'image-generic/image-to-text'] },
  { kind: 'Video', test: (f) => f.type.startsWith('video/'),
    tools: ['video/compress', 'video/trim', 'converters/video-to-gif', 'video/rotate', 'video/resize', 'video/change-speed'] },
  { kind: 'Audio', test: (f) => f.type.startsWith('audio/'),
    tools: ['audio/trim', 'converters/audio-converter', 'audio/change-speed', 'audio/merge-audio'] },
  { kind: 'CSV', test: (f) => /\.(csv|tsv)$/i.test(f.name) || f.type === 'text/csv',
    tools: ['csv/csv-to-json', 'csv/csv-to-xml', 'csv/find-incomplete-csv-records', 'csv/transpose-csv'] },
  { kind: 'JSON', test: (f) => /\.json$/i.test(f.name) || f.type === 'application/json',
    tools: ['json/prettify', 'json/validateJson', 'json/json-to-csv', 'json/minify'] },
  { kind: 'Text', test: (f) => f.type.startsWith('text/') || /\.(txt|md|xml)$/i.test(f.name),
    tools: ['string/statistics', 'string/remove-duplicate-lines', 'string/text-compare', 'xml/xml-beautifier'] }
];
export const kindOf = (f: File) => FILE_KINDS.find((k) => k.test(f));

// A file chosen on the home page waits here until the tool's input picks it up.
let pendingFile: File | null = null;
export const setPendingFile = (f: File | null) => (pendingFile = f);
export function takePendingFile(accept: string[]): File | null {
  const f = pendingFile;
  if (!f) return null;
  const ok = accept.some((a) => a === '*' || a === f.type || (a.endsWith('/*') && f.type.startsWith(a.slice(0, -1))) || (a.startsWith('.') && f.name.toLowerCase().endsWith(a)));
  if (!ok) return null;
  pendingFile = null;
  return f;
}

export function appsById(ids: string[]): App[] {
  const all = stl.apps as Record<string, Omit<App, 'id'>>;
  return ids.map((id) => ({ id, ...all[id] }));
}
export const homeApps = { live: appsById(stl.home.live), first: appsById(stl.home.first) };
