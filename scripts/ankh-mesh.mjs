/* Rebuilds the DATA line in assets/ankh-gl.js (the small 3D ankh used by the intro and the floating ankhs).
   Same outline as scripts/ankh3d.py. Only needed if the shape changes:
     npm i --no-save earcut && node scripts/ankh-mesh.mjs                                              */
import earcut from 'earcut';
import fs from 'node:fs';
const OUTER = `43 78 | 30 64 22 50 22 36 | 22 17 35 4 50 4 | 65 4 78 17 78 36 | 78 50 70 64 57 78
 | 70 78 84 76 95 68 | 93 80 93 92 95 104 | 84 96 70 94 58.5 94 | 59.5 125 62 155 68 176 | 56 172.5 44 172.5 32 176
 | 38 155 40.5 125 41.5 94 | 30 94 16 96 5 104 | 7 92 7 80 5 68 | 16 76 30 78 43 78`;
const INNER = `50 17 | 40.5 17 34.5 25 34.5 37 | 34.5 49 41 60 50 69 | 59 60 65.5 49 65.5 37 | 65.5 25 59.5 17 50 17`;
const BEVEL = 3.9;                       // how far the rounded edge reaches in (outline units)
const flat = (d, steps) => {
  const seg = d.split('|').map(s => s.trim().split(/\s+/).map(Number)); let p = seg[0]; const out = [];
  seg.slice(1).forEach((c, k) => { const n = steps[k];
    for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t;
      out.push([0, 1].map(a => u*u*u*p[a] + 3*u*u*t*c[a] + 3*u*t*t*c[a+2] + t*t*t*c[a+4])); }
    p = [c[4], c[5]]; });
  return out.map(([x, y]) => [x - 50, 90 - y]);         // centred, y up
};
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0]*q[1] - q[0]*p[1]; }, 0) / 2;
const rings = [flat(OUTER, [14,16,16,14,6,5,6,10,5,10,6,5,6]), flat(INNER, [14,14,14,14])];
if (area(rings[0]) < 0) rings[0].reverse();             // outside: counter-clockwise, hole: clockwise,
if (area(rings[1]) > 0) rings[1].reverse();             // so the outward normal is always (dy,-dx)
/* each vertex: x, y, and two outward normals (before / after); they differ only at sharp corners */
const verts = [], loops = [];
for (const P of rings) { const n = P.length, start = verts.length;
  const nm = i => { const a = P[i % n], b = P[(i + 1) % n], l = Math.hypot(b[0]-a[0], b[1]-a[1]); return [(b[1]-a[1])/l, -(b[0]-a[0])/l]; };
  for (let i = 0; i < n; i++) { let a = nm((i + n - 1) % n), b = nm(i);
    const s = [a[0]+b[0], a[1]+b[1]], k = 2 / (s[0]*s[0] + s[1]*s[1]), m = [s[0]*k, s[1]*k];   // miter
    if (a[0]*b[0] + a[1]*b[1] > .9) { const l = Math.hypot(...m); a = b = [m[0]/l, m[1]/l]; }
    verts.push({ p: P[i], m, a, b }); }
  loops.push([start, n]); }
/* near a sharp corner the rounded edge would fold over itself: pull those points onto the nearest clean one */
const dist = (p, P) => Math.min(...P.map((a, i) => { const b = P[(i + 1) % P.length], d = [b[0]-a[0], b[1]-a[1]];
  const t = Math.max(0, Math.min(1, ((p[0]-a[0])*d[0] + (p[1]-a[1])*d[1]) / (d[0]*d[0] + d[1]*d[1]))); return Math.hypot(a[0]+d[0]*t-p[0], a[1]+d[1]*t-p[1]); }));
loops.forEach(([start, n]) => {
  const at = i => verts[start + (i + n) % n], raw = Array.from({ length: n }, (_, i) => [at(i).p[0] - at(i).m[0]*BEVEL, at(i).p[1] - at(i).m[1]*BEVEL]);
  const ok = raw.map(p => Math.min(...rings.map(P => dist(p, P))) > BEVEL * .97);
  raw.forEach((_, i) => { if (ok[i]) return; let k = 1; while (!ok[(i + k) % n] && !ok[(i - k + n) % n]) k++;
    const q = raw[ok[(i + k) % n] ? (i + k) % n : (i - k + n) % n], v = at(i); v.m = [(v.p[0]-q[0])/BEVEL, (v.p[1]-q[1])/BEVEL]; });
});
const inset = verts.map(v => [v.p[0] - v.m[0]*BEVEL, v.p[1] - v.m[1]*BEVEL]);
const tri = earcut(inset.flat(), [loops[1][0]]);
const q = (x, k) => Math.round(x * k);
const DATA = { loops, bevel: BEVEL, v: verts.flatMap(v => [q(v.p[0],10), q(v.p[1],10), q(v.m[0],100), q(v.m[1],100), q(v.a[0],1000), q(v.a[1],1000), q(v.b[0],1000), q(v.b[1],1000)]), t: [...tri] };
const f = new URL('../assets/ankh-gl.js', import.meta.url), src = fs.readFileSync(f, 'utf8');
fs.writeFileSync(f, src.replace(/^const DATA = .*$/m, () => 'const DATA = ' + JSON.stringify(DATA) + ';'));
console.log(verts.length, 'points', tri.length / 3, 'face triangles');
