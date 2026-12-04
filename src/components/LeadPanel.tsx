import { useEffect, useRef, useState } from 'react';
import { Box, Button, Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { leadAppFor, onToolUsed } from '../lib/safari';
import { C } from '../config/muiConfig';

// Same list as Card Desk (safari-hq-apps src/lib/apps-signup.ts ROLES).
const CATEGORIES = ['Tour operator', 'Camp or lodge', 'Travel agent', 'Supplier', 'Government or NGO', 'Shop or trader', 'Other'];
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string };
  }
}

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => res();
    s.onerror = () => rej();
    document.head.appendChild(s);
  });
}

export default function LeadPanel() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [f, setF] = useState({ name: '', company: '', contact: '', role: '', country: '', consent: false, website: '' });
  const token = useRef('');
  const box = useRef<HTMLDivElement>(null);
  const started = useRef(Date.now());

  useEffect(() => onToolUsed(() => setOpen(true)), []);
  useEffect(() => {
    setOpen(false);
    setState('idle');
  }, [pathname]);
  useEffect(() => {
    if (!open || !SITE_KEY || !box.current) return;
    started.current = Date.now();
    loadTurnstile()
      .then(() => window.turnstile?.render(box.current!, { sitekey: SITE_KEY, callback: (t: string) => (token.current = t) }))
      .catch(() => {});
  }, [open]);

  if (!open) return null;
  if (state === 'done')
    return (
      <Box className="press anim-pop lead-done" sx={{ p: 3, bgcolor: 'var(--yellow)', cursor: 'default' }}>
        <Typography fontWeight={600}>Thank you, {f.name.split(' ')[0]}. We will be in touch.</Typography>
      </Box>
    );

  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const ready = f.name.length > 1 && f.company.length > 1 && f.contact.length > 5 && f.role && f.consent;

  async function send() {
    setState('sending');
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...f, path: pathname, app: leadAppFor(pathname), startedAt: started.current, turnstile: token.current })
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) return setState('done');
      setMsg(j.error || 'That did not go through. Please try again.');
      setState('error');
    } catch {
      setMsg('No connection. Please try again.');
      setState('error');
    }
  }

  return (
    <Box component="section" aria-label="Stay in touch" className="press stripes anim-pop lead" sx={{ p: { xs: 2, md: 3 }, bgcolor: 'var(--yellow)', cursor: 'default', '&:hover': { transform: 'none', boxShadow: 'var(--sh)' } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={2}>
        <Typography component="h2" sx={{ font: '900 30px/1 var(--f-display)', textTransform: 'uppercase' }}>
          Done. Want more tools like this?
        </Typography>
        <Button onClick={() => setOpen(false)} sx={{ color: C.ink, minWidth: 0, textDecoration: 'underline' }}>
          No thanks
        </Button>
      </Stack>
      <Typography sx={{ color: C.ink, mb: 2, mt: 1, fontSize: 16 }}>
        Optional. Safari Tech Lab makes apps for safari businesses. Leave a contact and we will tell you when the next one is ready.
      </Typography>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <TextField size="small" label="Your name" value={f.name} onChange={set('name')} />
        <TextField size="small" label="Company" value={f.company} onChange={set('company')} />
        <TextField size="small" label="Email or WhatsApp" value={f.contact} onChange={set('contact')} />
        <TextField size="small" select label="Your business" value={f.role} onChange={set('role')}>
          {CATEGORIES.map((c) => (
            <MenuItem key={c} value={c}>
              {c}
            </MenuItem>
          ))}
        </TextField>
        <TextField size="small" label="Country (optional)" value={f.country} onChange={set('country')} />
        <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} style={{ position: 'absolute', left: -9999 }} />
      </Box>
      <FormControlLabel
        sx={{ mt: 1 }}
        control={<Checkbox checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />}
        label="Safari Tech Lab may contact me about its apps. I can say stop at any time."
      />
      <div ref={box} />
      <Stack direction="row" alignItems="center" gap={2} mt={1}>
        <Button variant="contained" disabled={!ready || state === 'sending'} onClick={send}>
          {state === 'sending' ? 'Sending...' : 'Keep me posted'}
        </Button>
        {state === 'error' && <Typography sx={{ color: C.sunDeep }}>{msg}</Typography>}
      </Stack>
    </Box>
  );
}
