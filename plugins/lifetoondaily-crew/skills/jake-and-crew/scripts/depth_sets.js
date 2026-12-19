/* Depth sets (v1.6): reusable 3D set builders on top of depth.js, for documentary scenes.
 *
 *   D.terrain(cam, {x0,x1,z0,z1, step, h:(x,z)=>y, col:(x,z,y)=>hex, water:(x,z)=>level|null, waterCol})
 *        -> items [{z, svg}] to depth-sort WITH the objects (raise h over time to bury things: sediment, ash, dunes)
 *   D.section(cam, {x0,x1, z, d, yb, layers:[{y0,y1,col,tex}], topCol, glow:{i, a}})  geological cut-away: lit strata
 *   D.onPlane(cam, z) -> P(x,y) for drawing things embedded in a section face (z = the face)
 *   D.sectionKit: wall(cam,z,x,y,w,h,col), pot(cam,z,x,y,s,col), road(cam,z,x0,x1,y), pipe(cam,z,x,y,r,col),
 *        column(cam,z,x,y,w,h), coins(cam,z,x,y,n), mosaic(cam,z,x0,x1,y), bones(cam,z,x,y,s), beam(cam,z,x0,x1,y)
 *   D.room(cam, {x0,x1,y0,y1,z0,z1, wall, floor, ceil}) inside faces of a room (tomb, hall); open toward the camera
 *   D.tower(cam, {x,z,w,d,h,col,glass})   modern glass tower           D.hut(cam, {x,z,w,d,h,wall,roof})  mudbrick + thatch
 *   D.roman(cam, {x,z,w,d,h,wall,roofCol,shop,ruin})  Roman house       D.temple(cam, {x,z,w,d,col,cols,ruin})  podium temple
 *   D.mountain(cam, {x,z,r,h})            volcano cone                  D.plume(cam, {x,y,z,u,scale})  eruption column (u 0..1)
 *   D.pylon(cam,{x,z,w,d,h,col}) / D.obelisk(cam,{x,z,s}) / D.ecol(cam,{x,z,h,r,col}) / D.palm(cam,x,z,s)
 *   D.vase(cam, x,y,z, s, col, kind) / D.chest(cam, x,z,s) / D.sarcophagus(cam, x,z,s) / D.bucket(cam,x,z,s) / D.tent(cam,{x,z,w,d,h,col})
 *   D.extra(x, y, s, o)                   flat background figure (citizens, archaeologists), outlined like the crew; o.legs = trouser colour
 *   D.rain(t,o) / D.ash(t,o) / D.sandWind(t,o) / D.rays(o) / D.motes(t,o)   screen-space weather and light
 * Every builder that returns an object gives {svg, z, shadow?}; z is the camera depth used for sorting.
 */
