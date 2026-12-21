// The site is sorted by what an operator is doing at the desk, not by file type.
// Each job lists tool paths (checked against the registry in jobs.test.ts) and the apps that go with it.
export type Job = {
  id: string;
  name: string;
  line: string;
  icon: string;
  colour: string;
  tools: string[];
  apps: string[];
};

export const JOBS: Job[] = [
  {
    id: 'quote',
    name: 'Send a quote',
    line: 'Price it, convert it, bill it.',
    icon: 'tabler:receipt-2',
    colour: 'var(--yellow)',
    tools: [
      'desk/quote-margin',
      'desk/deposit-balance',
      'desk/currency',
      'desk/invoice',
      'desk/pdf-to-excel',
      'desk/rates-change',
      'desk/nights-and-ages',
      'time/time-between-dates',
      'number/number-to-words'
    ],
    apps: ['STL-01', 'STL-09', 'STL-12']
  },
  {
    id: 'document',
    name: 'Fix a document',
    line: 'Shrink, join, number and zip.',
    icon: 'tabler:file-text',
    colour: 'var(--coral)',
    tools: [
      'pdf/compress-pdf',
      'pdf/merge-pdf',
      'pdf/split-pdf',
      'desk/pdf-page-numbers',
      'desk/pdf-watermark',
      'desk/zip-files',
      'desk/unzip-file',
      'pdf/convert-to-pdf',
      'pdf/editor',
      'pdf/form-pdf',
      'pdf/protect-pdf',
      'pdf/rotate-pdf',
      'pdf/pdf-to-png',
      'pdf/extract-image-from-pdf',
      'image-generic/image-to-text'
    ],
    apps: ['STL-13', 'STL-09', 'STL-01']
  },
  {
    id: 'photo',
    name: 'Fix a photo',
    line: 'Small enough to send, the right shape.',
    icon: 'tabler:photo',
    colour: 'var(--blue)',
    tools: [
      'image-generic/compress',
      'image-generic/resize',
      'desk/photo-circle-square',
      'desk/photo-location',
      'image-generic/crop',
      'image-generic/watermark',
      'converters/convert-to-jpg',
      'converters/convert-to-webp',
      'image-generic/rotate',
      'image-generic/editor',
      'image-generic/create-transparent',
      'png/compress-png'
    ],
    apps: ['STL-02', 'STL-05', 'STL-08']
  },
  {
    id: 'people',
    name: 'Meet people',
    line: 'Your card, your chat link, clean lists.',
    icon: 'tabler:users',
    colour: 'var(--lavender)',
    tools: [
      'desk/business-kit',
      'desk/contact-qr',
      'desk/whatsapp-link',
      'desk/card-scanner',
      'desk/email-signature',
      'desk/notes',
      'desk/whiteboard',
      'desk/voice-note',
      'image-generic/qr-code',
      'string/email-extractor',
      'string/remove-duplicate-lines',
      'list/find-unique',
      'string/password-generator'
    ],
    apps: ['STL-11', 'STL-05', 'STL-16']
  },
  {
    id: 'market',
    name: 'Market your safaris',
    line: 'Photos and clips ready to post.',
    icon: 'tabler:speakerphone',
    colour: 'var(--rose)',
    tools: [
      'desk/social-sizes',
      'desk/poster',
      'desk/email-designer',
      'desk/review-qr',
      'desk/factsheet-qr',
      'desk/flip-book',
      'video/compress',
      'video/trim',
      'video/crop-video',
      'converters/video-to-gif',
      'gif/images-to-gif',
      'string/statistics',
      'string/slug-generator'
    ],
    apps: ['STL-04', 'STL-10', 'STL-08']
  },
  {
    id: 'guest',
    name: 'Guest on the way',
    line: 'Their time, their nights, their money.',
    icon: 'tabler:plane-arrival',
    colour: 'var(--orange)',
    tools: [
      'desk/pickup-sign',
      'desk/world-clock',
      'desk/rooming-list',
      'desk/guest-voucher',
      'desk/templates',
      'desk/guest-units',
      'desk/wifi-qr',
      'desk/room-card',
      'desk/nights-and-ages',
      'desk/currency',
      'time/time-between-dates',
      'time/date-weekday-calculator'
    ],
    apps: ['STL-07', 'STL-12', 'STL-01']
  }
];

export const jobOf = (toolPath: string) =>
  JOBS.find((j) => j.tools.includes(toolPath));

