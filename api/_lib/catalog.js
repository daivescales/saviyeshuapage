// Everything Savi sells: which Whop plan the checkout uses, what it must cost, and which Whop
// products / plans unlock it. This is the only place on the server to edit when a plan changes.
//
// To open a new offer: create the product and plan in Whop, then either paste the plan id below
// (`plan`) or set the env var named in `env` on Vercel. Until there is a plan id the checkout page
// says the offer isn't open yet. `price` must match the plan's price in Whop: if they differ,
// checkout stays closed instead of charging an amount the page didn't show.
const e = () => process.env;

export const CATALOG = {
  'basic': { env: 'WHOP_PLAN_BASIC', plan: '', price: 49, unlock: [] },
  'social-confidence': {
    env: 'WHOP_PLAN_SOCIAL_CONFIDENCE', plan: 'plan_wwWrpag0EX5Uj', price: 250,
    // live product, plus the old (deleted) plan so earlier buyers keep access
    unlock: ['prod_Ydr2aqmuzEyRV', 'plan_wwWrpag0EX5Uj', 'plan_fBp9pSs1S4xdX'],
    legacyEnv: ['NEXT_PUBLIC_WHOP_PRODUCT_ID', 'NEXT_PUBLIC_WHOP_PLAN_ID']
  },
  'private-call': { env: 'WHOP_PLAN_PRIVATE_CALL', plan: '', price: 80, unlock: [] },
  'live-breakdowns': { env: 'WHOP_PLAN_LIVE_BREAKDOWNS', plan: '', price: 150, unlock: [] },
  // Sold on the site as "Personal Brand"; the id stays so existing buyers and links keep working.
  'personal-growth': {
    env: 'WHOP_PLAN_PERSONAL_BRAND', plan: 'plan_K19MY3wApGY0C', price: 599,
    unlock: ['prod_jUKtf1SymcKqH', 'plan_K19MY3wApGY0C', 'plan_rf4iarjLNth3v'],
    legacyEnv: ['NEXT_PUBLIC_WHOP_PRODUCT_ID_PERSONAL_GROWTH', 'NEXT_PUBLIC_WHOP_PLAN_ID_PERSONAL_GROWTH']
  }
};

export const planFor = id => (CATALOG[id] ? String(e()[CATALOG[id].env] || CATALOG[id].plan || '').trim() : '');

// { offerId: [product and plan ids that unlock it] }
export function resources() {
  const out = {};
  for (const [id, c] of Object.entries(CATALOG)) {
    out[id] = [...new Set([planFor(id), ...c.unlock, ...(c.legacyEnv || []).map(k => e()[k])]
      .filter(Boolean).map(s => String(s).trim()).filter(Boolean))];
  }
  return out;
}
