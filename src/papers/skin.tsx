import { CSSProperties, ReactNode } from 'react';
import { Change, Paper } from './Paper';

// Eight looks. Every paper (invoice, voucher, itinerary, how to pay us) wears the same look, so a company's papers match.
export type Look = { design: string; accent: string; logo: string; photo: string; signature: string; stamp: string };
export type Design = { id: string; name: string; line: string; tier: 'free' | 'pro'; accents: string[]; photo?: boolean };
// Colours: white on every accent and every accent on its paper is 4.5:1 or more (papers.test.ts). No green, by brand rule.
export const DESIGNS: Design[] = [
  { id: 'plain', name: 'Plain spoken', line: 'One big word and a clear table.', tier: 'free', accents: ['#191919', '#a8431f', '#1f4e79', '#6b3a5b'] },
  { id: 'ledger', name: 'Ledger', line: 'Boxes and rules, easy to check.', tier: 'free', accents: ['#1f4e79', '#191919', '#8a4a12', '#8c2f39'] },
  { id: 'note', name: 'Field note', line: 'Soft paper, serif, a handwritten thank you.', tier: 'free', accents: ['#7a4a1c', '#8c2f39', '#2a2622', '#3d4a78'] },
  { id: 'horizon', name: 'Horizon', line: 'A safari photo across the top, ours or yours.', tier: 'pro', accents: ['#a8431f', '#191919', '#1f4e79', '#7a4a1c'], photo: true },
  { id: 'spine', name: 'Spine', line: 'A colour spine with the word standing up.', tier: 'pro', accents: ['#8a4a12', '#1f4e79', '#8c2f39', '#191919'] },
  { id: 'ticket', name: 'Boarding pass', line: 'A ticket with a tear-off stub.', tier: 'pro', accents: ['#1f4e79', '#a8431f', '#191919', '#6b3a5b'] },
  { id: 'headline', name: 'Headline', line: 'Loud serif, dark blocks, one arrow.', tier: 'pro', accents: ['#191919', '#8c2f39', '#1f4e79', '#8a4a12'] },
  { id: 'lodge', name: 'Lodge', line: 'Quiet, centred, framed like a menu.', tier: 'pro', accents: ['#6d4c23', '#8c2f39', '#2a2622', '#3d4a78'] }
];
export const designOf = (id: string) => DESIGNS.find((d) => d.id === id) ?? DESIGNS[0];
// Pexels photos, looked at one by one (credits on /licenses). Nobody who uses them has to credit anyone.
export const PHOTOS = ['plain', 'elephants', 'wildebeest', 'road', 'savanna', 'camp', 'dhow', 'beach'].map((n) => `/paper-kit/photos/${n}.jpg`);
export const blankLook = (): Look => ({ design: 'plain', accent: DESIGNS[0].accents[0], logo: '', photo: PHOTOS[0], signature: '', stamp: '' });

