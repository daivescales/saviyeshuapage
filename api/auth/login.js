import { seal, cookie, safeNext, OAUTH_COOKIE } from '../_lib/session.js';
import { appId } from '../_lib/whop.js';

const b64u = buf => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// GET /api/auth/login?next=/learn/...  →  Whop sign in (OAuth + PKCE)
export async function GET(request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get('next'));
  const origin = url.origin;
  const id = appId();
  if (!id || !process.env.WHOP_CLIENT_SECRET) {
    return Response.redirect(`${origin}/signin?error=config`, 302);
  }

  const verifier = b64u(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  const nonce = b64u(crypto.getRandomValues(new Uint8Array(16)));
  const redirectUri = `${origin}/api/auth/callback/whop`;

  // PKCE verifier rides inside the signed state, so a browser that drops the cookie still signs in.
  const state = await seal({ v: verifier, n: next, u: redirectUri, exp: Date.now() + 15 * 60e3, r: nonce });

  const a = new URL('https://api.whop.com/oauth/authorize');
  a.searchParams.set('client_id', id);
  a.searchParams.set('redirect_uri', redirectUri);
  a.searchParams.set('response_type', 'code');
  a.searchParams.set('scope', 'openid profile email');
  a.searchParams.set('state', state);
  a.searchParams.set('nonce', nonce);
  a.searchParams.set('code_challenge', challenge);
  a.searchParams.set('code_challenge_method', 'S256');

  return new Response(null, {
    status: 302,
    headers: {
      Location: a.toString(),
      'Set-Cookie': cookie(OAUTH_COOKIE, nonce, { maxAge: 900 }),
      'Cache-Control': 'no-store'
    }
  });
}