// The words operators actually type or say, on top of each tool's own name and keywords.
const SAY: Record<string, string> = {
  'pdf/compress-pdf':
    'smaller shrink reduce size too big large email attach itinerary',
  'pdf/merge-pdf': 'join combine put together one file vouchers invoices',
  'pdf/split-pdf': 'separate pages take out extract page',
  'pdf/convert-to-pdf': 'picture photo scan jpg png into pdf',
  'pdf/protect-pdf': 'password lock secure confidential rates',
  'pdf/form-pdf': 'fill form sign booking form',
  'pdf/editor': 'edit write sign signature annotate change',
  'pdf/pdf-to-png': 'pdf to picture image jpg whatsapp page',
  'image-generic/compress':
    'smaller shrink photo picture whatsapp email website too big',
  'image-generic/resize': 'size dimensions pixels smaller bigger photo',
  'image-generic/watermark': 'logo brand stamp copyright photo',
  'image-generic/image-to-text':
    'scan read text ocr rate sheet business card copy words',
  'image-generic/qr-code': 'qr link website review menu',
  'string/email-extractor': 'emails addresses contacts pull out list',
  'string/remove-duplicate-lines': 'duplicates clean list contacts repeated',
  'video/compress': 'smaller shrink video whatsapp clip too big',
  'video/trim': 'cut shorten clip reel',
  'desk/quote-margin': 'how much charge sell selling price safari',
  'desk/currency': 'money bank today forex',
  'desk/nights-and-ages': 'how many nights kid kids infant teen',
  'desk/world-clock': 'what time is it abroad overseas america europe',
  'desk/contact-qr': 'my details share number trade fair stand',
  'desk/zip-files': 'send many files together one attachment',
  'desk/invoice': 'charge client deposit balance document',
  'desk/pdf-to-excel': 'camp rates prices table spreadsheet copy numbers',
  'desk/rooming-list': 'who sleeps where rooms send camp reservation',
  'desk/guest-voucher': 'confirm booking camp supplier hand over',
  'desk/flip-book': 'company profile catalogue pages turn share',
  'desk/wifi-qr': 'internet connect camp lodge room',
  'desk/guest-units': 'american british luggage weight distance temperature',
  'desk/photo-location': 'hide where taken poachers safe post',
  'desk/pdf-watermark': 'do not share trade only draft',
  'desk/rates-change': 'new season next year increase all prices',
  'desk/notes': 'remember write down call back to do',
  'desk/voice-note': 'dictate speak memo call',
  'desk/templates': 'guest sign risk release rules list download edit office paper',
  'desk/whiteboard': 'explain show arrows boxes handwriting',
  'desk/poster': 'make advert announcement write on photo choose typeface',
  'desk/business-kit': 'start new company branding everything at once designer',
  'desk/pickup-sign': 'meet greet guest name paper tablet transfer',
  'desk/deposit-balance': 'how much left owe remaining instalment',
  'desk/factsheet-qr': 'camp information pdf download open phone stand',
  'desk/room-card': 'notice guests bedroom bathroom welcome stationery',
  'desk/email-designer': 'send news clients agents mailing announcement offer'
};
const SKIP = new Set([
  'the',
  'and',
  'for',
  'this',
  'that',
  'want',
  'need',
  'please',
  'can',
  'you',
  'with',
  'from',
  'into',
  'how',
  'make',
  'get',
  'have',
  'our',
  'your'
]);

export type Findable = {
  path: string;
  name: string;
  keywords: string[];
  type: string;
};

// ponytail: plain word matching, no typo tolerance. Swap in a fuzzy matcher if the search log shows misses.
export function findTools<T extends Findable>(
  query: string,
  all: T[],
  limit = 6
): T[] {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !SKIP.has(w));
  if (!words.length) return [];
  return all
    .map((t) => {
      const name = t.name.toLowerCase();
      const more = `${t.keywords.join(' ')} ${SAY[t.path] ?? ''} ${
        t.type
      }`.toLowerCase();
      let score = 0;
      for (const w of words)
        score += name.includes(w) ? 3 : more.includes(w) ? 2 : 0;
      // An operator's own tools win a tie over the developer ones.
      return {
        t,
        score:
          score + (score > 0 && (t.type === 'desk' || jobOf(t.path)) ? 0.5 : 0)
      };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.t);
}

// Tools opened on this device, newest first. Stays in the browser.
const RECENT = 'recentTools';
export function recentTools(): string[] {
  try {
    return (localStorage.getItem(RECENT) || '').split(',').filter(Boolean);
  } catch {
    return [];
  }
}
export function rememberTool(path: string) {
  try {
    localStorage.setItem(
      RECENT,
      [path, ...recentTools().filter((p) => p !== path)].slice(0, 6).join(',')
    );
  } catch {
    /* private mode: nothing to remember */
  }
}
