// The best way to fill a space with n tiles: as big as possible, whole rows if it can, and pages only when they would get too small.
export type Fill = { cols: number; rows: number; high: number; per: number; cap: number };
export function fill(n: number, w: number, h: number): Fill {
  const phone = w < 560;
  const gap = w < 700 ? 14 : 22;
  const cap = Math.round(Math.max(60, Math.min(80, w * 0.029))); // the name under a picture
  const least = phone ? (w - gap) / 2 : Math.max(196, Math.min(300, w / 9)); // a tile narrower than this says nothing
  const most = Math.max(2, Math.floor((w + gap) / (least + gap)));
  const lines = Math.max(1, Math.floor((h + gap) / (least * (phone ? 0.72 : 1.05) + cap + gap)));
  const shape = (cols: number, rows: number) => {
    const wide = (w - gap * (cols - 1)) / cols;
    const high = Math.min((h - gap * (rows - 1)) / rows - cap, wide * 1.414); // never taller than a sheet of paper
    return { wide, high };
  };
  const full = most * lines;
  if (n > full) return { cols: most, rows: lines, high: Math.floor(shape(most, lines).high), per: full, cap };
  let best = { score: -1, cols: most, rows: 1, high: 0 };
  for (let cols = Math.min(2, Math.max(1, n)); cols <= Math.min(most, Math.max(n, phone ? 2 : 3)); cols++) {
    const rows = Math.max(1, Math.ceil(n / cols));
    const { wide, high } = shape(cols, rows);
    if (high < 70) continue;
    const ratio = wide / high;
    // Filled area wins; a gap in the last row and a picture cut to a thin strip both cost.
    const score = n * wide * high * (n % cols ? 0.86 : 1) * (ratio > 1.75 ? 1.75 / ratio / 1.4 : 1);
    if (score > best.score) best = { score, cols, rows, high: Math.floor(high) };
  }
  return { cols: best.cols, rows: best.rows, high: best.high, per: Math.max(1, n), cap };
}
