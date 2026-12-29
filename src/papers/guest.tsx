import { Change, T } from './Paper';
import { Label, Look, Skin, TODAY, blankLook, inDays, showDate } from './skin';
import { nights } from '../pages/tools/desk/service';

/* ---- the voucher a camp or supplier needs ---- */
export type VoucherDoc = Look & { number: string; date: string; ref: string; from: string; to: string; guests: string; pax: string; arrive: string; depart: string; services: string; notes: string };
export const blankVoucher = (): VoucherDoc => ({ ...blankLook(), number: '', date: TODAY(), ref: '', from: '', to: '', guests: '', pax: '', arrive: '', depart: '', services: '', notes: '' });
export const sampleVoucher = (): VoucherDoc => ({ ...blankVoucher(), number: 'V-2027-031', ref: 'SS-2214', to: 'Sample Camp\nReservations', guests: 'Anna Mueller, Jonas Mueller', pax: '2 adults', arrive: inDays(60), depart: inDays(63), services: 'One double tent, full board\nTwo game drives a day\nAirstrip transfers', notes: 'One guest does not eat fish.' });
export const stayOf = (a: string, b: string) => (a && b ? (nights(a, b)?.nights ?? 0) : 0);

export function VoucherPaper({ d, onChange }: { d: VoucherDoc; onChange?: Change }) {
  const n = stayOf(d.arrive, d.depart);
  const typing = !!onChange;
  return (
    <Skin
      d={d}
      onChange={onChange}
      title="Voucher"
      words="Voucher"
      facts={[
        ['Number', <T k="number" v={d.number} hint="Number" />],
        ['Date', showDate(d.date)],
        ['Booking', d.ref || typing ? <T k="ref" v={d.ref} hint="Reference" /> : '']
      ]}
      from={['Issued by', <T k="from" v={d.from} hint="Your company and contact" className="i-lines" />]}
      to={['To', <T k="to" v={d.to} hint="Camp, lodge or supplier" className="i-lines" />]}
      main={
        <>
          <div className="v-stay" data-keep>
            <div>
              <Label>Arrive</Label>
              <b>{showDate(d.arrive) || 'Date'}</b>
            </div>
            <div>
              <Label>Nights</Label>
              <b>{n || '-'}</b>
            </div>
            <div>
              <Label>Depart</Label>
              <b>{showDate(d.depart) || 'Date'}</b>
            </div>
          </div>
          <div className="v-block" data-keep>
            <Label>Guests</Label>
            <T k="guests" v={d.guests} hint="Guest names" className="i-lines v-big" />
            <T k="pax" v={d.pax} hint="2 adults, 1 child (8)" className="i-lines" />
          </div>
          <div className="v-block" data-keep>
            <Label>Please provide</Label>
            <T k="services" v={d.services} hint="One service per line" className="i-lines v-serve" />
          </div>
        </>
      }
      left={
        (typing || d.notes.trim()) && (
          <div data-keep>
            <Label>Notes</Label>
            <T k="notes" v={d.notes} hint="Diet, arrival time, anything special" className="i-lines" />
          </div>
        )
      }
      right={
        <div className="v-sign" data-keep>
          <span>Received by the supplier, name and date</span>
        </div>
      }
      stub={
        <>
          <Label>Nights</Label>
          <b>{n || '-'}</b>
        </>
      }
    />
  );
}