(function (root) {
const D = root.Depth, OUT = '#2B2118';
const f = n => Math.round(n * 10) / 10;
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const mix = D.mix, shade = D.shade, box = D.box, lathe = D.lathe, sphere = D.sphere, quad = D.quad;
const pts = ps => 'M' + ps.map(p => f(p.sx) + ',' + f(p.sy)).join(' L') + ' Z';
const hash = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const dep = (cam, x, y, z) => { const p = cam.proj(x, y, z); return p ? p.z : 1e9; };
const W = 1080, H = 1920;

/* ---------- terrain: a shaded heightfield, returned as depth-sortable quads */
function terrain(cam, o) {
  const st = o.step || 120, items = [], wc = o.waterCol || '#4E93B5';
  for (let z = o.z0; z < o.z1; z += st) for (let x = o.x0; x < o.x1; x += st) {
    const c = [[x, z], [x + st, z], [x + st, z + st], [x, z + st]];
    let ys = c.map(([a, b]) => o.h(a, b));
    const wl = o.water ? o.water(x + st / 2, z + st / 2) : null;
    const wet = wl != null && Math.max(...ys) < wl + 2;
    if (wet) ys = ys.map(() => wl);
    const P = c.map(([a, b], i) => cam.proj(a, ys[i], b)); if (P.some(p => !p)) continue;
    const xs = P.map(p => p.sx), yy = P.map(p => p.sy);
    if (Math.max(...xs) < -20 || Math.min(...xs) > W + 20 || Math.max(...yy) < -20 || Math.min(...yy) > H + 20) continue;
    const n = [(ys[0] - ys[1] + ys[3] - ys[2]) / 2, st, (ys[0] - ys[3] + ys[1] - ys[2]) / 2];
    let col;
    if (wet) { const r = hash(Math.floor(x / st), Math.floor(z / st)); col = mix(wc, '#BFE3F0', 0.1 + 0.15 * r); }
    else col = shade(o.col(x + st / 2, z + st / 2, (ys[0] + ys[2]) / 2), n);
    items.push({ z: (P[0].z + P[1].z + P[2].z + P[3].z) / 4, svg: `<path d="${pts(P)}" fill="${col}" stroke="${col}" stroke-width="1.2" stroke-linejoin="round"/>` });
  }
  return items;
}

/* ---------- section: a cut-away block of earth. Layers are drawn on the front face with texture; glow lights one. */
const onPlane = (cam, z) => (x, y) => cam.proj(x, y, z);
function section(cam, o) {
  const { x0, x1, z, yb } = o, d = o.d || 3000, L = o.layers, top = L[L.length - 1].y1;
  let g = '';
  // side faces (shaded strata)
  for (const [xs, n] of [[x0, [-1, 0, 0]], [x1, [1, 0, 0]]]) {
    if (n[0] * (cam.x - xs) <= 0) continue;
    for (const l of L) g += quad(cam, [[xs, l.y0, z], [xs, l.y0, z + d], [xs, l.y1, z + d], [xs, l.y1, z]], shade(l.col, n), 1, l.col, 0.3);
  }
  if (cam.y > top && o.topCol) g += quad(cam, [[x0, top, z], [x1, top, z], [x1, top, z + d], [x0, top, z + d]], shade(o.topCol, [0, 1, 0]), 1, o.topCol, 1);
  // front face
  const P = onPlane(cam, z);
  for (let i = 0; i < L.length; i++) {
    const l = L[i], q = [P(x0, l.y0), P(x1, l.y0), P(x1, l.y1), P(x0, l.y1)]; if (q.some(p => !p)) continue;
    g += `<path d="${pts(q)}" fill="${shade(l.col, [0, 0, -1])}"/>`;
    // texture: pebbles, streaks, flecks; seeded per layer so it stays put while the camera moves
    const n = Math.round((x1 - x0) * (l.y1 - l.y0) / (l.tex === 'gravel' ? 9000 : l.tex === 'rubble' ? 14000 : 22000));
    let tx = '';
    for (let k = 0; k < Math.min(n, 700); k++) {
      const px = x0 + hash(i, k, 1) * (x1 - x0), py = l.y0 + hash(i, k, 2) * (l.y1 - l.y0), r = (l.tex === 'rubble' ? 26 : l.tex === 'gravel' ? 12 : 7) * (0.5 + hash(i, k, 3));
      const c = P(px, py), e = P(px + r, py); if (!c || !e || c.sx < -30 || c.sx > W + 30 || c.sy < -30 || c.sy > H + 30) continue;
      const rs = Math.abs(e.sx - c.sx); if (rs < 0.6) continue;
      const tone = hash(i, k, 4) > 0.5 ? mix(l.col, '#F4E2C4', 0.35) : mix(l.col, '#1E120C', 0.35);
      tx += l.tex === 'ash' ? `<rect x="${f(c.sx - rs * 2)}" y="${f(c.sy)}" width="${f(rs * 4)}" height="${f(Math.max(0.8, rs * 0.35))}" fill="${tone}" opacity=".5"/>`
        : `<ellipse cx="${f(c.sx)}" cy="${f(c.sy)}" rx="${f(rs)}" ry="${f(rs * 0.7)}" fill="${tone}" opacity="${l.tex === 'rubble' ? 0.9 : 0.55}"/>`;
    }
    g += tx;
    const a = P(x0, l.y1), b = P(x1, l.y1); if (a && b) g += `<path d="M${f(a.sx)},${f(a.sy)} L${f(b.sx)},${f(b.sy)}" stroke="#1E120C" stroke-opacity=".35" stroke-width="2.5"/>`;
  }
  if (o.glow && o.glow.a > 0.01) { // light one layer (stratigraphy read-out)
    const l = L[o.glow.i], q = l && [P(x0, l.y0), P(x1, l.y0), P(x1, l.y1), P(x0, l.y1)];
    if (q && q.every(Boolean)) g += `<path d="${pts(q)}" fill="#FFE9A8" opacity="${f(0.28 * o.glow.a * 100) / 100}" style="mix-blend-mode:screen"/><path d="${pts(q)}" fill="none" stroke="#FFE08A" stroke-width="5" opacity="${f(o.glow.a * 100) / 100}"/>`;
  }
  const bl = [P(x0, yb), P(x1, yb)]; if (bl.every(Boolean)) g += `<path d="M${f(bl[0].sx)},${f(bl[0].sy)} L${f(bl[1].sx)},${f(bl[1].sy)}" stroke="${OUT}" stroke-width="4"/>`;
  return g;
}
const K = {
  wall(cam, z, x, y, w, h, col = '#B9A586', brick = 'stone') {
    const P = onPlane(cam, z - 2); let g = ''; const ch = brick === 'mud' ? 34 : 46, cw = brick === 'mud' ? 70 : 96;
    const q = [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)]; if (q.some(p => !p)) return '';
    g += `<path d="${pts(q)}" fill="${mix(col, '#2A1A10', 0.12)}" stroke="${OUT}" stroke-width="2.5"/>`;
    for (let r = 0, v = y; v < y + h - 2; v += ch, r++) for (let u = x - (r & 1 ? cw / 2 : 0); u < x + w; u += cw) {
      const a = Math.max(u + 3, x + 3), b = Math.min(u + cw - 3, x + w - 3), c = Math.min(v + ch - 3, y + h - 3); if (b - a < 6) continue;
      const s = [P(a, v + 3), P(b, v + 3), P(b, c), P(a, c)]; if (s.some(p => !p)) continue;
      const tone = mix(col, hash(u, v) > 0.5 ? '#F2E4C8' : '#5A4632', 0.15 + 0.15 * hash(v, u));
      g += `<path d="${pts(s)}" fill="${tone}"/>`;
    }
    return g;
  },
  pot(cam, z, x, y, s = 1, col = '#B8643A', kind = 'amphora') {
    const P = onPlane(cam, z - 3);
    const prof = kind === 'amphora' ? [[8, 0], [22, 30], [40, 90], [38, 140], [20, 175], [12, 205], [16, 215], [10, 222]] : [[22, 0], [44, 40], [50, 80], [36, 120], [30, 132], [36, 140]];
    const right = prof.map(([r, h]) => [x + r * s, y + h * s]), left = prof.slice().reverse().map(([r, h]) => [x - r * s, y + h * s]);
    const q = right.concat(left).map(([a, b]) => P(a, b)); if (q.some(p => !p)) return '';
    const id = 'dpot' + col.slice(1);
    return `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${mix(col, '#2A1408', 0.4)}"/><stop offset=".45" stop-color="${mix(col, '#FFE2B8', 0.25)}"/><stop offset="1" stop-color="${mix(col, '#2A1408', 0.45)}"/></linearGradient></defs>`
      + `<path d="${pts(q)}" fill="url(#${id})" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`
      + (kind === 'amphora' ? (() => { const a = P(x - 14 * s, y + 200 * s), b = P(x - 30 * s, y + 170 * s), c = P(x + 14 * s, y + 200 * s), e = P(x + 30 * s, y + 170 * s); return a && b && c && e ? `<path d="M${f(a.sx)},${f(a.sy)} Q${f(b.sx - 6)},${f(a.sy)} ${f(b.sx)},${f(b.sy)} M${f(c.sx)},${f(c.sy)} Q${f(e.sx + 6)},${f(c.sy)} ${f(e.sx)},${f(e.sy)}" stroke="${OUT}" stroke-width="3" fill="none"/>` : ''; })() : '');
  },
  road(cam, z, x0, x1, y, col = '#6E6A66') {
    const P = onPlane(cam, z - 2); let g = '';
    for (let u = x0, k = 0; u < x1; u += 70, k++) { const w = 56 + 14 * hash(k, 3), c = P(u + w / 2, y + 18), e = P(u + w, y + 18), tp = P(u + w / 2, y + 40); if (!c || !e || !tp) continue;
      g += `<ellipse cx="${f(c.sx)}" cy="${f(c.sy)}" rx="${f(Math.abs(e.sx - c.sx))}" ry="${f(Math.abs(tp.sy - c.sy))}" fill="${mix(col, hash(k, 1) > 0.5 ? '#CFC8BE' : '#2E2A28', 0.25)}" stroke="${OUT}" stroke-width="2.5"/>`; }
    return g;
  },
  pipe(cam, z, x, y, r, col = '#8C949C') {
    const P = onPlane(cam, z - 2), c = P(x, y), e = P(x + r, y); if (!c || !e) return ''; const rs = Math.abs(e.sx - c.sx);
    return `<circle cx="${f(c.sx)}" cy="${f(c.sy)}" r="${f(rs)}" fill="${col}" stroke="${OUT}" stroke-width="3"/><circle cx="${f(c.sx)}" cy="${f(c.sy)}" r="${f(rs * 0.72)}" fill="#2A2422"/><circle cx="${f(c.sx - rs * 0.3)}" cy="${f(c.sy - rs * 0.3)}" r="${f(rs * 0.18)}" fill="#FFFFFF" opacity=".25"/>`;
  },
  column(cam, z, x, y, w, h, col = '#E4DCCB', fallen = false) {
    const P = onPlane(cam, z - 2); let g = '';
    if (fallen) { for (let k = 0; k < 3; k++) { const cx = x + k * w * 1.15, c = P(cx, y + w / 2), e = P(cx + w / 2, y + w / 2), tp = P(cx, y + w); if (c && e && tp) g += `<ellipse cx="${f(c.sx)}" cy="${f(c.sy)}" rx="${f(Math.abs(e.sx - c.sx))}" ry="${f(Math.abs(tp.sy - c.sy))}" fill="${col}" stroke="${OUT}" stroke-width="3"/><ellipse cx="${f(c.sx)}" cy="${f(c.sy)}" rx="${f(Math.abs(e.sx - c.sx) * 0.55)}" ry="${f(Math.abs(tp.sy - c.sy) * 0.55)}" fill="none" stroke="${mix(col, '#5A4A3A', 0.4)}" stroke-width="2"/>`; } return g; }
    const q = [P(x - w / 2, y), P(x + w / 2, y), P(x + w / 2, y + h), P(x - w / 2, y + h)]; if (q.some(p => !p)) return '';
    g += `<path d="${pts(q)}" fill="${col}" stroke="${OUT}" stroke-width="3"/>`;
    for (let k = 1; k < 4; k++) { const a = P(x - w / 2 + k * w / 4, y), b = P(x - w / 2 + k * w / 4, y + h); if (a && b) g += `<path d="M${f(a.sx)},${f(a.sy)} L${f(b.sx)},${f(b.sy)}" stroke="${mix(col, '#5A4A3A', 0.35)}" stroke-width="2"/>`; }
    const cap = [P(x - w * 0.8, y + h), P(x + w * 0.8, y + h), P(x + w * 0.8, y + h + 24), P(x - w * 0.8, y + h + 24)]; if (cap.every(Boolean)) g += `<path d="${pts(cap)}" fill="${col}" stroke="${OUT}" stroke-width="3"/>`;
    return g;
  },
  coins(cam, z, x, y, n = 6) {
    const P = onPlane(cam, z - 3); let g = '';
    for (let k = 0; k < n; k++) { const c = P(x + (hash(k, 9) - 0.5) * 90, y + hash(k, 8) * 30), e = P(x + (hash(k, 9) - 0.5) * 90 + 11, y); if (c && e) g += `<ellipse cx="${f(c.sx)}" cy="${f(c.sy)}" rx="${f(Math.abs(e.sx - c.sx))}" ry="${f(Math.abs(e.sx - c.sx) * 0.55)}" fill="#E8B92F" stroke="#7A5410" stroke-width="1.5"/>`; }
    return g;
  },
  mosaic(cam, z, x0, x1, y) {
    const P = onPlane(cam, z - 2); let g = ''; const cols = ['#E8DCC4', '#2E4A6B', '#B5533C', '#E8DCC4', '#1E1A18'];
    for (let u = x0, k = 0; u < x1; u += 18, k++) for (let r = 0; r < 2; r++) { const q = [P(u, y + r * 12), P(u + 16, y + r * 12), P(u + 16, y + r * 12 + 10), P(u, y + r * 12 + 10)]; if (q.every(Boolean)) g += `<path d="${pts(q)}" fill="${cols[(k + r * 2) % cols.length]}"/>`; }
    return g;
  },
  beam(cam, z, x0, x1, y, col = '#6B4A2E') {
    const P = onPlane(cam, z - 2), q = [P(x0, y), P(x1, y), P(x1, y + 26), P(x0, y + 26)]; if (q.some(p => !p)) return '';
    return `<path d="${pts(q)}" fill="${col}" stroke="${OUT}" stroke-width="2.5"/>`;
  },
  bones(cam, z, x, y, s = 1) {
    const P = onPlane(cam, z - 3), a = P(x - 50 * s, y + 10 * s), b = P(x + 50 * s, y + 18 * s), c = P(x + 60 * s, y + 40 * s);
    if (!a || !b || !c) return ''; const r = Math.abs(c.sy - b.sy) * 0.5;
    return `<path d="M${f(a.sx)},${f(a.sy)} L${f(b.sx)},${f(b.sy)}" stroke="#EDE4CF" stroke-width="${f(r * 0.9)}" stroke-linecap="round"/><circle cx="${f(c.sx)}" cy="${f(c.sy)}" r="${f(r * 1.6)}" fill="#EDE4CF" stroke="${OUT}" stroke-width="2"/>`;
  }
};

/* ---------- room: inside faces of a box, open toward the camera (z0 side) */
function room(cam, o) {
  const { x0, x1, y0, y1, z0, z1 } = o; let g = '';
  const faces = [
    [[0, 1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], o.floor],
    [[0, -1, 0], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], o.ceil],
    [[0, 0, -1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], o.wall],
    [[1, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], o.wall],
    [[-1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], o.wall]];
  for (const [n, ps, col] of faces) { const m = ps[0]; if (n[0] * (cam.x - m[0]) + n[1] * (cam.y - m[1]) + n[2] * (cam.z - m[2]) <= 0) continue; g += quad(cam, ps, shade(col, n, 0.7), 1.5, col, 0.4); }
  return g;
}

