import { describe, expect, it } from 'vitest';
import { JOBS, findTools } from './jobs';
import { tools } from '../tools';

const all = tools.map((t) => ({
  path: t.path,
  name: t.path.split('/')[1].replace(/-/g, ' '),
  keywords: t.keywords,
  type: t.type
}));

describe('desk jobs', () => {
  it('every tool a job lists exists', () => {
    const known = new Set(tools.map((t) => t.path));
    const missing = JOBS.flatMap((j) => j.tools).filter((p) => !known.has(p));
    expect(missing).toEqual([]);
  });
  it('plain sentences find the right tool', () => {
    expect(findTools('make this pdf smaller for email', all)[0].path).toBe(
      'pdf/compress-pdf'
    );
    expect(findTools('dollars to shillings', all)[0].path).toBe(
      'desk/currency'
    );
    expect(findTools('how many nights', all)[0].path).toBe(
      'desk/nights-and-ages'
    );
    expect(findTools('the and for', all)).toEqual([]);
  });
});
