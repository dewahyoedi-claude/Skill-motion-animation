/* Depth: the "lit 3D world" look for LifeToonDaily (v1.4). The crew stay flat, outlined 2D characters; the world
 * around them is real 3D geometry, lit by one sun: shaded faces, recessed windows with sills and lintels, facade
 * bricks, pitched tile roofs, chimneys, columns, round props built by revolving a profile (cones, lamps, bollards,
 * fountains, tree trunks), shaded sphere foliage, and shadows that every object casts on the ground with the same sun.
 * No blur by default (lens aperture 0); a gentle haze only on far things.
 *
 *   const D = window.Depth;
 *   D.begin()                              first in frame(t); resets the per-frame filters and gradients
 *   D.SUN                                  light direction; D.toGround(x,y,z) -> where that point's shadow falls
 *   D.box(cam, x0,x1, y0,y1, z0,z1, col, o) solid lit box (o.sw edge width, o.edge colour)        -> svg
 *   D.lathe(cam, {x,y,z, prof:[[r,y],..], cols, N, cap})  revolved solid (cone, pole, column)  -> svg
 *   D.sphere(cam, x,y,z, r, col)           shaded ball (foliage, lamp globes)                       -> svg
 *   D.building(cam, o)                     brick building, see the options below               -> {svg, z, shadow}
 *   D.cylinder(cam, o)                     round basin / fountain / open shaft (o.open: depth)       -> {svg, z, shadow}
 *   D.tree / D.lamp / D.cone / D.bench / D.bollard (cam, x, z, s)                               -> {svg, z, shadow}
 *   D.paving(cam, o)                       bevelled brick paving in perspective
 *   D.groundShadows(list)                  draw all ground shadows in one soft layer (after paving)
 *   D.charShadow(cam, svg, wx, wz, worldH, sx, sy, screenH)  a character's shadow from the same sun
 *   D.sky(o), D.grade(o), D.defs()         sky, final grade, and the <defs> for this frame (prepend to the frame)
 *   D.lens({aperture, focus}), D.at(svg, depth), D.fx(svg, {blur, haze})   optional depth of field and haze
 */