/* ---------- modern tower: glass curtain wall, floor slabs, rooftop plant */
function tower(cam, o) {
  const { x, z, w, d, h } = o, col = o.col || '#C9CED4', gl = o.glass || '#5E86A8';
  const x0 = x - w / 2, x1 = x + w / 2, z1 = z + d; let g = box(cam, x0, x1, 0, h, z, z1, col, { top: '#9EA3A8' });
  const c = cam.proj(x, h / 2, z), depth = c ? c.z : 5000;
  const faces = [{ n: [0, 0, -1], P: (u, v) => [x0 + u, v, z - 1], L: w }, { n: [-1, 0, 0], P: (u, v) => [x0 - 1, v, z1 - u], L: d }, { n: [1, 0, 0], P: (u, v) => [x1 + 1, v, z + u], L: d }];
  const fl = 110, cw = o.cw || 90;
  for (const F of faces) {
    const m = F.P(F.L / 2, h / 2); if (F.n[0] * (cam.x - m[0]) + F.n[2] * (cam.z - m[2]) <= 0) continue;
    const a = cam.proj(...F.P(0, 0)), b = cam.proj(...F.P(0, fl)); if (!a || !b) continue;
    const fh = Math.abs(a.sy - b.sy);
    if (fh < 3) { g += quad(cam, [F.P(10, 20), F.P(F.L - 10, 20), F.P(F.L - 10, h - 20), F.P(10, h - 20)], shade(gl, F.n), 0.5, gl, 0.3); continue; }
    for (let v = 30, r = 0; v < h - 40; v += fl, r++) for (let u = 14, k = 0; u < F.L - 20; u += cw, k++) {
      const tone = shade(mix(gl, hash(r, k, x) > 0.75 ? '#E8F3FA' : '#26425A', hash(k, r, z) * 0.35), F.n);
      g += quad(cam, [F.P(u, v), F.P(u + cw - 12, v), F.P(u + cw - 12, v + fl - 26), F.P(u, v + fl - 26)], tone, 0.4, tone, 1);
    }
  }
  g += box(cam, x - w * 0.25, x + w * 0.1, h, h + 60, z + d * 0.3, z + d * 0.6, '#8C9298') + lathe(cam, { x: x + w * 0.3, z: z + d * 0.5, y: h, N: 8, cols: '#6C7278', prof: [[6, 0], [4, 200], [0, 220]] });
  return { svg: g, z: depth, shadow: [D.boxShadow(x0, x1, h, z, z1)] };
}

