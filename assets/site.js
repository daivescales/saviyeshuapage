/* Savi Yeshua — shared behaviour for checkout / sign in / sign out pages.
   All Whop plumbing lives in SAVI below. */
window.SAVI_ANKH = window.SAVI_ANKH ||
  '<path pathLength="1" fill-rule="evenodd" d="M44.5 77C31 64 22 49 22 34 22 16 34.5 4 50 4s28 12 28 30c0 15-9 30-22.5 43C67 76 79 73 90 67.5 87.5 78 87.5 87 90 100.5 79 95 67 92 56 91.5 56.5 122 59.5 152 68 176H32C40.5 152 43.5 122 44 91.5 33 92 21 95 10 100.5 12.5 87 12.5 78 10 67.5 21 73 33 76 44.5 77ZM50 15.5C41.5 15.5 35 22.5 35 34.5 35 46.5 41.5 58 50 68.5 58.5 58 65 46.5 65 34.5 65 22.5 58.5 15.5 50 15.5Z"/>';
window.SAVI = {
  // Free community server (no course content, just people to talk to).
  DISCORD: 'https://discord.gg/YQAEKdpQCx',
  // The course app: runs Whop sign in, provisions access after payment, and hosts the lessons.
  APP: 'https://savinoclout-rizz-blueprint.vercel.app',
  // Live Whop plans (production).
  COURSES: {
    'social-confidence': {
      plan: 'plan_fBp9pSs1S4xdX', title: 'Social Confidence', price: 250,
      tag: 'The Read · video breakdowns',
      line: 'Real approaches, broken down move by move. Read the room. Calibrate. Move with intention.',
      img: '/assets/course-social', alt: 'Social Confidence Masterclass: Talk, Connect, Dominate',
      inc: ['Clip breakdowns of real approaches', 'Presence, reading a room, the approach', 'Progress tracking and a training log', 'Downloadable worksheets and field cards', 'Lifetime access through Whop'],
      stats: [['10', 'lessons'], ['~158', 'minutes'], ['19', 'worksheets']]
    },
    'personal-growth': {
      plan: 'plan_rf4iarjLNth3v', title: 'Personal Growth', price: 450, badge: 'Viral Code included',
      tag: 'The Read + The Viral Code',
      line: 'Discord, one on one mentorship, and personalised videos. The Viral Code is included.',
      img: '/assets/course-brand', alt: 'Personal Brand Blueprint: Build, Grow, Monetize',
      inc: ['Discord community through the Whop product page', 'One on one mentorship', 'Personalised videos sent in Discord', 'The Viral Code, the written method', 'Lifetime access through Whop'],
      stats: [['9', 'lessons'], ['1:1', 'mentorship'], ['∞', 'access']]
    }
  },
  // true  = Whop's checkout form embedded right on the page.
  // false = button that opens Whop's hosted checkout page.
  // Whop currently answers "This checkout is no longer available" to the embedded form for both plans
  // (the hosted page works), so this stays false until embedded checkout is enabled on Whop.
  EMBED: false,
  hostedUrl(plan) { return `https://whop.com/checkout/${plan}/`; },
  // Must match the course app's REFUND_CONSENT_TEXT / VERSION exactly (lib/legal.ts).
  CONSENT: 'I have read the terms and understand this is a digital product with instant access, so all sales are final and there are no refunds.',
  CONSENT_V: 'v3-2026-12-14',
  signInUrl(next = '/learn') { return `${this.APP}/api/auth/login?next=${encodeURIComponent(next)}`; },
  signOutUrl() { return `${this.APP}/api/auth/logout?return=${encodeURIComponent(location.origin + '/signout?done=1')}`; }
};

(() => {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $$ = s => [...document.querySelectorAll(s)];

  document.body.classList.add('go');
  $$('[data-discord]').forEach(a => { a.href = window.SAVI.DISCORD; a.target = '_blank'; a.rel = 'noopener'; });

  // reveals with sibling stagger
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: .1 });
  window.saviReveal = root => (root || document).querySelectorAll('.rv:not(.in)').forEach(el => {
    if (!el.style.transitionDelay) {
      const sib = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
      const k = sib.indexOf(el); if (k > 0) el.style.transitionDelay = Math.min(k, 8) * .08 + 's';
    }
    io.observe(el);
  });
  saviReveal();

  // tab title calls them back when they tab away
  const base = document.title, away = ['👀 come back…', 'you were about to get it', 'it’s not luck. come back.', 'savi’s still talking…'];
  let k = 0, tm = 0, bt = 0;
  document.addEventListener('visibilitychange', () => {
    clearInterval(tm); clearTimeout(bt);
    if (document.hidden) { k = 0; document.title = away[0]; tm = setInterval(() => { k = (k + 1) % away.length; document.title = away[k]; }, 1800); }
    else { document.title = 'welcome back 👋'; bt = setTimeout(() => document.title = base, 1400); }
  });

})();
