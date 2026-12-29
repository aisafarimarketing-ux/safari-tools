import { expect, it } from 'vitest';
import { fill } from './fill';

const used = (n: number, w: number, h: number) => {
  const f = fill(n, w, h);
  return { ...f, share: (f.rows * (f.high + f.cap)) / h };
};
it('fills a big screen with eight', () => {
  const f = used(8, 2480, 960);
  expect(f.per).toBe(8);
  expect(f.share).toBeGreaterThan(0.85);
  expect(8 % f.cols).toBe(0);
});
it('never runs over the space, on any screen, for any number', () => {
  for (const [w, h] of [[2480, 960], [1800, 640], [1290, 330], [384, 610], [292, 380], [835, 200]])
    for (const n of [1, 2, 7, 8, 9, 11, 20, 103]) {
      const f = used(n, w, h);
      expect(f.share, `${n} in ${w}x${h}`).toBeLessThanOrEqual(1.001);
      expect(f.high, `${n} in ${w}x${h}`).toBeGreaterThan(60);
      expect(f.per <= f.cols * f.rows, `${n} in ${w}x${h}`).toBe(true);
    }
});
it('uses pages when there are many', () => expect(fill(103, 1290, 330).per).toBeLessThan(12));
