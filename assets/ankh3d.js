/* Savi Yeshua — small 3D silver ankhs floating faintly beside the copy.
   One per <section data-hearts>, in an empty lane that assets/brand.js measured (box.saviAnkh), so never behind text;
   no room beside the copy (phones) = none, and then nothing is set up at all.
   Same tiny model and metal as the intro (assets/ankh-gl.js). One hidden WebGL canvas draws each ankh and copies it into
   a small canvas inside its section, so scrolling costs nothing; only the ones on screen are drawn, 30 times a second.
   Starts after the page has loaded and the intro is gone. Reduced motion: drawn once, still. */
import { mesh, VS, FS, program, buffer, bind } from './ankh-gl.js';

const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, L = window.SAVI_LD;
const TAN = Math.tan(14 * Math.PI / 180), FAR = 1.9 / (2 * TAN);
let gl, cv, prog, m, vb, ib, items = [], raf = 0, last = 0, t = 0;

function setup() {
  cv = document.createElement('canvas');
  gl = cv.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  prog = program(gl, VS, FS); m = mesh(4); vb = buffer(gl, m.v); ib = buffer(gl, m.i, true);
  gl.useProgram(prog.p); bind(gl, vb); gl.enable(gl.DEPTH_TEST);
  gl.uniform1f(prog.u.uRoll, 0); gl.uniform1f(prog.u.uN, .5); gl.uniform1f(prog.u.uAmb, .62); gl.uniform1f(prog.u.uRed, .3);
  gl.uniform2f(prog.u.uKey, .4, .6); gl.uniform3f(prog.u.uCam, 0, 0, FAR);
  return true;
}
const seen = 'IntersectionObserver' in window && new IntersectionObserver(es => {
  es.forEach(e => { const it = items.find(i => i.c === e.target); if (it) it.on = e.isIntersecting; }); go();
}, { rootMargin: '60px' });

function collect() {
  const spots = [...document.querySelectorAll('[data-hearts]')].filter(b => b.saviAnkh);
  if (!spots.length && !items.length || !seen) return;
  if (gl === undefined && !setup() || !gl) return;
  items.forEach(it => { if (!it.box.saviAnkh) it.lay.hidden = true, it.lay.style.setProperty('display', 'none', 'important'); });
  spots.forEach(box => {
    let it = items.find(i => i.box === box);
    if (!it) {
      const lay = document.createElement('div'), c = document.createElement('canvas'), i = items.length;
      lay.className = 'hearts'; lay.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;opacity:0;transition:opacity 2s ease';
      lay.appendChild(c); box.insertBefore(lay, box.firstChild);
      it = { box, lay, c, x: c.getContext('2d'), ry: i * 1.7, sp: (i % 2 ? -1 : 1) * (.42 + i % 3 * .08), ph: i * 1.3, on: false };
      items.push(it); seen.observe(c);
    }
    const a = box.saviAnkh, dpr = Math.min(devicePixelRatio || 1, 2), h = a.px * 1.12, w = a.px * .72;
    it.lay.style.setProperty('display', 'block', 'important');
    it.c.width = Math.round(w * dpr); it.c.height = Math.round(h * dpr);
    Object.assign(it.c.style, { width: w + 'px', height: h + 'px', left: a.x - w / 2 + 'px', top: 'calc(' + a.y * 100 + '% - ' + h / 2 + 'px)' });
    draw(it);
    requestAnimationFrame(() => { it.c.style.opacity = '.5'; });
  });
}
function draw(it) {
  const { width: w, height: h } = it.c;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(prog.u.uPj, h / w / TAN, 1 / TAN);
  gl.uniform2f(prog.u.uRot, it.ry, Math.sin(t * .4 + it.ph) * .12);
  gl.drawElements(gl.TRIANGLES, m.i.length, gl.UNSIGNED_SHORT, 0);
  it.x.clearRect(0, 0, w, h); it.x.drawImage(cv, 0, 0);
}
function loop(now) {
  raf = 0;
  const on = items.filter(i => i.on);
  if (!on.length || document.hidden) { last = 0; return; }
  if (now - last > 30) {
    const dt = last ? Math.min((now - last) / 1000, .1) : 0; last = now; t += dt;
    on.forEach(i => { i.ry += dt * i.sp; draw(i); });
  }
  raf = requestAnimationFrame(loop);
}
function go() { if (!RM && !raf) raf = requestAnimationFrame(loop); }

const loaded = new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));
const opened = new Promise(r => !L || L.done ? r() : addEventListener('savi:intro-done', r, { once: true }));
Promise.all([loaded, opened]).then(() => setTimeout(() => {
  if (document.body.dataset.ankh === 'off') return;
  const safe = () => { try { collect(); } catch (e) { console.warn('[ankh]', e); } };
  safe(); document.addEventListener('savi:lanes', safe); document.addEventListener('visibilitychange', go);
}, 300));