/* ---- the day by day itinerary ---- */
export type TripDay = { place: string; sleep: string; plan: string };
export type TripDoc = Look & { title: string; guests: string; start: string; from: string; included: string; not: string; thanks: string; days: TripDay[] };
export const blankDay: TripDay = { place: '', sleep: '', plan: '' };
export const blankTrip = (): TripDoc => ({ ...blankLook(), title: '', guests: '', start: '', from: '', included: '', not: '', thanks: 'See you soon', days: [blankDay, blankDay, blankDay] });
export const sampleTrip = (): TripDoc => ({
  ...blankTrip(), title: 'Northern Tanzania', guests: '2 adults', start: inDays(60), included: 'Vehicle and guide\nPark fees\nFull board', not: 'Flights\nVisas\nTips',
  days: [{ place: 'Arusha to Tarangire', sleep: 'Sample Camp', plan: 'Drive to the park after breakfast. Afternoon game drive along the river.' }, { place: 'Tarangire', sleep: 'Sample Camp', plan: 'A full day in the park, with a picnic lunch.' }, { place: 'Ngorongoro', sleep: 'Sample Lodge', plan: 'Down into the crater early, back up by mid afternoon.' }]
});
export const dayDate = (start: string, n: number, short = false) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(start)) return '';
  const t = new Date(start + 'T12:00:00Z');
  t.setUTCDate(t.getUTCDate() + n);
  return t.toLocaleDateString('en-GB', { ...(short ? { weekday: 'short' } : { year: 'numeric' }), day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
};
export function applyTrip(d: TripDoc, key: string, value: string): TripDoc {
  const m = /^day\.(\d+)\.(place|sleep|plan)$/.exec(key);
  return m ? { ...d, days: d.days.map((x, i) => (i === +m[1] ? { ...x, [m[2]]: value } : x)) } : { ...d, [key]: value };
}

export function TripPaper({ d, onChange }: { d: TripDoc; onChange?: Change }) {
  const typing = !!onChange;
  const list = (k: 'included' | 'not', name: string) =>
    (typing || d[k].trim()) && (
      <div data-keep>
        <Label>{name}</Label>
        <T k={k} v={d[k]} hint="One per line" className="i-lines" />
      </div>
    );
  return (
    <Skin
      d={d}
      onChange={onChange}
      title={<T k="title" v={d.title} hint="Name of the trip" />}
      words={d.title || 'Name of the trip'}
      word="Itinerary"
      facts={[
        ['Guests', d.guests || typing ? <T k="guests" v={d.guests} hint="2 adults" /> : ''],
        ['From', dayDate(d.start, 0)],
        ['To', dayDate(d.start, d.days.length - 1)],
        ['Length', `${d.days.length} ${d.days.length === 1 ? 'day' : 'days'}`]
      ]}
      from={['Your safari company', <T k="from" v={d.from} hint="Your company, phone, email" className="i-lines" />]}
      main={
        <div className="t-days">
          {d.days.map(
            (x, i) =>
              (typing || x.place.trim() || x.plan.trim() || x.sleep.trim()) && (
                <div key={i} className="t-day" data-keep>
                  <div className="t-when">
                    <b>Day {i + 1}</b>
                    <span>{dayDate(d.start, i, true)}</span>
                  </div>
                  <div>
                    <T k={`day.${i}.place`} v={x.place} hint="Place" className="i-lines t-place" />
                    <T k={`day.${i}.plan`} v={x.plan} hint="What happens" className="i-lines" />
                    {(typing || x.sleep.trim()) && (
                      <span className="t-sleep">
                        Night at <T k={`day.${i}.sleep`} v={x.sleep} hint="camp or lodge" />
                      </span>
                    )}
                  </div>
                </div>
              )
          )}
        </div>
      }
      left={list('included', 'Included')}
      right={list('not', 'Not included')}
      thanks={
        <div data-keep>
          <T k="thanks" v={d.thanks} hint="See you soon" className="i-thanks" />
        </div>
      }
    />
  );
}

/* ---- how to pay us ---- */
export type PayDoc = Look & { from: string; holder: string; bank: string; branch: string; account: string; swift: string; currency: string; mobile: string; mobileName: string; reference: string; note: string; qr: string; qrPng: string };
type Row = [keyof PayDoc & string, string];
export const BANK: Row[] = [['holder', 'Account name'], ['bank', 'Bank'], ['branch', 'Branch'], ['account', 'Account number or IBAN'], ['swift', 'SWIFT code'], ['currency', 'Currency']];
export const MOBILE: Row[] = [['mobile', 'Number, till or pay bill'], ['mobileName', 'Name that shows']];
export const blankPay = (): PayDoc => ({ ...blankLook(), from: '', holder: '', bank: '', branch: '', account: '', swift: '', currency: '', mobile: '', mobileName: '', reference: 'Your invoice number', note: '', qr: '', qrPng: '' });
export const samplePay = (): PayDoc => ({ ...blankPay(), holder: 'Sample Safaris', bank: 'Sample Bank', branch: 'Arusha', account: '000 111 222 333', swift: 'SAMPLEXX', currency: 'USD', mobile: '000 000', mobileName: 'Sample Safaris' });

export function PayPaper({ d, pro, onChange }: { d: PayDoc; pro: boolean; onChange?: Change }) {
  const typing = !!onChange;
  const block = (name: string, rows: Row[], on: boolean) =>
    (typing || on) && (
      <div className="p-block" data-keep>
        <div className="p-name">{name}</div>
        {rows.map(
          ([k, label]) =>
            (typing || d[k].trim()) && (
              <div key={k} className="p-row">
                <span>{label}</span>
                <b>
                  <T k={k} v={d[k]} hint="Type it here" className="i-lines" />
                </b>
              </div>
            )
        )}
      </div>
    );
  return (
    <Skin
      d={d}
      onChange={onChange}
      title="How to pay us"
      words="How to pay us"
      word="Pay us"
      from={['Paid to', <T k="from" v={d.from} hint="Your company, phone, email" className="i-lines" />]}
      to={['Write this as the reference', <T k="reference" v={d.reference} hint="Invoice number" className="i-lines" />]}
      main={
        <>
          {block('Bank transfer', BANK, !!d.account.trim())}
          {block('Mobile money', MOBILE, !!d.mobile.trim())}
          <p className="p-safe" data-keep>
            If a message ever gives you different bank details, call us on a number you already have before you pay.
          </p>
        </>
      }
      left={
        (typing || d.note.trim()) && (
          <div data-keep>
            <Label>Please note</Label>
            <T k="note" v={d.note} hint="Bank charges, payment days" className="i-lines" />
          </div>
        )
      }
      right={
        pro &&
        d.qrPng &&
        d.design !== 'ticket' && (
          <div className="i-qr" data-keep>
            <img src={d.qrPng} alt="" />
            <span>Scan to pay or to reach us</span>
          </div>
        )
      }
      stub={d.qrPng ? <img src={d.qrPng} alt="" /> : <Label>Keep this part</Label>}
    />
  );
}
