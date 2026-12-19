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

  var tEl, tT;
  function toast(html) {
    if (!tEl) { tEl = document.createElement('div'); tEl.className = 'svt'; tEl.setAttribute('role', 'status'); document.body.appendChild(tEl); }
    tEl.innerHTML = HEART + '<span>' + html + '</span>';
    requestAnimationFrame(function () { tEl.classList.add('on'); });
    clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove('on'); }, 2600);
  }
  window.saviToast = toast;
})();