/* ---------- mudbrick hut with a thatched roof (o.y: ground level it stands on) */
function hut(cam, o) {
  const { x, z, w, d, h } = o, y = o.y || 0, wall = o.wall || '#C9A27A', roof = o.roof || '#C8A45A';
  const x0 = x - w / 2, x1 = x + w / 2, z1 = z + d; let g = box(cam, x0, x1, y, y + h, z, z1, wall);
  // mudbrick courses on the front
  if (cam.z < z) { let dd = ''; for (let v = y + 34; v < y + h; v += 34) { const a = cam.proj(x0, v, z - 1), b = cam.proj(x1, v, z - 1); if (a && b) dd += `M${f(a.sx)},${f(a.sy)} L${f(b.sx)},${f(b.sy)} `; } g += `<path d="${dd}" stroke="#7A5A3A" stroke-opacity=".35" stroke-width="1.5" fill="none"/>`;
    g += quad(cam, [[x - 34, y, z - 1], [x + 34, y, z - 1], [x + 34, y + 120, z - 1], [x - 34, y + 120, z - 1]], '#3A2618', 1) + quad(cam, [[x0 + 22, y + 80, z - 1], [x0 + 62, y + 80, z - 1], [x0 + 62, y + 120, z - 1], [x0 + 22, y + 120, z - 1]], '#2A1C12', 1); }
  const ov = 26, rh = h * 0.75, ry = y + h;
  const A = [x0 - ov, ry, z - ov], B = [x1 + ov, ry, z - ov], C = [x1 + ov, ry, z1 + ov], E = [x0 - ov, ry, z1 + ov], R1 = [x0 - ov, ry + rh, z + d / 2], R2 = [x1 + ov, ry + rh, z + d / 2];
  const tf = (n, ps, col) => { const m = ps[0]; if (n[0] * (cam.x - m[0]) + n[1] * (cam.y - m[1]) + n[2] * (cam.z - m[2]) > 0) g += quad(cam, ps, shade(col, n), 1.5); };
  tf([0, d / 2 + ov, rh], [E, C, R2, R1], roof); tf([0, d / 2 + ov, -rh], [A, R1, R2, B], roof);
  tf([-1, 0, 0], [[x0, ry, z], [x0, ry + rh - 8, z + d / 2], [x0, ry, z1]], wall); tf([1, 0, 0], [[x1, ry, z], [x1, ry, z1], [x1, ry + rh - 8, z + d / 2]], wall);
  if (cam.z < z) { let dd = ''; for (let k = 1; k < 7; k++) { const u = k / 7, p = cam.proj(A[0], A[1] + rh * u, A[2] + (d / 2 + ov) * u), q = cam.proj(B[0], B[1] + rh * u, B[2] + (d / 2 + ov) * u); if (p && q) dd += `M${f(p.sx)},${f(p.sy)} L${f(q.sx)},${f(q.sy)} `; } g += `<path d="${dd}" stroke="#7A5E2A" stroke-opacity=".5" stroke-width="1.6" fill="none"/>`; }
  return { svg: g, z: dep(cam, x, y + h / 2, z), shadow: [D.boxShadow(x0, x1, h + rh * 0.6, z, z1)] };
}

