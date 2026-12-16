import { Whop } from '@whop/sdk';

// POST /api/checkout  { course }  →  { id: 'ch_…' }
// Creates a Whop checkout configuration for the course's live plan. The checkout page mounts
// Whop's embedded checkout (Whop Elements) from that id. Whop refuses plan ids passed straight
// to the embed ("This checkout is no longer available"), so the configuration is made here,
// with the server's API key.
const PLANS = {
  'social-confidence': 'plan_fBp9pSs1S4xdX',
  'personal-growth': 'plan_rf4iarjLNth3v'
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

let client = null;

export async function POST(request) {
  let body = {};
  try { body = JSON.parse((await request.text()).slice(0, 2000)); } catch { /* ignore */ }
  const course = typeof body.course === 'string' ? body.course : '';
  const plan_id = PLANS[course];
  if (!plan_id) return json({ error: 'unknown course' }, 400);
  if (!process.env.WHOP_API_KEY) return json({ error: 'checkout not configured' }, 503);

  const origin = new URL(request.url).origin;
  try {
    client = client || new Whop({ apiKey: process.env.WHOP_API_KEY });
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
