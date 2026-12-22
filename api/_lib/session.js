// Signed cookies with Web Crypto, so the same code runs in functions and in middleware.
// Token = base64url(JSON payload) + "." + base64url(HMAC-SHA256(payload)).

export const SESSION_COOKIE = 'savi_s';
export const OAUTH_COOKIE = 'savi_o';
export const SESSION_DAYS = 30;

// Everything a buyer can own. Personal Brand (id: personal-growth) includes all the others.
// private-call and live-breakdowns are time with Savi on Discord, so they have no /vault folder.
export const COURSES = ['personal-growth', 'social-confidence', 'basic', 'private-call', 'live-breakdowns'];

const enc = new TextEncoder();
const dec = new TextDecoder();

function b64u(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64u(str) {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

// SESSION_SECRET if the project sets one; otherwise a key derived from the Whop client secret,
// which the project already has, so no extra setup is needed.
export function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  const w = process.env.WHOP_CLIENT_SECRET;
  if (w && w.length >= 8) return `savi-session-v1:${w}`;
  throw new Error('No SESSION_SECRET or WHOP_CLIENT_SECRET');
}

let keyCache = null;
async function key() {
  if (keyCache) return keyCache;
  keyCache = await crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return keyCache;
}

export async function seal(payload) {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await key(), enc.encode(body)));
  return `${body}.${b64u(sig)}`;
}

export async function open(token) {
  if (!token || typeof token !== 'string') return null;
  const i = token.indexOf('.');
  if (i < 1) return null;
  const body = token.slice(0, i), sig = token.slice(i + 1);
  try {
    const ok = await crypto.subtle.verify('HMAC', await key(), unb64u(sig), enc.encode(body));
    if (!ok) return null;
    const p = JSON.parse(dec.decode(unb64u(body)));
    if (p.exp && Date.now() > p.exp) return null;
    return p;
  } catch {
    return null;
  }
}

export function readCookie(request, name) {
  const h = request.headers.get('cookie') || '';
  const m = h.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function cookie(name, value, { maxAge, httpOnly = true } = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'SameSite=Lax', 'Secure'];
  if (httpOnly) parts.push('HttpOnly');
  if (maxAge !== undefined) parts.push(`Max-Age=${maxAge}`);
  return parts.join('; ');
}

export async function getSession(request) {
  return open(readCookie(request, SESSION_COOKIE));
}

// What a course path needs. Personal Brand unlocks everything.
export function canOpen(session, course) {
  if (!session || !Array.isArray(session.acc)) return false;
  if (session.acc.includes('personal-growth')) return COURSES.includes(course);
  return session.acc.includes(course);
}

// Only same-site paths are allowed as a post sign in destination.
export function safeNext(n) {
  if (typeof n !== 'string' || !n.startsWith('/') || n.startsWith('//') || n.includes('\\')) return '/learn';
  return n.slice(0, 300);
}
