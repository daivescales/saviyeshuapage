import { Whop } from '@whop/sdk';
import { CATALOG, planFor } from './_lib/catalog.js';

// POST /api/checkout  { course }  →  { id: 'ch_…' }
// Creates a Whop checkout configuration for the offer's live plan. The checkout page mounts
// Whop's embedded checkout (Whop Elements) from that id. Whop refuses plan ids passed straight
// to the embed ("This checkout is no longer available"), so the configuration is made here,
// with the server's API key.
// 409 { error: 'not_open' } means the offer can't be sold yet: it has no Whop plan, or the plan's
// price in Whop isn't the price shown on the site (see api/_lib/catalog.js).
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

let client = null;

export async function POST(request) {
  let body = {};
  try { body = JSON.parse((await request.text()).slice(0, 2000)) || {}; } catch { /* ignore */ }
  const course = typeof body.course === 'string' ? body.course : '';
  if (!Object.hasOwn(CATALOG, course)) return json({ error: 'unknown course' }, 400);
  const plan_id = planFor(course);
  if (!plan_id) return json({ error: 'not_open' }, 409);
  if (!process.env.WHOP_API_KEY) return json({ error: 'checkout not configured' }, 503);

  const origin = new URL(request.url).origin;
  try {
    client = client || new Whop({ apiKey: process.env.WHOP_API_KEY });

    // Never charge a different amount from the one on the page. If Whop won't tell us the price, carry on
    // as before: the payment form still shows the buyer Whop's own total.
    const plan = await client.plans.retrieve(plan_id).catch(e => {
      console.warn('[checkout] could not read plan price', course, e && (e.status || ''), e && e.message);
      return null;
    });
    const want = CATALOG[course].price;
    if (plan && (Number(plan.initial_price) !== want || Number(plan.renewal_price) > 0)) {
      console.error(`[checkout] ${course} is closed: Whop plan ${plan_id} costs ${plan.initial_price} (renewal ${plan.renewal_price}), the site says ${want} once. Fix the plan in Whop or api/_lib/catalog.js.`);
      return json({ error: 'not_open' }, 409);
    }

    const cfg = await client.checkoutConfigurations.create({
      plan_id,
      mode: 'payment',
      redirect_url: `${origin}/checkout/${course}?paid=1`,
      metadata: { course, source: 'saviyeshua-site' },
      ...(/^biz_/.test(process.env.WHOP_COMPANY_ID || '') ? { account_id: process.env.WHOP_COMPANY_ID } : {})
    });
    if (!cfg || !cfg.id) throw new Error('no id');
    return json({ id: cfg.id, url: cfg.purchase_url || null });
  } catch (e) {
    console.error('[checkout] create configuration failed', course, e && (e.status || ''), e && e.message);
    return json({ error: 'could not start checkout' }, 502);
  }
}
