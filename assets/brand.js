/* Savi Yeshua: shared brand touches. Loaded on every page.
   LAUNCH is the launch offer. Change it here; after `ends` the bar, codes and launch prices disappear on their own.
   The code itself must exist in Whop (Dashboard → Promo codes): LAUNCH, 10% off, both course plans. */
(function () {
  var L = window.SAVI_LAUNCH = {
    code: 'LAUNCH',
    pct: 10,
    ends: '2027-01-02T04:59:00Z' // 1 Jan 2027, 11:59 pm New York time
  };
  L.active = Date.now() < Date.parse(L.ends);
  L.price = function (p) { return Math.round(p * (100 - L.pct)) / 100; };

  var D = document.documentElement;
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.2s-7.6-4.6-10.1-9.4C.3 8.6 2.1 4.4 6.1 4.4c2.4 0 3.9 1.4 5.9 3.7 2-2.3 3.5-3.7 5.9-3.7 4 0 5.8 4.2 4.2 7.4-2.5 4.8-10.1 9.4-10.1 9.4z"/></svg>';
  var COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';
  window.SAVI_HEART = HEART;

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    var body = document.body;

    /* launch-only bits go away once the offer ends */
    if (!L.active) {
      document.querySelectorAll('[data-launch-only]').forEach(function (el) { el.remove(); });
    }

    /* launch bar (pages that opt in with <body data-launch>) */
    if (L.active && body.hasAttribute('data-launch')) {
      var bar = document.createElement('div');
      bar.className = 'lbar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Launch offer');
      bar.innerHTML = '<span class="lb-d" aria-hidden="true"></span><b>Launch</b><span class="lb-t">' + L.pct + '% off both courses with code</span><span class="lb-m">' + L.pct + '% off</span>' +
        '<button class="code" type="button" data-code>' + L.code + COPY + '</button>' +
        '<span class="lb-cd"><span class="lb-x">Ends in </span><span data-cd></span></span>' +
        '<a href="/#access">Claim it</a>';
      body.insertBefore(bar, body.firstChild);
      D.classList.add('lb-on');
    }

    /* code chips */
    document.querySelectorAll('[data-code]').forEach(function (b) {
      if (!b.textContent.trim()) b.innerHTML = L.code + COPY;
      b.setAttribute('aria-label', 'Copy code ' + L.code);
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var done = function () { toast('Code <b>' + L.code + '</b> copied. Paste it at checkout.'); burst(b); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(L.code).then(done, done);
        else { try { var t = document.createElement('textarea'); t.value = L.code; body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); } catch (_) {} done(); }
      });
    });

    /* countdowns */
    var cds = [].slice.call(document.querySelectorAll('[data-cd]'));
    if (cds.length && L.active) {
      var end = Date.parse(L.ends), p2 = function (n) { return String(n).padStart(2, '0'); };
      var tick = function () {
        var s = Math.max(0, Math.floor((end - Date.now()) / 1000));
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        var txt = (d ? d + 'd ' : '') + p2(h) + 'h ' + p2(m) + 'm ' + p2(x) + 's';
        cds.forEach(function (c) {
          if (c.hasAttribute('data-cd-boxes')) {
            c.innerHTML = [[d, 'days'], [h, 'hrs'], [m, 'min'], [x, 'sec']].map(function (u) { return '<span><b>' + p2(u[0]) + '</b><small>' + u[1] + '</small></span>'; }).join('');
          } else c.textContent = txt;
        });
        if (!s) { location.reload(); return; }
      };
      tick(); setInterval(tick, 1000);
    }

    /* floating hearts: <section data-hearts="12"> */
    if (!RM) document.querySelectorAll('[data-hearts]').forEach(function (box) {
      var n = +box.getAttribute('data-hearts') || 10, layer = document.createElement('div'), r = function (a, b) { return a + Math.random() * (b - a); };
      var cols = (box.getAttribute('data-hearts-c') || '#ff5c8a,#ff8fb1,#d9101c').split(',');
      layer.className = 'hearts'; layer.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < n; i++) {
        var h = document.createElement('i'), d = r(11, 22);
        h.style.cssText = '--x:' + r(1, 97).toFixed(1) + '%;--s:' + r(9, 22).toFixed(0) + 'px;--d:' + d.toFixed(1) + 's;--dl:-' + r(0, d).toFixed(1) + 's;--o:' + r(.22, .6).toFixed(2) + ';--sw:' + r(6, 22).toFixed(0) + 'px;--r:' + r(-22, 22).toFixed(0) + 'deg;--c:' + cols[i % cols.length];
        h.innerHTML = HEART;
        layer.appendChild(h);
      }
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      box.insertBefore(layer, box.firstChild);
      var size = function () { layer.style.setProperty('--bh', (box.offsetHeight + 60) + 'px'); };
      size();
      if (window.ResizeObserver) new ResizeObserver(size).observe(box);
    });
  });

  /* small heart burst from an element */
  function burst(el) {
    if (RM || !el) return;
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 9; i++) {
      var h = document.createElement('span'), a = (Math.PI * 2 * i) / 9 + Math.random() * .4, dist = 34 + Math.random() * 30;
      h.className = 'hb'; h.innerHTML = HEART;
      h.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;--tx:' + Math.cos(a) * dist + 'px;--ty:' + (Math.sin(a) * dist - 18) + 'px;color:' + (i % 3 ? '#ff4f86' : '#d9101c');
      document.body.appendChild(h);
      setTimeout(h.remove.bind(h), 950);
    }
  }
  window.saviBurst = burst;

  /* ---- what's inside each course: one list, shown on the landing page and at checkout ----
     <div data-feats="social-confidence"></div>   → feature tiles (add data-feats-compact for the short version)
     <div data-live="social-confidence"></div>    → animated preview card (live breakdown / Discord perks), placed over an image */
  var IC = {
    live: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
    tap: '<path d="M3 12h18"/><circle cx="8" cy="12" r="2.2"/><circle cx="16" cy="12" r="2.2"/>',
    why: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    both: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',
    roles: '<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    call: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3"/>',
    book: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z"/><path d="M12 6v14"/>',
    road: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'
  };
  var FEATS = window.SAVI_FEATURES = {
    'social-confidence': [
      ['live', 'Real-time video breakdowns', 'Text pops up on the video the second each move happens: what he does, how she reacts, and why it works.', 'star'],
      ['tap', 'Tap any moment to replay it', 'Every move is marked on the timeline. Jump straight to it and read the breakdown beside the video.'],
      ['why', 'Why it works, and what not to do', 'Each move explained in plain words, plus the mistakes to avoid on every clip.'],
      ['both', 'Relationship lessons for him and her', 'Every clip has takeaways for men and for women: how to show interest, read it and respect it.'],
      ['roles', 'Exclusive Discord roles', 'A members-only role in Savi’s Discord server.', 'vip'],
      ['chat', '1:1 chats and calls with Savi', 'Message Savi directly in Discord and get on a call with him.', 'vip']
    ],
    'personal-growth': [
      ['call', '1:1 coaching calls with Savi', 'Private coaching calls with Savi inside Discord.', 'vip'],
      ['chat', '1:1 chats with Savi himself', 'Direct messages with Savi in Discord. Not a team, not a bot.', 'vip'],
      ['roles', 'Exclusive server roles', 'Your own Personal Growth role in Savi’s Discord.', 'vip'],
      ['gift', 'FULL ACCESS to Social Confidence', 'The whole $250 course is included: every live video breakdown, all 8 episodes and the relationship lessons.', 'star'],
      ['book', 'Reads like a real book', 'The Viral Code and The Brand Blueprint: 35 chapters with a cover, contents and page turns.'],
      ['road', 'A 90-day roadmap', 'Week by week: what to post, test and fix, so your growth compounds.']
    ]
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  function feats(box) {
    var list = FEATS[box.getAttribute('data-feats')]; if (!list || box.classList.contains('fts')) return;
    var compact = box.hasAttribute('data-feats-compact');
    box.classList.add('fts'); if (compact) box.classList.add('fts-c');
    box.innerHTML = list.map(function (f) {
      var tag = f[3] === 'vip' ? '<em class="ft-t">Discord</em>' : f[3] === 'star' ? '<em class="ft-t s">Special</em>' : '';
      return '<div class="ft' + (f[3] ? ' ' + f[3] : '') + '"><span class="ft-i">' + svg(f[0]) + '</span><div><b>' + f[1] + tag + '</b>' + (compact ? '' : '<p>' + f[2] + '</p>') + '</div></div>';
    }).join('');
  }
  var LIVE = {
    'social-confidence': { head: 'Live breakdown', foot: 'Inside every video', beats: [
      ['OPEN', '0:00', 'He reaches out with an open hand. No words yet.', 'An open palm reads as friendly before anything is said.'],
      ['READ', '0:01', 'She turns her head toward the gesture.', 'First signal. She looked because his body asked, not because of a line.'],
      ['CALIBRATE', '0:02', 'He keeps it light while the escalators pull them apart.', 'A moving room gives you seconds. Keep it simple.'],
      ['FOR HER', '0:03', 'Interested? A look back is the clearest signal you can send.', 'Both sides learn from every clip, not just the one approaching.']
    ] },
    'personal-growth': { head: 'Your Discord perks', foot: 'Example of what members get', beats: [
      ['ROLE', 'Discord', 'You got the Personal Growth role.', 'Exclusive server role, only for Personal Growth members.'],
      ['1:1 CHAT', 'Savi', 'Send me your page. Let’s look at what’s working.', 'Direct messages with Savi himself.'],
      ['1:1 CALL', 'Savi', 'Coaching call with Savi is starting.', 'Private 1:1 coaching calls inside Discord.'],
      ['INCLUDED', 'Unlocked', 'Social Confidence: FULL ACCESS.', 'The $250 course comes with it.']
    ] }
  };
  function live(box) {
    var L = LIVE[box.getAttribute('data-live')]; if (!L || box.classList.contains('lv')) return;
    box.classList.add('lv'); box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<div class="lv-h"><i></i>' + L.head + '<time></time></div><div class="lv-b"><span class="lv-c"></span><p class="lv-l"></p><p class="lv-w"></p></div><div class="lv-p"><i></i></div><small class="lv-f">' + L.foot + '</small>';
    var c = box.querySelector('.lv-c'), l = box.querySelector('.lv-l'), w = box.querySelector('.lv-w'), t = box.querySelector('time'), b = box.querySelector('.lv-b'), k = 0, tm = 0;
    var show = function () {
      var x = L.beats[k];
      b.classList.remove('in'); void b.offsetWidth;
      c.textContent = x[0]; c.className = 'lv-c ' + x[0].replace(/[^A-Z0-9]/g, '').toLowerCase(); t.textContent = x[1]; l.textContent = x[2]; w.innerHTML = '<b>Why:</b> ' + x[3];
      if (box.getAttribute('data-live') === 'personal-growth') w.textContent = x[3];
      b.classList.add('in'); box.style.setProperty('--k', k); box.classList.remove('run'); void box.offsetWidth; box.classList.add('run');
      k = (k + 1) % L.beats.length;
    };
    show();
    if (RM) return;
    var go = function (on) { clearInterval(tm); if (on) tm = setInterval(show, 3200); };
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { go(es[0].isIntersecting); }).observe(box); else go(true);
  }
  ready(function () {
    document.querySelectorAll('[data-feats]').forEach(feats);
    document.querySelectorAll('[data-live]').forEach(live);
  });
  window.saviFeats = function (root) { (root || document).querySelectorAll('[data-feats]').forEach(feats); (root || document).querySelectorAll('[data-live]').forEach(live); };

  var tEl, tT;
  function toast(html) {
    if (!tEl) { tEl = document.createElement('div'); tEl.className = 'svt'; tEl.setAttribute('role', 'status'); document.body.appendChild(tEl); }
    tEl.innerHTML = HEART + '<span>' + html + '</span>';
    requestAnimationFrame(function () { tEl.classList.add('on'); });
    clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove('on'); }, 2600);
  }
  window.saviToast = toast;
})();
