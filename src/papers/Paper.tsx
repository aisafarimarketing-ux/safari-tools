import { CSSProperties, ReactNode, createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './papers.css';

// A paper is plain HTML at A4 size (794 x 1123). The same HTML is what the person types on, what the wall shows small,
// and what pdf.ts turns into a PDF, so the download cannot differ from the preview.
export const W = 794;
export const H = 1123;
export type Change = (key: string, value: string) => void;
const Editing = createContext<Change | null>(null);

// Words on the paper that can be typed over. React leaves the text alone while the person is typing in it.
export function T({ k, v, hint, className, style }: { k: string; v: string; hint?: string; className?: string; style?: CSSProperties }) {
  const change = useContext(Editing);
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (el.current && el.current.textContent !== v && document.activeElement !== el.current) el.current.textContent = v;
  }, [v]);
  if (!change) return v ? <span className={className} style={style}>{v}</span> : null;
  return (
    <span
      ref={el}
      className={`pt ${className ?? ''}`}
      style={style}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label={hint || k}
      data-hint={hint}
      data-k={k}
      onInput={(e) => change(k, e.currentTarget.textContent ?? '')}
      onBlur={(e) => {
        if (e.currentTarget.textContent !== v) e.currentTarget.textContent = v;
      }}
    />
  );
}

// Moves whole blocks marked data-keep to the next page instead of cutting them, and says how many pages there are.
function flow(root: HTMLElement, foot: number) {
  const keeps = [...root.querySelectorAll<HTMLElement>('[data-keep]')];
  keeps.forEach((e) => (e.style.marginTop = ''));
  const scale = root.getBoundingClientRect().width / W || 1;
  const top = root.getBoundingClientRect().top;
  for (const e of keeps) {
    const r = e.getBoundingClientRect();
    const [a, b] = [(r.top - top) / scale, (r.bottom - top) / scale];
    const page = Math.floor(a / H);
    if (b > (page + 1) * H - foot && b - a < H - foot - 60) e.style.marginTop = `${(page + 1) * H + 60 - a}px`;
  }
  const body = root.querySelector<HTMLElement>('.pp-body')!;
  return Math.max(1, Math.ceil(((body.getBoundingClientRect().bottom - top) / scale + 40) / H));
}

export function Paper({ design, accent, every, children, onChange, foot = 64, credit = true }: { design: string; accent: string; every?: ReactNode; children: ReactNode; onChange?: Change; foot?: number; credit?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [seen, setSeen] = useState(0); // measure again when a font or a picture arrives: both change the height
  useEffect(() => {
    const again = () => setSeen((n) => n + 1);
    document.fonts.ready.then(again);
    document.fonts.addEventListener('loadingdone', again);
    return () => document.fonts.removeEventListener('loadingdone', again);
  }, []);
  useLayoutEffect(() => {
    if (root.current) setPages(flow(root.current, foot));
  });
  return (
    <Editing.Provider value={onChange ?? null}>
      <div ref={root} data-document className={`pp pp-${design}`} data-seen={seen} data-pages={pages} style={{ ['--a' as string]: accent, height: pages * H }} onLoadCapture={() => setSeen((n) => n + 1)}>
        {Array.from({ length: pages }, (_, i) => (
          <div key={i} className="pp-every" style={{ top: i * H }}>
            {every}
            {credit && <span className="pp-credit">Made free at safaritechlab.com/tools</span>}
            {pages > 1 && (
              <span className="pp-num">
                {i + 1} / {pages}
              </span>
            )}
          </div>
        ))}
        <div className="pp-body">{children}</div>
      </div>
    </Editing.Provider>
  );
}

// Shows a paper at whatever width there is.
export function Fit({ children, onePage }: { children: ReactNode; onePage?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState({ scale: 0, height: 0 });
  useLayoutEffect(() => {
    const see = () => {
      if (!box.current || !inner.current) return;
      const scale = box.current.clientWidth / W;
      const height = (onePage ? H : inner.current.offsetHeight) * scale;
      setS((o) => (Math.abs(o.scale - scale) < 0.0005 && Math.abs(o.height - height) < 0.5 ? o : { scale, height }));
    };
    see();
    const o = new ResizeObserver(see);
    o.observe(box.current!);
    o.observe(inner.current!);
    return () => o.disconnect();
  }, [onePage]);
  return (
    <div ref={box} className="pp-fit" style={{ height: s.height || undefined }}>
      <div ref={inner} style={{ width: W, transform: `scale(${s.scale})`, transformOrigin: '0 0' }}>
        {children}
      </div>
    </div>
  );
}
