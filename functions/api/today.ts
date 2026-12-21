// GET /api/today -> today's reference exchange rates and the weather in four safari places, cached for an hour.
// Sources: Frankfurter (free for commercial use, no key) and MET Norway (CC BY 4.0: credit "MET Norway",
// identify ourselves in the User-Agent, call from a server and cache). Nothing about the visitor is sent on.
const PLACES = [
  { place: 'Arusha', lat: -3.37, lon: 36.68 },
  { place: 'Serengeti', lat: -2.45, lon: 34.82 },
  { place: 'Masai Mara', lat: -1.49, lon: 35.14 },
  { place: 'Zanzibar', lat: -6.16, lon: 39.19 }
];
const UA = 'safaritechlab.com github.com/aisafarimarketing-ux/safari-tools';
const QUOTES = 'kes,tzs,ugx,rwf,zar,eur,gbp';

async function rates() {
  const r = await fetch(`https://api.frankfurter.dev/v2/rates?base=usd&quotes=${QUOTES}`, { headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error('rates');
  const rows = (await r.json()) as { date: string; quote: string; rate: number }[];
  const perUsd: Record<string, number> = {};
  for (const x of rows) if (typeof x.rate === 'number' && x.rate > 0) perUsd[String(x.quote).toUpperCase()] = x.rate;
  if (!perUsd.KES || !perUsd.TZS) throw new Error('rates');
  return { date: rows.map((x) => x.date).sort()[0], perUsd }; // oldest date among the rows, so we never overstate freshness
}

// MET symbol codes ("lightrainshowers_day") into two plain words.
export function sky(code: string) {
  const c = code.replace(/_(day|night|polartwilight)$/, '');
  if (c.includes('thunder')) return 'Thunder';
  if (c.includes('sleet') || c.includes('snow')) return 'Sleet';
  if (c.includes('rain')) return c.startsWith('light') ? 'Light rain' : c.startsWith('heavy') ? 'Heavy rain' : c.includes('showers') ? 'Showers' : 'Rain';
  if (c === 'fog') return 'Fog';
  if (c === 'clearsky') return 'Clear';
  if (c === 'fair') return 'Mostly clear';
  if (c === 'partlycloudy') return 'Part cloud';
  return 'Cloud';
}

async function weather(p: (typeof PLACES)[number]) {
  const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${p.lat}&lon=${p.lon}`, { headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error('weather');
  const j = (await r.json()) as { properties: { timeseries: { data: { instant: { details: { air_temperature: number } }; next_1_hours?: { summary: { symbol_code: string } }; next_6_hours?: { summary: { symbol_code: string } } } }[] } };
  const now = j.properties.timeseries[0].data;
  const code = now.next_1_hours?.summary.symbol_code ?? now.next_6_hours?.summary.symbol_code ?? 'cloudy';
  return { place: p.place, temp: Math.round(now.instant.details.air_temperature), sky: sky(code) };
}

export const onRequestGet = async ({ request, waitUntil }: { request: Request; waitUntil: (p: Promise<unknown>) => void }) => {
  const cache = (caches as unknown as { default: Cache }).default;
  const key = new Request(new URL('/api/today', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;

  const [r, ...w] = await Promise.allSettled([rates(), ...PLACES.map(weather)]);
  const body = {
    at: new Date().toISOString(),
    rates: r.status === 'fulfilled' ? r.value : null,
    weather: w.flatMap((x) => (x.status === 'fulfilled' ? [x.value] : []))
  };
  const whole = body.rates && body.weather.length === PLACES.length;
  // A partial answer is kept for 5 minutes only, so one upstream hiccup does not stick for an hour.
  const res = new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${whole ? 3600 : 300}` }
  });
  waitUntil(cache.put(key, res.clone()));
  return res;
};