export const showDate = (s: string) => (/^\d{4}-\d\d-\d\d$/.test(s) ? new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
export const TODAY = () => new Date().toISOString().slice(0, 10);
export const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

export const Label = ({ children }: { children: ReactNode }) => <span className="i-label">{children}</span>;
export type Pair = [string, ReactNode];
type Parts = {
  d: Look;
  onChange?: Change;
  title: ReactNode;
  words: string; // the title as plain text: its length sets its size
  word?: string; // one short word for the spine
  facts?: Pair[];
  from?: Pair;
  to?: Pair;
  main: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  stub?: ReactNode; // the tear-off part of the ticket
  thanks?: ReactNode;
};

export function Skin({ d, onChange, title, words, word, facts = [], from, to, main, left, right, stub, thanks }: Parts) {
  const design = designOf(d.design);
  const n = words.length;
  const size = { ['--t' as string]: n <= 9 ? 1 : n <= 14 ? 0.8 : n <= 22 ? 0.62 : n <= 40 ? 0.5 : 0.4 } as CSSProperties;
  const h1 = <div className="i-h1" style={size}>{title}</div>;
  const logo = d.logo ? <img className="i-logo" src={d.logo} alt="" /> : null;
  const some = facts.filter(([, v]) => v);
  const list = some.length > 0 && (
    <dl className="i-facts">
      {some.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
  const side = (p?: Pair) =>
    p && (
      <div>
        <Label>{p[0]}</Label>
        {p[1]}
      </div>
    );
  const two = (from || to) && (
    <div className="i-two">
      {side(from)}
      {side(to)}
    </div>
  );
  const marks = (d.signature || d.stamp) && (
    <div className="i-marks" data-keep>
      {d.signature && <img src={d.signature} alt="" />}
      {d.stamp && <img src={d.stamp} alt="" />}
    </div>
  );
  const foot = (last?: ReactNode) =>
    (left || right || marks || last) && (
      <div className="i-foot">
        <div>
          {left}
          {marks}
          {last}
        </div>
        <div>{right}</div>
      </div>
    );
  const paper = (body: ReactNode, every?: ReactNode, room?: number) => (
    <Paper design={design.id} accent={d.accent} every={every} onChange={onChange} foot={room} credit={design.tier === 'free'}>
      {body}
    </Paper>
  );

  switch (design.id) {
    case 'ledger':
      return paper(
        <>
          <header className="i-top">
            <div>{logo ?? h1}</div>
            <div>
              {logo && h1}
              {list}
            </div>
          </header>
          {two}
          {main}
          {foot()}
          {thanks}
        </>
      );
    case 'note':
      return paper(
        <>
          <header className="i-top">
            {h1}
            {logo}
          </header>
          {list}
          {two}
          {main}
          {thanks}
          {foot()}
        </>
      );
    case 'horizon':
      return paper(
        <>
          <img className="i-photo" src={d.photo || PHOTOS[0]} alt="" />
          <div className="i-pad">
            <header className="i-top">
              {h1}
              {logo}
            </header>
            {list}
            {two}
            {main}
            {foot(thanks)}
          </div>
        </>
      );
    case 'spine':
      return paper(
        <>
          <header className="i-top">
            {word ? h1 : (logo ?? <span />)}
            {word ? logo : list}
          </header>
          {word && list}
          {two}
          {main}
          {foot()}
          {thanks}
        </>,
        <div className="i-spine">
          <span data-side style={size}>
            {word ?? words}
          </span>
        </div>
      );
    case 'ticket':
      return paper(
        <>
          <section className="i-ticket">
            <div className="i-tmain">
              <header className="i-top">
                {h1}
                {logo}
              </header>
              {two}
            </div>
            <div className="i-stub">
              {list}
              {stub}
            </div>
          </section>
          {main}
          {foot()}
          {thanks}
        </>
      );
    case 'headline':
      return paper(
        <>
          <header className="i-top">
            {h1}
            <span className="i-arrow" aria-hidden="true">
              &rarr;
            </span>
          </header>
          {(to || list) && (
            <div className="i-pills">
              {to && (
                <div className="i-pill">
                  <Label>{to[0]}</Label>
                  {to[1]}
                </div>
              )}
              {list && <div className="i-pill dark">{list}</div>}
            </div>
          )}
          {main}
          {foot()}
          {from && (
            <div className="i-pill dark i-from" data-keep>
              {logo && <span className="i-chip">{logo}</span>}
              {from[1]}
              {thanks}
            </div>
          )}
        </>
      );
    case 'lodge':
      return paper(
        <>
          <header className="i-top">
            {logo}
            {h1}
          </header>
          {list}
          {two}
          {main}
          {foot()}
          {thanks}
        </>,
        <div className="i-frame">
          <div />
        </div>,
        92
      );
    default:
      return paper(
        <>
          <header className="i-top">
            {h1}
            {list}
          </header>
          {logo}
          {two}
          {main}
          {foot()}
          {thanks}
        </>
      );
  }
}
