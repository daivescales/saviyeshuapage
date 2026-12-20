/* Savi Yeshua — the 3D part of the landing-page intro (the 2D part and the timing live inline in index.html,
   in the #ld block and the script right after it; window.SAVI_LD is the controller they share).

   What it plays, once three.js and assets/ankh.glb are in:
     1. ~30k glowing particles spiral in like a galaxy and settle onto the ankh's surface (the % counter
        follows them, and never passes the page's real loading progress).
     2. Flash + shockwave: the chrome ankh burns in from the centre out (red-hot edge), the particles blow
        off, "Savi Yeshua" and the tagline rise in.
     3. A short hold: a red rim light sweeps across the metal, the ankh follows the cursor.
     4. The camera dives through the ankh's loop. The loader is masked by an ellipse that tracks the loop
        on screen, so the site is seen through the loop and takes over the screen as we fly through.

   If anything fails, or three.js is too slow to arrive, the inline controller finishes with the 2D
   version instead. Skipped for reduced motion, without WebGL, on Save-Data, and on internal navigation. */
const L = window.SAVI_LD;
if (L && L.want3d && !L.done) run().catch(e => {
  console.warn('[intro] 3D intro failed', e);
  if (L.mode === '3d') L.skip(); else L.want3d = false;
});

async function run() {
  const V = '0.187.0', CDN = `https://cdn.jsdelivr.net/npm/three@${V}`;
  const mods = await Promise.all([
    import('three'),
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/loaders/DRACOLoader.js'),
    import('three/addons/math/MeshSurfaceSampler.js'),
    import('three/addons/utils/BufferGeometryUtils.js'),
    import('three/addons/postprocessing/EffectComposer.js'),
    import('three/addons/postprocessing/RenderPass.js'),
    import('three/addons/postprocessing/UnrealBloomPass.js'),
    import('three/addons/postprocessing/OutputPass.js')
  ].map(p => p.then(m => { L.set('three', (L._mods = (L._mods || 0) + 1) / 9); return m; })));
  const [THREE, { GLTFLoader }, { DRACOLoader }, { MeshSurfaceSampler }, BGU,
    { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = mods;
  if (!L.want3d || L.done) return;

  const draco = new DRACOLoader().setDecoderPath(`${CDN}/examples/jsm/libs/draco/gltf/`);
  const gltf = await new GLTFLoader().setDRACOLoader(draco)
    .loadAsync('/assets/ankh.glb', e => e.total && L.set('model', 0.9 * e.loaded / e.total));
  draco.dispose();
  L.set('model', 1);
  if (!L.want3d || L.done) return;

  /* ---------- the ankh geometry: one mesh, centred, 1 unit tall, flat side facing the camera ---------- */
  gltf.scene.updateMatrixWorld(true);
  const parts = [];
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    parts.push(g.index ? g.toNonIndexed() : g);
  });
  let geo = parts.length > 1 ? BGU.mergeGeometries(parts) : parts[0];
  geo.computeBoundingBox();
  let size = geo.boundingBox.getSize(new THREE.Vector3());
  if (size.x < size.z) { geo.rotateY(Math.PI / 2); geo.computeBoundingBox(); size = geo.boundingBox.getSize(new THREE.Vector3()); }
  const mid = geo.boundingBox.getCenter(new THREE.Vector3());
  geo.translate(-mid.x, -mid.y, -mid.z);
  geo.scale(1 / size.y, 1 / size.y, 1 / size.y);
  geo.computeBoundingSphere();

  // The loop's hole, in that unit space (from the outline in scripts/ankh3d.py: 172 tall, loop centred
  // near y=39). Slightly inside the real hole so only the hole is see-through.
  const HOLE = { y: (90 - 39) / 172, w: 15.5 * 0.82 / 172, h: 21 * 0.85 / 172 };

  /* ---------- renderer, camera, post ---------- */
  const host = document.getElementById('ld');
  const cv = host.querySelector('.ld-cv');
  const narrow = Math.min(innerWidth, innerHeight) < 640;
  let DPR = Math.min(devicePixelRatio || 1, narrow ? 1.6 : 1.75);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x0c0b0a, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const FOV0 = 30, CZ = 6;
  const cam = new THREE.PerspectiveCamera(FOV0, 1, 0.05, 60);
  cam.position.set(0, 0, CZ);

  const VIS_H = 2 * CZ * Math.tan(THREE.MathUtils.degToRad(FOV0 / 2)); // world units across the screen height at z=0
  const S = 0.38 * VIS_H;                 // ankh height: 38% of the screen, same as the 2D one
  const AY = (0.5 - 0.42) * VIS_H;        // centred at 42% from the top, same as the 2D one

  // Studio reflections (same rig as assets/ankh3d.js) so the metal reads as polished silver, plus a red strip.
  const env = new THREE.Scene();
  const dome = new THREE.SphereGeometry(8, 48, 24), dp = dome.attributes.position, dc = [];
  const top = new THREE.Color(0xffffff).multiplyScalar(1.8), midc = new THREE.Color(0x8b8d94), low = new THREE.Color(0x0d0d10), c = new THREE.Color();
  for (let i = 0; i < dp.count; i++) {
    const y = dp.getY(i) / 8;
    if (y > 0.05) c.copy(midc).lerp(top, Math.min(1, (y - 0.05) / 0.6));
    else c.copy(midc).lerp(low, Math.min(1, (0.05 - y) / 0.35));
    dc.push(c.r, c.g, c.b);
  }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3));
  env.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (w, h, col, k, p, r) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...p); m.rotation.set(...r); env.add(m);
  };
  panel(7, 1.4, 0xffffff, 4.5, [0, 4.7, 0.5], [Math.PI / 2, 0, 0]);
  panel(1.2, 7, 0xffffff, 6, [-4.7, 0, 1.5], [0, Math.PI / 2, 0]);
  panel(0.9, 7, 0xffffff, 5, [4.7, 0.5, -1], [0, -Math.PI / 2, 0]);
  panel(2.6, 2.6, 0xfffaf4, 3, [-1.3, 1.8, 4.8], [0, Math.PI, 0]);
  panel(0.9, 10, 0x0b0b0d, 1, [2.2, 0, 4.85], [0, Math.PI, 0]);
  panel(0.5, 5, 0xd9101c, 4, [3.6, -0.5, -4.8], [0, 0, 0.35]);
  panel(0.4, 5, 0xd9101c, 3, [-3.8, 0.4, 4.6], [0, Math.PI, -0.3]);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.025).texture;
  pm.dispose();

  /* ---------- backdrop: deep black with a breathing red glow behind the ankh ---------- */
  const bgU = { uT: { value: 0 }, uGlow: { value: 0 }, uAsp: { value: 1 }, uY: { value: 0.58 } };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: bgU, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `uniform float uT,uGlow,uAsp,uY;varying vec2 vUv;
      void main(){vec2 p=(vUv-vec2(.5,uY))*vec2(uAsp,1.);float r=length(p);
        vec3 col=vec3(.0037,.0034,.0030);
        float g=exp(-r*r*4.5)*uGlow*(.82+.18*sin(uT*1.6));
        col+=vec3(.62,.004,.012)*g*.16+vec3(.25,.0,.0)*exp(-r*r*18.)*uGlow*.05;
        col*=1.-smoothstep(.35,1.25,r)*.55;
        gl_FragColor=vec4(col,1.);}`
  }));
  bg.frustumCulled = false; bg.renderOrder = -10;
  scene.add(bg);

  /* ---------- the ankh group (chrome mesh + particles share the same transform) ---------- */
  const ank = new THREE.Group();
  ank.position.y = AY; ank.scale.setScalar(S);
  scene.add(ank);

  // chrome that burns in from the centre out with a red-hot edge
  const revU = { value: -0.2 };
  const silver = new THREE.MeshPhysicalMaterial({
    color: 0xd2d5dc, metalness: 1, roughness: 0.12, clearcoat: 0.6, clearcoatRoughness: 0.05,
    envMapIntensity: 1.25, side: THREE.DoubleSide
  });
  silver.onBeforeCompile = sh => {
    sh.uniforms.uRev = revU;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vOP; uniform float uRev;
        float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
          return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float nz=vn(vOP*14.)*.6+vn(vOP*31.)*.4;
        float rf=length(vOP.xy*vec2(1.6,1.))*1.15+nz*.42;
        if(rf>uRev) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float edge=1.-smoothstep(0.,.09,uRev-rf);
        totalEmissiveRadiance+=mix(vec3(1.,.05,.08)*3.2,vec3(1.,.75,.6)*6.,pow(edge,6.))*edge;`);
  };
  const solid = new THREE.Mesh(geo, silver);
  ank.add(solid);

  // particles sampled from the surface; each one starts out on a spiral arm of a tilted galaxy
  const N = narrow ? 14000 : 30000;
  const sampler = new MeshSurfaceSampler(solid).build();
  const tgt = new Float32Array(N * 3), nrm = new Float32Array(N * 3), st = new Float32Array(N * 3),
    rnd = new Float32Array(N), red = new Float32Array(N);
  const sp = new THREE.Vector3(), sn = new THREE.Vector3(), tilt = new THREE.Euler(0.5, 0, 0.18), sv = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    sampler.sample(sp, sn);
    tgt.set([sp.x, sp.y, sp.z], i * 3); nrm.set([sn.x, sn.y, sn.z], i * 3);
    const r = 0.9 + Math.pow(Math.random(), 0.7) * 4.6;
    const a = (i % 3) * (Math.PI * 2 / 3) + r * 1.05 + (Math.random() - 0.5) * (0.35 + r * 0.08);
    sv.set(Math.cos(a) * r, (Math.random() - 0.5) * (0.12 + r * 0.12), Math.sin(a) * r).applyEuler(tilt);
    st.set([sv.x, sv.y, sv.z], i * 3);
    rnd[i] = Math.random();
    red[i] = Math.random() < 0.12 ? 1 : 0;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(tgt, 3));
  pg.setAttribute('aNorm', new THREE.BufferAttribute(nrm, 3));
  pg.setAttribute('aStart', new THREE.BufferAttribute(st, 3));
  pg.setAttribute('aR', new THREE.BufferAttribute(rnd, 1));
  pg.setAttribute('aRed', new THREE.BufferAttribute(red, 1));
  const pU = { uP: { value: 0 }, uT: { value: 0 }, uBurst: { value: 0 }, uFade: { value: 0 }, uSize: { value: narrow ? 0.0065 : 0.0048 }, uPix: { value: 1000 } };
  const pts = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uP,uT,uBurst,uSize,uPix;attribute vec3 aNorm,aStart;attribute float aR,aRed;
      varying float vA,vRed;
      mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
      void main(){
        float k=clamp((uP-aR*.42)/.58,0.,1.);
        float e=1.-pow(1.-k,3.);
        vec3 s=aStart;
        s.xz=rot((1.-e)*(2.6+aR*3.2)+uT*.22)*s.xz;
        vec3 p=mix(s,position,e);
        p+=(1.-e)*.04*vec3(sin(uT*2.1+aR*40.),cos(uT*1.7+aR*31.),sin(uT*1.3+aR*23.));
        p+=aNorm*uBurst*(.08+aR*.5)+normalize(position+vec3(0.,0.,.001))*uBurst*aR*.6;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float sz=uSize*uPix*(.55+aR*.9)*(1.+(1.-e)*.7)/-mv.z;
        gl_PointSize=min(sz,48.);
        vA=(.35+.65*e)*(.7+.3*sin(uT*6.+aR*60.));
        vRed=aRed;
      }`,
    fragmentShader: `uniform float uFade;varying float vA,vRed;
      void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q)*4.;if(d>1.)discard;
        float a=(1.-d);a*=a;
        vec3 col=mix(vec3(.78,.81,.9)*.95,vec3(1.,.04,.07)*2.4,vRed);
        gl_FragColor=vec4(col*a*vA*uFade,1.);}`
  }));
  pts.frustumCulled = false;
  ank.add(pts);

  // rings: a soft halo that sits behind the ankh, and a shockwave when it burns in
  const ring = (sz, z) => {
    const u = { uA: { value: 0 }, uR: { value: 0.7 }, uW: { value: 0.05 }, uC: { value: new THREE.Color(1, 0.05, 0.08) } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uA,uR,uW;uniform vec3 uC;varying vec2 vUv;
        void main(){float d=length(vUv-.5)*2.;float g=exp(-pow((d-uR)/uW,2.))+exp(-pow((d-uR)/(uW*5.),2.))*.25;
          gl_FragColor=vec4(uC*g*uA,1.);}`
    }));
    m.position.z = z; m.frustumCulled = false;
    return { m, u };
  };
  const halo = ring(1.35, -0.25); halo.u.uR.value = 0.62; halo.u.uW.value = 0.035; ank.add(halo.m);
  const shock = ring(9, -0.1); shock.u.uW.value = 0.025; shock.u.uC.value.setRGB(1, 0.35, 0.3); ank.add(shock.m);

  // lights: a white key and a red rim that sweeps behind the metal
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(2, 3, 4); scene.add(key);
  const rim = new THREE.PointLight(0xff1a2a, 0, 0, 2); rim.position.set(-1.8, AY + 0.6, -0.9); scene.add(rim);

  // dust: faint specks hanging in the dark; they turn into speed streaks when the camera dives
  const DN = narrow ? 380 : 750;
  const dpos = new Float32Array(DN * 6), dend = new Float32Array(DN * 2);
  for (let i = 0; i < DN; i++) {
    let x, y, z;
    do { x = (Math.random() - 0.5) * 9; y = (Math.random() - 0.5) * 6; z = -12 + Math.random() * 17; }
    while (z > -1 && Math.abs(x) < 1.1 && Math.abs(y - AY) < 1.2);
    dpos.set([x, y, z, x, y, z], i * 6); dend[i * 2 + 1] = 1;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dg.setAttribute('aE', new THREE.BufferAttribute(dend, 1));
  const dU = { uT: { value: 0 }, uStreak: { value: 0 }, uA: { value: 0 } };
  const dust = new THREE.LineSegments(dg, new THREE.ShaderMaterial({
    uniforms: dU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uT,uStreak;attribute float aE;varying float vA;
      void main(){vec3 p=position;p.y+=sin(uT*.35+p.x*1.7)*.06;p.x+=cos(uT*.25+p.z)*.05;
        p.z-=aE*(.035+uStreak);
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        vA=smoothstep(-16.,-3.,mv.z)*(1.-smoothstep(-.6,-.1,mv.z)*.0)*(1.-aE*.6);}`,
    fragmentShader: 'uniform float uA;varying float vA;void main(){gl_FragColor=vec4(vec3(.9,.88,.86)*vA*uA,1.);}'
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  /* ---------- post: bloom ---------- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.5, 0.85);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let W = 0, H = 0;
  const fit = () => {
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(DPR); composer.setPixelRatio(DPR);
    renderer.setSize(W, H, false); composer.setSize(W, H);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    bgU.uAsp.value = W / H;
    pU.uPix.value = (H * DPR) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  };
  fit();
  addEventListener('resize', fit, { passive: true });

  // warm the shaders up before taking over, so the first frames don't hitch
  revU.value = 0.5; pU.uFade.value = 1; halo.u.uA.value = shock.u.uA.value = 0.01;
  try { await renderer.compileAsync(scene, cam); } catch (e) { renderer.compile(scene, cam); }
  composer.render();
  revU.value = -0.2; pU.uFade.value = 0; halo.u.uA.value = shock.u.uA.value = 0;

  let raf = 0, mx = 0, my = 0, tx = 0, ty = 0;
  const onMove = e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; };
  if (!L.take3d()) { dispose(); return; }

  /* ---------- timeline ---------- */
  const DUR = { B: 2.1, C: 0.85, D: 0.75, E: 1.15 };
  const ease = {
    out3: x => 1 - Math.pow(1 - x, 3), in3: x => x * x * x, inOut: x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    out5: x => 1 - Math.pow(1 - x, 5)
  };
  const cl = x => Math.max(0, Math.min(1, x));
  const TS = /slow/.test(location.hash) ? 0.2 : 1; // #intro-slow plays it at 1/5 speed (for tuning)
  const c0 = L.shown || 0;
  let phase = 'B', tp = 0, pB = 0, held = 0, t = 0, last = performance.now(), frames = 0, slow = 0, shake = 0, spin = 0;
  addEventListener('pointermove', onMove, { passive: true });
  const v3 = new THREE.Vector3();
  const toScreen = (x, y) => { v3.set(x, y, 0); ank.localToWorld(v3).project(cam); return [(v3.x * 0.5 + 0.5) * W, (0.5 - v3.y * 0.5) * H]; };

  const frame = now => {
    raf = 0;
    if (L.done) return;
    const dt = Math.min((now - last) / 1000, 0.05) * TS; last = now; t += dt; tp += dt;

    // slow device: drop the resolution once
    if (frames < 40) { frames++; if (dt > 0.034 * TS) slow++; if (frames === 40 && slow > 20 && DPR > 1) { DPR = 1; fit(); } }

    mx += (tx - mx) * Math.min(1, dt * 3); my += (ty - my) * Math.min(1, dt * 3);
    pU.uT.value = t; bgU.uT.value = t; dU.uT.value = t;
    dU.uA.value = Math.min(0.55, dU.uA.value + dt * 0.5);
    let par = 1; // how much the ankh follows the cursor

    if (phase === 'B') {
      // the particles converge; past 85% they wait for the page itself to finish loading
      const real = L.prog();
      const cap = (real >= 0.999 || held > 3.5) ? 1 : 0.85 + 0.15 * real;
      pB = Math.min(cap, pB + dt / DUR.B);
      if (pB >= cap && cap < 1) held += dt;
      pU.uP.value = pB;
      pU.uFade.value = Math.min(1, tp / 0.5);
      bgU.uGlow.value = 0.3 + pB * 0.7;
      L.count(Math.max(c0, Math.min(pB, real >= 0.999 || held > 3.5 ? 1 : real)));
      spin = 3.2 * Math.PI * (1 - ease.out3(pB)) + 0.25 * Math.PI * (1 - pB);
      par = pB * 0.5;
      if (pB >= 1) { phase = 'C'; tp = 0; L.count(1); host.classList.add('ld-nm', 'ld-hit'); shake = 1; }
    } else if (phase === 'C') {
      const u = cl(tp / DUR.C);
      spin = 0.25 * Math.PI * (1 - ease.out3(cl(tp / 0.7)));
      revU.value = -0.05 + 1.45 * ease.out3(cl(tp / 0.75));
      pU.uBurst.value = ease.out5(cl(tp / 0.8)) * 0.5;
      pU.uFade.value = 1 - ease.out3(cl(tp / 0.55));
      shock.u.uR.value = 0.04 + ease.out3(cl(tp / 0.8)) * 0.96;
      shock.u.uA.value = Math.pow(1 - cl(tp / 0.8), 2) * 0.9;
      halo.u.uA.value = ease.out3(cl((tp - 0.15) / 0.6)) * 0.7;
      rim.intensity = ease.out3(u) * 26;
      bloom.strength = 0.75 + Math.pow(1 - u, 2) * 0.7;
      if (tp > 0.3) host.classList.add('ld-tg');
      if (u >= 1) { phase = 'D'; tp = 0; pts.visible = false; }
    } else if (phase === 'D') {
      const u = cl(tp / DUR.D);
      rim.position.x = -1.8 + 3.6 * ease.inOut(u);
      halo.u.uR.value = 0.62 + Math.sin(t * 2.4) * 0.015;
      if (u >= 1) { phase = 'E'; tp = 0; host.classList.add('ld-fly', 'ld-rev'); L.intro(); }
    } else if (phase === 'E') {
      const u = cl(tp / DUR.E), e = ease.in3(u);
      par = 1 - ease.out3(u);
      const holeY = AY + HOLE.y * S;
      cam.position.y = holeY * ease.inOut(cl(u * 1.7));
      cam.position.x *= 0.9;
      const z0 = cam.position.z;
      cam.position.z = CZ - (CZ + 0.4) * e;
      dU.uStreak.value = Math.max(0, (z0 - cam.position.z) / Math.max(dt, 0.001)) * 0.06;
      cam.fov = FOV0 + 26 * e * e; cam.updateProjectionMatrix();
      pU.uPix.value = (H * DPR) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
      bloom.strength = 0.75 + e * 1.1;
      halo.u.uA.value = 0.7 * (1 - u);

      // the loader is see-through inside the loop
      const [cx, cy] = toScreen(0, HOLE.y), [ex] = toScreen(HOLE.w, HOLE.y), [, ey] = toScreen(0, HOLE.y + HOLE.h);
      const rx = Math.abs(ex - cx), ry = Math.abs(cy - ey);
      L.reveal(cx, cy, rx, ry);
      if (cam.position.z < 0.25 || rx > Math.max(W, H) * 1.6 || u >= 1) { L.finish(); return; }
    }

    ank.rotation.y = spin + mx * 0.5 * par;
    ank.rotation.x = my * 0.28 * par + (phase === 'B' ? (1 - pB) * 0.35 : 0);
    ank.position.y = AY + (phase === 'E' ? 0 : Math.sin(t * 1.3) * 0.02);
    if (shake > 0) {
      shake = Math.max(0, shake - dt * 2.6);
      const a = 0.035 * shake * shake;
      cam.position.x = (Math.random() - 0.5) * a; if (phase !== 'E') cam.position.y = (Math.random() - 0.5) * a;
    }
    if (phase !== 'E') cam.lookAt(cam.position.x * 0.5, cam.position.y * 0.5, 0);
    else cam.lookAt(0, cam.position.y, -20);

    composer.render(dt);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  function dispose() {
    if (raf) cancelAnimationFrame(raf);
    removeEventListener('resize', fit); removeEventListener('pointermove', onMove);
    scene.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); });
    scene.environment && scene.environment.dispose();
    composer.dispose && composer.dispose();
    renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss();
  }
  addEventListener('savi:intro-done', dispose, { once: true });
}
