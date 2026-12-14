/* Savi Yeshua — ankh brand layer.
   Adds the <symbol id="ankh"> sprite and a field of low-opacity ankhs that drift
   behind/over the page. Include on every page: <script src="/assets/ankh.js" defer></script>
   Opt out of the floating field on a page with <body data-ankh="off">. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const PATHS =
    '<path d="M50 84C33 66 23 50 25 33 26 17 37 6 50 6s24 11 25 27c2 17-8 33-25 51z"/>' +
    '<path d="M50 73C38 59 31 47 32.5 34 33.6 21 41 13 50 13s16.4 8 17.5 21c1.5 13-5.5 25-17.5 39z"/>' +
    '<path d="M47 85.5 11 80.5 9.5 99.5 46.5 94 42 173H58L53.5 94 90.5 99.5 89 80.5 53 85.5Q50 87.5 47 85.5Z"/>';
  window.SAVI_ANKH = PATHS;

  // sprite
  if (!document.getElementById('ankh')) {
    const sp = document.createElementNS(NS, 'svg');
    sp.setAttribute('aria-hidden', 'true');
    sp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    sp.innerHTML = `<symbol id="ankh" viewBox="0 0 100 180">${PATHS}</symbol>`;
    document.body.prepend(sp);
  }

  if (document.body.dataset.ankh === 'off') return;
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const small = innerWidth < 700;

  const css = document.createElement('style');
  css.textContent = `
.ankf{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden;contain:strict}
.ankf svg{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:calc(var(--s)*1.8);fill:none;stroke:var(--c);stroke-width:var(--sw);stroke-linejoin:round;opacity:0;
  transform:translate3d(0,0,0) rotate(var(--r));animation:ankIn 2.4s cubic-bezier(.16,1,.3,1) var(--d) forwards,ankDrift var(--t) ease-in-out var(--d) infinite alternate;will-change:transform}
@keyframes ankIn{to{opacity:var(--o)}}
@keyframes ankDrift{
  0%{transform:translate3d(0,0,0) rotate(var(--r))}
  50%{transform:translate3d(var(--dx),calc(var(--dy)*-1),0) rotate(calc(var(--r) + var(--rr)))}
  100%{transform:translate3d(calc(var(--dx)*-.6),var(--dy),0) rotate(calc(var(--r) - var(--rr)))}}
@media (prefers-reduced-motion:reduce){.ankf svg{animation:ankIn .01s forwards}}
@media print{.ankf{display:none}}`;
  document.head.appendChild(css);

  const layer = document.createElement('div');
  layer.className = 'ankf';
  layer.setAttribute('aria-hidden', 'true');

  // Spread them across a loose grid so they never clump.
  const cols = small ? 3 : 5, rows = small ? 4 : 3;
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  let html = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const red = rnd() < .42;
    const s = (small ? 22 : 26) + rnd() * (small ? 26 : 46);
    const x = ((c + .15 + rnd() * .7) / cols) * 100;
    const y = ((r + .1 + rnd() * .7) / rows) * 100;
    const o = red ? .09 + rnd() * .06 : .06 + rnd() * .05;
    html += `<svg viewBox="0 0 100 180" style="--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%;--s:${s.toFixed(0)}px;--c:${red ? '#d9101c' : '#0b0b0b'};--o:${o.toFixed(3)};--sw:${(3.2 + rnd() * 1.6).toFixed(1)};--r:${(-24 + rnd() * 48).toFixed(0)}deg;--rr:${(4 + rnd() * 9).toFixed(0)}deg;--dx:${(-30 + rnd() * 60).toFixed(0)}px;--dy:${(16 + rnd() * 34).toFixed(0)}px;--t:${(14 + rnd() * 14).toFixed(1)}s;--d:${(RM ? 0 : .4 + rnd() * 1.8).toFixed(2)}s"><use href="#ankh"/></svg>`;
  }
  layer.innerHTML = html;
  document.body.appendChild(layer);

  // Gentle scroll parallax so the field feels alive while reading.
  if (RM) return;
  // Each one travels at its own speed and wraps around off-screen, so the field never empties.
  const items = [...layer.children].map((el, i) => ({ el, k: ((i * 37) % 9 + 3) / 100, p: parseFloat(el.style.getPropertyValue('--y')) / 100 }));
  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const y = scrollY, H = innerHeight, pad = 160, span = H + pad * 2;
      items.forEach(({ el, k, p }) => {
        const base = p * H;
        const top = ((((base + pad - y * k) % span) + span) % span) - pad;
        el.style.translate = `0 ${(top - base).toFixed(1)}px`;
      });
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
})();