(function (root) {
const OUT = '#2B2118';
const f = n => Math.round(n * 10) / 10;
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixc = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(u)).toString(16).padStart(2, '0')).join(''); };
function rng(seed) { let a = (seed | 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const pts = ps => 'M' + ps.map(p => f(p.sx) + ',' + f(p.sy)).join(' L') + ' Z';

/* ---------- light: one sun, front-left and high, so facades facing the camera are lit and shadows fall back-right */
const SUN = (() => { const v = [0.5, -1, 0.45], n = Math.hypot(...v); return v.map(c => c / n); })();
const SH = { x: -SUN[0] / SUN[1], z: -SUN[2] / SUN[1] };                 // ground shift per unit of height
const toGround = (x, y, z) => [x + SH.x * y, 0, z + SH.z * y];
const lam = n => Math.max(0, -(n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]) / Math.hypot(...n));
function shade(col, n, k = 1) { // warm light, cool violet shade
  const t = clamp(0.22 + lam(n) * 0.95 * k);
  return mixc(mixc(col, '#2C2442', 0.45), mixc(col, '#FFF1D8', 0.14), t);
}

/* ---------- per-frame defs (filters and gradients created on demand) */
let used = new Map();
function begin() { used = new Map(); }
const defs = () => `<defs>${[...used.values()].join('')}</defs>`;
let L = { focus: 1000, aperture: 0, max: 18, hazeStart: 2600, hazeEnd: 9000, hazeMax: 0.4, haze: '#DCE8F0' };
const lens = o => (L = { ...L, ...o });
const blurAt = d => (L.aperture ? Math.min(L.max, L.aperture * Math.abs(d - L.focus) / Math.max(d, 1)) : 0);
const hazeAt = d => L.hazeMax * clamp((d - L.hazeStart) / (L.hazeEnd - L.hazeStart));
function fx(svg, o = {}) {
  const b = Math.round((o.blur || 0) * 2) / 2, h = Math.round((o.haze || 0) * 20) / 20;
  if (b < 0.5 && h < 0.05) return svg;
  const id = `dq${String(b).replace('.', '_')}h${Math.round(h * 100)}`;
  if (!used.has(id)) {
    const [r, g, bl] = hex(o.hazeCol || L.haze).map(v => v / 255), k = 1 - h;
    used.set(id, `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">`
      + (b >= 0.5 ? `<feGaussianBlur stdDeviation="${b}"/>` : '')
      + (h >= 0.05 ? `<feColorMatrix type="matrix" values="${k} 0 0 0 ${f(h * r * 1000) / 1000} 0 ${k} 0 0 ${f(h * g * 1000) / 1000} 0 0 ${k} 0 ${f(h * bl * 1000) / 1000} 0 0 0 1 0"/>` : '') + `</filter>`);
  }
  return `<g filter="url(#${id})">${svg}</g>`;
}
const at = (svg, d, extra = 0) => fx(svg, { blur: blurAt(d) + extra, haze: hazeAt(d) });
const lineW = (cam, depth, base = 3) => clamp(base * 1000 / Math.max(depth, 50) * (cam.f / 880), 0.6, base * 2.2);

/* ---------- solids */
function quad(cam, ps, fill, sw, edge = '#2A1A14', eo = 0.55) {
  const q = ps.map(p => cam.proj(...p)); if (q.some(p => !p)) return '';
  return `<path d="${pts(q)}" fill="${fill}" stroke="${edge}" stroke-opacity="${eo}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
}
function box(cam, x0, x1, y0, y1, z0, z1, col, o = {}) {
  const c = cam.proj((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); if (!c) return '';
  const sw = o.sw ?? lineW(cam, c.z, 2.2), e = o.edge || '#2A1A14';
  const F = [
    [[0, 1, 0], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, y1, 0]],
    [[0, -1, 0], [[x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]], [0, y0, 0]],
    [[0, 0, -1], [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, z0]],
    [[0, 0, 1], [[x0, y0, z1], [x0, y1, z1], [x1, y1, z1], [x1, y0, z1]], [0, 0, z1]],
    [[-1, 0, 0], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], [x0, 0, 0]],
    [[1, 0, 0], [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [x1, 0, 0]]];
  let g = '';
  for (const [n, ps] of F) {
    const m = ps[0]; if (n[0] * (cam.x - m[0]) + n[1] * (cam.y - m[1]) + n[2] * (cam.z - m[2]) <= 0) continue;
    g += quad(cam, ps, shade((o.top && n[1] > 0) ? o.top : col, n), sw, e, o.eo ?? 0.5);
  }
  return g;
}
/* lathe: revolve a profile [[radius, height], ...] around a vertical axis. cols: one colour, or one per band. */
function lathe(cam, o) {
  const { x, z } = o, y = o.y || 0, N = o.N || 24, prof = o.prof, cols = Array.isArray(o.cols) ? o.cols : [o.cols || '#8A8F96'];
  const c = cam.proj(x, y + prof[prof.length - 1][1] / 2, z); if (!c) return '';
  const quads = [];
  for (let k = 0; k < prof.length - 1; k++) {
    const [r1, y1] = prof[k], [r2, y2] = prof[k + 1], dy = y2 - y1, dr = r2 - r1, col = cols[k % cols.length];
    if (r1 < 0.01 && r2 < 0.01) continue;
    for (let i = 0; i < N; i++) {
      const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, am = (a0 + a1) / 2;
      const n = [Math.cos(am) * dy, -dr, Math.sin(am) * dy];
      const mx = x + Math.cos(am) * (r1 + r2) / 2, my = y + (y1 + y2) / 2, mz = z + Math.sin(am) * (r1 + r2) / 2;
      if (n[0] * (cam.x - mx) + n[1] * (cam.y - my) + n[2] * (cam.z - mz) <= 0) continue;
      const P = [[r1, y1, a0], [r1, y1, a1], [r2, y2, a1], [r2, y2, a0]].map(([r, yy, a]) => cam.proj(x + Math.cos(a) * r, y + yy, z + Math.sin(a) * r));
      if (P.some(p => !p)) continue;
      quads.push({ d: P.reduce((s, p) => s + p.z, 0), P, fill: shade(col, n) });
    }
  }
  quads.sort((a, b) => b.d - a.d);
  let g = quads.map(q => `<path d="${pts(q.P)}" fill="${q.fill}" stroke="${q.fill}" stroke-width="1" stroke-linejoin="round"/>`).join('');
  const [rt, yt] = prof[prof.length - 1];
  if (o.cap !== false && rt > 0.5 && cam.y > y + yt) {
    const ring = Array.from({ length: N }, (_, i) => cam.proj(x + Math.cos(i / N * 6.2832) * rt, y + yt, z + Math.sin(i / N * 6.2832) * rt));
    if (ring.every(Boolean)) g += `<path d="${pts(ring)}" fill="${shade(o.capCol || cols[cols.length - 1], [0, 1, 0])}"/>`;
  }
  return g;
}
function sphere(cam, x, y, z, r, col) {
  const p = cam.proj(x, y, z); if (!p) return '';
  const rs = r * cam.f / p.z, id = 'dsp' + col.slice(1);
  if (!used.has(id)) used.set(id, `<radialGradient id="${id}" cx=".5" cy=".5" r=".5" fx=".34" fy=".28"><stop offset="0" stop-color="${mixc(col, '#FFF3D2', 0.38)}"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${mixc(col, '#24203A', 0.5)}"/></radialGradient>`);
  return `<circle cx="${f(p.sx)}" cy="${f(p.sy)}" r="${f(rs)}" fill="url(#${id})"/>`;
}

/* ---------- ground shadows: polygons on y=0, drawn together in one soft layer after the paving */
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function boxShadow(x0, x1, y1, z0, z1) { // ground footprint + the top outline pushed along the sun
  const P = []; for (const x of [x0, x1]) for (const z of [z0, z1]) { P.push([x, z]); const g = toGround(x, y1, z); P.push([g[0], g[2]]); }
  return hull(P);
}
function discShadow(x, z, r, h) { const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; P.push([px, pz]); const g = toGround(px, h, pz); P.push([g[0], g[2]]); } return hull(P); }
function groundShadows(cam, list, o = {}) {
  if (!used.has('dgs')) used.set('dgs', `<filter id="dgs" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${o.soft ?? 2.5}"/></filter>`);
  let g = '';
  for (const poly of list) { if (!poly || poly.length < 3) continue; const P = poly.map(([x, z]) => cam.proj(x, 0.5, z)); if (P.some(p => !p)) continue; g += `<path d="${pts(P)}"/>`; }
  return `<g fill="#2A1630" opacity="${o.opacity ?? 0.3}" filter="url(#dgs)">${g}</g>`;
}
/* character shadow: shear the character's own silhouette onto the ground along the same sun as everything else */
function charShadow(cam, svg, wx, wz, worldH, sx, sy, screenH, o = {}) {
  const by = o.y || 0, g = toGround(wx, worldH, wz), tip = cam.proj(g[0], by, g[2]); if (!tip) return '';
  const c = -(tip.sx - sx) / screenH, d = -(tip.sy - sy) / screenH;
  if (!used.has('dch')) used.set('dch', `<filter id="dch" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB"><feFlood flood-color="#2A1630"/><feComposite in2="SourceAlpha" operator="in"/><feGaussianBlur stdDeviation="2"/></filter>`);
  if (!used.has('dao')) used.set('dao', `<radialGradient id="dao"><stop offset="0" stop-color="#1E0F16" stop-opacity=".5"/><stop offset="1" stop-color="#1E0F16" stop-opacity="0"/></radialGradient>`);
  const k = screenH / 500;
  return `<g opacity="${o.opacity ?? 0.32}" filter="url(#dch)" transform="translate(${f(sx)},${f(sy)}) matrix(1,0,${f(c * 1000) / 1000},${f(d * 1000) / 1000},0,0) translate(${f(-sx)},${f(-sy)})">${svg}</g>`
    + `<ellipse cx="${f(sx)}" cy="${f(sy + 2 * k)}" rx="${f(80 * k)}" ry="${f(16 * k)}" fill="url(#dao)"/>`;
}

