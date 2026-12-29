import { Field } from '../ui';
import { Editor, myAddress, useDraft } from '../../../../papers/Editor';
import { VoucherPaper, blankVoucher, sampleVoucher, stayOf } from '../../../../papers/guest';

const fresh = () => ({ ...blankVoucher(), from: myAddress() });

export default function GuestVoucher() {
  const { d, put } = useDraft('desk.voucher', fresh);
  const set = (k: keyof typeof d) => (e: { target: { value: string } }) => put({ [k]: e.target.value });
  const backwards = !!d.arrive && !!d.depart && stayOf(d.arrive, d.depart) < 1;
  const ready = !!(d.to.trim() && d.guests.trim() && d.services.trim()) && !backwards;
  const tabs = [
    {
      name: 'Details',
      icon: 'tabler:users',
      body: (
        <div className="desk-form">
          <Field label="Voucher number">
            <input value={d.number} onChange={set('number')} placeholder="V-2027-031" />
          </Field>
          <Field label="Date">
            <input type="date" value={d.date} onChange={set('date')} />
          </Field>
          <Field label="To: camp, lodge or supplier" wide>
            <textarea value={d.to} onChange={set('to')} />
          </Field>
          <Field label="Booking reference" wide>
            <input value={d.ref} onChange={set('ref')} />
          </Field>
          <Field label="Issued by: your company" wide>
            <textarea value={d.from} onChange={set('from')} />
          </Field>
        </div>
      )
    },
    {
      name: 'Stay',
      icon: 'tabler:bed',
      body: (
        <div className="desk-form">
          <Field label="Arrival">
            <input type="date" value={d.arrive} onChange={set('arrive')} />
          </Field>
          <Field label="Departure">
            <input type="date" value={d.depart} onChange={set('depart')} />
          </Field>
          <Field label="Guest names" wide>
            <input value={d.guests} onChange={set('guests')} placeholder="Anna Mueller, Jonas Mueller" />
          </Field>
          <Field label="Number of guests" wide>
            <input value={d.pax} onChange={set('pax')} placeholder="2 adults, 1 child (8)" />
          </Field>
          <Field label="Please provide: one service per line" wide>
            <textarea value={d.services} onChange={set('services')} placeholder={'1 double tent, full board\nTwo game drives a day'} />
          </Field>
          <Field label="Notes" wide>
            <textarea value={d.notes} onChange={set('notes')} />
          </Field>
        </div>
      )
    }
  ];
  return <Editor d={d} put={put} onType={(k, v) => put({ [k]: v })} render={(p) => <VoucherPaper {...p} />} sample={sampleVoucher} fresh={fresh} name={`Voucher ${d.number || d.date}`} who={d.guests || d.to} ready={ready} missing={backwards ? 'The departure must be after the arrival' : 'Add the camp, the guests and what to provide'} tabs={tabs} />;
}
