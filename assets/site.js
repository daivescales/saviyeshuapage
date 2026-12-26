/* Savi Yeshua — shared behaviour for checkout / sign in / sign out pages.
   Sign in, access and the courses all run on this site (api/, middleware.js, learn.html). */
window.SAVI_ANKH = window.SAVI_ANKH ||
  '<path pathLength="1" fill-rule="evenodd" d="M44.5 77C31 64 22 49 22 34 22 16 34.5 4 50 4s28 12 28 30c0 15-9 30-22.5 43C67 76 79 73 90 67.5 87.5 78 87.5 87 90 100.5 79 95 67 92 56 91.5 56.5 122 59.5 152 68 176H32C40.5 152 43.5 122 44 91.5 33 92 21 95 10 100.5 12.5 87 12.5 78 10 67.5 21 73 33 76 44.5 77ZM50 15.5C41.5 15.5 35 22.5 35 34.5 35 46.5 41.5 58 50 68.5 58.5 58 65 46.5 65 34.5 65 22.5 58.5 15.5 50 15.5Z"/>';
window.SAVI = {
  // Free community server (no course content, just people to talk to).
  DISCORD: 'https://discord.gg/h99CSPT92a',
  // Everything on sale, in the order it's shown. Whop plan ids and the server's copy of the prices live in
  // api/_lib/catalog.js: change a price in both places and in Whop, or checkout stays closed for that offer.
  // time: true = time with Savi on Discord (no lessons). launch: true = the launch code works on it.
  // up = the step-up shown on its checkout page.
  COURSES: {
    'basic': {
      title: 'Social Confidence Basic', short: 'Basic', price: 49,
      tag: 'Video + 3 scripts',
      line: 'One video from me and three short scripts: what to say first, what to say next, and how to finish well.',
      img: '/assets/course-basic', alt: 'Social Confidence Basic course cover',
      up: { to: 'social-confidence', title: 'Want to see it done, not just read it?', text: 'Basic gives you the words. The Masterclass shows ten real approaches, second by second, so you learn when to use them.' }
    },
    'social-confidence': {
      title: 'Social Confidence Masterclass', short: 'Masterclass', price: 250, launch: true,
      tag: 'Video masterclass',
      line: 'The psychology behind what I do, written on screen as it happens. Ten real approaches, broken down second by second.',
      img: '/assets/course-social', alt: 'Social Confidence Masterclass cover',
      up: { to: 'personal-growth', title: 'Thinking about a call or a page of your own?', text: 'Personal Brand includes this Masterclass, private calls with me, the live breakdowns and the full course on growing your social media.' }
    },
    'personal-growth': {
      title: 'Personal Brand', short: 'Personal Brand', price: 599, launch: true, badge: 'Includes all four others',
      tag: 'Everything included',
      line: 'How I grew my social media, written as a 35-chapter book. The Masterclass, Basic, private calls and live breakdowns all come with it.',
      img: '/assets/course-brand', alt: 'Personal Brand course cover'
    },
    'private-call': {
      title: 'Private Call with Savi', short: 'Private call', price: 80, time: true,
      tag: '1:1 · 30 minutes',
      line: 'Thirty minutes, just you and me. On Discord, or by phone if you prefer. Bring the situation you’re stuck on.',
      img: '/assets/course-call', alt: 'Private call with Savi',
      up: { to: 'personal-growth', title: 'Planning on more than one call?', text: 'Personal Brand comes with private calls, the live breakdowns, both Social Confidence courses and the course on growing your page.' }
    },
    'live-breakdowns': {
      title: 'Live Breakdown Calls', short: 'Live breakdowns', price: 150, time: true,
      tag: 'Live group calls',
      line: 'I go live, play my own videos and break down what I did and why, with relationship advice for men and women.',
      img: '/assets/course-live', alt: 'Live breakdown calls with Savi',
      up: { to: 'personal-growth', title: 'Want the calls and the courses?', text: 'Personal Brand includes these live calls, private calls with me, both Social Confidence courses and the course on growing your page.' }
    }
  },
  // Consent wording logged by /api/consent when someone ticks the box and pays.
  CONSENT: 'I have read the terms and understand this is a digital product with instant access, so all sales are final and there are no refunds.',
  CONSENT_V: 'v3-2026-12-14',
  // The same for calls, which are arranged on Discord instead of opening instantly.
  CONSENT_TIME: 'I have read the terms and understand this is time with Savi arranged through Discord, so all sales are final and there are no refunds.',
  CONSENT_TIME_V: 'v1-time-2026-12-21',
  signInUrl(next = '/learn') { return `/api/auth/login?next=${encodeURIComponent(next)}`; },
  signOutUrl() { return `/api/auth/logout?return=${encodeURIComponent('/signout?done=1')}`; }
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
