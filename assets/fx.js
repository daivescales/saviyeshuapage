/* Savi Yeshua — shared motion layer (every page).
   - scroll progress line at the top
   - nav gets .sc once you scroll (shrinks, glows)
   - magnetic buttons (.btn, [data-mag])         desktop pointers only
   - 3D tilt cards ([data-tilt])                 desktop pointers only
   - spotlight that follows the pointer ([data-spot] sets --mx/--my)
   - count-up numbers ([data-count="27.8" data-dec="1" data-pre="" data-suf="M"])
   - word-by-word reveals ([data-split] gets .in from the reveal observer)
   - twinkling sparkles ([data-sparkle="12"])
   Everything respects prefers-reduced-motion. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = document.documentElement;

  /* scroll progress + nav state */
  if (!document.body.hasAttribute('data-noprog')) {
    const bar = document.createElement('div');
    bar.className = 'sprog'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    let tk = 0;
    const upd = () => {
      tk = 0;
      const h = D.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
      const nav = document.querySelector('.nav');
      if (nav) nav.classList.toggle('sc', scrollY > 24);
    };
    addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd, { passive: true });
    upd();
  }

  /* word split */
  const split = el => {
    if (el.dataset.splitDone) return; el.dataset.splitDone = '1';
    let k = 0;
    const walk = n => {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
            const o = document.createElement('span'); o.className = 'sw';
            const i = document.createElement('span'); i.className = 'swi'; i.textContent = w;
            i.style.transitionDelay = (k++ * 0.045) + 's';
            o.appendChild(i); f.appendChild(o);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && !c.classList.contains('sw')) {
          if (c.matches('.hw,em,.grad')) {
            const o = document.createElement('span'); o.className = 'sw';
            c.classList.add('swi'); c.style.transitionDelay = (k++ * 0.045) + 's';
            c.replaceWith(o); o.appendChild(c);
          } else walk(c);
        }
      });
    };
    walk(el);
  };
  $$('[data-split]').forEach(split);

  /* count-up */
  const fmtN = (v, dec) => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
  const count = el => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const sufHTML = el.dataset.sufhtml || suf;
    if (RM || !isFinite(end)) { el.innerHTML = pre + fmtN(end, dec) + sufHTML; return; }
    const t0 = performance.now(), dur = +(el.dataset.dur || 1600);
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.innerHTML = pre + fmtN(end * e, dec) + sufHTML;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target); count(e.target);
  }), { threshold: 0.4 });
  $$('[data-count]').forEach(el => { el.innerHTML = (el.dataset.pre || '') + '0' + (el.dataset.sufhtml || el.dataset.suf || ''); cio.observe(el); });

  /* split reveal observer (for pages that don't run their own) */
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; e.target.classList.add('in'); sio.unobserve(e.target);
  }), { threshold: 0.2 });
  $$('[data-split]').forEach(el => { if (!el.closest('.hero')) sio.observe(el); });

  /* sparkles */
  $$('[data-sparkle]').forEach(box => {
    const n = +box.dataset.sparkle || 10;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'spk'; s.setAttribute('aria-hidden', 'true');
      const sz = 6 + Math.random() * 12;
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${sz}px;height:${sz}px;animation-delay:${(Math.random() * 4).toFixed(2)}s;animation-duration:${(2.8 + Math.random() * 3).toFixed(2)}s`;
      box.appendChild(s);
    }
  });

  if (RM || !FINE) return;

  /* magnetic buttons */
  const mag = el => {
    let r = null;
    el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', e => {
      if (!r) r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      el.style.transform = `translate(${x * 10}px,${y * 8}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; r = null; });
  };
  $$('.btn:not(.nomag),[data-mag]').forEach(mag);

  /* tilt */
  $$('[data-tilt]').forEach(el => {
    const max = +(el.dataset.tilt || 8);
    let r = null, raf = 0, tx = 0, ty = 0;
    el.style.transformStyle = 'preserve-3d';
    const apply = () => { raf = 0; el.style.transform = `perspective(900px) rotateX(${ty}deg) rotateY(${tx}deg)`; };
    el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); el.style.transition = 'transform .15s ease-out'; });
    el.addEventListener('pointermove', e => {
      if (!r) r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * max * 2;
      ty = -((e.clientY - r.top) / r.height - 0.5) * max * 2;
      el.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%');
      el.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
      if (!raf) raf = requestAnimationFrame(apply);
    });
    el.addEventListener('pointerleave', () => { r = null; el.style.transition = 'transform .7s cubic-bezier(.16,1,.3,1)'; el.style.transform = ''; });
  });

  /* spotlight */
  $$('[data-spot]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });
})();
