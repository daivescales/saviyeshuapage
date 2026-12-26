import { Whop } from '@whop/sdk';
import { seal, cookie, COURSES, SESSION_COOKIE, SESSION_DAYS } from './session.js';
import { resources } from './catalog.js';

export function appId() { return process.env.NEXT_PUBLIC_WHOP_APP_ID || process.env.WHOP_CLIENT_ID || ''; }

function emails(name) {
  return (process.env[name] || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
}

let client = null;
function whop() {
  if (!process.env.WHOP_API_KEY) return null;
  if (!client) client = new Whop({ apiKey: process.env.WHOP_API_KEY });
  return client;
}

// Whop accounts that get everything for free. Whop user ids, not usernames: a username can be
// changed and then taken by someone else, the id can't.
const COMP_USERS = new Set([
  'user_zHKu0SqKoAC6F' // Savi (@savireborn)
]);

const LIVE = new Set(['active', 'trialing', 'completed', 'past_due']);

/**
 * Works out which courses a Whop user owns.
 * Returns { acc: string[], sure: boolean }. sure=false means Whop could not be reached,
 * so the caller should keep whatever access it already knew about instead of revoking it.
 */
export async function lookupAccess(userId, email) {
  if (COMP_USERS.has(userId)) return { acc: [...COURSES], sure: true, comp: true };
  const comp = [...emails('COMP_EMAILS'), ...emails('ADMIN_EMAILS')];
  if (email && comp.includes(String(email).toLowerCase())) return { acc: [...COURSES], sure: true, comp: true };

  const w = whop();
  if (!w || !userId) return { acc: [], sure: false };
  const R = resources();
  const owned = new Set();
  let reached = false;

  // 1) Ask Whop directly per product/plan.
  const checks = [];
  for (const [course, ids] of Object.entries(R)) {
    for (const id of ids) {
      checks.push(w.users.checkAccess(id, { id: userId })
        .then(r => { reached = true; if (r && r.has_access) owned.add(course); })
        .catch(() => {}));
    }
  }
  // 2) And read their memberships, in case a plan id is not a checkable resource.
  checks.push((async () => {
    try {
      const page = await w.memberships.list({ user_ids: [userId], first: 50, ...(process.env.WHOP_COMPANY_ID ? { company_id: process.env.WHOP_COMPANY_ID } : {}) });
      reached = true;
      const rows = page.data || page.getPaginatedItems?.() || [];
      for (const m of rows) {
        if (!LIVE.has(String(m.status))) continue;
        const ids = [m.plan?.id, m.product?.id, m.plan_id, m.product_id].filter(Boolean);
        for (const [course, list] of Object.entries(R)) if (ids.some(i => list.includes(i))) owned.add(course);
      }
    } catch { /* ignore */ }
  })());

  await Promise.all(checks);
  if (owned.has('personal-growth')) COURSES.forEach(c => owned.add(c)); // the bundle includes everything
  return { acc: [...owned], sure: reached };
}

export async function sessionCookie(p) {
  const now = Date.now();
  const payload = { ...p, chk: p.chk || now, exp: now + SESSION_DAYS * 864e5 };
  return { payload, header: cookie(SESSION_COOKIE, await seal(payload), { maxAge: SESSION_DAYS * 86400 }) };
}
