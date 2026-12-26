/* Savi Yeshua: shared brand touches. Loaded on every page.
   SAVI_LAUNCH is the launch offer. Change it here; after `ends` the bar, codes and launch prices disappear on their own.
   The code itself must exist in Whop (Dashboard → Promo codes): LAUNCH, 10% off, on the Masterclass and Personal Brand plans
   (the offers marked `launch: true` in assets/site.js).

   Promo codes live in sessionStorage ('savi:promo'): tapping a code chip or applying a code at checkout keeps it
   for this tab only. Close the tab and it's gone, so the buyer has to apply it again. */
(function () {
  var L = window.SAVI_LAUNCH = {
    code: 'LAUNCH',
    pct: 10,
    ends: '2027-01-02T04:59:00Z' // 1 Jan 2027, 11:59 pm New York time
  };
  L.active = Date.now() < Date.parse(L.ends);
  L.price = function (p) { return Math.round(p * (100 - L.pct)) / 100; };

  /* promo code kept for this tab only */
  var PK = 'savi:promo';
  window.SAVI_PROMO = {
    get: function () { try { return sessionStorage.getItem(PK) || ''; } catch (e) { return ''; } },
    set: function (v) { try { v ? sessionStorage.setItem(PK, v) : sessionStorage.removeItem(PK); } catch (e) {} }
  };
  // older builds kept the code in localStorage; make sure nothing lingers across tabs
  try { localStorage.removeItem(PK); } catch (e) {}

  var D = document.documentElement;
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.2s-7.6-4.6-10.1-9.4C.3 8.6 2.1 4.4 6.1 4.4c2.4 0 3.9 1.4 5.9 3.7 2-2.3 3.5-3.7 5.9-3.7 4 0 5.8 4.2 4.2 7.4-2.5 4.8-10.1 9.4-10.1 9.4z"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  var COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';
  window.SAVI_HEART = HEART;

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    var body = document.body;

    if (!L.active) document.querySelectorAll('[data-launch-only]').forEach(function (el) { el.remove(); });

    /* launch bar (pages that opt in with <body data-launch>) */
    if (L.active && body.hasAttribute('data-launch')) {
      var bar = document.createElement('div');
      bar.className = 'lbar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Launch offer');
      bar.innerHTML = '<span class="lb-t">Launch week: ' + L.pct + '% off the Masterclass with</span><span class="lb-m">' + L.pct + '% off Masterclass:</span>' +
        '<button class="code" type="button" data-code>' + L.code + '</button>' +
        '<span class="lb-cd">until Jan 1 · <span data-cd></span></span>';
      body.insertBefore(bar, body.firstChild);
      D.classList.add('lb-on');
    }

    /* code chips: copy the code and keep it for checkout in this tab */
    document.querySelectorAll('[data-code]').forEach(function (b) {
      if (!b.textContent.trim()) b.textContent = L.code;
      b.insertAdjacentHTML('beforeend', COPY);
      b.setAttribute('aria-label', 'Use code ' + L.code);
      b.addEventListener('click', function (e) {
        e.preventDefault();
        window.SAVI_PROMO.set(L.code);
        var done = function () { toast('<b>' + L.code + '</b> copied. It’s added at checkout while this tab is open.'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(L.code).then(done, done);
        else done();
        document.dispatchEvent(new CustomEvent('savi:promo', { detail: L.code }));
      });
    });

    /* countdowns */
    var cds = [].slice.call(document.querySelectorAll('[data-cd]'));
    if (cds.length && L.active) {
      var end = Date.parse(L.ends), p2 = function (n) { return String(n).padStart(2, '0'); };
      var tick = function () {
        var s = Math.max(0, Math.floor((end - Date.now()) / 1000));
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        var txt = (d ? d + 'd ' : '') + p2(h) + 'h ' + p2(m) + 'm' + (d ? '' : ' ' + p2(x) + 's');
        cds.forEach(function (c) { c.textContent = txt; });
        if (!s) { location.reload(); return; }
      };
      tick(); setInterval(tick, 1000);
    }

    /* a few floating hearts: <section data-hearts="8"> (brand detail, used sparingly; the number is a maximum).
       Hearts only rise in the empty vertical lanes of a section: every line of text, image, button and card is
       measured, and a heart goes only where nothing sits anywhere above or below it. No room (phones) = no hearts.
       Each section also reserves one lane spot for a faint 3D ankh (box.saviAnkh, drawn by assets/ankh3d.js, which
       listens for 'savi:lanes'); hearts keep out of that spot. */
    document.querySelectorAll('[data-hearts]').forEach(function (box, bi) {
      var max = +box.getAttribute('data-hearts') || 6, layer = document.createElement('div'), r = function (a, b) { return a + Math.random() * (b - a); };
      var cols = (box.getAttribute('data-hearts-c') || '#ff5c8a,#ff8fb1,#e8344f').split(',');
      var PAD = 30, MIN = 34, hearts = [];
      layer.className = 'hearts'; layer.setAttribute('aria-hidden', 'true');
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      box.insertBefore(layer, box.firstChild);

      var MEDIA = /^(IMG|SVG|VIDEO|CANVAS|BUTTON|INPUT|TEXTAREA|SELECT|IFRAME|PICTURE|FIGURE)$/;
      var lanes = function () {
        var bx = box.getBoundingClientRect(), W = bx.width, spans = [], range = document.createRange();
        var add = function (rc) { if (rc.width && rc.height) spans.push([rc.left - bx.left - PAD, rc.right - bx.left + PAD]); };
        var walk = function (el) {
          for (var c = el.firstChild; c; c = c.nextSibling) {
            if (c.nodeType === 3) {
              if (/\S/.test(c.nodeValue)) { range.selectNodeContents(c); Array.prototype.forEach.call(range.getClientRects(), add); }
            } else if (c.nodeType === 1 && !c.classList.contains('hearts') && !c.classList.contains('blob')) {
              var cs = getComputedStyle(c);
              if (cs.display === 'none') continue;
              // media, controls and anything drawn as a card or pill count as a whole block
              if (MEDIA.test(c.tagName.toUpperCase()) || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') ||
                  cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== 'none') add(c.getBoundingClientRect());
              if (!MEDIA.test(c.tagName.toUpperCase())) walk(c);
            }
          }
        };
        walk(box);
        spans.sort(function (a, b) { return a[0] - b[0]; });
        var free = [], x = 6;
        spans.forEach(function (s) { if (s[0] > x) free.push([x, s[0]]); x = Math.max(x, s[1]); });
        if (W - 6 > x) free.push([x, W - 6]);
        return free.filter(function (f) { return f[1] - f[0] >= MIN; });
      };

      var place = function () {
        layer.style.setProperty('--bh', (box.offsetHeight + 60) + 'px');
        var free = lanes(), W = box.offsetWidth;
        // the ankh: alternate sides from section to section, in the widest lane on that side
        var side = bi % 2 ? free.filter(function (f) { return f[0] + f[1] > W; }) : free.filter(function (f) { return f[0] + f[1] <= W; });
        var lane = (side.length ? side : free).reduce(function (a, f) { return !a || f[1] - f[0] > a[1] - a[0] ? f : a; }, null);
        box.saviAnkh = null;
        if (lane) {
          var lw = lane[1] - lane[0], px = Math.min(58, (lw - 24) / .7);
          if (px >= 30) {
            var cx = side.length && !(bi % 2) ? lane[0] + Math.min(lw / 2, 24 + px * .35) : side.length ? lane[1] - Math.min(lw / 2, 24 + px * .35) : (lane[0] + lane[1]) / 2;
            box.saviAnkh = { x: cx, y: [.32, .62, .42, .7][bi % 4], px: px };
            var half = px * .35 + 16, cut = [];
            free.forEach(function (f) {
              if (f !== lane) { cut.push(f); return; }
              if (cx - half - f[0] >= MIN) cut.push([f[0], cx - half]);
              if (f[1] - cx - half >= MIN) cut.push([cx + half, f[1]]);
            });
            free = cut;
          }
        }
        document.dispatchEvent(new CustomEvent('savi:lanes'));
        if (RM) return;
        var total = free.reduce(function (t, f) { return t + f[1] - f[0]; }, 0);
        // roughly one heart per 90px of open lane, never more than the section asks for
        var n = total ? Math.min(max, Math.floor(total / 90) + 1) : 0;
        while (hearts.length < n) {
          var h = document.createElement('i'), d = r(18, 30), i = hearts.length;
          h.style.cssText = '--s:' + r(11, 16).toFixed(0) + 'px;--d:' + d.toFixed(1) + 's;--dl:-' + r(0, d).toFixed(1) + 's;--o:' + r(.22, .38).toFixed(2) + ';--sw:' + r(4, 9).toFixed(0) + 'px;--r:' + r(-10, 10).toFixed(0) + 'deg;--c:' + cols[i % cols.length];
          h.innerHTML = HEART; layer.appendChild(h); hearts.push(h);
        }
        hearts.forEach(function (h, i) {
          if (i >= n) { h.hidden = true; return; }
          h.hidden = false;
          // spread hearts over the lanes by width, then a random spot inside the lane (heart + sway must fit)
          var pick = (i + .5) / n * total, k = 0;
          while (k < free.length - 1 && pick > free[k][1] - free[k][0]) { pick -= free[k][1] - free[k][0]; k++; }
          var f = free[k], m = parseFloat(h.style.getPropertyValue('--s')) / 2 + parseFloat(h.style.getPropertyValue('--sw')) + 2;
          var lo = f[0] + m, hi = f[1] - m;
          h.style.left = (hi > lo ? r(lo, hi) : (f[0] + f[1]) / 2) - parseFloat(h.style.getPropertyValue('--s')) / 2 + 'px';
        });
      };

      var t, later = function () { clearTimeout(t); t = setTimeout(place, 180); };
      // measuring is heavy, so it waits until the landing intro is over; then again once everything has settled
      var LD = window.SAVI_LD, begin = function () {
        later();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
        addEventListener('load', later); setTimeout(later, 1600);
      };
      if (LD && !LD.done) addEventListener('savi:intro-done', begin, { once: true }); else begin();
      // sections out of view stop animating
      if (window.IntersectionObserver) new IntersectionObserver(function (es) { layer.classList.toggle('zz', !es[es.length - 1].isIntersecting); }, { rootMargin: '100px' }).observe(box);
      var lastW = innerWidth;
      if (window.ResizeObserver) new ResizeObserver(function () { if (innerWidth !== lastW) { lastW = innerWidth; later(); } else layer.style.setProperty('--bh', (box.offsetHeight + 60) + 'px'); }).observe(box);
    });
  });

  window.saviBurst = function () {}; // kept so older callers don't break

  /* ---- what's inside each course: one list, used at checkout ----
     <ul data-feats="social-confidence"></ul> */
  var FEATS = window.SAVI_FEATURES = {
    'basic': [
      ['A video from me on social confidence', 'The basics, straight from me to you, before you read a word.'],
      ['Script 1: What to say first', 'A simple opening for when your mind goes blank, and why it works.'],
      ['Script 2: What to say next', 'A three-step loop that keeps it going without turning it into an interview.'],
      ['Script 3: How to finish well', 'Read if they’re interested, ask for the number, and take a no with your head up.'],
      ['Something to go do after each one', 'One small assignment per script, so you use it the same day.']
    ],
    'social-confidence': [
      ['Ten real approaches, broken down second by second', 'Notes appear on the video at the exact moment each thing happens: what I did, how she reacted, why it worked.'],
      ['The psychology, in text, on every move', 'Not just what I said. What I noticed, and why it changed what I did next.'],
      ['Jump to any moment', 'Every move is marked on the timeline. Tap one and the video skips straight to it.'],
      ['What not to do on every clip', 'The mistakes that would have killed each approach, so you don’t make them.'],
      ['Lessons for him and for her', 'Every clip ends with a takeaway for men and one for women: how to show interest, read it, and respect a no.'],
      ['The Savi Effect, 8 episodes', 'My own words on the mindset behind all of it, from presence and the approach to becoming unforgettable. Most end with an assignment to go do.'],
      ['Member role in my Discord', 'Your own role in the server, through your Whop purchase.']
    ],
    'personal-growth': [
      ['The Viral Code and The Brand Blueprint', '35 chapters, laid out like a book. How I trained my pages, edited, and turned views into a brand.'],
      ['A 90-day plan', 'Week by week: what to post, what to test, what to fix.'],
      ['Private calls with me ($80 each on their own)', '1:1 coaching calls on Discord. We look at your page and what to change.'],
      ['Live breakdown calls ($150 on their own)', 'I go live and break down my own videos, with relationship advice for men and women.'],
      ['Social Confidence Masterclass ($250 on its own)', 'All ten breakdowns and the Savi Effect episodes.'],
      ['Social Confidence Basic ($49 on its own)', 'The video and all three scripts.'],
      ['Direct messages with me, and your own Discord role', 'It’s me answering, not a team.']
    ],
    'private-call': [
      ['30 minutes, one on one', 'Just us. No group, no team member standing in.'],
      ['On Discord, or by phone', 'Discord is easiest. If you’d rather do a phone call, tell me when we set it up.'],
      ['About your situation', 'A conversation that went wrong, someone you like, a relationship, your confidence. You pick.'],
      ['A time that suits us both', 'After you pay, message me on Discord and we agree on a time.']
    ],
    'live-breakdowns': [
      ['Live calls where I break down my own videos', 'What I saw, what I said and why, explained out loud by me.'],
      ['Relationship advice for men and women', 'How to show interest, read it, and treat each other well once you’re together.'],
      ['Live, with other people', 'These are group calls on Discord, separate from the videos inside the Masterclass.'],
      ['Dates posted in Discord', 'Join with the account you use on Whop and you’ll see when the next one is.'],
      ['One payment', 'No subscription and nothing to cancel.']
    ]
  };
  function feats(box) {
    var list = FEATS[box.getAttribute('data-feats')]; if (!list || box.classList.contains('fts')) return;
    box.classList.add('fts');
    box.innerHTML = list.map(function (f) {
      return '<li><span class="ft-i">' + TICK + '</span><div><b>' + f[0] + '</b><p>' + f[1] + '</p></div></li>';
    }).join('');
  }
  ready(function () { document.querySelectorAll('[data-feats]').forEach(feats); });
  window.saviFeats = function (root) { (root || document).querySelectorAll('[data-feats]').forEach(feats); };

  var tEl, tT;
  function toast(html) {
    if (!tEl) { tEl = document.createElement('div'); tEl.className = 'svt'; tEl.setAttribute('role', 'status'); document.body.appendChild(tEl); }
    tEl.innerHTML = TICK + '<span>' + html + '</span>';
    requestAnimationFrame(function () { tEl.classList.add('on'); });
    clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove('on'); }, 3200);
  }
  window.saviToast = toast;
})();
