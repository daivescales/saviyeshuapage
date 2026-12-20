/* Savi Yeshua — shared behaviour for checkout / sign in / sign out pages.
   Sign in, access and the courses all run on this site (api/, middleware.js, learn.html). */
window.SAVI_ANKH = window.SAVI_ANKH ||
  '<path pathLength="1" fill-rule="evenodd" d="M44.5 77C31 64 22 49 22 34 22 16 34.5 4 50 4s28 12 28 30c0 15-9 30-22.5 43C67 76 79 73 90 67.5 87.5 78 87.5 87 90 100.5 79 95 67 92 56 91.5 56.5 122 59.5 152 68 176H32C40.5 152 43.5 122 44 91.5 33 92 21 95 10 100.5 12.5 87 12.5 78 10 67.5 21 73 33 76 44.5 77ZM50 15.5C41.5 15.5 35 22.5 35 34.5 35 46.5 41.5 58 50 68.5 58.5 58 65 46.5 65 34.5 65 22.5 58.5 15.5 50 15.5Z"/>';
window.SAVI = {
  // Free community server (no course content, just people to talk to).
  DISCORD: 'https://discord.gg/YQAEKdpQCx',
  // Live Whop plans (production).
  COURSES: {
    'social-confidence': {
      plan: 'plan_wwWrpag0EX5Uj', title: 'Social Confidence', price: 250,
      tag: 'The Read · real-time video breakdowns',
      line: 'Real approaches with live text breaking down every move as it happens, relationship lessons for men and women, plus exclusive Discord roles and 1:1 chats and calls with Savi.',
      img: '/assets/course-social', alt: 'Social Confidence Masterclass: Talk, Connect, Dominate',
      inc: ['10 real approaches with real-time video breakdowns, move by move', 'Exclusive Discord server roles', '1:1 chats and calls with Savi', 'Relationship lessons for men and women on every clip', 'The Savi Effect: 8 episodes in his own words', 'Lifetime access through Whop'],
      stats: [['10', 'live breakdowns'], ['1:1', 'chats & calls with Savi'], ['18', 'lessons']]
    },
    'personal-growth': {
      plan: 'plan_K19MY3wApGY0C', title: 'Personal Growth', price: 450, badge: 'Social Confidence included',
      tag: 'Personal brand course + 1:1 with Savi',
      line: '1:1 coaching calls and 1:1 chats with Savi inside Discord, exclusive server roles, the full personal brand course, and FULL ACCESS to the $250 Social Confidence course.',
      img: '/assets/course-brand', alt: 'Personal Brand Blueprint: Build, Grow, Monetize',
      inc: ['1:1 coaching calls with Savi inside Discord', '1:1 chats with Savi himself in Discord', 'Exclusive Discord server roles', 'FULL ACCESS to the $250 Social Confidence course', 'The Viral Code + The Brand Blueprint: 35 chapters, laid out like a book', 'A 90-day roadmap, week by week', 'Lifetime access through Whop'],
      stats: [['1:1', 'coaching calls'], ['35', 'chapters'], ['$250', 'course included']]
    }
  },
  // Consent wording logged by /api/consent when someone ticks the box and pays.
  CONSENT: 'I have read the terms and understand this is a digital product with instant access, so all sales are final and there are no refunds.',
  CONSENT_V: 'v3-2026-12-14',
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

  // tab title calls them back when they tab away (not inside the members area)
  if (document.body.dataset.app !== 'learn') {
  const base = document.title, away = ['👀 come back…', 'you were about to get it', 'it’s not luck. come back.', 'savi’s still talking…'];
  let k = 0, tm = 0, bt = 0;
  document.addEventListener('visibilitychange', () => {
    clearInterval(tm); clearTimeout(bt);
    if (document.hidden) { k = 0; document.title = away[0]; tm = setInterval(() => { k = (k + 1) % away.length; document.title = away[k]; }, 1800); }
    else { document.title = 'welcome back 👋'; bt = setTimeout(() => document.title = base, 1400); }
  });
  }

})();