/* ---------- Roman house: stucco walls, red dado, terracotta roof, shop front; ruin = roofless, broken top */
function roman(cam, o) {
  const { x, z, w, d, h } = o, wall = o.wall || '#E2B97A', trim = '#EFE3C8';
  const x0 = x - w / 2, x1 = x + w / 2, z1 = z + d; let g = '';
  const top = o.ruin ? h * 0.7 : h;
  g += box(cam, x0, x1, 0, top, z, z1, wall, { top: o.ruin ? '#9C8E7A' : '#B9A27A' });
  g += box(cam, x0 - 2, x1 + 2, 0, 90, z - 3, z1 + 3, o.dado || '#A8432F');                       // red dado (painted plinth band)
  if (cam.z < z) {
    if (o.shop) { // wide opening with a counter and storage jars (thermopolium)
      g += quad(cam, [[x - w * 0.32, 0, z - 4], [x + w * 0.32, 0, z - 4], [x + w * 0.32, 300, z - 4], [x - w * 0.32, 300, z - 4]], '#2E2018', 1);
      g += box(cam, x - w * 0.3, x + w * 0.3, 0, 110, z - 70, z - 6, '#D8C8A8', { top: '#EDE2CC' });
      for (const k of [-0.18, 0, 0.18]) g += lathe(cam, { x: x + w * k, y: 110, z: z - 38, N: 14, cols: '#9A5A32', cap: false, prof: [[18, 0], [20, 6]] }) + lathe(cam, { x: x + w * k, y: 104, z: z - 38, N: 14, cols: '#3A2418', prof: [[16, 0], [16, 1]] });
      for (let k = 0; k < 3; k++) g += D.vase(cam, x + w * 0.24 + k * 22, 110, z - 40, 0.5, '#B8643A', 'amphora');
    } else {
      g += quad(cam, [[x - 50, 0, z - 4], [x + 50, 0, z - 4], [x + 50, 220, z - 4], [x - 50, 220, z - 4]], '#4A3020', 1);
    }
    for (const u of [0.2, 0.8]) if (top > 300) g += quad(cam, [[x0 + w * u - 26, 300, z - 3], [x0 + w * u + 26, 300, z - 3], [x0 + w * u + 26, 370, z - 3], [x0 + w * u - 26, 370, z - 3]], '#3A2818', 1);
    if (o.sign) g += quad(cam, [[x - 110, 320, z - 5], [x + 110, 320, z - 5], [x + 110, 360, z - 5], [x - 110, 360, z - 5]], '#B5533C', 1);
  }
  if (!o.ruin) {
    const ov = 30, rh = Math.min(140, d * 0.25), ry = h;
    const A = [x0 - ov, ry, z - ov], B = [x1 + ov, ry, z - ov], C = [x1 + ov, ry, z1 + ov], E = [x0 - ov, ry, z1 + ov], R1 = [x0 - ov, ry + rh, z + d / 2], R2 = [x1 + ov, ry + rh, z + d / 2];
    const rc = o.roofCol || '#B5532F', tf = (n, ps, col) => { const m = ps[0]; if (n[0] * (cam.x - m[0]) + n[1] * (cam.y - m[1]) + n[2] * (cam.z - m[2]) > 0) g += quad(cam, ps, shade(col, n), 1.5); };
    tf([0, d / 2 + ov, rh], [E, C, R2, R1], rc); tf([0, d / 2 + ov, -rh], [A, R1, R2, B], rc);
    tf([-1, 0, 0], [[x0, ry, z], [x0, ry + rh - 6, z + d / 2], [x0, ry, z1]], wall); tf([1, 0, 0], [[x1, ry, z], [x1, ry, z1], [x1, ry + rh - 6, z + d / 2]], wall);
    if (cam.z < z) { let dd = ''; for (let k = 0; k <= 16; k++) { const u = k / 16, p = cam.proj(A[0] + (B[0] - A[0]) * u, A[1], A[2]), q = cam.proj(R1[0] + (R2[0] - R1[0]) * u, R1[1], R1[2]); if (p && q) dd += `M${f(p.sx)},${f(p.sy)} L${f(q.sx)},${f(q.sy)} `; } g += `<path d="${dd}" stroke="#6E2A18" stroke-opacity=".45" stroke-width="1.6" fill="none"/>`; }
  } else if (cam.z < z) { // broken wall top
    let dd = ''; for (let u = 0; u <= w; u += 40) { const p = cam.proj(x0 + u, top + 30 * hash(u, z), z - 1); if (p) dd += (dd ? ' L' : 'M') + f(p.sx) + ',' + f(p.sy); }
    const a = cam.proj(x1, top, z - 1), b = cam.proj(x0, top, z - 1); if (a && b) g += `<path d="${dd} L${f(a.sx)},${f(a.sy)} L${f(b.sx)},${f(b.sy)} Z" fill="${shade(wall, [0, 0, -1])}" stroke="${OUT}" stroke-opacity=".4" stroke-width="1.5"/>`;
  }
  return { svg: g, z: dep(cam, x, h / 2, z), shadow: [D.boxShadow(x0, x1, top + 60, z, z1)] };
}
function temple(cam, o) {
  const { x, z, w, d } = o, col = o.col || '#E9E1CF', ph = 220, ch = o.h || 620, n = o.cols || 6;
  const x0 = x - w / 2, x1 = x + w / 2, z1 = z + d; let g = '';
  g += box(cam, x0, x1, 0, ph, z, z1, mix(col, '#8C7E6A', 0.15));
  for (let s = 0; s < 6; s++) g += box(cam, x - w * 0.3, x + w * 0.3, s * (ph / 6), (s + 1) * (ph / 6), z - 260 + s * 40, z, mix(col, '#A89A86', 0.1));
  g += box(cam, x0 + 80, x1 - 80, ph, ph + ch, z + 220, z1 - 40, mix(col, '#C9BBA2', 0.2));                 // cella
  const colX = k => x0 + 60 + k * (w - 120) / (n - 1);
  const top = o.ruin ? 0.55 : 1;
  for (let k = 0; k < n; k++) { const hh = ch * (o.ruin && k % 2 ? 0.45 + 0.3 * hash(k, 2) : top); g += lathe(cam, { x: colX(k), y: ph, z: z + 60, N: 16, cols: col, prof: [[42, 0], [42, 16], [34, 26], [30, hh - 30], [40, hh - 14], [44, hh]] }); }
  if (!o.ruin) {
    g += box(cam, x0 + 20, x1 - 20, ph + ch, ph + ch + 90, z + 10, z1 - 20, col);
    const tri = [[x0 + 20, ph + ch + 90, z + 10], [x1 - 20, ph + ch + 90, z + 10], [x, ph + ch + 90 + w * 0.2, z + 10]];
    g += quad(cam, tri, shade(col, [0, 0, -1]), 3);
    const tri2 = [[x0 + 60, ph + ch + 100, z + 8], [x1 - 60, ph + ch + 100, z + 8], [x, ph + ch + 90 + w * 0.2 - 30, z + 8]];
    g += quad(cam, tri2, shade(mix(col, '#B9AA90', 0.3), [0, 0, -1]), 1.5);
    if (cam.y > ph + ch) g += quad(cam, [[x0 + 20, ph + ch + 90, z + 10], [x1 - 20, ph + ch + 90, z + 10], [x1 - 20, ph + ch + 90 + w * 0.2, z + d / 2], [x0 + 20, ph + ch + 90 + w * 0.2, z + d / 2]], shade('#B5532F', [0, 1, -0.5]), 2);
  }
  return { svg: g, z: dep(cam, x, ph, z), shadow: [D.boxShadow(x0, x1, ph + ch + 200, z, z1)] };
}

/* ---------- volcano and eruption */
function mountain(cam, o) {
  const { x, z, r, h } = o;
  const prof = [[r, 0], [r * 0.82, h * 0.12], [r * 0.6, h * 0.35], [r * 0.4, h * 0.62], [r * 0.24, h * 0.86], [r * 0.16, h * 0.97], [r * 0.12, h]];
  return { svg: lathe(cam, { x, z, N: 40, cols: o.cols || ['#6F8F4E', '#7E8E52', '#8A7A5A', '#7E6A56', '#6E5E50', '#5E5048'], prof, capCol: '#3A302C' }), z: dep(cam, x, h * 0.4, z) };
}
function plume(cam, o) {
  const { x, y, z } = o, u = clamp(o.u), S = o.scale || 1; if (u <= 0) return '';
  const H = 5200 * S * Math.min(1, u * 1.6), items = [];
  for (let k = 0; k < 34; k++) {
    const fy = k / 33; if (fy * 5200 * S > H) break;
    const yy = y + fy * H, rr = (180 + fy * 900) * S * (0.8 + 0.3 * hash(k, 1)), ox = (hash(k, 2) - 0.5) * rr * 0.6 + fy * fy * 700 * S;
    items.push([x + ox, yy, z + (hash(k, 3) - 0.5) * 300, rr, k % 3 ? '#6E6662' : '#8A817A']);
  }
  if (u > 0.55) { const s = (u - 0.55) / 0.45; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, rr = (500 + 900 * s) * S; items.push([x + Math.cos(a) * rr * 1.6 * s + 700 * S, y + H + 200 * S * Math.sin(k), z + Math.sin(a) * rr * 0.6, (420 + 300 * hash(k, 5)) * S * (0.5 + 0.5 * s), k % 2 ? '#5E5652' : '#7A716A']); } }
  items.sort((a, b) => dep(cam, b[0], b[1], b[2]) - dep(cam, a[0], a[1], a[2]));
  let g = items.map(([a, b, c, r, col]) => sphere(cam, a, b, c, r, col)).join('');
  const base = cam.proj(x, y, z); if (base) g += `<ellipse cx="${f(base.sx)}" cy="${f(base.sy)}" rx="${f(60 * S * cam.f / base.z * 6)}" ry="${f(30 * S * cam.f / base.z * 6)}" fill="#FF7A2A" opacity=".75" style="mix-blend-mode:screen"/>`;
  return g;
}

