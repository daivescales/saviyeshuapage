import { put, head } from '@vercel/blob';
import { getSession, secret } from './_lib/session.js';

// Course progress, notes and worksheet answers, saved per Whop user.
// Stored as one small JSON file per user in Vercel Blob (BLOB_READ_WRITE_TOKEN).
// Without a Blob store connected the site still works: progress lives in the browser only.
//
// State shape: { done: { lessonId: t }, notes: { key: { v, t } }, last: { course: { id, t } } }
// t is a ms timestamp; a negative done value means "un-ticked at |t|". Merging keeps the newest entry per key.

const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const enabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function pathFor(sub) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${secret()}:progress:${sub}`));
  return `progress/${Buffer.from(d).toString('hex').slice(0, 40)}.json`;
}

const tOf = v => (typeof v === 'number' ? Math.abs(v) : v && typeof v.t === 'number' ? v.t : 0);
function merge(a = {}, b = {}) {
  const out = {};
  for (const k of ['done', 'notes', 'last']) {
    const A = (a && a[k]) || {}, B = (b && b[k]) || {};
    const m = { ...A };
    for (const [key, v] of Object.entries(B)) if (!(key in m) || tOf(v) >= tOf(m[key])) m[key] = v;
    out[k] = m;
  }
  return out;
}

function clean(s) {
  const o = { done: {}, notes: {}, last: {} };
  if (!s || typeof s !== 'object') return o;
  for (const [k, v] of Object.entries(s.done || {})) if (typeof v === 'number' && k.length < 80) o.done[k] = v;
  for (const [k, v] of Object.entries(s.notes || {})) if (v && typeof v.v === 'string' && typeof v.t === 'number' && k.length < 120) o.notes[k] = { v: v.v.slice(0, 8000), t: v.t };
  for (const [k, v] of Object.entries(s.last || {})) if (v && typeof v.id === 'string' && typeof v.t === 'number' && k.length < 40) o.last[k] = { id: v.id.slice(0, 80), t: v.t, at: typeof v.at === 'number' ? v.at : undefined };
  return o;
}

async function load(p) {
  try {
    const h = await head(p);
    const r = await fetch(`${h.url}?v=${Date.now()}`, { cache: 'no-store' });
    return r.ok ? await r.json() : {};
  } catch { return {}; }
}

export async function GET(request) {
  const s = await getSession(request);
  if (!s) return json({ error: 'signed_out' }, 401);
  if (!enabled()) return json({ sync: false, state: null });
  return json({ sync: true, state: clean(await load(await pathFor(s.sub))) });
}

export async function POST(request) {
  const s = await getSession(request);
  if (!s) return json({ error: 'signed_out' }, 401);
  if (!enabled()) return json({ sync: false });
  const raw = await request.text();
  if (raw.length > 400_000) return json({ error: 'too_big' }, 413);
  let incoming;
  try { incoming = clean(JSON.parse(raw)); } catch { return json({ error: 'bad_json' }, 400); }
  const p = await pathFor(s.sub);
  const state = merge(clean(await load(p)), incoming);
  await put(p, JSON.stringify(state), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
  return json({ sync: true, state });
}
