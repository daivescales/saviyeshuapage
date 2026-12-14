/* Savi Yeshua — shared behaviour for checkout / sign in / sign out pages.
   All Whop plumbing lives in SAVI below. */
window.SAVI_ANKH = window.SAVI_ANKH ||
  '<path d="M50 84C33 66 23 50 25 33 26 17 37 6 50 6s24 11 25 27c2 17-8 33-25 51z"/>' +
  '<path d="M50 73C38 59 31 47 32.5 34 33.6 21 41 13 50 13s16.4 8 17.5 21c1.5 13-5.5 25-17.5 39z"/>' +
  '<path d="M47 85.5 11 80.5 9.5 99.5 46.5 94 42 173H58L53.5 94 90.5 99.5 89 80.5 53 85.5Q50 87.5 47 85.5Z"/>';
window.SAVI = {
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

  // curtain
  const cur = document.querySelector('.cur');
  if (cur) {
    const lift = () => { cur.classList.add('up'); document.body.classList.add('go'); setTimeout(() => cur.remove(), 1400); };
    if (RM) lift(); else setTimeout(lift, 850);
  } else document.body.classList.add('go');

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
  setTimeout(() => saviReveal(), RM ? 0 : 700);

  // tab title: rotates, then pleads when they leave
  const T = window.SAVI_TITLES || {
    on: [document.title, 'Read the room. Read the algorithm.', 'Same skill. Savi shows you both.'],
    off: ['👀 come back…', 'you were about to get it', 'savi’s still talking…']
  };
  let tm;
  const run = () => {
    clearInterval(tm); const L = document.hidden ? T.off : T.on; let k = 0; document.title = L[0];
    tm = setInterval(() => { k = (k + 1) % L.length; document.title = L[k]; }, document.hidden ? 1700 : 3200);
  };
  document.addEventListener('visibilitychange', run); run();

  // magnetic buttons (fine pointers only)
  if (!RM && matchMedia('(pointer:fine)').matches) $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
})();
