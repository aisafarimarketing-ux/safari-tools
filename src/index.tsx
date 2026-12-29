import { createRoot } from 'react-dom/client';
import 'tailwindcss/tailwind.css';
import { addCollection } from '@iconify/react';
import icons from './config/icons.json';
import App from 'components/App';

// Icons are bundled (scripts/icons.mjs) so no request goes to the Iconify API.
icons.forEach((set) => addCollection(set as unknown as Parameters<typeof addCollection>[0]));

const container = document.getElementById('root') as HTMLDivElement;
const root = createRoot(container);

// A page left open during an update asks for files that are gone: load the new version once, instead of showing nothing.
window.addEventListener('vite:preloadError', (e) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('fresh') || 0) < 20_000) return;
    sessionStorage.setItem('fresh', String(Date.now()));
  } catch {
    return;
  }
  e.preventDefault();
  location.reload();
});

root.render(<App />);
