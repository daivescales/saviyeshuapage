/* Savi Yeshua — shared behaviour for checkout / sign in / sign out pages.
   All Whop plumbing lives in SAVI below. */
window.SAVI_ANKH = window.SAVI_ANKH ||
  '<path d="M50 80C33 64 26 48 26 34 26 18 37 8 50 8s24 10 24 26c0 14-7 30-24 46Z"/>' +
  '<path d="M14 84H86M50 80V174"/>';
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
  CONSENT: 'I have read the terms and understand there is a ten day refund window from the date of purchase.',
  CONSENT_V: 'v2-2026-08-13',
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

})();
