import { createRoot } from 'react-dom/client';
import 'tailwindcss/tailwind.css';
import { addCollection } from '@iconify/react';
import icons from './config/icons.json';
import App from 'components/App';

// Icons are bundled (scripts/icons.mjs) so no request goes to the Iconify API.
icons.forEach((set) => addCollection(set as unknown as Parameters<typeof addCollection>[0]));

const container = document.getElementById('root') as HTMLDivElement;
const root = createRoot(container);

root.render(<App />);
