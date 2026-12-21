// Fetch large runtime engines into public/vendor at build time (kept out of git), hash-pinned.
// Ghostscript wasm (AGPL-3.0, 13.3 MiB) is under the 25 MiB per-file Pages limit, so we serve it ourselves.
// ffmpeg-core.wasm (32.2 MiB) is OVER the limit, so video/audio tools keep loading it from unpkg.
import fs from 'node:fs';
import crypto from 'node:crypto';

const FILES = [
  {
    out: 'public/vendor/gs-worker.wasm',
    url: 'https://cdn-wasm.b-cdn.net/gs-worker.wasm',
    sha256: '2d093d358b088dfa678ad3edc1ccaddfbd5d42addecb452b4d16e5bd13db0232'
  }
];
fs.mkdirSync('public/vendor', { recursive: true });
for (const f of FILES) {
  const sum = (b) => crypto.createHash('sha256').update(b).digest('hex');
  if (fs.existsSync(f.out) && sum(fs.readFileSync(f.out)) === f.sha256) continue;
  const buf = Buffer.from(await (await fetch(f.url)).arrayBuffer());
  if (sum(buf) !== f.sha256) throw new Error(`hash mismatch for ${f.url}`);
  fs.writeFileSync(f.out, buf);
  console.log(`vendor: ${f.out} ${(buf.length / 1048576).toFixed(1)} MiB`);
}

// Excalidraw (MIT) loads its hand-drawn fonts at run time. Serve them ourselves so the sketch board never calls a CDN.
const exFonts = 'node_modules/@excalidraw/excalidraw/dist/prod/fonts';
if (fs.existsSync(exFonts) && !fs.existsSync('public/vendor/excalidraw/fonts')) {
  fs.cpSync(exFonts, 'public/vendor/excalidraw/fonts', { recursive: true });
  console.log('vendor: excalidraw fonts copied');
}
