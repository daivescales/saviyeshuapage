/* Savi Yeshua — ankh brand layer.
   Adds the <symbol id="ankh"> sprite and a few very faint ankhs that drift in the page margins.
   The ankh is a solid mark (flared arms, tapered stem, open loop). pathLength=1 so callers can
   draw it with stroke-dasharray:1 / stroke-dashoffset:1 and then fade the fill in.
   Include on every page: <script src="/assets/ankh.js" defer></script>
   Opt out of the floating ankhs on a page with <body data-ankh="off">. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const PATHS =
    '<path pathLength="1" fill-rule="evenodd" d="M44.5 77C31 64 22 49 22 34 22 16 34.5 4 50 4s28 12 28 30c0 15-9 30-22.5 43C67 76 79 73 90 67.5 87.5 78 87.5 87 90 100.5 79 95 67 92 56 91.5 56.5 122 59.5 152 68 176H32C40.5 152 43.5 122 44 91.5 33 92 21 95 10 100.5 12.5 87 12.5 78 10 67.5 21 73 33 76 44.5 77ZM50 15.5C41.5 15.5 35 22.5 35 34.5 35 46.5 41.5 58 50 68.5 58.5 58 65 46.5 65 34.5 65 22.5 58.5 15.5 50 15.5Z"/>';
  window.SAVI_ANKH = PATHS;

  // sprite (ankh + Discord mark)
  if (!document.getElementById('ankh')) {
    const sp = document.createElementNS(NS, 'svg');
    sp.setAttribute('aria-hidden', 'true');
    sp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    sp.innerHTML = `<symbol id="ankh" viewBox="0 0 100 180">${PATHS}</symbol>` +
      `<symbol id="dsc" viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></symbol>`;
    document.body.prepend(sp);
  }

  if (document.body.dataset.ankh === 'off') return;
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const small = innerWidth < 700;

  const css = document.createElement('style');
  css.textContent = `
.ankf{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;contain:strict}
.ankf svg{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:calc(var(--s)*1.8);fill:var(--c);opacity:0;
  transform:rotate(var(--r));animation:ankIn 2s cubic-bezier(.16,1,.3,1) var(--d) forwards,ankDrift var(--t) ease-in-out var(--d) infinite alternate}
@keyframes ankIn{to{opacity:var(--o)}}
@keyframes ankDrift{to{transform:translate3d(0,-18px,0) rotate(calc(var(--r) + 5deg))}}
@media (prefers-reduced-motion:reduce){.ankf svg{animation:ankIn .01s forwards}}
@media print{.ankf{display:none}}`;
  document.head.appendChild(css);

  // A handful, kept to the outer edges so they never sit behind text.
  const SPOTS = small
    ? [[86, 18, 26, 1, 10], [5, 78, 28, 0, -8]]
    : [[3, 16, 44, 0, -12], [92, 30, 38, 1, 10], [5, 76, 40, 1, 8]];
  const layer = document.createElement('div');
  layer.className = 'ankf';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = SPOTS.map(([x, y, s, red, r], i) =>
    `<svg viewBox="0 0 100 180" style="--x:${x}%;--y:${y}%;--s:${s}px;--c:${red ? '#d9101c' : '#0b0b0b'};--o:${red ? .09 : .06};--r:${r}deg;--t:${16 + i * 3}s;--d:${RM ? 0 : .3 + i * .25}s"><use href="#ankh"/></svg>`).join('');
  document.body.appendChild(layer);
})();
