import { open, cookie, readCookie, safeNext, OAUTH_COOKIE } from '../../_lib/session.js';
import { appId, lookupAccess, sessionCookie } from '../../_lib/whop.js';

// GET /api/auth/callback/whop  ←  Whop sends the user back here after sign in.
export async function GET(request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const fail = (why) => {
    console.error('[auth] sign in failed:', why);
    const h = new Headers({ Location: `${origin}/signin?error=${encodeURIComponent(why)}`, 'Cache-Control': 'no-store' });
    h.append('Set-Cookie', cookie(OAUTH_COOKIE, '', { maxAge: 0 }));
    return new Response(null, { status: 302, headers: h });
  };

  if (url.searchParams.get('error')) return fail('denied');
  const code = url.searchParams.get('code');
  const st = await open(url.searchParams.get('state'));
  if (!code || !st || !st.v) return fail('state');
  // If the cookie survived, it must match. (Some in-app browsers drop it; the signed state still protects us.)
  const nonceCookie = readCookie(request, OAUTH_COOKIE);
  if (nonceCookie && st.r && nonceCookie !== st.r) return fail('state');

  // code → tokens
  let tokens;
  try {
    const r = await fetch('https://api.whop.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'authorization_code', code, redirect_uri: st.u,
        client_id: appId(), client_secret: process.env.WHOP_CLIENT_SECRET, code_verifier: st.v
      })
    });
    if (!r.ok) { console.error('[auth] token', r.status, (await r.text()).slice(0, 300)); return fail('token'); }
    tokens = await r.json();
  } catch (e) { console.error('[auth] token', e); return fail('token'); }

  // who is it (Whop puts the user id in `sub`)
  let u;
  try {
    const r = await fetch('https://api.whop.com/oauth/userinfo', { headers: { Authorization: `Bearer ${tokens.access_token}` } });
    if (!r.ok) { console.error('[auth] userinfo', r.status); return fail('userinfo'); }
    u = await r.json();
    if (!u || typeof u.sub !== 'string') return fail('userinfo');
  } catch (e) { console.error('[auth] userinfo', e); return fail('userinfo'); }

  const { acc } = await lookupAccess(u.sub, u.email);
  const { header } = await sessionCookie({
    sub: u.sub,
    name: (u.name || u.preferred_username || '').slice(0, 60),
    user: (u.preferred_username || '').slice(0, 40),
    email: (u.email || '').slice(0, 120),
    pic: typeof u.picture === 'string' && u.picture.startsWith('https://') ? u.picture.slice(0, 400) : '',
    acc
  });

  const h = new Headers({ Location: `${origin}${safeNext(st.n)}`, 'Cache-Control': 'no-store' });
  h.append('Set-Cookie', header);
  h.append('Set-Cookie', cookie(OAUTH_COOKIE, '', { maxAge: 0 }));
  return new Response(null, { status: 302, headers: h });
}
