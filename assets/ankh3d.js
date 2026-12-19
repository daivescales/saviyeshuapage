/* Savi Yeshua — 3D silver ankh in the hero.
   Model: assets/ankh.glb, built in Blender by scripts/ankh3d.py (Draco compressed).
   three.js loads from jsDelivr after the page has finished loading, so it never slows the intro.
   Until it renders (and for reduced motion, or no WebGL) the box shows assets/ankh-3d.webp. */
(async () => {
  const box = document.querySelector('.ak3');
  if (!box || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  try { const t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) return; } catch (e) { return; }
  await new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));

  const V = '0.187.0', CDN = `https://cdn.jsdelivr.net/npm/three@${V}`;
  let THREE, GLTFLoader, DRACOLoader;
  try {
    [THREE, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
      import('three'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/DRACOLoader.js')]);
  } catch (e) { console.warn('[ankh] three.js failed to load', e); return; }

  const cv = box.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 0, 5.4);

  // Studio for the reflections: a grey horizon room (so it reads as silver, not black chrome),
  // bright softbox strips for the hot highlights, dark strips for contrast, one thin red glint.
  const env = new THREE.Scene();
  // room: a sphere lit like a horizon — bright above, mid grey around, near black below
  const dome = new THREE.SphereGeometry(8, 64, 32), pos = dome.attributes.position, col = [];
  const top = new THREE.Color(0xffffff).multiplyScalar(1.8), mid = new THREE.Color(0x8b8d94), low = new THREE.Color(0x0d0d10), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 8;   // -1 .. 1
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
  panel(7, 1.4, 0xffffff, 8, [0, 4.7, 0.5], [Math.PI / 2, 0, 0]);        // top strip
  panel(1.2, 7, 0xffffff, 6, [-4.7, 0, 1.5], [0, Math.PI / 2, 0]);       // left strip
  panel(0.9, 7, 0xffffff, 5, [4.7, 0.5, -1], [0, -Math.PI / 2, 0]);      // right strip
  panel(2.6, 2.6, 0xfffaf4, 3, [-1.3, 1.8, 4.8], [0, Math.PI, 0]);     // front softbox, high left
  panel(0.9, 10, 0x0b0b0d, 1, [2.2, 0, 4.85], [0, Math.PI, 0]);          // dark strip in front
  panel(0.7, 10, 0x0b0b0d, 1, [-4.85, 0, -2.4], [0, Math.PI / 2, 0]);    // dark strip left-back
  panel(0.35, 4, 0xd9101c, 3, [3.6, -0.5, -4.8], [0, 0, 0.35]);         // thin red glint
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.025).texture;
  pm.dispose();

  const silver = new THREE.MeshPhysicalMaterial({
    color: 0xdfe1e6, metalness: 1, roughness: 0.14,
    clearcoat: 0.6, clearcoatRoughness: 0.05, envMapIntensity: 1.15
  });

  let gltf;
  try {
    const draco = new DRACOLoader().setDecoderPath(`${CDN}/examples/jsm/libs/draco/gltf/`);
    gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync('/assets/ankh.glb');
    draco.dispose();
  } catch (e) { console.warn('[ankh] model failed to load', e); return; }
  gltf.scene.traverse(o => { if (o.isMesh) o.material = silver; });

  const tilt = new THREE.Group(), spinG = new THREE.Group();
  spinG.add(gltf.scene); tilt.add(spinG); scene.add(tilt);

  // size
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  new ResizeObserver(fit).observe(cv); fit();

  // input: pointer tilts it, scrolling whips the spin
  let tx = 0, ty = 0, mx = 0, my = 0, vel = 0, lastY = scrollY;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  addEventListener('scroll', () => { const d = scrollY - lastY; lastY = scrollY; vel = Math.max(-0.6, Math.min(0.6, vel + d * 0.004)); }, { passive: true });

  // run only while on screen
  let vis = true, raf = 0, last = performance.now(), t = 0, spin = -0.5, intro = 0, shown = false;
  const loop = now => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
    intro = Math.min(1, intro + dt / 1.8);
    const e = 1 - Math.pow(1 - intro, 4);
    vel *= Math.pow(0.9, dt * 60);
    spin += dt * 0.8 + vel * dt * 12;
    mx += (tx - mx) * Math.min(1, dt * 4); my += (ty - my) * Math.min(1, dt * 4);
    spinG.rotation.y = spin + (1 - e) * Math.PI * 3;
    tilt.rotation.x = my * 0.35 + Math.sin(t * 0.6) * 0.06;
    tilt.rotation.z = -mx * 0.3 + Math.sin(t * 0.8) * 0.07;
    const bob = Math.sin(t * 1.25);
    tilt.position.y = bob * 0.08 + (1 - e) * -0.4;
    tilt.scale.setScalar(0.75 + 0.25 * e);
    box.style.setProperty('--sh', (0.85 - bob * 0.12).toFixed(3));
    renderer.render(scene, cam);
    if (!shown) { shown = true; box.classList.add('on'); }
    if (vis && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const go = () => { if (!raf && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; go(); }, { rootMargin: '80px' }).observe(box);
  document.addEventListener('visibilitychange', go);
  go();
})();
