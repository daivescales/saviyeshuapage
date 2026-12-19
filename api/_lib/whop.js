import { Whop } from '@whop/sdk';
import { seal, cookie, SESSION_COOKIE, SESSION_DAYS } from './session.js';

// Which Whop products / plans unlock which course.
// Live product and plan ids, plus the old (deleted) plans so earlier buyers keep access.
// Env vars with the old app's names are still read if set.
function resources() {
  const e = process.env;
  return {
    'personal-growth': [e.NEXT_PUBLIC_WHOP_PRODUCT_ID_PERSONAL_GROWTH, e.NEXT_PUBLIC_WHOP_PLAN_ID_PERSONAL_GROWTH, 'prod_jUKtf1SymcKqH', 'plan_K19MY3wApGY0C', 'plan_rf4iarjLNth3v'],
    'social-confidence': [e.NEXT_PUBLIC_WHOP_PRODUCT_ID, e.NEXT_PUBLIC_WHOP_PLAN_ID, 'prod_Ydr2aqmuzEyRV', 'plan_wwWrpag0EX5Uj', 'plan_fBp9pSs1S4xdX']
  };
}
const uniq = a => [...new Set(a.filter(Boolean).map(s => String(s).trim()).filter(Boolean))];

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

const LIVE = new Set(['active', 'trialing', 'completed', 'past_due']);

/**
 * Works out which courses a Whop user owns.
 * Returns { acc: string[], sure: boolean }. sure=false means Whop could not be reached,
 * so the caller should keep whatever access it already knew about instead of revoking it.
 */
export async function lookupAccess(userId, email) {
  const comp = [...emails('COMP_EMAILS'), ...emails('ADMIN_EMAILS')];
  if (email && comp.includes(String(email).toLowerCase())) return { acc: ['personal-growth', 'social-confidence'], sure: true, comp: true };

  const w = whop();
  if (!w || !userId) return { acc: [], sure: false };
  const R = resources();
  const owned = new Set();
  let reached = false;

  // 1) Ask Whop directly per product/plan.
  const checks = [];
  for (const [course, ids] of Object.entries(R)) {
    for (const id of uniq(ids)) {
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
        for (const [course, list] of Object.entries(R)) if (ids.some(i => uniq(list).includes(i))) owned.add(course);
      }
    } catch { /* ignore */ }
  })());

  await Promise.all(checks);
  if (owned.has('personal-growth')) owned.add('social-confidence');
  return { acc: [...owned], sure: reached };
}

export async function sessionCookie(p) {
  const now = Date.now();
  const payload = { ...p, chk: p.chk || now, exp: now + SESSION_DAYS * 864e5 };
  return { payload, header: cookie(SESSION_COOKIE, await seal(payload), { maxAge: SESSION_DAYS * 86400 }) };
}
