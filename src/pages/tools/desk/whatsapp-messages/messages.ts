// Short messages an office sends every week. [Square brackets] are what the person fills in.
export const MESSAGES = [
  { title: 'We got your request', text: 'Hello [guest], thank you for writing to [company]. We have your request for [dates]. I am working on it and will send you a plan by [day].' },
  { title: 'Your plan is ready', text: 'Hello [guest], your safari plan is ready. Please have a look and tell me what you would like to change.\n[link]' },
  { title: 'Gentle follow up', text: 'Hello [guest], did you have time to look at the plan I sent? If the dates or the price do not fit, tell me and I will adjust it.' },
  { title: 'Booking confirmed', text: 'Hello [guest], your booking is confirmed for [dates]. Your reference is [reference]. We look forward to welcoming you.\n[company]' },
  { title: 'Payment reminder', text: 'Hello [guest], a friendly reminder that [amount] is due on [day] for booking [reference]. If you have already paid, please send me the slip so I can match it. Thank you.' },
  { title: 'Payment received', text: 'Hello [guest], we have received [amount] for booking [reference]. Thank you. Your receipt follows.' },
  { title: 'Before you travel', text: 'Hello [guest], your safari starts on [day]. Please check your passport, visa and travel insurance, and send me your flight number so we can meet you on time.' },
  { title: 'Your guide tomorrow', text: 'Hello [guest], your guide tomorrow is [guide]. Pick up is at [time] from [place]. Please keep this number for any question on the way.' },
  { title: 'Pick up has changed', text: 'Hello [guest], your pick up has moved to [time] from [place]. Sorry for the change. Please reply so I know you have seen this.' },
  { title: 'How was your safari?', text: 'Hello [guest], I hope you are home safely. How was your safari? Tell me what was good and what we should do better. We read every word.' },
  { title: 'Would you leave a review?', text: 'Hello [guest], it was good to have you with us. If you have two minutes, an honest review helps other travellers find us:\n[link]\nThank you,\n[company]' },
  { title: 'Asking a camp for space', text: 'Hello, this is [company]. Do you have space for [guests] on [dates]? Please send me the rate and how long you can hold it. Thank you.' }
];
export const blanks = (s: string) => [...new Set([...s.matchAll(/\[([a-z ]+)\]/g)].map((m) => m[1]))];
export const fill = (s: string, v: Record<string, string>) => s.replace(/\[([a-z ]+)\]/g, (all, k) => v[k]?.trim() || all);
