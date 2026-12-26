/* Savi Yeshua — the landing-page intro. Plain WebGL, no libraries. The markup, styles and the small controller
   (window.SAVI_LD: skip, finish, safety timer) are the #ld block in index.html.

   What plays (about 3.8 s, see the times in K):
     look   so close to the metal you can't tell what it is; one light slides over it. "Will you notice?"
     name   the camera pulls back, it's the ankh; a flare opens along its arms and the name comes out from behind it
     hold   the light follows the visitor's cursor or finger
     fly    through the loop. The site is really behind it: the canvas is cut out in the shape of the loop.

   Every frame is worked out from the clock alone (pose(t)), so a slow phone drops frames but never plays slower.
   Cost per frame: one background rectangle and one small mesh. The resolution adapts to the device (see "speed").
   #intro forces it, #intro-slow plays at 1/5 speed, #intro-at=1.8 freezes that second, #intro-2d shows the fallback. */
import { mesh, HOLE, VS, FS, program, buffer, bind } from './ankh-gl.js';

const L = window.SAVI_LD;
if (L && !L.done && !L.plain) start().catch(e => { console.warn('[intro]', e); L.plainOut(); });

async function start() {
  const host = document.getElementById('ld'), cv = host.querySelector('canvas');
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true,
    powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return L.plainOut();

  const K = { look: 1.45, name: 2.5, hold: 3.0, end: 3.95 };
  const FOV = Math.tan(14 * Math.PI / 180);

  const BVS = 'attribute vec2 aP;varying vec2 q;void main(){q=aP;gl_Position=vec4(aP,1.,1.);}';
  // backdrop: black, with red light leaking out from behind the ankh in slow beams, and the flare along its arms
  const BFS = `precision highp float;varying vec2 q;uniform vec2 uC,uA;uniform float uT,uG,uBeam,uZ;uniform vec4 uF;
float h(float n){return fract(sin(n)*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
void main(){vec2 p=(q-uC)*uA/uZ;float r=length(p),a=atan(p.y,p.x);
  float b=n1((a+3.1416)*2.2+uT*.3)*n1((3.1416-a)*3.7+uT*.4+20.);
  b*=smoothstep(3.1416,2.7,abs(a));
  vec3 c=vec3(.0016,.0013,.0012);
  c+=vec3(.62,.012,.03)*uG*(exp(-r*r*8.)*.24+exp(-r*3.2)*.05+b*uBeam*exp(-r*2.4)*.20*smoothstep(.0,.55,r));
  float y=abs(q.y-uF.x)*uA.y,x=abs(q.x-uC.x)*uA.x;
  float l=smoothstep(uF.y,uF.y*.25,x)*uF.z;
  c+=l*(vec3(1.,.9,.86)*exp(-y*230.)+vec3(1.,.07,.10)*(exp(-y*46.)*.55+exp(-y*11.)*.16));
  c=pow(c,vec3(.4545));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
  gl_FragColor=vec4(c,1.);}`;
  // the opening: takes the canvas away inside the loop
  const HFS = 'precision mediump float;uniform float uK;varying vec3 vN,vV,vP;void main(){gl_FragColor=vec4(0.,0.,0.,uK);}';

  const bg = program(gl, BVS, BFS), hole = program(gl, VS, HFS), metal = program(gl, VS, FS);
  const m = mesh(matchMedia('(max-width:700px)').matches ? 5 : 7);
  const bQuad = buffer(gl, new Float32Array([-1, -1, 3, -1, -1, 3])), bV = buffer(gl, m.v), bHole = buffer(gl, m.hole), bI = buffer(gl, m.i, true);
  gl.clearColor(0, 0, 0, 1);

  /* ---- speed: start at a sensible resolution, then step down if frames come late ---- */
  const mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 4;
  const weak = mem <= 3 || cores <= 4 && matchMedia('(pointer:coarse)').matches && !/iPhone|iPad/.test(navigator.userAgent);
  let scale = 1, W, H, asp, wide, D, camY;
  const fit = () => {
    W = host.clientWidth; H = host.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, weak ? 1.25 : 2);
    const r = Math.min(dpr, Math.sqrt((weak ? 9e5 : 2.4e6) / (W * H))) * scale;    // never more than ~2.4 million pixels
    cv.width = Math.round(W * r); cv.height = Math.round(H * r);
    gl.viewport(0, 0, cv.width, cv.height);
    asp = W / H; wide = asp > 1.05;
    // ankh height on screen: 60% on wide screens; on phones 46%, or less if it would get too wide
    const q = wide ? 0.6 : Math.min(0.46, 0.6 * asp * 1.72 / 0.9);
    D = 1.72 / (2 * FOV * q);
    camY = wide ? 0 : -0.19 * FOV * D;     // phones: a little above the middle, the name goes under it
    host.style.setProperty('--ah', (q * H).toFixed(1) + 'px');
  };
  fit(); addEventListener('resize', fit, { passive: true });

  /* ---- the light follows the visitor ---- */
  let tx = 0, ty = 0, px = 0, py = 0;
  const move = e => { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; };
  addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true });

  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, seg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const io = x => x * x * (3 - 2 * x), out4 = x => 1 - Math.pow(1 - x, 4), io4 = x => x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;

  const pose = t => {
    const s = {}, a = seg(t, 0, K.look), b = io4(seg(t, K.look - .28, K.name - .1)), e = seg(t, K.hold, K.end), h = seg(t, K.look, K.hold);
    // look: drifting along the top of the loop, very close
    const mx = mix(-.30, -.10, a), my = mix(.55, .72, a), mz = mix(.86, .98, a);
    s.cam = [mix(mx, 0, b), mix(my, camY, b), mix(mz, D * (1 - .035 * h), b)];
    s.roll = mix(mix(.62, .40, a), 0, b);
    s.ry = mix(mix(-.62, -.38, a), 0, b) + px * .30 * b * (1 - e);
    s.rx = mix(.16, 0, b) + py * .16 * b * (1 - e);
    // the sweep: in the dark first, then once more across the whole ankh, then it's the visitor's
    s.key = mix(mix(-1.5, .75, io(a)), mix(-1.15, .32, out4(seg(t, K.look + .1, K.hold))), b) + px * .6 * b;
    s.keyI = io(seg(t, .05, .45)) * mix(1.15, 1, b);
    s.amb = mix(.012, .62, io(seg(t, K.look + .05, K.name - .15)));
    s.red = mix(.10 * a, .95, b) + e * .6;
    s.glow = b; s.beam = .55 + .45 * io(seg(t, K.look + .2, K.name)) + e * .8;
    const f = seg(t, K.look + .28, K.name + .25);
    s.flare = [out4(cl(f * 1.5)) * (wide ? asp * .95 : asp * 1.1), Math.pow(1 - f, 1.8) * io(seg(t, K.look + .28, K.look + .4)) * 1.5];
    // fly: line up with the loop, then straight through it
    s.open = io(seg(t, K.hold + .02, K.hold + .42));
    if (e > 0) {
      const go = e * e * e * (.35 + .65 * e), al = io(cl(e * 1.7));
      s.cam = [0, mix(camY, HOLE.y, al), mix(s.cam[2], -.03, go)];
      s.ry *= 1 - al; s.rx *= 1 - al;
    }
    return s;
  };

  const draw = (s, t) => {
    const fy = 1 / FOV, fx = fy / asp, far = s.cam[2];
    const cy = (0.05 - s.cam[1]) * fy / far, cx = -s.cam[0] * fx / far;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(bg.p); gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(bg.u.uC, cx, (0.35 - s.cam[1]) * fy / far); gl.uniform2f(bg.u.uA, asp, 1); gl.uniform1f(bg.u.uT, t);
    gl.uniform1f(bg.u.uG, s.glow); gl.uniform1f(bg.u.uBeam, s.beam); gl.uniform1f(bg.u.uZ, D / Math.max(.4, far) * (wide ? 1 : .8));
    gl.uniform4f(bg.u.uF, cy, s.flare[0], s.flare[1], 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const cam = u => { gl.uniform2f(u.uRot, s.ry, s.rx); gl.uniform2f(u.uPj, fx, fy); gl.uniform3f(u.uCam, s.cam[0], s.cam[1], s.cam[2]); gl.uniform1f(u.uRoll, s.roll);
      gl.uniform1f(u.uN, Math.max(.004, Math.min(.5, (s.cam[2] - .1) * .3))); };
    if (s.open > 0) {
      gl.useProgram(hole.p); bind(gl, bHole); cam(hole.u); gl.uniform1f(hole.u.uK, s.open);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLE_FAN, 0, m.hole.length / 6); gl.disable(gl.BLEND);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(metal.p); bind(gl, bV); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI); cam(metal.u);
    gl.uniform2f(metal.u.uKey, s.key, s.keyI); gl.uniform1f(metal.u.uAmb, s.amb); gl.uniform1f(metal.u.uRed, s.red);
    gl.drawElements(gl.TRIANGLES, m.i.length, gl.UNSIGNED_SHORT, 0);
  };
  // the opening is bigger than the screen, corners included: nothing of the intro is left to see
  const through = s => { const d = s.cam[2] + .05, x = d * FOV * asp / (HOLE.w * .9), y = d * FOV / (HOLE.h * .8); return d <= .012 || x * x + y * y < 1; };

  draw(pose(0), 0);                                       // compiles everything before the clock starts
  await L.ready;                                          // the page is built and the fonts are in (or 1.6 s passed)
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (L.done || L.skipping) return stop();

  const hash = location.hash, at = /intro-at=([\d.]+)/.exec(hash), rate = /slow/.test(hash) ? .2 : 1;
  host.classList.add('on');
  let t = at ? +at[1] : L.quick ? K.hold - .3 : 0, last = 0, raf = 0, n = 0, late = 0, worst = 0;
  const cues = [[.22, 'ask'], [K.look - .2, 'askd'], [K.look + .34, 'name'], [K.hold, 'fly']];
  if (L.quick) cues.splice(0, 2);
  const frame = now => {
    raf = 0; if (L.done) return;
    const dt = last ? (now - last) / 1000 : 0; last = now;
    if (!at) t += Math.min(dt, .1) * rate;
    if (dt) {
      // look at 8 frames at a time; too many late ones: fewer pixels. Still crawling at the lowest: let them in.
      n++; if (dt > .024) late++;
      if (dt > .09) worst++;
      if (n === 8) { if (late > 4 && scale > .45) { scale *= .7; fit(); } else if (worst > 5) { L.skip(); } n = late = worst = 0; }
    }
    const k = Math.min(1, dt * 5); px += (tx - px) * k; py += (ty - py) * k;
    while (cues.length && t >= cues[0][0]) { const c = cues.shift()[1]; host.classList.add(c); if (c === 'fly') L.intro(); }
    const s = pose(t); draw(s, t);
    if (t >= K.end || t > K.hold && through(s)) { L.finish(); return; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  function stop() {
    cancelAnimationFrame(raf);
    removeEventListener('resize', fit); removeEventListener('pointermove', move); removeEventListener('pointerdown', move);
    const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext();
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!L.done) L.skip(); });
  addEventListener('savi:intro-done', stop, { once: true });
}
