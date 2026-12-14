// ─────────────────────────────────────────────────────────────
// Access control: the ONE place to wire up Whop.
//
// Right now every course is unlocked so you can build and preview.
// When you're ready to lock the courses:
//   1. Put your Whop checkout links below.
//   2. Replace hasAccess() with a real check. The usual Whop setup is
//      "Sign in with Whop" (OAuth), then check the user's membership for the
//      product ID with the Whop API on the server and return true/false.
// Every lesson page already calls hasAccess() and shows the locked screen
// when it returns false, so nothing else needs to change.
// ─────────────────────────────────────────────────────────────

export const CHECKOUT_URLS: Record<string, string> = {
  "the-savi-effect": "https://whop.com/checkout/REPLACE_ME",
  "brand-blueprint": "https://whop.com/checkout/REPLACE_ME",
};

export async function hasAccess(_courseSlug: string): Promise<boolean> {
  return true;
}
