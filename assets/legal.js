/* legal pages: progress bar + active section in the contents list */
(() => {
  const pb = document.getElementById('pb');
  const links = [...document.querySelectorAll('#toc a')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  let t = false;
  const f = () => {
    t = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    pb.style.transform = `scaleX(${max > 0 ? (scrollY / max).toFixed(4) : 0})`;
    let k = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .35) k = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === k));
  };
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(f); } }, { passive: true });
  addEventListener('resize', f); f();
})();