/* ---------- Egyptian architecture */
function frustum(cam, x, y, z, w0, d0, w1, d1, h, col, o = {}) {
  const b = [[x - w0 / 2, y, z - d0 / 2], [x + w0 / 2, y, z - d0 / 2], [x + w0 / 2, y, z + d0 / 2], [x - w0 / 2, y, z + d0 / 2]];
  const t = [[x - w1 / 2, y + h, z - d1 / 2], [x + w1 / 2, y + h, z - d1 / 2], [x + w1 / 2, y + h, z + d1 / 2], [x - w1 / 2, y + h, z + d1 / 2]];
  let g = '';
  const sides = [[0, 1, [0, (w0 - w1) / 2 / h * 0 + (d0 - d1) / 2, -h]], [1, 2, [h, (w0 - w1) / 2, 0]], [2, 3, [0, (d0 - d1) / 2, h]], [3, 0, [-h, (w0 - w1) / 2, 0]]];
  for (const [i, j, n] of sides) { const m = b[i]; if (n[0] * (cam.x - m[0]) + n[1] * (cam.y - m[1]) + n[2] * (cam.z - m[2]) <= 0) continue; g += quad(cam, [b[i], b[j], t[j], t[i]], shade(col, n), o.sw ?? 2); }
  if (cam.y > y + h && w1 > 0) g += quad(cam, t, shade(col, [0, 1, 0]), o.sw ?? 2);
  return g;
}
function pylon(cam, o) {
  const { x, z, w, d, h } = o, col = o.col || '#D9B77E', tw = w * 0.4; let g = '';
  for (const s of [-1, 1]) {
    const cx = x + s * (w / 2 - tw / 2);
    g += frustum(cam, cx, 0, z, tw, d, tw * 0.82, d * 0.8, h, col);
    g += box(cam, cx - tw * 0.43, cx + tw * 0.43, h, h + 30, z - d * 0.42, z + d * 0.42, mix(col, '#FFF0D0', 0.1));
    if (cam.z < z) for (let k = 0; k < 4; k++) { const v = h * (0.25 + k * 0.17); g += quad(cam, [[cx - tw * 0.3, v, z - d * 0.5 + (v / h) * d * 0.1 - 2], [cx + tw * 0.3, v, z - d * 0.5 + (v / h) * d * 0.1 - 2], [cx + tw * 0.3, v + 30, z - d * 0.5 + ((v + 30) / h) * d * 0.1 - 2], [cx - tw * 0.3, v + 30, z - d * 0.5 + ((v + 30) / h) * d * 0.1 - 2]], k % 2 ? '#2E5E8C' : '#B5533C', 0.8); }
  }
  g += box(cam, x - w * 0.12, x + w * 0.12, 0, h * 0.62, z - d * 0.3, z + d * 0.3, mix(col, '#B89A68', 0.2));
  g += quad(cam, [[x - w * 0.07, 0, z - d * 0.3 - 2], [x + w * 0.07, 0, z - d * 0.3 - 2], [x + w * 0.07, h * 0.5, z - d * 0.3 - 2], [x - w * 0.07, h * 0.5, z - d * 0.3 - 2]], '#2A1C12', 1);
  return { svg: g, z: dep(cam, x, h / 2, z - d / 2), shadow: [D.boxShadow(x - w / 2, x + w / 2, h, z - d / 2, z + d / 2)] };
}
function obelisk(cam, o) {
  const { x, z } = o, s = o.s || 1, h = 900 * s, col = o.col || '#D4A86A';
  const g = box(cam, x - 80 * s, x + 80 * s, 0, 40 * s, z - 80 * s, z + 80 * s, '#BFA27A') + frustum(cam, x, 40 * s, z, 70 * s, 70 * s, 46 * s, 46 * s, h, col) + frustum(cam, x, 40 * s + h, z, 46 * s, 46 * s, 0, 0, 60 * s, '#E8C04A');
  return { svg: g, z: dep(cam, x, h / 2, z), shadow: [D.discShadow(x, z, 40 * s, h)] };
}
function ecol(cam, o) { // papyrus column
  const { x, z } = o, h = o.h || 560, r = o.r || 46, col = o.col || '#D8BE8C', y = o.y || 0;
  return { svg: lathe(cam, { x, y, z, N: 16, cols: [col, col, col, '#3E7A8C', col, '#C9A24A', col], prof: [[r * 1.2, 0], [r * 1.2, 24], [r, 40], [r * 0.9, h * 0.8], [r * 0.95, h * 0.84], [r * 1.5, h * 0.95], [r * 1.6, h]] }), z: dep(cam, x, h / 2, z), shadow: [D.discShadow(x, z, r, h)] };
}
function palm(cam, x, z, s = 1, y = 0) {
  let g = lathe(cam, { x, y, z, N: 10, cols: ['#8A6A44', '#7A5A38'], prof: [[24 * s, 0], [20 * s, 120 * s], [18 * s, 240 * s], [15 * s, 380 * s], [13 * s, 480 * s]] });
  const top = [x, y + 480 * s, z], fr = [];
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * 6.283 + 0.3, L = 260 * s, P = [];
    for (let i = 0; i <= 6; i++) { const u = i / 6; P.push([top[0] + Math.cos(a) * L * u, top[1] + 60 * s * Math.sin(u * 2.2) - 180 * s * u * u, top[2] + Math.sin(a) * L * u]); }
    fr.push({ P, a, d: dep(cam, P[3][0], P[3][1], P[3][2]) });
  }
  fr.sort((p, q) => q.d - p.d);
  for (const { P, a } of fr) {
    const side = [-Math.sin(a), 0, Math.cos(a)], wd = 34 * s;
    const left = P.map((p, i) => [p[0] + side[0] * wd * Math.sin(i / 6 * 3.14), p[1], p[2] + side[2] * wd * Math.sin(i / 6 * 3.14)]), right = P.map((p, i) => [p[0] - side[0] * wd * Math.sin(i / 6 * 3.14), p[1] - 6 * s, p[2] - side[2] * wd * Math.sin(i / 6 * 3.14)]);
    const ps = left.concat(right.reverse()).map(p => cam.proj(...p)); if (ps.some(p => !p)) continue;
    g += `<path d="${pts(ps)}" fill="${shade(k3(a), [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4])}" stroke="#2E4A22" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  return { svg: g, z: dep(cam, x, y + 300 * s, z), shadow: [D.discShadow(x, z, 200 * s, 460 * s)] };
}
const k3 = a => (Math.sin(a * 3) > 0 ? '#5E9A44' : '#4E8A3C');

/* ---------- small things */
function vase(cam, x, y, z, s = 1, col = '#B8643A', kind = 'amphora') {
  const prof = kind === 'amphora' ? [[6 * s, 0], [18 * s, 20 * s], [30 * s, 70 * s], [28 * s, 110 * s], [14 * s, 140 * s], [9 * s, 165 * s], [12 * s, 172 * s]]
    : kind === 'canopic' ? [[16 * s, 0], [26 * s, 20 * s], [30 * s, 60 * s], [24 * s, 92 * s], [20 * s, 96 * s], [22 * s, 104 * s], [0, 132 * s]]
    : [[18 * s, 0], [34 * s, 30 * s], [36 * s, 60 * s], [24 * s, 90 * s], [26 * s, 100 * s]];
  return lathe(cam, { x, y, z, N: 18, cols: col, prof });
}
function chest(cam, x, z, s = 1, y = 0) {
  const g = box(cam, x - 70 * s, x + 70 * s, y, y + 80 * s, z - 45 * s, z + 45 * s, '#D9A72E', { top: '#F2CC52' }) + box(cam, x - 74 * s, x + 74 * s, y + 80 * s, y + 104 * s, z - 49 * s, z + 49 * s, '#E8B83A', { top: '#FFE07A' })
    + box(cam, x - 12 * s, x + 12 * s, y + 50 * s, y + 90 * s, z - 52 * s, z - 46 * s, '#2E5E8C');
  return { svg: g, z: dep(cam, x, y + 50 * s, z), shadow: [D.boxShadow(x - 70 * s, x + 70 * s, y + 104 * s, z - 45 * s, z + 45 * s)] };
}
function sarcophagus(cam, x, z, s = 1) {
  let g = box(cam, x - 110 * s, x + 110 * s, 0, 30 * s, z - 260 * s, z + 260 * s, '#8C7A62');
  g += box(cam, x - 90 * s, x + 90 * s, 30 * s, 150 * s, z - 230 * s, z + 230 * s, '#C9A24A', { top: '#E8C04A' });
  for (const v of [60, 100]) g += box(cam, x - 92 * s, x + 92 * s, (v) * s, (v + 12) * s, z - 232 * s, z + 232 * s, '#2E5E8C');
  g += box(cam, x - 70 * s, x + 70 * s, 150 * s, 176 * s, z - 210 * s, z + 210 * s, '#E8C04A', { top: '#FFD96A' });
  g += sphere(cam, x, 186 * s, z - 150 * s, 40 * s, '#F2C94C');
  return { svg: g, z: dep(cam, x, 80 * s, z - 230 * s), shadow: [D.boxShadow(x - 110 * s, x + 110 * s, 176 * s, z - 260 * s, z + 260 * s)] };
}
function bucket(cam, x, z, s = 1, col = '#4A6E8C') { return { svg: lathe(cam, { x, z, N: 14, cols: col, cap: false, prof: [[22 * s, 0], [28 * s, 50 * s]] }) + lathe(cam, { x, y: 44 * s, z, N: 14, cols: '#7A5A3A', prof: [[25 * s, 0], [25 * s, 1]] }), z: dep(cam, x, 25 * s, z), shadow: [D.discShadow(x, z, 26 * s, 50 * s)] }; }
function tent(cam, o) {
  const { x, z, w, d, h } = o, col = o.col || '#E9E2D0', x0 = x - w / 2, x1 = x + w / 2, z1 = z + d; let g = '';
  const tf = (n, ps, c) => { const m = ps[0]; if (n[0] * (cam.x - m[0]) + n[1] * (cam.y - m[1]) + n[2] * (cam.z - m[2]) > 0) g += quad(cam, ps, shade(c, n), 1.5); };
  tf([0, w / 2, 0].map((v, i) => i === 0 ? 0 : v), [[x0, h, z], [x1, h, z], [x1, h, z1], [x0, h, z1]], col);
  tf([0, 0, -1], [[x0, 0, z], [x1, 0, z], [x1, h, z], [x0, h, z]], '#D8D0BC');
  for (const xs of [x0, x1]) for (const zs of [z, z1]) g += lathe(cam, { x: xs, z: zs, N: 6, cols: '#8C949C', prof: [[5, 0], [5, h]] });
  return { svg: g, z: dep(cam, x, h / 2, z), shadow: [D.boxShadow(x0, x1, h, z, z1)] };
}

/* ---------- flat background figures (same outlined style as the crew, no fixed identity) */
function extra(x, y, s = 1, o = {}) {
  const col = o.col || '#E9E2D0', skin = o.skin || '#D9A27A', hair = o.hair || '#2A1E18', ph = o.walk || 0, kneel = o.kneel, arm = o.arm || 0;
  const sw = Math.sin(ph) * 20, k = s, legY = kneel ? -40 : -110;
  let g = `<ellipse cx="${f(x)}" cy="${f(y + 2 * k)}" rx="${f(40 * k)}" ry="${f(8 * k)}" fill="#000" opacity=".15"/>`;
  if (!kneel) for (const a of [sw, -sw]) g += `<path d="M${f(x)},${f(y + legY * k)} l${f(Math.sin(a * 0.0175) * 100 * k)},${f(108 * k)}" stroke="${OUT}" stroke-width="${f(15 * k)}" stroke-linecap="round"/><path d="M${f(x)},${f(y + legY * k)} l${f(Math.sin(a * 0.0175) * 100 * k)},${f(108 * k)}" stroke="${o.legs || skin}" stroke-width="${f((o.legs ? 12 : 9) * k)}" stroke-linecap="round"/>`;
  else g += `<path d="M${f(x - 40 * k)},${f(y)} L${f(x + 30 * k)},${f(y)} L${f(x)},${f(y - 50 * k)} Z" fill="${mix(col, '#2A1A10', 0.3)}" stroke="${OUT}" stroke-width="${f(4 * k)}"/>`;
  const ty = y + (kneel ? -40 : -100) * k;
  g += `<path d="M${f(x - 34 * k)},${f(ty)} L${f(x - 26 * k)},${f(ty - 150 * k)} Q${f(x)},${f(ty - 166 * k)} ${f(x + 26 * k)},${f(ty - 150 * k)} L${f(x + 34 * k)},${f(ty)} Z" fill="${col}" stroke="${OUT}" stroke-width="${f(4.5 * k)}" stroke-linejoin="round"/>`;
  if (o.belt) g += `<path d="M${f(x - 30 * k)},${f(ty - 60 * k)} L${f(x + 30 * k)},${f(ty - 60 * k)}" stroke="${o.belt}" stroke-width="${f(8 * k)}"/>`;
  for (const sd of [-1, 1]) { const a = sd * (12 + 18 * Math.sin(ph + (sd > 0 ? 3.1 : 0))) + (sd > 0 ? arm : 0); const ex = x + sd * 26 * k + Math.sin(a * 0.0175) * 90 * k, ey = ty - 140 * k + Math.cos(a * 0.0175) * 90 * k;
    g += `<path d="M${f(x + sd * 26 * k)},${f(ty - 140 * k)} L${f(ex)},${f(ey)}" stroke="${OUT}" stroke-width="${f(15 * k)}" stroke-linecap="round"/><path d="M${f(x + sd * 26 * k)},${f(ty - 140 * k)} L${f(ex)},${f(ey)}" stroke="${skin}" stroke-width="${f(9 * k)}" stroke-linecap="round"/>`;
    if (o.tool && sd > 0) g += `<path d="M${f(ex)},${f(ey)} l${f(22 * k)},${f(26 * k)}" stroke="#8A6A44" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`; }
  const hy = ty - 196 * k;
  g += `<circle cx="${f(x)}" cy="${f(hy)}" r="${f(44 * k)}" fill="${skin}" stroke="${OUT}" stroke-width="${f(4.5 * k)}"/>`;
  g += o.hat ? `<ellipse cx="${f(x)}" cy="${f(hy - 30 * k)}" rx="${f(62 * k)}" ry="${f(12 * k)}" fill="${o.hat}" stroke="${OUT}" stroke-width="${f(3.5 * k)}"/><path d="M${f(x - 36 * k)},${f(hy - 32 * k)} Q${f(x)},${f(hy - 80 * k)} ${f(x + 36 * k)},${f(hy - 32 * k)} Z" fill="${o.hat}" stroke="${OUT}" stroke-width="${f(3.5 * k)}"/>`
    : `<path d="M${f(x - 44 * k)},${f(hy - 4 * k)} Q${f(x - 40 * k)},${f(hy - 52 * k)} ${f(x)},${f(hy - 50 * k)} Q${f(x + 40 * k)},${f(hy - 52 * k)} ${f(x + 44 * k)},${f(hy - 4 * k)} Q${f(x)},${f(hy - 30 * k)} ${f(x - 44 * k)},${f(hy - 4 * k)} Z" fill="${hair}" stroke="${OUT}" stroke-width="${f(3.5 * k)}"/>`;
  const fx = (o.facing || 1) * 12 * k;
  g += `<circle cx="${f(x - 12 * k + fx)}" cy="${f(hy + 4 * k)}" r="${f(4.5 * k)}" fill="${OUT}"/><circle cx="${f(x + 12 * k + fx)}" cy="${f(hy + 4 * k)}" r="${f(4.5 * k)}" fill="${OUT}"/>`
    + `<path d="M${f(x - 10 * k + fx)},${f(hy + 22 * k)} Q${f(x + fx)},${f(hy + (o.scared ? 18 : 28) * k)} ${f(x + 10 * k + fx)},${f(hy + 22 * k)}" stroke="${OUT}" stroke-width="${f(3.5 * k)}" fill="${o.scared ? '#5B1F22' : 'none'}" stroke-linecap="round"/>`;
  return g;
}

/* ---------- weather and light, in screen space */
function rain(t, o = {}) { const n = o.n || 160, a = o.alpha ?? 0.5; let g = ''; for (let k = 0; k < n; k++) { const x = (hash(k, 1) * 1300 + t * 260) % 1300 - 110, y = (hash(k, 2) * 2100 + t * (1600 + 600 * hash(k, 3))) % 2100 - 90; g += `M${f(x)},${f(y)} l-14,48 `; } return `<path d="${g}" stroke="#D8E6F0" stroke-opacity="${a}" stroke-width="2.2" stroke-linecap="round"/>`; }
function ash(t, o = {}) { const n = o.n || 220, a = o.alpha ?? 0.7; let g = ''; for (let k = 0; k < n; k++) { const s = 2 + 5 * hash(k, 4), x = (hash(k, 1) * 1200 + Math.sin(t + k) * 30 + t * 40) % 1200 - 60, y = (hash(k, 2) * 2000 + t * (220 + 260 * hash(k, 3))) % 2000 - 40; g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="${hash(k, 5) > 0.85 ? '#FF9A4A' : '#5A5450'}"/>`; } return `<g opacity="${a}">${g}</g>`; }
function sandWind(t, o = {}) { const n = o.n || 120, a = o.alpha ?? 0.5; let g = ''; for (let k = 0; k < n; k++) { const L = 40 + 140 * hash(k, 3), x = (hash(k, 1) * 1500 + t * (700 + 500 * hash(k, 4))) % 1500 - 200, y = o.y0 + hash(k, 2) * (o.y1 - o.y0) + Math.sin(t * 3 + k) * 10; g += `M${f(x)},${f(y)} l${f(L)},${f(-L * 0.06)} `; } return `<path d="${g}" stroke="#F3DDB0" stroke-opacity="${a}" stroke-width="3" stroke-linecap="round"/>`; }
function rays(o) { // volumetric light shafts from a point (sx, sy) toward a direction
  const { sx, sy, ang = 70, spread = 26, len = 2200, n = 5, a = 0.25, col = '#FFE3A0' } = o; let g = '';
  if (!D._rayg) D._rayg = true;
  for (let k = 0; k < n; k++) { const a0 = (ang - spread / 2 + spread * (k + 0.2 * hash(k, 1)) / n) * Math.PI / 180, a1 = a0 + spread / n * 0.6 * Math.PI / 180;
    g += `<path d="M${f(sx)},${f(sy)} L${f(sx + Math.cos(a0) * len)},${f(sy + Math.sin(a0) * len)} L${f(sx + Math.cos(a1) * len)},${f(sy + Math.sin(a1) * len)} Z" fill="url(#drayg)" opacity="${f(a * (0.6 + 0.4 * hash(k, 2)) * 100) / 100}"/>`; }
  return `<defs><radialGradient id="drayg" cx="${f(sx / W)}" cy="${f(sy / H)}" r="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="${col}" stop-opacity=".9"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><g style="mix-blend-mode:screen">${g}</g>`;
}
function motes(t, o = {}) { const n = o.n || 60; let g = ''; for (let k = 0; k < n; k++) { const x = o.x0 + hash(k, 1) * (o.x1 - o.x0) + Math.sin(t * 0.7 + k) * 20, y = o.y0 + ((hash(k, 2) * (o.y1 - o.y0) + t * 14) % (o.y1 - o.y0)); g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5 + 2.5 * hash(k, 3))}" fill="${o.col || '#FFE9B0'}" opacity="${f((0.3 + 0.5 * hash(k, 4)) * 100) / 100}"/>`; } return g; }

Object.assign(D, { terrain, section, onPlane, sectionKit: K, room, tower, hut, roman, temple, mountain, plume, frustum, pylon, obelisk, ecol, palm, vase, chest, sarcophagus, bucket, tent, extra, rain, ash, sandWind, rays, motes });
})(typeof window !== 'undefined' ? window : globalThis);