/* ---------- paving: running-bond bricks with a bevel (lit far edge, dark near edge) and value noise */
function paving(cam, o = {}) {
  const x0 = o.x0 ?? -2400, x1 = o.x1 ?? 2400, z0 = Math.max(o.z0 ?? -1500, cam.z + 60), z1 = o.z1 ?? 4200;
  const BL = o.brick ?? 72, BD = o.depth ?? 36, W = o.w || 1080, H = o.h || 1920;
  const pal = o.colors || ['#B0533C', '#A54A35', '#BC5F46', '#9A4331', '#B65A42', '#C46A4E', '#A9503A'];
  const mortar = o.mortar || '#7A3F2E';
  const corner = [cam.proj(x0, 0, z1), cam.proj(x1, 0, z1), cam.proj(x1, 0, z0), cam.proj(x0, 0, z0)];
  let g = corner.every(Boolean) ? `<path d="${pts(corner)}" fill="${mortar}"/>` : '';
  let far = '', near = '', bevel = '';
  for (let r = Math.floor(z1 / BD); r * BD >= z0; r--) {
    const zr = r * BD, zr2 = zr + BD, pa = cam.proj(cam.x, 0, zr), pb = cam.proj(cam.x, 0, zr2);
    if (!pa || !pb) continue;
    const rowH = Math.abs(pa.sy - pb.sy);
    if ((pa.sy < -20 && pb.sy < -20) || Math.min(pa.sy, pb.sy) > H + 20) continue;
    if (rowH < 4) { const a = cam.proj(x0, 0, zr), b = cam.proj(x1, 0, zr); if (a && b) far += `<path d="M${f(a.sx)},${f(a.sy)} L${f(b.sx)},${f(b.sy)}" stroke="${pal[r % 3]}" stroke-width="${f(Math.max(0.6, rowH * 0.8))}"/>`; continue; }
    const off = (r & 1) ? BL / 2 : 0, gap = 0.06;
    for (let c = Math.floor((x0 - off) / BL); c * BL + off < x1; c++) {
      const bx0 = c * BL + off + BL * gap, bx1 = (c + 1) * BL + off - BL * gap, bz0 = zr + BD * gap * 1.4, bz1 = zr2 - BD * gap * 1.4;
      const q = [cam.proj(bx0, 0, bz0), cam.proj(bx1, 0, bz0), cam.proj(bx1, 0, bz1), cam.proj(bx0, 0, bz1)];
      if (q.some(p => !p) || Math.max(...q.map(p => p.sx)) < -10 || Math.min(...q.map(p => p.sx)) > W + 10) continue;
      const col = pal[Math.floor(hash(c, r) * pal.length)], v = (hash(r, c, 3) - 0.5) * 0.2;
      near += `<path d="${pts(q)}" fill="${v > 0 ? mixc(col, '#F2C9A0', v) : mixc(col, '#3A1A10', -v)}"/>`;
      if (rowH > 9) bevel += `M${f(q[3].sx)},${f(q[3].sy)} L${f(q[2].sx)},${f(q[2].sy)} `;
      if (rowH > 9 && hash(c, r, 9) > 0.86) { // worn spot / chip on some bricks
        const m = cam.proj((bx0 + bx1) / 2 + (hash(c, r, 5) - 0.5) * BL * 0.4, 0, (bz0 + bz1) / 2);
        if (m) near += `<ellipse cx="${f(m.sx)}" cy="${f(m.sy)}" rx="${f(rowH * 0.5)}" ry="${f(rowH * 0.16)}" fill="#3A1A10" opacity=".18"/>`;
      }
    }
  }
  if (bevel) bevel = `<path d="${bevel}" stroke="#F7D2B0" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
  return g + at(far, 4000) + near + bevel;
}

/* ---------- facade parts, in face coordinates: u along the wall, v up, n out of the wall */
function faceFrame(o) {
  const { O, U, N } = o; // origin (world), U unit vector along the wall, N outward normal
  return (u, v, n = 0) => [O[0] + U[0] * u + N[0] * n, O[1] + v, O[2] + U[2] * u + N[2] * n];
}
function fbox(cam, P, u0, u1, v0, v1, n0, n1, col, o) { // a box in face coordinates (faces are axis aligned)
  const a = P(u0, v0, n0), b = P(u1, v1, n1);
  return box(cam, Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[2], b[2]), col, o);
}
function windowAt(cam, P, N, cu, v0, ww, wh, o) {
  const rd = 18, trim = o.trim, wallShade = shade(o.brick, N.map(c => -c), 0.4), sw = o.sw;
  let g = '';
  // glass deep in the wall, with a sky reflection
  g += quad(cam, [P(cu - ww / 2, v0, -rd), P(cu + ww / 2, v0, -rd), P(cu + ww / 2, v0 + wh, -rd), P(cu - ww / 2, v0 + wh, -rd)], o.glass, sw * 0.4);
  const rf = [P(cu - ww / 2, v0 + wh * 0.5, -rd + 1), P(cu + ww / 2, v0 + wh * 0.92, -rd + 1), P(cu + ww / 2, v0 + wh, -rd + 1), P(cu - ww / 2, v0 + wh, -rd + 1)].map(p => cam.proj(...p));
  if (rf.every(Boolean)) g += `<path d="${pts(rf)}" fill="#EAF4FA" opacity=".5"/>`;
  // reveals (the sides of the hole), darker inside
  const sides = [
    [[cu - ww / 2, v0 + wh], [cu + ww / 2, v0 + wh], mixc(wallShade, '#1A1020', 0.35)],   // head
    [[cu - ww / 2, v0], [cu - ww / 2, v0 + wh], wallShade],                                // left
    [[cu + ww / 2, v0], [cu + ww / 2, v0 + wh], mixc(wallShade, '#1A1020', 0.2)],          // right
    [[cu - ww / 2, v0], [cu + ww / 2, v0], shade(o.trim, [0, 1, 0])]];                     // bottom
  for (const [[ua, va], [ub, vb], col] of sides) g += quad(cam, [P(ua, va, 0), P(ub, vb, 0), P(ub, vb, -rd), P(ua, va, -rd)], col, sw * 0.3, col, 1);
  // sash bars on the glass
  const m = [P(cu, v0, -rd + 2), P(cu, v0 + wh, -rd + 2), P(cu - ww / 2, v0 + wh * 0.55, -rd + 2), P(cu + ww / 2, v0 + wh * 0.55, -rd + 2)].map(p => cam.proj(...p));
  if (m.every(Boolean)) g += `<path d="M${f(m[0].sx)},${f(m[0].sy)} L${f(m[1].sx)},${f(m[1].sy)} M${f(m[2].sx)},${f(m[2].sy)} L${f(m[3].sx)},${f(m[3].sy)}" stroke="${trim}" stroke-width="${f(sw * 1.4)}"/>`;
  // trim surround (a flat ring on the wall), a projecting sill and a lintel with a keystone
  const fr = 12, ring = [P(cu - ww / 2 - fr, v0 - fr, 1), P(cu + ww / 2 + fr, v0 - fr, 1), P(cu + ww / 2 + fr, v0 + wh + fr, 1), P(cu - ww / 2 - fr, v0 + wh + fr, 1)].map(p => cam.proj(...p));
  const hole = [P(cu - ww / 2, v0, 1), P(cu + ww / 2, v0, 1), P(cu + ww / 2, v0 + wh, 1), P(cu - ww / 2, v0 + wh, 1)].map(p => cam.proj(...p));
  if (ring.every(Boolean) && hole.every(Boolean)) g += `<path d="${pts(ring)} ${pts(hole.slice().reverse())}" fill="${shade(trim, N)}" fill-rule="evenodd" stroke="#2A1A14" stroke-opacity=".45" stroke-width="${f(sw * 0.5)}"/>`;
  g += fbox(cam, P, cu - ww / 2 - 22, cu + ww / 2 + 22, v0 - fr - 14, v0 - fr, 0, 16, trim, { sw: sw * 0.5 });
  g += fbox(cam, P, cu - ww / 2 - 16, cu + ww / 2 + 16, v0 + wh + fr, v0 + wh + fr + 16, 0, 8, trim, { sw: sw * 0.5 });
  g += fbox(cam, P, cu - 10, cu + 10, v0 + wh + fr - 6, v0 + wh + fr + 22, 0, 12, trim, { sw: sw * 0.5 });
  if (o.shutters) {
    const e = ww / 2 + fr + 4, sw2 = Math.max(30, ww * 0.45);
    g += fbox(cam, P, cu - e - sw2, cu - e, v0 - 4, v0 + wh + 4, 0, 5, o.shutters, { sw: sw * 0.4 });
    g += fbox(cam, P, cu + e, cu + e + sw2, v0 - 4, v0 + wh + 4, 0, 5, o.shutters, { sw: sw * 0.4 });
  }
  return g;
}
function bricksOnFace(cam, P, w, h, o) {
  const a = cam.proj(...P(0, 0, 0)), b = cam.proj(...P(0, 30, 0)); if (!a || !b) return '';
  const cs = Math.abs(a.sy - b.sy); if (cs < 3.4) return '';
  let d = '', spots = '';
  for (let r = 1, v = 30; v < h; v += 30, r++) {
    const p = cam.proj(...P(0, v, 0.5)), q = cam.proj(...P(w, v, 0.5)); if (p && q) d += `M${f(p.sx)},${f(p.sy)} L${f(q.sx)},${f(q.sy)} `;
    if (cs < 6) continue;
    for (let u = (r & 1) ? 34 : 0; u < w; u += 68) {
      const s = cam.proj(...P(u, v - 30, 0.5)), e = cam.proj(...P(u, v, 0.5)); if (s && e) d += `M${f(s.sx)},${f(s.sy)} L${f(e.sx)},${f(e.sy)} `;
      if (hash(u, r, 7) > 0.82) { const c = [P(u + 3, v - 27, 0.5), P(u + 65, v - 27, 0.5), P(u + 65, v - 3, 0.5), P(u + 3, v - 3, 0.5)].map(x => cam.proj(...x)); if (c.every(Boolean)) spots += `<path d="${pts(c)}" fill="${hash(u, r, 8) > 0.5 ? '#3A1A10' : '#F2C9A0'}" opacity=".12"/>`; }
    }
  }
  return spots + `<path d="${d}" stroke="#4A2016" stroke-opacity=".38" stroke-width="${f(clamp(cs * 0.09, 0.5, 2.2))}" fill="none"/>`;
}

/* Building. o: {x, z (front face), w, h, d, brick, trim, glass, rows, cols, roof: 'gable'|'flat', roofCol, chimneys,
 *   door, portico (columns + pediment), tower: {w, h}, shutters: colour}. Returns {svg, z, shadow}. */
function building(cam, o) {
  const { x, z, w, h } = o, d = o.d || 400, brick = o.brick || '#B4523E', trim = o.trim || '#F1E7D6', glass = o.glass || '#6F9DBE';
  const xl = x - w / 2, xr = x + w / 2, zb = z + d, c = cam.proj(x, h / 2, z), depth = c ? c.z : 3000, sw = lineW(cam, depth, 2.4);
  const opt = { brick, trim, glass, sw, shutters: o.shutters };
  let g = box(cam, xl, xr, 0, h, z, zb, brick, { top: '#8E8C88', sw });
  const faces = [
    { O: [xl, 0, z], U: [1, 0, 0], N: [0, 0, -1], w, main: true },
    { O: [xl, 0, zb], U: [0, 0, -1], N: [-1, 0, 0], w: d },
    { O: [xr, 0, z], U: [0, 0, 1], N: [1, 0, 0], w: d }];
  for (const F of faces) {
    const P = faceFrame(F), cen = P(F.w / 2, h / 2, 0);
    if (F.N[0] * (cam.x - cen[0]) + F.N[2] * (cam.z - cen[2]) <= 0) continue;
    g += bricksOnFace(cam, P, F.w, h, opt);
    g += fbox(cam, P, -6, F.w + 6, 0, 34, 0, 10, mixc(trim, '#8C7E6A', 0.3), { sw: sw * 0.6 });                     // plinth
    for (const qu of [0, F.w - 40]) for (let v = 34; v < h - 40; v += 64) g += fbox(cam, P, qu, qu + 40, v, v + 30, 0, 6, trim, { sw: sw * 0.35 }); // quoins
    const cols = F.main ? (o.cols ?? Math.max(1, Math.floor((F.w - 80) / 160))) : Math.max(1, Math.floor((F.w - 120) / 200));
    const rows = o.rows ?? Math.max(1, Math.floor((h - 120) / 200)), gx = (F.w - 100) / cols, gy = (h - 110) / rows;
    const ww = Math.min(96, gx * 0.5), wh = Math.min(140, gy * 0.6);
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const cu = 50 + gx * (k + 0.5), v0 = 70 + gy * r + (gy - wh) * 0.35;
      if (F.main && o.door && r === 0 && k === Math.floor(cols / 2)) continue;
      g += windowAt(cam, P, F.N, cu, v0, ww, wh, opt);
    }
    g += fbox(cam, P, -14, F.w + 14, h - 30, h, 0, 22, trim, { sw: sw * 0.6 });                                     // cornice
    g += fbox(cam, P, -20, F.w + 20, h - 6, h + 10, 0, 30, trim, { sw: sw * 0.6 });
    if (F.main && o.door) {
      const cu = 50 + gx * (Math.floor(cols / 2) + 0.5);
      g += quad(cam, [P(cu - 60, 0, -14), P(cu + 60, 0, -14), P(cu + 60, 220, -14), P(cu - 60, 220, -14)], shade('#5B3A26', F.N), sw * 0.5);
      for (const [ua, ub] of [[-60, -2], [2, 60]]) for (const [va, vb] of [[20, 100], [120, 205]]) g += fbox(cam, P, cu + ua + 10, cu + ub - 10, va, vb, -14, -10, '#6B4630', { sw: sw * 0.3 });
      g += fbox(cam, P, cu - 84, cu + 84, 220, 244, 0, 14, trim, { sw: sw * 0.5 });
      for (let s = 0; s < 3; s++) g += fbox(cam, P, cu - 110 + s * 0, cu + 110, s * 14, (s + 1) * 14, 0, 70 - s * 22, '#CFC6B8', { sw: sw * 0.4 }); // steps
      if (o.portico) {
        for (const cx of [-200, -90, 90, 200]) { const b = P(cu + cx, 0, 120); g += lathe(cam, { x: b[0], z: b[2], N: 16, cols: trim, prof: [[30, 0], [30, 24], [22, 30], [20, 300], [28, 312], [28, 330]] }); }
        g += fbox(cam, P, cu - 250, cu + 250, 330, 372, 0, 150, trim, { sw: sw * 0.6 });
        const tri = [P(cu - 250, 372, 150), P(cu + 250, 372, 150), P(cu, 470, 150)].map(p => cam.proj(...p));
        if (tri.every(Boolean)) g += `<path d="${pts(tri)}" fill="${shade(trim, F.N)}" stroke="#2A1A14" stroke-opacity=".5" stroke-width="${f(sw * 0.6)}"/>`;
        const rs = [P(cu - 262, 372, 160), P(cu, 478, 160), P(cu, 478, -2), P(cu - 262, 372, -2)].map(p => cam.proj(...p));
        if (rs.every(Boolean) && cam.y > 372) g += `<path d="${pts(rs)}" fill="${shade('#7A8590', [0, 1, -0.4])}"/>`;
      }
    }
  }
  // roof
  const ov = 24;
  if (o.roof === 'gable') {
    const rh = Math.min(260, d * 0.45), rc = o.roofCol || '#7B4A3A', ry = h + 10;
    const A = [xl - ov, ry, z - ov], B = [xr + ov, ry, z - ov], Cc = [xr + ov, ry, zb + ov], Dd = [xl - ov, ry, zb + ov], R1 = [xl - ov, ry + rh, z + d / 2], R2 = [xr + ov, ry + rh, z + d / 2];
    const tryFace = (n, ps, col) => { const m = ps[0]; if (n[0] * (cam.x - m[0]) + n[1] * (cam.y - m[1]) + n[2] * (cam.z - m[2]) > 0) g += quad(cam, ps, shade(col, n), sw * 0.6); };
    const nf = [0, d / 2 + ov, -rh], nb = [0, d / 2 + ov, rh];
    tryFace(nb, [Dd, Cc, R2, R1], rc); tryFace(nf, [A, R1, R2, B], rc);
    tryFace([-1, 0, 0], [[xl, ry, z], [xl, ry + rh - 10, z + d / 2], [xl, ry, zb]], brick); tryFace([1, 0, 0], [[xr, ry, z], [xr, ry, zb], [xr, ry + rh - 10, z + d / 2]], brick);
    // tile courses on the front slope
    if (nf[1] * (cam.y - A[1]) + nf[2] * (cam.z - A[2]) > 0) { let dd = ''; for (let k = 1; k < 9; k++) { const u = k / 9, p = cam.proj(A[0], A[1] + rh * u, A[2] + (d / 2 + ov) * u), q = cam.proj(B[0], B[1] + rh * u, B[2] + (d / 2 + ov) * u); if (p && q) dd += `M${f(p.sx)},${f(p.sy)} L${f(q.sx)},${f(q.sy)} `; } g += `<path d="${dd}" stroke="#2A1414" stroke-opacity=".35" stroke-width="${f(sw * 0.5)}" fill="none"/>`; }
    for (const cxu of (o.chimneys || [0.25])) { const cx = xl + w * cxu; g += box(cam, cx - 30, cx + 30, ry + rh * 0.4, ry + rh + 60, z + d * 0.38, z + d * 0.38 + 60, brick, { sw: sw * 0.5 }) + box(cam, cx - 38, cx + 38, ry + rh + 60, ry + rh + 74, z + d * 0.38 - 8, z + d * 0.38 + 68, trim, { sw: sw * 0.5 }); }
  } else { // flat roof with a parapet and balusters
    g += box(cam, xl - 4, xr + 4, h + 10, h + 26, z - 4, z + 30, trim, { sw: sw * 0.5 });
    for (let bx = xl + 30; bx < xr - 20; bx += 46) g += lathe(cam, { x: bx, y: h + 26, z: z + 10, N: 10, cols: trim, prof: [[10, 0], [13, 18], [8, 34], [10, 44]] });
    g += box(cam, xl - 4, xr + 4, h + 70, h + 84, z - 4, z + 30, trim, { sw: sw * 0.5 });
  }
  if (o.tower) {
    const t = o.tower, tz0 = z + d * 0.3, tz1 = tz0 + t.w, by = h + 10, th = by + t.h;
    g += box(cam, x - t.w / 2, x + t.w / 2, by, th, tz0, tz1, o.towerCol || trim, { sw });
    const P = faceFrame({ O: [x - t.w / 2, 0, tz0], U: [1, 0, 0], N: [0, 0, -1] });
    // clock: a disc with ticks and hands, framed by a moulding
    const cy = by + t.h * 0.62, rr = t.w * 0.3, ring = Array.from({ length: 28 }, (_, i) => cam.proj(...P(t.w / 2 + Math.cos(i / 28 * 6.2832) * rr, cy + Math.sin(i / 28 * 6.2832) * rr, 3)));
    if (ring.every(Boolean)) {
      g += `<path d="${pts(ring)}" fill="#FFFDF4" stroke="#3B2E26" stroke-width="${f(sw * 1.4)}"/>`;
      const c0 = cam.proj(...P(t.w / 2, cy, 4)), hh = cam.proj(...P(t.w / 2, cy + rr * 0.7, 4)), mm = cam.proj(...P(t.w / 2 + rr * 0.55, cy, 4));
      if (c0 && hh && mm) g += `<path d="M${f(c0.sx)},${f(c0.sy)} L${f(hh.sx)},${f(hh.sy)} M${f(c0.sx)},${f(c0.sy)} L${f(mm.sx)},${f(mm.sy)}" stroke="${OUT}" stroke-width="${f(sw * 1.2)}" stroke-linecap="round"/>`;
    }
    g += windowAt(cam, P, [0, 0, -1], t.w / 2, by + 40, t.w * 0.34, t.h * 0.3, { ...opt, glass: '#3E4E5E' });
    g += box(cam, x - t.w / 2 - 14, x + t.w / 2 + 14, th, th + 22, tz0 - 14, tz1 + 14, trim, { sw });
    const apex = [x, th + 22 + t.w * 0.95, (tz0 + tz1) / 2], base = [[x - t.w / 2 - 14, th + 22, tz0 - 14], [x + t.w / 2 + 14, th + 22, tz0 - 14], [x + t.w / 2 + 14, th + 22, tz1 + 14], [x - t.w / 2 - 14, th + 22, tz1 + 14]];
    for (let i = 0; i < 4; i++) { const a = base[i], b = base[(i + 1) % 4], m = [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2], n = [m[0] - apex[0], (t.w / 2) * 0.9, m[2] - apex[2]];
      if (n[0] * (cam.x - m[0]) + n[1] * (cam.y - m[1]) + n[2] * (cam.z - m[2]) > 0) g += quad(cam, [a, b, apex], shade('#5E6A76', n), sw * 0.7); }
    g += lathe(cam, { x, y: apex[1], z: apex[2], N: 10, cols: '#C9A23A', prof: [[5, 0], [5, 50], [12, 56], [0, 70]] });
  }
  const sh = [boxShadow(xl, xr, h + (o.roof === 'gable' ? 140 : 80), z, zb)];
  if (o.tower) sh.push(boxShadow(x - o.tower.w / 2, x + o.tower.w / 2, h + o.tower.h + 120, z + d * 0.3, z + d * 0.3 + o.tower.w));
  return { svg: g, z: depth, shadow: sh };
}

/* Cylinder: a round brick basin, fountain or open shaft. o: {x, z, r, h, brick, rim, spout, open: depth (no water)} */
function cylinder(cam, o) {
  const { x, z, r, h } = o, N = 40, brick = o.brick || '#B4523E', rim = o.rim || '#D8CFC2';
  const c0 = cam.proj(x, h / 2, z), depth = c0 ? c0.z : 3000, sw = lineW(cam, depth, 2.4);
  const ring = (rr, y) => Array.from({ length: N }, (_, i) => cam.proj(x + Math.cos(i / N * 6.2832) * rr, y, z + Math.sin(i / N * 6.2832) * rr));
  let g = lathe(cam, { x, z, N, cols: brick, cap: false, prof: [[r, 0], [r, h]] });
  // brick courses and staggered joints on the outside wall
  let dd = '';
  for (let k = 1, y = 22; y < h - 4; y += 22, k++) {
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.2832, nx = Math.cos(a), nz = Math.sin(a), px = x + nx * r, pz = z + nz * r;
      if (nx * (cam.x - px) + nz * (cam.z - pz) <= 0) continue;
      const a2 = (i + 1) / N * 6.2832, p = cam.proj(px, y, pz), q = cam.proj(x + Math.cos(a2) * r, y, z + Math.sin(a2) * r);
      if (p && q) dd += `M${f(p.sx)},${f(p.sy)} L${f(q.sx)},${f(q.sy)} `;
      if ((i + k) % 2 === 0) { const s = cam.proj(px, y - 22, pz); if (s && p) dd += `M${f(s.sx)},${f(s.sy)} L${f(p.sx)},${f(p.sy)} `; }
    }
  }
  g += `<path d="${dd}" stroke="#4A1E14" stroke-opacity=".45" stroke-width="${f(sw * 0.4)}" fill="none"/>`;
  // inside: the far wall seen over the rim, then water or a dark shaft
  const inner = r - 22, bottom = o.open ? -o.open : h - 14;
  const innerQ = [];
  for (let i = 0; i < N; i++) {
    const a0 = i / N * 6.2832, a1 = (i + 1) / N * 6.2832, am = (a0 + a1) / 2, nx = -Math.cos(am), nz = -Math.sin(am), px = x + Math.cos(am) * inner, pz = z + Math.sin(am) * inner;
    if (nx * (cam.x - px) + nz * (cam.z - pz) <= 0) continue;
    const P = [[a0, h], [a1, h], [a1, bottom], [a0, bottom]].map(([a, y]) => cam.proj(x + Math.cos(a) * inner, y, z + Math.sin(a) * inner));
    if (P.every(Boolean)) innerQ.push(`<path d="${pts(P)}" fill="${mixc(shade(brick, [nx, 0, nz], 0.6), '#140A10', o.open ? 0.35 : 0.15)}" stroke="none"/>`);
  }
  const rimO = ring(r + 14, h), rimI = ring(inner, h);
  let inside = innerQ.join('');
  if (o.open) {
    if (!used.has('dshaft')) used.set('dshaft', `<linearGradient id="dshaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140A10" stop-opacity="0"/><stop offset=".6" stop-color="#0A0508" stop-opacity=".95"/></linearGradient>`);
    const bot = ring(inner, bottom), top = rimI; if (bot.every(Boolean) && top.every(Boolean)) inside += `<path d="${pts(top)}" fill="url(#dshaft)"/>`;
    // ladder rungs on the far wall
    for (let y = h - 40; y > bottom + 40; y -= 46) { const a = 4.712, p = cam.proj(x + Math.cos(a - 0.2) * (inner - 4), y, z + Math.sin(a - 0.2) * (inner - 4)), q = cam.proj(x + Math.cos(a + 0.2) * (inner - 4), y, z + Math.sin(a + 0.2) * (inner - 4)); if (p && q) inside += `<path d="M${f(p.sx)},${f(p.sy)} L${f(q.sx)},${f(q.sy)}" stroke="#B26A3A" stroke-width="${f(sw * 1.3)}" stroke-linecap="round"/>`; }
  } else {
    const wI = ring(inner, h - 14);
    if (wI.every(Boolean)) inside += `<path d="${pts(wI)}" fill="#4F9DBE"/>`;
    for (let k = 0; k < 3; k++) { const ph = ((o.t || 0) * 0.5 + k / 3) % 1, rr = 30 + ph * (inner - 40), rp = ring(rr, h - 13); if (rp.every(Boolean)) inside += `<path d="${pts(rp)}" fill="none" stroke="#D8F0F8" stroke-opacity="${f((1 - ph) * 0.7 * 100) / 100}" stroke-width="${f(sw * 0.8)}"/>`; }
  }
  if (rimI.every(Boolean)) g += `<g clip-path="none">${inside}</g>`;
  if (rimO.every(Boolean) && rimI.every(Boolean)) g += `<path d="${pts(rimO)} ${pts(rimI.slice().reverse())}" fill="${shade(rim, [0, 1, 0])}" fill-rule="evenodd" stroke="#2A1A14" stroke-opacity=".5" stroke-width="${f(sw * 0.6)}"/>`;
  g += lathe(cam, { x, z, y: h, N, cols: rim, cap: false, prof: [[r + 14, -12], [r + 14, 0]] });
  if (o.spout) {
    g += lathe(cam, { x, z, y: h - 14, N: 20, cols: rim, prof: [[40, 0], [40, 20], [18, 30], [14, 150], [60, 160], [60, 176], [12, 182], [10, 220]] });
    const top = cam.proj(x, h + 206, z), ref = cam.proj(x + 30, h + 206, z);
    if (top && ref) { const s = Math.abs(ref.sx - top.sx) / 30, ph = o.t || 0;
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + ph * 0.6, ex = x + Math.cos(a) * (inner * 0.7), ez = z + Math.sin(a) * (inner * 0.7), e = cam.proj(ex, h - 12, ez), m = cam.proj(x + Math.cos(a) * inner * 0.4, h + 250, z + Math.sin(a) * inner * 0.4);
        if (e && m) g += `<path d="M${f(top.sx)},${f(top.sy)} Q${f(m.sx)},${f(m.sy)} ${f(e.sx)},${f(e.sy)}" fill="none" stroke="#CDEBF6" stroke-width="${f(5 * s)}" stroke-linecap="round" opacity=".85"/>`; } }
  }
  return { svg: g, z: depth, shadow: [discShadow(x, z, r + 14, h)] };
}

/* ---------- round props built from solids. Each returns {svg, z, shadow}. */
const depthOf = (cam, x, y, z) => { const p = cam.proj(x, y, z); return p ? p.z : 1e9; };
function cone(cam, x, z, s = 1) {
  const st = ['#F26B1D', '#F26B1D', '#F4F1EA', '#F26B1D', '#F4F1EA', '#F26B1D'];
  return { z: depthOf(cam, x, 40 * s, z), shadow: [discShadow(x, z, 26 * s, 110 * s)],
    svg: box(cam, x - 40 * s, x + 40 * s, 0, 8 * s, z - 40 * s, z + 40 * s, '#33302E') + lathe(cam, { x, z, y: 8 * s, N: 20, cols: st, prof: [[30 * s, 0], [26 * s, 20 * s], [22 * s, 40 * s], [18.5 * s, 58 * s], [15 * s, 76 * s], [11 * s, 94 * s], [7 * s, 112 * s]] }) };
}
function lamp(cam, x, z, s = 1) {
  const c = '#3E4A46', H = 380 * s;
  return { z: depthOf(cam, x, H / 2, z), shadow: [discShadow(x, z, 10 * s, H)],
    svg: lathe(cam, { x, z, N: 14, cols: c, prof: [[26 * s, 0], [26 * s, 30 * s], [16 * s, 44 * s], [9 * s, 60 * s], [7 * s, H - 70 * s], [12 * s, H - 60 * s], [12 * s, H - 54 * s]] })
      + lathe(cam, { x, z, y: H - 54 * s, N: 6, cols: ['#FFE6A0', '#FFE6A0', c], prof: [[14 * s, 0], [26 * s, 50 * s], [26 * s, 56 * s], [32 * s, 60 * s], [6 * s, 90 * s]] })
      + sphere(cam, x, H + 42 * s, z, 7 * s, '#3E4A46') };
}
function bollard(cam, x, z, s = 1) {
  return { z: depthOf(cam, x, 40, z), shadow: [discShadow(x, z, 16 * s, 100 * s)],
    svg: lathe(cam, { x, z, N: 16, cols: ['#2F3534', '#2F3534', '#C9A23A', '#2F3534'], prof: [[20 * s, 0], [20 * s, 10 * s], [15 * s, 14 * s], [15 * s, 70 * s], [16 * s, 76 * s], [16 * s, 84 * s], [0, 104 * s]] }) };
}
function bench(cam, x, z, s = 1) {
  const wood = '#B07A45', iron = '#2F3534'; let g = '';
  for (const dx of [-110, 110]) g += box(cam, x + dx * s - 6 * s, x + dx * s + 6 * s, 0, 70 * s, z - 34 * s, z + 34 * s, iron) + box(cam, x + dx * s - 6 * s, x + dx * s + 6 * s, 70 * s, 150 * s, z + 26 * s, z + 36 * s, iron);
  for (let k = 0; k < 3; k++) g += box(cam, x - 130 * s, x + 130 * s, 70 * s, 82 * s, z - 34 * s + k * 23 * s, z - 34 * s + k * 23 * s + 19 * s, wood);
  for (let k = 0; k < 2; k++) g += box(cam, x - 130 * s, x + 130 * s, 100 * s + k * 28 * s, 120 * s + k * 28 * s, z + 36 * s, z + 44 * s, wood);
  return { z: depthOf(cam, x, 60, z), svg: g, shadow: [boxShadow(x - 130 * s, x + 130 * s, 82 * s, z - 34 * s, z + 34 * s)] };
}
function tree(cam, x, z, s = 1, pal = 'green', wild = false) { // wild: no planter (countryside)
  const P = { green: ['#6FA75A', '#5B9449', '#7FB86A'], dark: ['#4F8446', '#3F7039', '#5E9452'], autumn: ['#D9963A', '#C77A2C', '#E3AE4E'] }[pal] || ['#6FA75A', '#5B9449', '#7FB86A'];
  let g = (wild ? '' : box(cam, x - 70 * s, x + 70 * s, 0, 30 * s, z - 70 * s, z + 70 * s, '#BFB6A8')) + lathe(cam, { x, z, y: 30 * s, N: 12, cols: '#7A5230', prof: [[22 * s, 0], [18 * s, 120 * s], [14 * s, 250 * s], [8 * s, 330 * s]] });
  const R = rng(Math.round(x * 7 + z)), blobs = [];
  for (let i = 0; i < 13; i++) { const a = R() * 6.2832, rr = R() * 90 * s, yy = (250 + R() * 190) * s; blobs.push([x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr, (62 + R() * 40) * s, P[i % 3]]); }
  blobs.sort((a, b) => depthOf(cam, b[0], b[1], b[2]) - depthOf(cam, a[0], a[1], a[2]));
  for (const [bx, by, bz, br, col] of blobs) g += sphere(cam, bx, by, bz, br, col);
  const crown = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, gg = toGround(x + Math.cos(a) * 130 * s, 350 * s + Math.sin(a) * 100 * s, z + Math.sin(a) * 110 * s); crown.push([gg[0], gg[2]]); }
  return { z: depthOf(cam, x, 200 * s, z), svg: g, shadow: [hull(crown), discShadow(x, z, 70 * s, 30 * s), discShadow(x, z, 14 * s, 260 * s)] };
}

/* ---------- sky and grade */
function sky(o = {}) {
  const W = o.w || 1080, H = o.h || 1920, sx = o.sunX ?? 860, sy = o.sunY ?? 260, t = o.t || 0;
  if (!used.has('dsky')) used.set('dsky', `<linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FA3DE"/><stop offset=".55" stop-color="#9FD0EE"/><stop offset="1" stop-color="#F3EBDD"/></linearGradient>
    <radialGradient id="dsun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".22" stop-color="#FFE9AE" stop-opacity=".8"/><stop offset="1" stop-color="#FFE9AE" stop-opacity="0"/></radialGradient>
    <radialGradient id="dcl" cx=".5" cy=".5" r=".5" fx=".35" fy=".3"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F4F8FB"/><stop offset="1" stop-color="#C9D9E6"/></radialGradient>`);
  let g = `<rect width="${W}" height="${H}" fill="url(#dsky)"/><circle cx="${f(sx)}" cy="${f(sy)}" r="360" fill="url(#dsun)"/>`;
  const cl = (cx, cy, s) => [[-90, 10, 70], [-30, -30, 90], [50, -10, 80], [110, 20, 60], [0, 30, 70]].map(([dx, dy, r]) => `<circle cx="${f(cx + dx * s)}" cy="${f(cy + dy * s)}" r="${f(r * s)}" fill="url(#dcl)"/>`).join('');
  return g + cl(220 + t * 6, o.cloudY ?? 420, 1.3) + cl(820 - t * 4, (o.cloudY ?? 420) + 150, 0.9);
}
function grade(o = {}) {
  const W = o.w || 1080, H = o.h || 1920, sx = o.sunX ?? 900, sy = o.sunY ?? 200;
  if (!used.has('dgrade')) used.set('dgrade', `<radialGradient id="dbloom" cx="${f(sx / W)}" cy="${f(sy / H)}" r=".8"><stop offset="0" stop-color="#FFE3A6" stop-opacity=".4"/><stop offset=".5" stop-color="#FFD08A" stop-opacity=".08"/><stop offset="1" stop-color="#FFD08A" stop-opacity="0"/></radialGradient>
    <radialGradient id="dvig" cx=".5" cy=".46" r=".8"><stop offset=".6" stop-color="#1C0E16" stop-opacity="0"/><stop offset="1" stop-color="#1C0E16" stop-opacity=".38"/></radialGradient>`);
  return `<rect width="${W}" height="${H}" fill="url(#dbloom)" style="mix-blend-mode:screen"/><rect width="${W}" height="${H}" fill="url(#dvig)"/>`;
}

const Depth = { begin, defs, lens, blurAt, hazeAt, fx, at, SUN, toGround, shade, box, lathe, sphere, quad, paving, building, cylinder,
  cone, lamp, bollard, bench, tree, groundShadows, charShadow, boxShadow, discShadow, sky, grade, mix: mixc, rng };
if (typeof module !== 'undefined') module.exports = Depth; else root.Depth = Depth;
})(typeof window !== 'undefined' ? window : globalThis);
