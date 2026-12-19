import { getSession } from './_lib/session.js';
import { lookupAccess, sessionCookie } from './_lib/whop.js';

const RECHECK_MS = 5 * 60e3;
const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } });

// GET /api/me  → who is signed in and which courses they own. Re-asks Whop every few minutes,
// so a purchase shows up without signing out, and a cancelled membership locks again.
// GET /api/me?fresh=1 forces the re-check (used by the "I just bought it" button).
export async function GET(request) {
  const s = await getSession(request);
  // Signed out is a normal answer (200 with user: null), so pages that only ask "am I signed in?"
  // don't log a failed request in the browser console.
  if (!s) return json({ user: null, acc: [] });

  const fresh = new URL(request.url).searchParams.get('fresh') === '1';
  let p = s, set = {};
  if (fresh || Date.now() - (s.chk || 0) > RECHECK_MS) {
    const { acc, sure } = await lookupAccess(s.sub, s.email);
    // Whop unreachable → keep what we knew. Reached → trust it (grants and revokes).
    const next = sure ? acc : s.acc;
    const { payload, header } = await sessionCookie({ ...s, acc: next, chk: Date.now(), exp: undefined });
    p = payload; set = { 'Set-Cookie': header };
  }
  return json({ user: { id: p.sub, name: p.name, username: p.user, email: p.email, pic: p.pic }, acc: p.acc || [] }, 200, set);
}
