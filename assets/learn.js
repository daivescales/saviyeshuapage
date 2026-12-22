/* Savi Yeshua — members area.
   Routes:  /learn                      dashboard
            /learn/<course>             course home
            /learn/<course>/<lesson>    reader or clip player
   Data:    /api/me                     who you are + what you own
            /vault/<course>/course.json the course (middleware only serves it to owners)
            /api/progress               progress saved on the buyer's Whop membership (and Vercel Blob when connected) */
(() => {
  const S = window.SAVI || {};
  const app = document.getElementById('app');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Public info about each course (titles, art, price) so locked courses can still be shown.
  const INFO = {
    'personal-growth': { title: 'Personal Brand', img: '/assets/course-brand', kicker: 'Personal brand course', line: 'The Viral Code, The Brand Blueprint and a 90-day plan. Includes both Social Confidence courses, private calls and the live breakdowns.', price: 599 },
    'social-confidence': { title: 'Social Confidence Masterclass', img: '/assets/course-social', kicker: 'Video breakdowns', line: 'Ten real approaches, broken down second by second, with the psychology behind each move.', price: 250 },
    'basic': { title: 'Social Confidence Basic', img: '/assets/course-basic', kicker: 'Starter course', line: 'One video from Savi and three scripts to start with.', price: 49 },
    // time with Savi: no lessons, just how to use it
    'private-call': { title: 'Private Call with Savi', img: '/assets/course-call', kicker: '1:1 · 30 minutes', line: 'Thirty minutes, one on one, on Discord or by phone.', price: 80, time: true,
      steps: [['Join Savi’s Discord', 'Use the Discord account that’s connected to your Whop.'], ['Send Savi a message', 'Say you bought a private call, what you want to talk about, and two or three times that work for you with your time zone.'], ['Get on the call', 'You agree on a time together. If you’d rather talk by phone, say so in your message.']],
      tip: ['Get more out of it', 'Write down one situation and one question before the call. Thirty minutes goes further when you start with something real.'] },
    'live-breakdowns': { title: 'Live Breakdown Calls', img: '/assets/course-live', kicker: 'Live group calls', line: 'Savi goes live and breaks down his own videos, with relationship advice for men and women.', price: 150, time: true,
      steps: [['Join Savi’s Discord', 'Use the Discord account that’s connected to your Whop so your access comes through.'], ['Look for the next date', 'Savi posts the dates in the Discord. Turn on notifications for the server so you don’t miss one.'], ['Join the call live', 'Savi plays his videos and explains what he saw, what he said and why.']],
      tip: ['Before the call', 'Think of one moment you’d have handled differently. It makes the breakdown easier to use on your own life.'] }
  };
  const ORDER = ['personal-growth', 'social-confidence', 'basic', 'live-breakdowns', 'private-call'];
  const SHOP = ['social-confidence', 'personal-growth', 'basic', 'private-call', 'live-breakdowns']; // order of what they don't own yet
  // Courses read like a book (cover, contents, pages). t = title on the cover, s = the small print under it.
  const BOOKS = {
    'personal-growth': { t: 'Personal<br><em>Brand</em>', h: 'Personal <em>Brand.</em>', s: 'The Viral Code · The Brand Blueprint · The 90-Day Run' },
    'basic': { t: 'The<br><em>Basics</em>', h: 'Social Confidence<br><em>Basic.</em>', s: 'What to say first · What to say next · How to finish well' }
  };
  // the Masterclass covers everything in Basic, so its members aren't asked to buy Basic
  const offer = id => !(id === 'basic' && owns('social-confidence'));

  const I = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M12 5a7 7 0 1 1-6.6 4.7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M4 4v5h5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/></svg>',
    vid: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    discord: '<svg viewBox="0 0 24 24"><path d="M7 7c3-1.3 7-1.3 10 0l2 9c-1.5 1.2-3 2-4.5 2.3l-1-1.8m-3 0l-1 1.8C8 18 6.5 17.2 5 16z"/><circle cx="9.5" cy="12.5" r="1"/><circle cx="14.5" cy="12.5" r="1"/></svg>',
    mentor: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M16 5.5a3 3 0 0 1 0 5.5M17.5 14c1.7.6 2.7 2.4 3 5"/></svg>',
    video: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3"/></svg>',
    playc: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/></svg>'
  };

  let ME = null;            // { user, acc }
  const CACHE = {};         // course.json by id

  /* ---------------- progress store ---------------- */
  const P = {
    key: '', state: { done: {}, notes: {}, last: {} }, sync: false, pulled: false, timer: 0, retry: 0, fails: 0, dirty: false,
    init(uid) {
      this.key = `savi:p:${uid}`;
      try { const s = JSON.parse(localStorage.getItem(this.key) || 'null'); if (s) this.state = norm(s); } catch (e) {}
      this.pull();
      addEventListener('pagehide', () => this.flush());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); });
    },
    saveLocal() { try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) {} },
    touch() { this.saveLocal(); this.dirty = true; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 1500); },
    // Load saved progress from the server (Whop + Blob). Retries until it answers.
    pull(tries = 0) {
      fetch('/api/progress', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(d => {
        // No membership yet (a purchase still landing at Whop): ask again shortly.
        this.pulled = true;
        if (!d || !d.sync) { if (tries < 6) setTimeout(() => this.pull(tries + 1), Math.min(30000, 4000 * 2 ** tries)); return; }
        this.sync = true;
        if (d.state) { this.state = merge(this.state, d.state); this.saveLocal(); document.dispatchEvent(new Event('savi:progress')); }
        this.push();
      }).catch(e => { this.pulled = true; if (e !== 401 && tries < 6) setTimeout(() => this.pull(tries + 1), Math.min(30000, 2000 * 2 ** tries)); });
    },
    // Save to the server. A failed save stays dirty and is retried with back-off, so nothing is lost.
    push() {
      if (!this.sync) return; this.dirty = false; clearTimeout(this.retry);
      fetch('/api/progress', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(this.state) })
        .then(r => { if (!r.ok) throw new Error(r.status); this.fails = 0; })
        .catch(() => { this.dirty = true; this.fails = (this.fails || 0) + 1; this.retry = setTimeout(() => { if (this.dirty) this.push(); }, Math.min(60000, 3000 * 2 ** Math.min(this.fails, 5))); });
    },
    flush() {
      if (!this.sync || !this.dirty) return;
      const body = JSON.stringify(this.state);
      if (body.length > 60000) return this.push(); // keepalive requests are capped at 64 KB
      this.dirty = false;
      try { fetch('/api/progress', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body }); } catch (e) { this.dirty = true; }
    },
    isDone(id) { return (this.state.done[id] || 0) > 0; },
    setDone(id, on) { this.state.done[id] = on ? Date.now() : -Date.now(); this.touch(); },
    note(k) { return this.state.notes[k]?.v || ''; },
    setNote(k, v) { this.state.notes[k] = { v, t: Date.now() }; this.touch(); },
    setLast(course, id, at) { this.state.last[course] = { id, t: Date.now(), ...(at ? { at } : {}) }; this.touch(); },
    last(course) { return this.state.last[course]; }
  };
  function norm(s) { return { done: s.done || {}, notes: s.notes || {}, last: s.last || {} }; }
  function tOf(v) { return typeof v === 'number' ? Math.abs(v) : (v && v.t) || 0; }
  function merge(a, b) {
    a = norm(a); b = norm(b); const o = {};
    for (const k of ['done', 'notes', 'last']) { o[k] = { ...a[k] }; for (const [x, v] of Object.entries(b[k])) if (!(x in o[k]) || tOf(v) >= tOf(o[k][x])) o[k][x] = v; }
    return o;
  }
  const pct = c => { const n = c.order.length; return n ? Math.round(c.order.filter(id => P.isDone(id)).length / n * 100) : 0; };
  const nextUp = c => c.order.find(id => !P.isDone(id)) || c.order[0];

  /* ---------------- helpers ---------------- */
  const toast = (msg, ms = 3200) => { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.k); toast.k = setTimeout(() => t.classList.remove('on'), ms); };
  const owns = c => ME && Array.isArray(ME.acc) && (ME.acc.includes(c) || (ME.acc.includes('personal-growth') && INFO[c]));
  const fmt = s => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const pic = (base, alt = '') => `<picture><source type="image/webp" srcset="${base}-800.webp 800w, ${base}-1600.webp 1600w" sizes="(min-width:900px) 560px, 100vw"><img src="${base}-800.jpg" srcset="${base}-800.jpg 800w, ${base}-1600.jpg 1600w" sizes="(min-width:900px) 560px, 100vw" alt="${esc(alt)}" loading="lazy" decoding="async"></picture>`;
  const first = n => (n || '').trim().split(/\s+/)[0] || '';

  async function getMe(fresh) {
    const r = await fetch(`/api/me${fresh ? '?fresh=1' : ''}`, { credentials: 'same-origin', cache: 'no-store' });
    if (!r.ok && r.status !== 401) throw new Error('me');
    const d = r.ok ? await r.json() : null;
    if (!d || !d.user) { location.replace(`/signin?next=${encodeURIComponent(location.pathname + location.search)}`); throw new Error('signed out'); }
    return d;
  }
  async function course(id) {
    if (CACHE[id]) return CACHE[id];
    if (!owns(id)) return null; // don't ask the server for a course we know is locked
    const r = await fetch(`/vault/${id}/course.json`, { credentials: 'same-origin' });
    if (r.status === 401) { location.replace(`/signin?next=${encodeURIComponent(location.pathname)}`); throw new Error('signed out'); }
    if (r.status === 403) return null;
    if (!r.ok) throw new Error('course');
    return (CACHE[id] = await r.json());
  }

  function go(path, replace) {
    if (path === location.pathname + location.search) return;
    history[replace ? 'replaceState' : 'pushState'](null, '', path);
    route();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="/learn"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    e.preventDefault(); go(a.getAttribute('href'));
  });
  addEventListener('popstate', route);

  /* ---------------- account menu ---------------- */
  function chrome() {
    const u = ME.user || {};
    const av = document.getElementById('avi');
    av.innerHTML = u.pic ? `<img src="${esc(u.pic)}" alt="">` : esc((first(u.name) || u.username || 'M')[0].toUpperCase());
    document.getElementById('mname').textContent = u.name || u.username || 'Member';
    document.getElementById('mmail').textContent = u.email || '';
    const me = document.getElementById('me'), b = document.getElementById('avb');
    b.onclick = e => { e.stopPropagation(); const on = me.classList.toggle('on'); b.setAttribute('aria-expanded', on); };
    document.addEventListener('click', e => { if (!me.contains(e.target)) { me.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') me.classList.remove('on'); });
    document.getElementById('refresh').onclick = refreshAccess;
    document.getElementById('tourb').onclick = () => { me.classList.remove('on'); if (PAGE) Tour.run(PAGE); else toast('Open a course to see the guide.'); };
  }
  async function refreshAccess() {
    toast('Checking your Whop memberships…');
    try {
      const before = (ME.acc || []).join();
      ME = await getMe(true);
      Object.keys(CACHE).forEach(k => delete CACHE[k]);
      toast(ME.acc.join() !== before ? 'Access updated. Your courses are unlocked.' : (ME.acc.length ? 'You’re up to date.' : 'Nothing found on this Whop account yet.'));
      route();
    } catch (e) { toast('Could not reach Whop. Try again in a minute.'); }
  }

  /* ---------------- dashboard ---------------- */
  let PAGE = '';
  async function dashboard() {
    PAGE = ORDER.some(owns) ? 'dash' : '';
    document.title = 'Your courses · Savi Yeshua';
    const owned = ORDER.filter(owns);
    const courses = {};
    await Promise.all(owned.filter(id => !INFO[id].time).map(async id => { courses[id] = await course(id).catch(() => null); }));

    // most recent lesson across courses
    let cont = null;
    for (const id of owned) {
      const l = P.last(id), c = courses[id];
      if (l && c && c.lessons[l.id] && (!cont || l.t > cont.t)) cont = { ...l, course: id };
    }
    const name = first(ME.user?.name) || ME.user?.username || '';
    const card = id => {
      const i = INFO[id], c = courses[id];
      if (i.time && owns(id)) return `<a class="cc" href="/learn/${id}"><div class="im">${pic(i.img, i.title)}<span class="k">${esc(i.kicker)}</span></div>
        <div class="bd"><h3>${esc(i.title)}</h3><p>${esc(i.line)}</p><div class="ft"><span>How to join →</span></div></div></a>`;
      if (c) {
        const p = pct(c);
        return `<a class="cc" href="/learn/${id}"><div class="im">${pic(i.img, i.title)}<span class="k">${esc(c.kicker || i.kicker)}</span></div>
          <div class="bd"><h3>${esc(c.title)}</h3><p>${esc(c.tagline)}</p>
          <div class="ft"><div class="bar"><i style="width:${p}%"></i></div><span>${p ? `${p}% done` : `${c.stats.lessons} lessons`}</span></div></div></a>`;
      }
      return `<a class="cc lk" href="/checkout/${id}"><div class="im">${pic(i.img, i.title)}<div class="lock"><span>${I.lock}${i.time ? 'Get it' : 'Unlock'} for $${i.price}</span></div></div>
        <div class="bd"><h3>${esc(i.title)}</h3><p>${esc(i.line)}</p><div class="ft"><span class="mut">Not in your account yet →</span></div></div></a>`;
    };

    app.innerHTML = `<div class="wrap">
      <section class="hi"><div><span class="tg">Members area</span><h1 class="h1" style="margin-top:12px">${name ? `Welcome back,<br><em>${esc(name)}.</em>` : `Your <em>courses.</em>`}</h1>
      <p>${owned.length ? 'Pick up where you left off, or open a course below. Progress saves on its own.' : 'You’re signed in with Whop, but there’s nothing on this account yet.'}</p></div></section>
      ${!owned.length ? `<div class="empty"><h2 class="h2">Just bought it?</h2><p>Access can take a minute to come through from Whop. Make sure you signed in with the same Whop account you paid with, then refresh.</p>
        <div class="row"><button class="btn sm" type="button" id="rf">Refresh my access</button><a class="btn o sm" href="/checkout">See the courses</a><a class="btn o sm" href="/signout">Use a different Whop account</a></div></div>` : ''}
      ${cont ? `<a class="cont" href="/learn/${cont.course}/${cont.id}"><span class="pl">${I.play}</span><span><small>Continue · ${esc(courses[cont.course].title)}</small><b>${esc(courses[cont.course].lessons[cont.id].title)}</b></span><span class="go">Resume →</span></a>` : ''}
      <div class="cards">${[...owned, ...SHOP.filter(id => !owns(id) && offer(id))].map(card).join('')}</div>
      <div class="side-links"><a data-discord href="#"><span class="dsc"><svg viewBox="0 0 24 24"><use href="#dsc"/></svg></span>Free Discord</a><a href="/">Main site</a><a href="/terms">Terms</a></div>
    </div>`;
    const rf = document.getElementById('rf'); if (rf) rf.onclick = refreshAccess;
    discordLinks();
  }

  /* ---------------- course home ---------------- */
  // "next step" card: shown to people who don't own what it points to
  const nextStep = (c, text) => {
    const u = c.upsell; if (!u || owns(u.to)) return '';
    const i = INFO[u.to];
    return `<aside class="nxs"><div class="im">${pic(i.img)}</div><div class="bd"><span class="tg">The next step</span><h3>${esc(u.title)}</h3><p>${esc(text || u.text)}</p><a class="btn sm" href="/checkout/${u.to}">Get the Masterclass · $${i.price}</a></div></aside>`;
  };

  // private call / live breakdowns: what to do now that you've bought it
  function timeHome(id) {
    if (!owns(id)) return locked(id);
    const i = INFO[id];
    document.title = `${i.title} · Savi Yeshua`;
    app.innerHTML = `<div class="wrap"><a class="crumb" href="/learn">← Your courses</a>
      <section class="ch"><div class="tl"><span class="tg">${esc(i.kicker)}</span><h1 class="h1" style="margin-top:12px">${esc(i.title)}</h1><p>${esc(i.line)}</p></div>
        <div class="tmi">${pic(i.img, i.title)}</div></section>
      <article class="rd tms"><h2 style="margin-top:0">What to do now</h2><ol class="steps">${i.steps.map(([a, b]) => `<li><span><strong>${esc(a)}.</strong> ${esc(b)}</span></li>`).join('')}</ol>
        <div class="try"><span class="tg">${esc(i.tip[0])}</span><p>${esc(i.tip[1])}</p></div></article>
      <a class="cont dsc-c" id="dscc" data-discord href="#" style="margin-top:28px"><span class="pl">${I.discord}</span><span><small>Everything happens here</small><b>Open Savi’s Discord</b></span><span class="go">Open Discord →</span></a>
    </div>`;
  }

  async function courseHome(id) {
    if (INFO[id].time) return timeHome(id);
    const c = await course(id);
    if (!c) return locked(id);
    document.title = `${c.title} · Savi Yeshua`;
    const p = pct(c), nx = P.last(id)?.id && !P.isDone(P.last(id).id) ? P.last(id).id : nextUp(c);
    const started = c.order.some(x => P.isDone(x));
    let n = 0;
    const row = lid => {
      const l = c.lessons[lid]; n++;
      return `<a class="ls${P.isDone(lid) ? ' dn' : ''}" href="/learn/${id}/${lid}"><span class="n">${P.isDone(lid) ? I.check : n}</span>
        <span class="t"><b>${esc(l.title)}</b><span>${esc(l.summary)}</span></span>
        <span class="m">${l.type === 'clip' ? I.vid + fmt(l.duration) : I.doc + l.minutes + ' min'}</span></a>`;
    };
    const parts = c.parts.map(pt => {
      const ids = pt.modules.flatMap(m => m.lessons), dn = ids.filter(x => P.isDone(x)).length;
      return `<section class="part" data-part><header><span class="tg">${esc(pt.label || '')}</span><h2>${esc(pt.title)}</h2><span class="pc">${dn}/${ids.length} done</span></header>
        <p>${esc(pt.summary || '')}</p>
        ${pt.modules.map(m => `<div class="mod">${m.title ? `<h3>${esc(m.title)}</h3>` : ''}${m.lessons.map(row).join('')}</div>`).join('')}</section>`;
    }).join('');
    const st = c.stats;
    const perks = c.perks ? `<div class="perks">${c.perks.map(k => `<div class="perk rv"><i>${I[k.icon] || I.playc}</i><div><b>${esc(k.title)}</b><span>${esc(k.text)}</span></div></div>`).join('')}</div>
      <a class="cont dsc-c rv" id="dscc" data-discord href="#"><span class="pl">${I.discord}</span><span><small>Your Discord perks</small><b>${id === 'personal-growth' ? 'Join Savi’s Discord to get your role and set up your calls' : 'Join Savi’s Discord to get your member role'}</b></span><span class="go">Open Discord →</span></a>` : '';
    const incl = id === 'personal-growth' ? `<a class="cont" href="/learn/social-confidence"><span class="pl">${I.play}</span><span><small>Included with Personal Brand</small><b>Social Confidence Masterclass · video breakdowns</b></span><span class="go">Open it →</span></a>` : '';
    PAGE = BOOKS[id] ? 'book-home' : 'course';
    if (BOOKS[id]) return bookHome(c, id, p, nx, started, perks, incl);
    app.innerHTML = `<div class="wrap">
      <a class="crumb" href="/learn">← All courses</a>
      <section class="ch"><div class="tl"><span class="tg">${esc(c.kicker || '')}</span><h1 class="h1" style="margin-top:12px">${esc(c.title)}</h1><p>${esc(c.tagline)}</p>
        <div class="st"><span class="pill">${st.lessons} lessons</span>${st.clips ? `<span class="pill">${st.clips} live breakdowns</span>` : ''}<span class="pill">~${Math.round(st.minutes / 60 * 10) / 10} hours</span></div></div>
        <div class="pcard"><div class="top"><div><small>Your progress</small><b>${p}%</b></div><div class="ring" style="--p:${p}"><b>${c.order.filter(x => P.isDone(x)).length}/${c.order.length}</b></div></div>
          <div class="bar"><i style="width:${p}%"></i></div>
          <a class="btn" id="startb" href="/learn/${id}/${nx}">${started ? 'Continue' : 'Start lesson 1'} <span class="ar"><b>→</b></span></a>
          <p class="nx">${started ? 'Up next' : 'First up'}: ${esc(c.lessons[nx].title)}</p></div></section>
      ${perks}${incl}
      ${parts}
    </div>`;
    requestAnimationFrame(() => $$('.bar i', app).forEach(b => { const w = b.style.width; b.style.width = '0'; requestAnimationFrame(() => b.style.width = w); }));
  }

  /* ---------------- the books (Personal Brand, Basic): cover + contents ---------------- */
  function bookHome(c, id, p, nx, started, perks, incl) {
    let n = 0;
    const bk = BOOKS[id], chapters = c.stats.lessons - (c.stats.films || 0), hrs = c.stats.minutes / 60;
    const contents = c.parts.map(pt => {
      const ids = pt.modules.flatMap(m => m.lessons), dn = ids.filter(x => P.isDone(x)).length;
      return `<section class="bc-part rv" data-part><header><span class="bc-pl">${esc(pt.label || '')}</span><h2>${esc(pt.title)}</h2><span class="bc-pc">${dn}/${ids.length} done</span></header>${pt.summary ? `<p class="bc-sum">${esc(pt.summary)}</p>` : ''}
        ${pt.modules.map(m => `${m.title ? `<h3>${esc(m.title)}</h3>` : ''}<ol>${m.lessons.map(lid => {
          const l = c.lessons[lid], film = l.type === 'film'; if (!film) n++;
          return `<li><a class="bc-ch${P.isDone(lid) ? ' dn' : ''}" href="/learn/${id}/${lid}"><span class="no">${film ? '▶' : String(n).padStart(2, '0')}</span><span class="tt"><b>${esc(l.title)}</b><small>${esc(l.summary)}</small></span><span class="dots" aria-hidden="true"></span><span class="pg">${P.isDone(lid) ? (film ? 'Watched ✓' : 'Read ✓') : film ? (l.video ? 'Video' : 'Coming') : l.minutes + ' min'}</span></a></li>`;
        }).join('')}</ol>`).join('')}</section>`;
    }).join('');
    app.innerHTML = `<div class="wrap bk-home">
      <a class="crumb" href="/learn">← All courses</a>
      <section class="cover">
        <div class="book3d" aria-hidden="true"><div class="bk-in">
          <div class="bk-front"><span class="bk-frame"></span><span class="bk-by">Savi Yeshua</span><span class="bk-emb"></span><b class="bk-t">${bk.t}</b><span class="bk-s">${bk.s}</span></div>
          <div class="bk-pages"></div><div class="bk-spine"></div>
        </div><div class="bk-shadow"></div></div>
        <div class="cv-tx"><span class="tg">${esc(c.kicker || '')}${id === 'personal-growth' ? ' · the book' : ''}</span><h1 class="h1" style="margin-top:12px">${bk.h}</h1><p>${esc(c.tagline)}</p>
          <div class="st">${c.stats.films ? `<span class="pill">Video from Savi</span>` : ''}<span class="pill">${chapters} ${id === 'basic' ? 'scripts' : 'chapters'}</span>${hrs >= 1 ? `<span class="pill">~${Math.round(hrs * 10) / 10} hours of reading</span>` : ''}</div>
          <div class="cv-pr"><div class="ring" style="--p:${p}"><b>${p}%</b></div><div><small>${started ? 'Your bookmark' : 'Start here'}</small><b>${esc(c.lessons[nx].title)}</b></div></div>
          <a class="btn" id="startb" href="/learn/${id}/${nx}">${started ? 'Continue' : c.stats.films ? 'Start' : 'Open the book'} <span class="ar"><b>→</b></span></a></div>
      </section>
      ${perks}${incl}
      <div class="bc"><div class="bc-h rv"><span class="tg">Inside the book</span><h2 class="h2" style="margin-top:10px">Contents</h2></div>${contents}</div>
      ${nextStep(c)}
    </div>`;
  }

  function locked(id) {
    PAGE = '';
    const i = INFO[id];
    if (!i) return notFound();
    document.title = `${i.title} · Savi Yeshua`;
    app.innerHTML = `<div class="wrap"><a class="crumb" href="/learn">← All courses</a>
      <div class="empty"><span class="tg">Locked</span><h2 class="h2" style="margin-top:10px">${esc(i.title)} isn’t in your account yet.</h2>
      <p>${esc(i.line)} If you already bought it, make sure you signed in with the same Whop account, then refresh.</p>
      <div class="row"><a class="btn sm" href="/checkout/${id}">${i.time ? 'Get it' : 'Unlock'} for $${i.price}</a><button class="btn o sm" type="button" id="rf">Refresh my access</button></div></div></div>`;
    document.getElementById('rf').onclick = refreshAccess;
  }
  function notFound() {
    app.innerHTML = `<div class="wrap"><div class="empty"><h2 class="h2">That page doesn’t exist.</h2><p>It may have moved.</p><div class="row"><a class="btn sm" href="/learn">Back to your courses</a></div></div></div>`;
  }

  /* ---------------- lesson ---------------- */
  let cleanup = null, lastPage = null;
  async function lesson(cid, lid) {
    const c = await course(cid);
    if (!c) return locked(cid);
    const l = c.lessons[lid];
    if (!l) return notFound();
    document.title = `${l.title} · ${c.title}`;
    const ix = c.order.indexOf(lid), prev = c.order[ix - 1], next = c.order[ix + 1];
    const part = c.parts.find(p => p.modules.some(m => m.lessons.includes(lid)));
    P.setLast(cid, lid);
    PAGE = l.type === 'clip' ? 'clip' : l.type === 'film' ? '' : 'page';
    const film = l.type === 'film', book = !!BOOKS[cid] && l.type === 'read';
    const chap = ix + 1, reads = c.order.filter(x => c.lessons[x].type === 'read'), chn = reads.indexOf(lid) + 1; // videos don't count as chapters
    const dir = book ? (lastPage && lastPage.cid === cid ? (ix > lastPage.ix ? 'next' : ix < lastPage.ix ? 'prev' : 'open') : 'open') : '';
    lastPage = book ? { cid, ix } : null;

    const toc = `<div class="ttl"><div class="ring" style="--p:${pct(c)}"><b>${pct(c)}%</b></div><b>${esc(c.title)}</b></div>` +
      c.parts.map(pt => `<h4>${esc(pt.title)}</h4>` + pt.modules.map(m => (m.title ? `<h5>${esc(m.title)}</h5>` : '') +
        m.lessons.map(x => `<a href="/learn/${cid}/${x}" class="${x === lid ? 'on ' : ''}${P.isDone(x) ? 'dn' : ''}" data-l="${x}"><span class="d"></span>${esc(c.lessons[x].title)}</a>`).join('')).join('')).join('');

    const head = book ? `<div class="lh bkh"><div class="row"><a class="crumb" style="margin:0" href="/learn/${cid}">← Contents</a><button type="button" class="pill tocb" id="tocb">All chapters</button></div></div>` : `<div class="lh"><div class="row"><a class="crumb" style="margin:0" href="/learn/${cid}">← ${esc(c.title)}</a><button type="button" class="pill tocb" id="tocb">All lessons</button></div>
      <span class="tg">Lesson ${chap} of ${c.order.length} · ${esc(part?.title || '')} · ${l.type === 'clip' ? fmt(l.duration) + ' video' : film ? 'Video' : l.minutes + ' min read'}</span>
      <h1>${esc(l.title)}</h1>${l.summary ? `<p>${esc(l.summary)}</p>` : ''}</div>`;

    const foot = `<div class="lf${book ? ' bkf' : ''}"><button type="button" class="btn done-btn" id="dn"></button>
      <div class="nv">${prev ? `<a href="/learn/${cid}/${prev}" data-turn="prev"><small>← ${book ? 'Previous chapter' : 'Previous'}</small><b>${esc(c.lessons[prev].title)}</b></a>` : ''}
      ${next ? `<a href="/learn/${cid}/${next}" data-turn="next"><small>${book ? 'Next chapter' : 'Next'} →</small><b>${esc(c.lessons[next].title)}</b></a>` : `<a href="/learn/${cid}"><small>${book ? 'The end' : 'Finished'}</small><b>${book ? 'Back to the contents' : 'Back to the course'}</b></a>`}</div></div>`;

    const body = l.type === 'clip' ? clipHTML(l) : film ? filmHTML(l) : book ? `<article class="page turn-${dir}" id="rd">
        <span class="rib" aria-hidden="true"><b>${chn}</b></span>
        <div class="pg-hd"><span>${esc(c.title)}</span><span>${esc(part?.title || '')}</span></div>
        <header class="pg-op"><span class="pg-k">${esc(part?.label || '')} · ${cid === 'basic' ? 'Script' : 'Chapter'} ${chn}</span><h1>${esc(l.title)}</h1>${l.summary ? `<p>${esc(l.summary)}</p>` : ''}<div class="orn" aria-hidden="true"><i></i><span></span><i></i></div><small>${l.minutes} min read</small></header>
        <div class="rd bkt">${l.html}</div>
        <div class="pg-end" aria-hidden="true"><span></span></div>
        <div class="pg-ft"><span>Savi Yeshua</span><span>${chn} / ${reads.length}</span></div>
      </article>` : `<article class="rd" id="rd">${l.html}</article>`;
    const dock = `<div class="dock" id="dock"><button type="button" id="dk-l" aria-label="All lessons"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>Lessons</span></button>
      ${prev ? `<a href="/learn/${cid}/${prev}" aria-label="Previous lesson"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></a>` : `<span class="off"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></span>`}
      <span class="pos">${chap}/${c.order.length}</span>
      ${next ? `<a class="nx" href="/learn/${cid}/${next}" aria-label="Next lesson"><span>Next</span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></a>` : `<a class="nx" href="/learn/${cid}"><span>Finish</span><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></a>`}</div>`;
    app.innerHTML = `<div class="wrap lw${book ? ' bkw' : ''}"><nav class="toc" id="toc" aria-label="Course contents">${toc}</nav><div>${head}${body}${nextStep(c, l.upsell)}${foot}</div></div>${dock}`;
    scrollTo(0, 0);

    // done button
    const dn = document.getElementById('dn');
    const paint = () => { const d = P.isDone(lid); dn.classList.toggle('is', d); dn.innerHTML = d ? (book ? 'Read ✓' : 'Done ✓') : `${book ? 'Mark as read' : 'Mark as done'}${next ? ' and continue' : ''} <span class="ar"><b>→</b></span>`; const t = $(`.toc a[data-l="${lid}"]`); if (t) t.classList.toggle('dn', d); };
    paint();
    dn.onclick = () => {
      const d = !P.isDone(lid); P.setDone(lid, d); paint();
      if (d) { toast(next ? 'Saved. Next lesson…' : 'That’s the last one. Course finished.'); if (next) setTimeout(() => go(`/learn/${cid}/${next}`), 650); }
    };
    // contents drawer (mobile)
    const tocEl = document.getElementById('toc'), tb = document.getElementById('tocb');
    tb.onclick = e => { e.stopPropagation(); tocEl.classList.add('on'); };
    document.getElementById('dk-l').onclick = e => { e.stopPropagation(); tocEl.classList.add('on'); };
    const closeToc = e => { if (tocEl.classList.contains('on') && (!tocEl.contains(e.target) || e.target.closest('a'))) tocEl.classList.remove('on'); };
    document.addEventListener('click', closeToc);
    const on = tocEl.querySelector('a.on'); if (on) on.scrollIntoView({ block: 'center' });

    // book: paragraphs settle in as you read, arrow keys turn the page
    let pio = null, bookKey = null;
    if (book) {
      const kids = $$('.bkt > *', app);
      if (RM || !('IntersectionObserver' in window)) kids.forEach(k => k.classList.add('in'));
      else {
        pio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); pio.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
        kids.forEach(k => pio.observe(k));
      }
      bookKey = e => {
        if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
        if (e.key === 'ArrowRight' && next) go(`/learn/${cid}/${next}`);
        else if (e.key === 'ArrowLeft' && prev) go(`/learn/${cid}/${prev}`);
      };
      document.addEventListener('keydown', bookKey);
    }

    let player = null;
    if (l.type === 'clip') player = clipPlayer(l, cid, lid, () => { if (!P.isDone(lid)) { P.setDone(lid, true); paint(); toast('Video watched. Marked as done.'); } });
    cleanup = () => { document.removeEventListener('click', closeToc); if (player) player.destroy(); if (pio) pio.disconnect(); if (bookKey) document.removeEventListener('keydown', bookKey); };
  }

  /* ---------------- a video from Savi, no breakdown (Basic) ---------------- */
  function filmHTML(l) {
    return `${l.video ? `<div class="film"><video controls playsinline preload="metadata" ${l.poster ? `poster="${esc(l.poster)}"` : ''} src="${esc(l.video)}"></video></div>`
      : `<div class="film soon"><span>${I.play}</span><b>Savi’s video is on its way</b><p>It will show up right here. The three scripts are ready now, so you can start with those.</p></div>`}
      <article class="rd" id="rd">${l.html}</article>`;
  }

  /* ---------------- clip player ---------------- */
  function clipHTML(l) {
    return `<section class="cp">
      <div class="stage" id="stg">
        <video id="vid" playsinline preload="metadata" poster="${esc(l.poster)}" src="${esc(l.video)}"></video>
        <button class="big" type="button" id="bigp" aria-label="Play"><span>${I.play}</span></button>
        <div class="live" aria-hidden="true"><div class="bx" id="lbx"><div class="hd"><span class="chip" id="lchip"></span></div><div class="tx" id="ltx"></div></div></div>
        <div class="ctl" id="ctl">
          <div class="sk" id="sk" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="${Math.round(l.duration)}" aria-valuenow="0">
            <div class="tr"><div class="bf" id="bf"></div><div class="fl" id="fl"></div>${l.beats.map((b, i) => `<span class="mk" data-i="${i}" style="left:${Math.min(100, b.at / l.duration * 100)}%"></span>`).join('')}</div><span class="kn" id="kn"></span>
          </div>
          <div class="cb"><button type="button" id="pp" aria-label="Play">${I.play}</button><button type="button" id="rw" aria-label="Back 5 seconds">${I.back}</button>
            <button type="button" id="mu" aria-label="Mute">${I.vol}</button><span class="tm" id="tm">0:00 / ${fmt(l.duration)}</span>
            <span class="sp"></span><button type="button" id="spd" aria-label="Playback speed">1×</button><button type="button" id="lt" class="on" aria-label="Notes on the video" title="Notes on the video">Notes</button><button type="button" id="fs" aria-label="Fullscreen">${I.full}</button></div>
        </div>
      </div>
      <div class="feed" id="feed">
        <div class="fh"><b>Moment by moment</b><small>Tap one to jump to it</small></div>
        <div class="now" id="now"><h3>Press play.</h3><p>A note shows up on the video at each moment that matters, and the reason it works shows here.</p></div>
        <ol class="bts" id="bts">${l.beats.map((b, i) => `<li class="bt fu" data-i="${i}"><button type="button"><time>${fmt(b.at)}</time><span class="chip">${esc(b.tag)}</span><span>${esc(b.live)}</span></button></li>`).join('')}</ol>
      </div>
    </section>
    <section class="cx">
      <div class="nt"><h3>What to notice</h3><p>${esc(l.summary)}</p><p class="mut">Watch it once straight through. Then tap through the moments and rewatch the ones you’d get wrong.</p></div>
      ${l.mistakes?.length ? `<div class="nt"><h3>Don’t do this</h3><ul>${l.mistakes.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : ''}
      ${l.both ? `<div class="nt"><h3>For him</h3><p>${esc(l.both.him)}</p></div><div class="nt"><h3>For her</h3><p>${esc(l.both.her)}</p></div>` : ''}
    </section>${l.html ? `<article class="rd" style="margin-top:28px">${l.html}</article>` : ''}`;
  }

  function clipPlayer(l, cid, lid, onDone) {
    const v = $('#vid'), stg = $('#stg'), bts = $$('#bts .bt'), marks = $$('.mk', stg);
    const now = $('#now'), lbx = $('#lbx'), ltx = $('#ltx'), lchip = $('#lchip');
    const sk = $('#sk'), fl = $('#fl'), bf = $('#bf'), kn = $('#kn'), tm = $('#tm');
    const B = l.beats;
    let cur = -2, typeT = 0, idleT = 0, dragging = false, watched = 0, lastT = 0, done = false;
    const dur = () => (isFinite(v.duration) && v.duration) || l.duration;

    // resume
    const last = P.last(cid);
    const resume = last && last.id === lid && last.at && last.at < dur() - 3 ? last.at : 0;
    if (resume) v.addEventListener('loadedmetadata', () => { v.currentTime = resume; }, { once: true });

    const setIcon = () => { const p = !v.paused; $('#pp').innerHTML = p ? I.pause : I.play; $('#pp').setAttribute('aria-label', p ? 'Pause' : 'Play'); stg.classList.toggle('pl', p); };
    const toggle = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
    $('#bigp').onclick = toggle; $('#pp').onclick = toggle;
    v.addEventListener('click', toggle);
    v.addEventListener('play', setIcon); v.addEventListener('pause', setIcon);
    $('#rw').onclick = () => { v.currentTime = Math.max(0, v.currentTime - 5); };
    $('#mu').onclick = () => { v.muted = !v.muted; $('#mu').innerHTML = v.muted ? I.mute : I.vol; };
    const speeds = [1, 0.75, 0.5, 1.25];
    $('#spd').onclick = () => { const i = (speeds.indexOf(v.playbackRate) + 1) % speeds.length; v.playbackRate = speeds[i]; $('#spd').textContent = speeds[i] + '×'; };
    $('#lt').onclick = () => { const off = stg.classList.toggle('nolive'); $('#lt').classList.toggle('on', !off); };
    $('#fs').onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (stg.requestFullscreen) stg.requestFullscreen().catch(() => {});
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    };
    const idle = () => { stg.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (!v.paused) stg.classList.add('idle'); }, 2600); };
    stg.addEventListener('pointermove', idle); stg.addEventListener('touchstart', idle, { passive: true });

    // seeking
    const seekTo = x => { const r = sk.getBoundingClientRect(); v.currentTime = Math.min(Math.max((x - r.left) / r.width, 0), 1) * dur(); };
    sk.addEventListener('pointerdown', e => { dragging = true; sk.setPointerCapture(e.pointerId); seekTo(e.clientX); });
    sk.addEventListener('pointermove', e => { if (dragging) seekTo(e.clientX); });
    sk.addEventListener('pointerup', () => { dragging = false; });
    sk.addEventListener('keydown', e => { if (e.key === 'ArrowRight') v.currentTime += 5; if (e.key === 'ArrowLeft') v.currentTime -= 5; });
    bts.forEach(li => li.querySelector('button').onclick = () => { const b = B[+li.dataset.i]; v.currentTime = Math.max(0, b.at - 0.15); if (v.paused) v.play().catch(() => {}); if (innerWidth < 900) stg.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });

    const type = text => { ltx.textContent = text; };
    const show = i => {
      if (i === cur) return; cur = i;
      bts.forEach((li, k) => { li.classList.toggle('cur', k === i); li.classList.toggle('fu', k > i); });
      marks.forEach((m, k) => m.classList.toggle('ps', k <= i));
      if (i < 0) { lbx.classList.remove('on'); return; }
      const b = B[i];
      lchip.textContent = b.tag;
      lbx.classList.remove('on'); void lbx.offsetWidth; lbx.classList.add('on'); type(b.live);
      now.innerHTML = `<div class="hd"><span class="chip">${esc(b.tag)}</span><time>${fmt(b.at)}</time></div><h3>${esc(b.live)}</h3><p><b>Why it works:</b> ${esc(b.why)}</p>`;
      const el = bts[i]; const box = $('#bts');
      if (el && box) box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 8, behavior: RM ? 'auto' : 'smooth' });
    };
    const tick = () => {
      const t = v.currentTime, d = dur(), p = Math.min(t / d, 1) * 100;
      fl.style.width = p + '%'; kn.style.left = p + '%'; tm.textContent = `${fmt(t)} / ${fmt(d)}`;
      sk.setAttribute('aria-valuenow', Math.round(t));
      try { if (v.buffered.length) bf.style.width = Math.min(v.buffered.end(v.buffered.length - 1) / d * 100, 100) + '%'; } catch (e) {}
      let i = -1; for (let k = 0; k < B.length; k++) if (B[k].at <= t + 0.05) i = k;
      show(i);
      // watch time (only counts real playback, not seeking)
      if (!v.paused && t > lastT && t - lastT < 1.5) watched += t - lastT;
      lastT = t;
      if (!done && (watched > d * 0.8 || (t > d - 0.6 && watched > d * 0.5))) { done = true; onDone(); }
    };
    v.addEventListener('timeupdate', tick); v.addEventListener('seeked', tick); v.addEventListener('progress', tick);
    let raf = 0; const loop = () => { tick(); raf = requestAnimationFrame(loop); };
    v.addEventListener('play', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); idle(); });
    v.addEventListener('pause', () => { cancelAnimationFrame(raf); stg.classList.remove('idle'); P.setLast(cid, lid, Math.floor(v.currentTime)); });
    v.addEventListener('ended', () => { cancelAnimationFrame(raf); setIcon(); P.setLast(cid, lid, 0); });
    v.addEventListener('error', () => { now.innerHTML = '<h3>This video didn’t load.</h3><p>Check your connection and refresh. If it keeps happening, sign out and back in.</p>'; });

    const key = e => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); }
      else if (e.key === 'ArrowLeft' && e.target !== sk) v.currentTime = Math.max(0, v.currentTime - 5);
      else if (e.key === 'ArrowRight' && e.target !== sk) v.currentTime = Math.min(dur(), v.currentTime + 5);
      else if (e.key === 'f') $('#fs').click();
      else if (e.key === 'm') $('#mu').click();
    };
    document.addEventListener('keydown', key);
    return { destroy() { document.removeEventListener('keydown', key); cancelAnimationFrame(raf); clearInterval(typeT); clearTimeout(idleT); try { if (!v.paused) P.setLast(cid, lid, Math.floor(v.currentTime)); v.pause(); } catch (e) {} } };
  }


  /* ---------------- first-visit guide ----------------
     A short walkthrough the first time someone sees each kind of page (dashboard, course, video lesson, book page).
     Seen-flags are kept in this browser and in their saved progress, so it doesn't come back on another device.
     "Show me around" in the account menu replays it. */
  const TOURS = {
    dash: [
      ['.cards .cc', 'Your courses', 'Everything you own is here. Tap one to open it. Personal Brand members have all of it.'],
      ['.cont', 'Pick up where you left off', 'This always takes you back to the last lesson you had open.'],
      ['#avb', 'Your account', 'Just bought something and don’t see it? Tap here and choose “Refresh my access”. You can also replay this guide from here.']
    ],
    course: [
      ['#startb', 'Start here', 'This button always takes you to your next lesson, so you never have to work out where you were.'],
      ['[data-part] .mod', 'Every lesson, in order', 'Lessons are short. A tick means you’ve finished it. You can open any of them at any time.'],
      ['#dscc', 'Your Discord perks', 'Join the Discord with your Whop account to get your member role.'],
      ['#avb', 'Your account', 'Refresh your access, sign out, or replay this guide from here.']
    ],
    'book-home': [
      ['#startb', 'Open the book', 'This opens the next chapter you haven’t read. Your place is saved like a bookmark.'],
      ['[data-part] ol', 'Contents', 'Everything inside. Go in order or jump to the one you need.'],
      ['#dscc', 'Your 1:1 time', 'Join the Discord with your Whop account to get your role and book coaching calls with Savi.'],
      ['#avb', 'Your account', 'Refresh your access, sign out, or replay this guide from here.']
    ],
    clip: [
      ['#stg', 'Watch the video', 'Press play. A note pops up on the video at each moment that matters. “Notes” in the player turns them off.'],
      ['#feed', 'Every moment, listed', 'Tap any moment to jump straight to it. The reason it works shows at the top.'],
      ['#dn', 'Done? Keep going', 'Watch most of the video and it’s marked done for you. This button marks it and opens the next lesson.'],
      ['#dock', 'Get around', 'Open the full lesson list, or go back and forward from here.'],
      ['#toc', 'All lessons', 'The full list is always here. Ticks show what you’ve finished.']
    ],
    page: [
      ['#rd', 'Read it like a book', 'Scroll to read. On a keyboard, the ← and → keys turn the page.'],
      ['#dn', 'Mark it read', 'This saves your place and opens the next chapter.'],
      ['#dock', 'Get around', 'Open the chapter list, or go back and forward from here.'],
      ['#toc', 'Chapters', 'Every chapter is listed here, with a tick on the ones you’ve read.']
    ]
  };
  const Tour = (() => {
    let box = null, hole = null, card = null, steps = [], i = 0, name = '', onKey = null, onMove = null, lastFocus = null;
    const flag = n => `savi:tour:${ME && ME.user ? ME.user.id : ''}:${n}`;
    const seen = n => { try { if (localStorage.getItem(flag(n))) return true; } catch (e) {} return !!P.note('_tour_' + n); };
    const mark = n => { try { localStorage.setItem(flag(n), '1'); } catch (e) {} P.setNote('_tour_' + n, '1'); };
    const vis = sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && r.right > 0 && r.left < innerWidth ? e : null; };
    function place() {
      if (!box) return;
      const t = document.querySelector(steps[i][0]); if (!t) return;
      const r = t.getBoundingClientRect(), pad = 8;
      const top = Math.max(r.top - pad, 4), bottom = Math.min(r.bottom + pad, innerHeight - 4);
      Object.assign(hole.style, { left: (r.left - pad) + 'px', top: top + 'px', width: (r.width + pad * 2) + 'px', height: Math.max(bottom - top, 20) + 'px' });
      const cw = Math.min(340, innerWidth - 24); card.style.width = cw + 'px'; const ch = card.offsetHeight;
      let y = bottom + 12;
      if (y + ch > innerHeight - 12) y = top - ch - 12;
      if (y < 12) y = innerHeight - ch - 12;
      const x = Math.min(Math.max(r.left, 12), innerWidth - cw - 12);
      Object.assign(card.style, { left: x + 'px', top: Math.max(12, y) + 'px' });
    }
    function show(k) {
      i = k;
      const [sel, title, text] = steps[i];
      const t = document.querySelector(sel);
      const r = t.getBoundingClientRect();
      if (r.top < 70 || r.bottom > innerHeight - 20) t.scrollIntoView({ block: r.height > innerHeight * .7 ? 'start' : 'center', behavior: 'auto' });
      card.innerHTML = `<small>${i + 1} of ${steps.length}</small><h3 id="tour-t">${title}</h3><p>${text}</p>
        <div class="tour-b"><button type="button" data-t="skip">${i === steps.length - 1 ? '' : 'Skip'}</button><span>${i ? '<button type="button" data-t="back">Back</button>' : ''}<button type="button" class="btn sm" data-t="next">${i === steps.length - 1 ? 'Got it' : 'Next'}</button></span></div>`;
      requestAnimationFrame(() => { place(); card.querySelector('[data-t="next"]').focus({ preventScroll: true }); });
    }
    function end(keep) {
      if (!box) return;
      if (keep !== false) mark(name);
      removeEventListener('resize', onMove); removeEventListener('scroll', onMove, true); document.removeEventListener('keydown', onKey, true);
      box.remove(); box = null;
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function run(n) {
      end(false);
      steps = (TOURS[n] || []).filter(st => vis(st[0]));
      if (!steps.length) return;
      name = n; lastFocus = document.activeElement;
      box = document.createElement('div'); box.className = 'tour'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'tour-t');
      box.innerHTML = '<div class="tour-hole"></div><div class="tour-card"></div>';
      document.body.appendChild(box);
      hole = box.firstChild; card = box.lastChild;
      card.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const a = b.dataset.t; if (a === 'skip') end(); else if (a === 'back') show(i - 1); else if (i < steps.length - 1) show(i + 1); else end(); });
      box.addEventListener('click', e => { if (e.target === box || e.target === hole) { if (i < steps.length - 1) show(i + 1); else end(); } });
      let q = 0; onMove = () => { if (!q) q = requestAnimationFrame(() => { q = 0; place(); }); };
      onKey = e => { if (e.key === 'Escape') { e.preventDefault(); end(); } else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (i < steps.length - 1) show(i + 1); else end(); } else if (e.key === 'ArrowLeft' && i) { e.preventDefault(); e.stopPropagation(); show(i - 1); } };
      addEventListener('resize', onMove); addEventListener('scroll', onMove, true); document.addEventListener('keydown', onKey, true);
      show(0);
    }
    // first visit only: wait for saved progress to load so a returning member on a new device isn't shown it again
    async function auto(n, my) {
      if (!n || !TOURS[n]) return;
      const t0 = Date.now();
      while (!P.pulled && Date.now() - t0 < 2500) await new Promise(r => setTimeout(r, 150));
      await new Promise(r => setTimeout(r, 500));
      if (my !== seq || seen(n) || box) return;
      run(n);
    }
    return { auto, run, end, active: () => !!box };
  })();

  function discordLinks() { $$('[data-discord]').forEach(a => { a.href = S.DISCORD || '#'; a.target = '_blank'; a.rel = 'noopener'; }); }

  /* ---------------- router ---------------- */
  let seq = 0;
  async function route() {
    const my = ++seq;
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    Tour.end(false); PAGE = '';
    const parts = location.pathname.replace(/\/+$/, '').split('/').filter(Boolean); // ['learn', course?, lesson?]
    const [, cid, lid] = parts;
    try {
      if (!cid) await dashboard();
      else if (!INFO[cid]) notFound();
      else if (!lid) await courseHome(cid);
      else await lesson(cid, lid);
    } catch (e) {
      if (my !== seq || /signed out/.test(e.message)) return;
      console.error(e);
      app.innerHTML = `<div class="wrap"><div class="empty"><h2 class="h2">Something didn’t load.</h2><p>Check your connection and try again.</p><div class="row"><button class="btn sm" type="button" onclick="location.reload()">Try again</button></div></div></div>`;
    }
    discordLinks();
    if (window.saviReveal) saviReveal(app);
    if (my === seq) Tour.auto(PAGE, my);
  }
  document.addEventListener('savi:progress', () => { if (!/\/learn\/[^/]+\/[^/]+/.test(location.pathname)) route(); });

  /* ---------------- boot ---------------- */
  (async () => {
    try { ME = await getMe(false); } catch (e) {
      if (!/signed out/.test(e.message)) app.innerHTML = `<div class="wrap"><div class="empty"><h2 class="h2">Couldn’t reach your account.</h2><p>Refresh the page in a moment.</p></div></div>`;
      return;
    }
    chrome();
    P.init(ME.user.id);
    const q = new URLSearchParams(location.search);
    if (q.get('welcome') === '1') {
      history.replaceState(null, '', location.pathname);
      // Just paid: Whop can take a few seconds to register the membership. Re-check until the
      // course they bought is unlocked, then open it.
      const bought = location.pathname.split('/')[2] || '';
      const has = () => bought ? owns(bought) : ME.acc.length > 0;
      if (!has()) {
        toast('Unlocking your purchase…', 15000);
        for (let i = 0; i < 8 && !has(); i++) {
          await new Promise(r => setTimeout(r, i ? 2500 : 600));
          try { ME = await getMe(true); } catch (e) {}
        }
        Object.keys(CACHE).forEach(k => delete CACHE[k]);
      }
      toast(has() ? 'You’re in. Welcome.' : 'Payment received? Access can take a minute. Hit “Refresh my access”.', 5000);
    }
    route();
  })();
})();
