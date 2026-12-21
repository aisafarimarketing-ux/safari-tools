// Builds an email that survives Gmail, Outlook and phone mail apps: tables for layout, every style inline,
// system fonts, pictures only by web address (mail apps throw away pictures packed inside the email).
// ponytail: the block order is fixed (header, picture, headline, text, button, up to three stories, footer).
// If operators ask for free drag-and-drop layout, the upgrade is GrapesJS (BSD-3) with its MJML plugin.
export type Story = { title: string; text: string; link: string; image: string };
export type Email = {
  company: string;
  logo: string;
  accent: string;
  hero: string;
  headline: string;
  body: string;
  button: string;
  buttonLink: string;
  stories: Story[];
  footer: string;
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
// Only real web and mail links get into the email. Anything else (javascript:, data:) is dropped.
export const link = (s: string) => (/^(https?:\/\/|mailto:)[^\s"'<>]+$/i.test(s.trim()) ? esc(s.trim()) : '');
const colour = (s: string) => (/^#[0-9a-f]{6}$/i.test(s) ? s : '#2b2a27');
// Black or white text on the operator's own colour, whichever reads better (WCAG relative luminance).
export function onColour(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour(hex).slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (lum + 0.05) / 0.05 > 1.05 / (lum + 0.05) ? '#111111' : '#ffffff';
}
const paras = (s: string, style: string) =>
  s
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p style="${style}">${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('');

export function emailHtml(m: Email): string {
  const accent = colour(m.accent);
  const font = "font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;";
  const text = `${font}font-size:16px;line-height:24px;color:#33312d;margin:0 0 16px;`;
  const row = (inner: string, pad = '0 32px') => `<tr><td style="padding:${pad};">${inner}</td></tr>`;
  const parts: string[] = [];

  const brand = link(m.logo)
    ? `<img src="${link(m.logo)}" alt="${esc(m.company)}" height="44" style="display:block;border:0;height:44px;width:auto;">`
    : `<span style="${font}font-size:20px;font-weight:bold;color:#111111;">${esc(m.company)}</span>`;
  if (m.company.trim() || link(m.logo)) parts.push(row(brand, '28px 32px 20px'));
  if (link(m.hero)) parts.push(row(`<img src="${link(m.hero)}" alt="" width="600" style="display:block;border:0;width:100%;max-width:600px;height:auto;">`, '0'));
  if (m.headline.trim()) parts.push(row(`<h1 style="${font}font-size:28px;line-height:34px;color:#111111;margin:0;">${esc(m.headline)}</h1>`, '28px 32px 12px'));
  if (m.body.trim()) parts.push(row(paras(m.body, text)));
  if (m.button.trim() && link(m.buttonLink))
    parts.push(
      row(
        `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${accent}" style="border-radius:6px;"><a href="${link(m.buttonLink)}" style="${font}display:inline-block;padding:14px 26px;font-size:16px;font-weight:bold;color:${onColour(accent)};text-decoration:none;">${esc(m.button)}</a></td></tr></table>`,
        '4px 32px 28px'
      )
    );

  for (const s of m.stories.filter((x) => x.title.trim() || x.text.trim())) {
    const title = `<h2 style="${font}font-size:20px;line-height:26px;color:#111111;margin:0 0 8px;">${esc(s.title)}</h2>`;
    const more = link(s.link) ? `<a href="${link(s.link)}" style="${font}font-size:16px;font-weight:bold;color:#111111;">Read more</a>` : '';
    parts.push(
      row(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e3ded3;"><tr><td style="padding:24px 0;">${
          link(s.image) ? `<img src="${link(s.image)}" alt="" width="536" style="display:block;border:0;width:100%;max-width:536px;height:auto;margin:0 0 16px;">` : ''
        }${title}${paras(s.text, text)}${more}</td></tr></table>`
      )
    );
  }
  if (m.footer.trim()) parts.push(row(paras(m.footer, `${font}font-size:13px;line-height:20px;color:#6b665d;margin:0 0 8px;`), '20px 32px 28px'));

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(m.headline || m.company)}</title></head>
<body style="margin:0;padding:0;background:#f3f0e9;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3f0e9;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-top:6px solid ${accent};">
${parts.join('\n')}
</table>
</td></tr></table>
</body></html>`;
}
