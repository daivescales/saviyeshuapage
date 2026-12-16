import { next } from '@vercel/functions';
import { getSession, canOpen } from './api/_lib/session.js';

// Guards the members area.
//  /learn/...                 signed out → /signin?next=...
//  /vault/<course>/...        course text and videos; only served to people who own that course
export const config = { matcher: ['/learn', '/learn/:path*', '/vault/:path*'] };

export default async function middleware(request) {
  const url = new URL(request.url);
  let s = null;
  try { s = await getSession(request); } catch { s = null; }

  if (url.pathname === '/learn' || url.pathname.startsWith('/learn/')) {
    if (!s) return Response.redirect(`${url.origin}/signin?next=${encodeURIComponent(url.pathname + url.search)}`, 302);
    return next({ headers: { 'Cache-Control': 'private, no-store' } });
  }

  const course = url.pathname.split('/')[2] || '';
  if (!s) return new Response('Sign in to open this.', { status: 401, headers: { 'Cache-Control': 'no-store' } });
  if (!canOpen(s, course)) return new Response('This is part of a course you do not own yet.', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  return next({ headers: { 'Cache-Control': 'private, max-age=600', 'X-Robots-Tag': 'noindex' } });
}
