import { cookie, safeNext, SESSION_COOKIE } from '../_lib/session.js';

// GET /api/auth/logout?return=/signout?done=1
export async function GET(request) {
  const url = new URL(request.url);
  const to = safeNext(url.searchParams.get('return') || '/signout?done=1');
  return new Response(null, {
    status: 302,
    headers: { Location: `${url.origin}${to === '/learn' ? '/signout?done=1' : to}`, 'Set-Cookie': cookie(SESSION_COOKIE, '', { maxAge: 0 }), 'Cache-Control': 'no-store' }
  });
}
