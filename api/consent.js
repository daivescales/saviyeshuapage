import { getSession } from './_lib/session.js';

// POST /api/consent — records that the buyer ticked "all sales are final" before paying.
// Kept in the Vercel function logs (search "[consent]"); the Whop receipt is the payment record.
export async function POST(request) {
  let body = {};
  try { body = JSON.parse((await request.text()).slice(0, 4000)); } catch { /* ignore */ }
  const s = await getSession(request).catch(() => null);
  console.log('[consent]', JSON.stringify({
    at: new Date().toISOString(),
    whopUser: s?.sub || null,
    receiptId: typeof body.receiptId === 'string' ? body.receiptId.slice(0, 80) : null,
    wordingVersion: typeof body.wordingVersion === 'string' ? body.wordingVersion.slice(0, 40) : null,
    wording: typeof body.wordingText === 'string' ? body.wordingText.slice(0, 400) : null,
    ip: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
    ua: (request.headers.get('user-agent') || '').slice(0, 200)
  }));
  return new Response(null, { status: 204 });
}
