import { ReactNode, useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { markToolUsed, takePendingFile } from '../../../lib/safari';
import './desk.css';

export function Field({
  label,
  children,
  wide
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`f${wide ? ' f-wide' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

// Hand a finished file to the browser. Counts one tool use (opens the optional lead panel).
export function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  markToolUsed();
}

export const size = (n: number) =>
  n < 1024 * 1024
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / 1024 / 1024).toFixed(1)} MB`;

export const num = (n: number, digits = 2) =>
  Number.isFinite(n)
    ? n.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
      })
    : '-';

// File picker and drop target. Also picks up a file chosen on the home page.
export function FileDrop({
  accept,
  multiple,
  label,
  onFiles
}: {
  accept: string[];
  multiple?: boolean;
  label: string;
  onFiles: (files: File[]) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  useEffect(() => {
    const f = takePendingFile(accept);
    if (f) onFiles([f]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const take = (list: FileList | null) =>
    list && list.length > 0 && onFiles(Array.from(list));
  return (
    <div
      className={`desk-drop${over ? ' over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files);
      }}
    >
      <button
        type="button"
        className="press btn btn-yellow"
        onClick={() => picker.current?.click()}
      >
        <Icon icon="tabler:upload" width={20} /> {label}
      </button>
      <span className="desk-drop-note">
        or drop {multiple ? 'files' : 'a file'} here
      </span>
      <input
        ref={picker}
        type="file"
        hidden
        multiple={multiple}
        accept={accept.join(',')}
        onChange={(e) => {
          take(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}

export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('This file is not a picture the browser can open.'));
    img.src = URL.createObjectURL(file);
  });
}

export const canvasBlob = (
  c: HTMLCanvasElement,
  type = 'image/png',
  quality = 0.9
) =>
  new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (b) =>
        b ? resolve(b) : reject(new Error('Could not make the picture.')),
      type,
      quality
    )
  );

// Draw an image so it covers (crop) or fits inside (contain) a w x h box, centred.
export function drawFit(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  mode: 'cover' | 'contain'
) {
  const s =
    mode === 'cover'
      ? Math.max(w / img.naturalWidth, h / img.naturalHeight)
      : Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}
