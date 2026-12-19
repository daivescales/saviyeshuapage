import { put, head } from '@vercel/blob';
import { Whop } from '@whop/sdk';
import { getSession, secret } from './_lib/session.js';

// Course progress, notes and worksheet answers, saved per Whop user.
//
// Where it lives:
//  1) Whop: on the buyer's own Whop membership, as metadata (keys savi_p0, savi_p1, …, savi_pn).
//     Whop allows 50 keys of 500 characters each, so the copy kept there holds every ticked lesson
//     and the last position, plus as many notes as fit (newest first).
//  2) Vercel Blob (when BLOB_READ_WRITE_TOKEN is set): the full copy, notes included.
// Reads merge both. Writes go to both. Accounts with no Whop membership (free/comp emails) use Blob only.
//
// State shape: { done: { lessonId: t }, notes: { key: { v, t } }, last: { course: { id, t } } }
// t is a ms timestamp; a negative done value means "un-ticked at |t|". Merging keeps the newest entry per key.

const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const blobOn = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/* ---------- merge / clean ---------- */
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
  for (const [k, v] of Object.entries(s.last || {})) if (v && typeof v.id === 'string' && typeof v.t === 'number' && k.length < 40) o.last[k] = { id: v.id.slice(0, 80), t: v.t, ...(typeof v.at === 'number' ? { at: v.at } : {}) };
  return o;
}

/* ---------- Vercel Blob ---------- */
async function blobPath(sub) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${secret()}:progress:${sub}`));
  return `progress/${Buffer.from(d).toString('hex').slice(0, 40)}.json`;
}
async function blobLoad(p) {
  try {
    const h = await head(p);
    const r = await fetch(`${h.url}?v=${Date.now()}`, { cache: 'no-store' });
    return r.ok ? await r.json() : {};
  } catch { return {}; }
}
async function blobSave(p, state) {
  await put(p, JSON.stringify(state), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
}

/* ---------- Whop membership metadata ---------- */
const PREFIX = 'savi_p', COUNT = 'savi_pn', CHUNK = 480, MAX_CHUNKS = 38; // leaves room for the checkout's own keys
const LIVE = new Set(['active', 'trialing', 'completed', 'past_due']);
let client = null;
const whop = () => (process.env.WHOP_API_KEY ? (client = client || new Whop({ apiKey: process.env.WHOP_API_KEY })) : null);

// The user's membership in this company. Prefers the one already holding progress, then a live one.
async function findMembership(sub) {
  const w = whop();
  if (!w || !sub) return null;
  const page = await w.memberships.list({ user_ids: [sub], first: 50, ...(process.env.WHOP_COMPANY_ID ? { company_id: process.env.WHOP_COMPANY_ID } : {}) });
  const rows = page.data || page.getPaginatedItems?.() || [];
  return rows.find(m => m.metadata && m.metadata[COUNT] != null)
    || rows.find(m => LIVE.has(String(m.status)))
    || rows[0] || null;
}

function fromMeta(meta) {
  const n = Number(meta && meta[COUNT]) || 0;
  if (!n) return {};
  let s = '';
  for (let i = 0; i < n; i++) s += typeof meta[PREFIX + i] === 'string' ? meta[PREFIX + i] : '';
  try { return JSON.parse(s); } catch { return {}; }
}

// Fits the state into Whop's metadata limits: lessons and positions always, notes newest first.
function toChunks(state) {
  const base = { done: state.done, last: state.last, notes: {} };
  const notes = Object.entries(state.notes).sort((a, b) => b[1].t - a[1].t);
  let s = JSON.stringify(base);
  for (const [k, v] of notes) {
    base.notes[k] = v;
    const t = JSON.stringify(base);
    if (t.length > CHUNK * MAX_CHUNKS) { delete base.notes[k]; continue; }
    s = t;
  }
  if (s.length > CHUNK * MAX_CHUNKS) s = JSON.stringify({ done: state.done, last: state.last, notes: {} });
  const out = [];
  for (let i = 0; i < s.length && out.length < MAX_CHUNKS; i += CHUNK) out.push(s.slice(i, i + CHUNK));
  return out;
}

async function whopSave(m, state) {
  const meta = {};
  for (const [k, v] of Object.entries(m.metadata || {})) if (!k.startsWith(PREFIX)) meta[k] = v; // keep the checkout's keys
  const chunks = toChunks(state);
  chunks.forEach((c, i) => { meta[PREFIX + i] = c; });
  meta[COUNT] = chunks.length;
  await whop().memberships.update(m.id, { metadata: meta });
}

/* ---------- handlers ---------- */
async function loadAll(sub) {
  const [m, blob] = await Promise.all([
    findMembership(sub).catch(e => { console.error('[progress] whop read', e && (e.status || ''), e && e.message); return null; }),
    blobOn() ? blobPath(sub).then(async p => ({ p, s: await blobLoad(p) })) : null
  ]);
  const state = merge(clean(blob ? blob.s : {}), clean(m ? fromMeta(m.metadata) : {}));
  return { m, blob, state };
}

export async function GET(request) {
  const s = await getSession(request);
  if (!s) return json({ error: 'signed_out' }, 401);
  const { m, blob, state } = await loadAll(s.sub);
  if (!m && !blob) return json({ sync: false, state: null });
  return json({ sync: true, whop: Boolean(m), state });
}

export async function POST(request) {
  const s = await getSession(request);
  if (!s) return json({ error: 'signed_out' }, 401);
  const raw = await request.text();
  if (raw.length > 400_000) return json({ error: 'too_big' }, 413);
  let incoming;
  try { incoming = clean(JSON.parse(raw)); } catch { return json({ error: 'bad_json' }, 400); }

  const { m, blob, state: saved } = await loadAll(s.sub);
  if (!m && !blob) return json({ sync: false });
  const state = merge(saved, incoming);

  const results = await Promise.allSettled([
    m ? whopSave(m, state) : Promise.resolve('skip'),
    blob ? blobSave(blob.p, state) : Promise.resolve('skip')
  ]);
  const [w, b] = results;
  if (w.status === 'rejected') console.error('[progress] whop write', w.reason && (w.reason.status || ''), w.reason && w.reason.message);
  if (b.status === 'rejected') console.error('[progress] blob write', b.reason && b.reason.message);
  // Fail only if nothing could be saved, so the browser keeps it and tries again.
  if (results.every(r => r.status === 'rejected' || r.value === 'skip')) return json({ error: 'save_failed' }, 502);
  return json({ sync: true, whop: w.status === 'fulfilled' && w.value !== 'skip', state });
}
