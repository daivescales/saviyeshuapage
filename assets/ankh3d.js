/* Savi Yeshua — small 3D silver ankhs floating faintly in the background of every page.
   Model: assets/ankh.glb, built in Blender by scripts/ankh3d.py (Draco compressed).
   One fixed, click-through canvas. One small ankh per <section data-hearts>, in an empty lane beside the copy
   (brand.js measures the lanes), spinning slowly and bobbing a little; it scrolls with its section.
   three.js loads from jsDelivr after the page has finished loading, so it never slows the page.
   Needs the three.js importmap in the page head. Skipped with <body data-ankh="off">, without
   WebGL, and when printing. Reduced motion: drawn once, still. */
(async () => {
  if (document.body.dataset.ankh === 'off') return;
  try { const t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) return; } catch (e) { return; }
  await new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));

  const V = '0.187.0', CDN = `https://cdn.jsdelivr.net/npm/three@${V}`;
  let THREE, GLTFLoader, DRACOLoader;
  try {
    [THREE, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
      import('three'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/DRACOLoader.js')]);
  } catch (e) { console.warn('[ankh] three.js failed to load', e); return; }

  let gltf;
  try {
    const draco = new DRACOLoader().setDecoderPath(`${CDN}/examples/jsm/libs/draco/gltf/`);
    gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync('/assets/ankh.glb');
    draco.dispose();
  } catch (e) { console.warn('[ankh] model failed to load', e); return; }

  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const css = document.createElement('style');
  css.textContent = `
.ak3bg{position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;opacity:0;transition:opacity 2.4s ease}
.ak3bg.on{opacity:.5}
@media print{.ak3bg{display:none}}`;
  document.head.appendChild(css);
  const cv = document.createElement('canvas');
  cv.className = 'ak3bg';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);

  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  cam.position.set(0, 0, 10);

  // Studio for the reflections, so the metal reads as polished silver.
  const env = new THREE.Scene();
  const dome = new THREE.SphereGeometry(8, 48, 24), pos = dome.attributes.position, col = [];
  const top = new THREE.Color(0xffffff).multiplyScalar(1.8), mid = new THREE.Color(0x8b8d94), low = new THREE.Color(0x0d0d10), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 8;
    if (y > 0.05) c.copy(mid).lerp(top, Math.min(1, (y - 0.05) / 0.6));
    else c.copy(mid).lerp(low, Math.min(1, (0.05 - y) / 0.35));
    col.push(c.r, c.g, c.b);
  }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  env.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (w, h, c, k, p, r) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...p); m.rotation.set(...r); env.add(m);
  };
  panel(7, 1.4, 0xffffff, 8, [0, 4.7, 0.5], [Math.PI / 2, 0, 0]);
  panel(1.2, 7, 0xffffff, 6, [-4.7, 0, 1.5], [0, Math.PI / 2, 0]);
  panel(0.9, 7, 0xffffff, 5, [4.7, 0.5, -1], [0, -Math.PI / 2, 0]);
  panel(2.6, 2.6, 0xfffaf4, 3, [-1.3, 1.8, 4.8], [0, Math.PI, 0]);
  panel(0.9, 10, 0x0b0b0d, 1, [2.2, 0, 4.85], [0, Math.PI, 0]);
  panel(0.35, 4, 0xd9101c, 3, [3.6, -0.5, -4.8], [0, 0, 0.35]);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.025).texture;
  pm.dispose();

  const silver = new THREE.MeshPhysicalMaterial({
    color: 0xc4c7ce, metalness: 1, roughness: 0.16,
    clearcoat: 0.5, clearcoatRoughness: 0.06, envMapIntensity: 1.15
  });

  // Normalise the model: centred, 1 unit tall.
  const model = gltf.scene;
  model.traverse(o => { if (o.isMesh) o.material = silver; });
  const box = new THREE.Box3().setFromObject(model), size = new THREE.Vector3(), mid3 = new THREE.Vector3();
  box.getSize(size); box.getCenter(mid3);
  model.position.sub(mid3);
  const unit = new THREE.Group(); unit.add(model); unit.scale.setScalar(1 / size.y);

  // Where they go: each <section data-hearts> reserves one empty lane spot (box.saviAnkh, worked out in
  // assets/brand.js from the real text, images and cards), so an ankh never sits over or behind any copy.
  // No room beside the copy (phones) = no ankh in that section.
  const pool = [];
  const meshFor = i => {
    if (pool[i]) return pool[i];
    const tilt = new THREE.Group(), spinG = new THREE.Group();
    spinG.add(unit.clone()); tilt.add(spinG); scene.add(tilt);
    spinG.rotation.y = i * 1.7;
    tilt.rotation.z = (i % 2 ? 1 : -1) * 0.14;
    return (pool[i] = { tilt, spinG, spin: (i % 2 ? -1 : 1) * (0.42 + (i % 3) * 0.08), ph: i * 1.3 });
  };
  let items = [];
  const collect = () => {
    items = [];
    document.querySelectorAll('[data-hearts]').forEach(box => {
      const a = box.saviAnkh; if (!a) return;
      const r = box.getBoundingClientRect();
      items.push(Object.assign(meshFor(items.length), {
        dx: r.left + scrollX + a.x, dy: r.top + scrollY + a.y * r.height, px: a.px }));
    });
    pool.forEach((m, i) => { m.tilt.visible = i < items.length; });
  };

  let W = 0, H = 0, vh = 1;
  const fit = () => {
    W = innerWidth; H = innerHeight; if (!W || !H) return;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    vh = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); // world units across the screen height
  };
  fit(); collect();
  document.addEventListener('savi:lanes', () => { collect(); if (RM) draw(0); });
  addEventListener('resize', () => { fit(); collect(); if (RM) draw(0); }, { passive: true });

  const place = (it, t) => {
    const u = vh / H; // world units per css px
    const sx = it.dx - scrollX, sy = it.dy - scrollY + (RM ? 0 : Math.sin(t * 0.5 + it.ph) * 8);
    it.tilt.position.set((sx / W - 0.5) * vh * cam.aspect, -(sy / H - 0.5) * vh, 0);
    it.tilt.scale.setScalar(it.px * u);
  };
  const draw = t => {
    for (const it of items) place(it, t);
    renderer.render(scene, cam);
  };

  if (RM) { draw(0); cv.classList.add('on'); return; }

  let raf = 0, last = performance.now(), t = 0, shown = false;
  const loop = now => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
    for (const it of items) {
      it.spinG.rotation.y += dt * it.spin;
      it.tilt.rotation.x = Math.sin(t * 0.4 + it.ph) * 0.12;
    }
    draw(t);
    if (!shown) { shown = true; cv.classList.add('on'); }
    if (!document.hidden) raf = requestAnimationFrame(loop);
  };
  const go = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', go);
  go();
})();
