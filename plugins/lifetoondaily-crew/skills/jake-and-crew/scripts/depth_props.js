/* Depth props (v1.7): small detailed 3D props that make a set feel lived-in. Loaded after depth.js and depth_sets.js.
 * Every builder returns {svg, z, shadow?} like the other builders (z = camera depth for sorting), except the
 * ground marks and screen-space effects, which return an SVG string.
 *
 *   City:     car(cam,{x,z,s,col,dir:'x'|'z'})  roofKit(cam,{x,y,z,s,seed})  rail(cam,{x0,x1,z0,z1,y,h})  crosswalk(cam,{x,z,w,len,dir})
 *             sidewalk(cam,{x0,x1,z0,z1,h,col})  hydrant(cam,x,z)  bin(cam,x,z)  billboard(cam,{x,y,z,w,h,col,text})
 *   Country:  fence(cam,{pts:[[x,z],..],y:(x,z)=>y,h})  boat(cam,{x,y,z,s,col})  reeds(cam,x,y,z,s)  rock(cam,x,y,z,s,col)
 *             haystack(cam,x,y,z,s)  field(cam,{x0,x1,z0,z1,h:(x,z)=>y,col,rows})
 *   Roman:    awning(cam,{x,z,w,y,d,col})  cart(cam,{x,z,s})  fountainR(cam,{x,z,s})  plant(cam,x,y,z,s)  amphoraRack(cam,x,z,s)
 *   Egypt:    colossus(cam,{x,z,s,col})  sphinx(cam,{x,z,s,col,yaw})  flag(cam,{x,z,h,col,t})  glyphs(cam,{x0,x1,y0,y1,z,seed})
 *   Dig:      ladder(cam,{x,z,y0,y1,w})  scaffold(cam,{x0,x1,z,y0,y1})  wheelbarrow(cam,x,y,z,s)  sieve(cam,x,y,z,s)  tape(cam,[[x,y,z]..])
 *   Screen:   smoke(cam,{x,y,z,t,s,col})  birds(t,{x,y,n,s})  sunGlare({x,y,a})  dust(t,{n,y0,y1,col})
 */
(function (root) {
const D = root.Depth, OUT = '#2B2118';
const f = n => Math.round(n * 10) / 10;
const { box, lathe, sphere, quad, shade, mix } = D;
const hash = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const dep = (cam, x, y, z) => { const p = cam.proj(x, y, z); return p ? p.z : 1e9; };
const pts = ps => 'M' + ps.map(p => f(p.sx) + ',' + f(p.sy)).join(' L') + ' Z';
const lw = (cam, z, w) => Math.max(0.6, w * 900 / Math.max(z, 1));
// a disc facing along an axis (wheels, fans): projected as a polygon
function disc(cam, c, r, axis, col, o = {}) {
  const P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, u = Math.cos(a) * r, v = Math.sin(a) * r;
    P.push(axis === 'x' ? [c[0], c[1] + v, c[2] + u] : axis === 'z' ? [c[0] + u, c[1] + v, c[2]] : [c[0] + u, c[1], c[2] + v]); }
  const q = P.map(p => cam.proj(...p)); if (q.some(p => !p)) return '';
  const cz = (cam.proj(...c) || { z: 1e3 }).z;
  return `<path d="${pts(q)}" fill="${col}" stroke="${o.edge || OUT}" stroke-width="${f(lw(cam, cz, o.sw || 2))}" stroke-linejoin="round"/>`;
}

/* =================================================================== city */
function car(cam, o) {
  const { x, z } = o, s = o.s || 1, col = o.col || '#C0392B', alongZ = (o.dir || 'z') === 'z';
  const L = 420 * s, Wd = 180 * s, hb = 90 * s, hc = 80 * s, gl = '#3E5A70';
  const X = (u, v) => alongZ ? [x + v, z + u] : [x + u, z + v];       // u: along the car, v: across
  const bx = (u0, u1, v0, v1, y0, y1, c, oo) => { const a = X(u0, v0), b = X(u1, v1); return box(cam, Math.min(a[0], b[0]), Math.max(a[0], b[0]), y0, y1, Math.min(a[1], b[1]), Math.max(a[1], b[1]), c, oo); };
  let g = '';
  const wheels = [];
  for (const u of [-L * 0.32, L * 0.32]) for (const v of [-Wd / 2 - 2, Wd / 2 + 2]) { const p = X(u, v); wheels.push({ p, d: dep(cam, p[0], 30 * s, p[1]) }); }
  wheels.sort((a, b) => b.d - a.d);
  const far = wheels.slice(0, 2), near = wheels.slice(2);
  for (const w of far) g += disc(cam, [w.p[0], 34 * s, w.p[1]], 34 * s, alongZ ? 'x' : 'z', '#1E1E22') ;
  g += bx(-L / 2, L / 2, -Wd / 2, Wd / 2, 24 * s, 24 * s + hb, col, { top: mix(col, '#FFFFFF', 0.15) });
  g += bx(-L * 0.24, L * 0.2, -Wd / 2 + 10 * s, Wd / 2 - 10 * s, 24 * s + hb, 24 * s + hb + hc, gl, { top: col });
  g += bx(-L * 0.22, L * 0.18, -Wd / 2 + 14 * s, Wd / 2 - 14 * s, 24 * s + hb + hc, 24 * s + hb + hc + 6 * s, col);
  // lights
  for (const v of [-Wd * 0.32, Wd * 0.32]) { const a = X(L / 2 + 1, v), b = X(-L / 2 - 1, v);
    g += disc(cam, [a[0], 70 * s, a[1]], 13 * s, alongZ ? 'z' : 'x', '#FFF4C8', { sw: 1 }) + disc(cam, [b[0], 70 * s, b[1]], 12 * s, alongZ ? 'z' : 'x', '#D0342C', { sw: 1 }); }
  for (const w of near) g += disc(cam, [w.p[0], 34 * s, w.p[1]], 34 * s, alongZ ? 'x' : 'z', '#1E1E22') + disc(cam, [w.p[0], 34 * s, w.p[1]], 15 * s, alongZ ? 'x' : 'z', '#B8BEC4', { sw: 1 });
  const a = X(-L / 2, -Wd / 2), b = X(L / 2, Wd / 2);
  return { svg: g, z: dep(cam, x, 60 * s, z), shadow: [D.boxShadow(Math.min(a[0], b[0]), Math.max(a[0], b[0]), 150 * s, Math.min(a[1], b[1]), Math.max(a[1], b[1]))] };
}
function roofKit(cam, o) { // AC units, a water tank on legs, a vent stack and an antenna on a flat roof at height y
  const { x, y, z } = o, s = o.s || 1, sd = o.seed || 1; let g = '';
  const items = [];
  for (let k = 0; k < 3; k++) { const ax = x + (hash(sd, k) - 0.5) * 300 * s, az = z + (hash(k, sd) - 0.5) * 300 * s;
    items.push({ d: dep(cam, ax, y, az), svg: box(cam, ax - 50 * s, ax + 50 * s, y, y + 60 * s, az - 40 * s, az + 40 * s, '#B9BEC3', { top: '#D2D6DA' }) + disc(cam, [ax, y + 61 * s, az], 26 * s, 'y', '#5A6068', { sw: 1 }) }); }
  const tx = x + 120 * s, tz = z + 130 * s;
  let tk = ''; for (const dx of [-40, 40]) for (const dz of [-40, 40]) tk += box(cam, tx + dx * s - 5 * s, tx + dx * s + 5 * s, y, y + 90 * s, tz + dz * s - 5 * s, tz + dz * s + 5 * s, '#5A4A3A');
  tk += lathe(cam, { x: tx, y: y + 90 * s, z: tz, N: 16, cols: ['#8A6A4A', '#7A5A3A', '#8A6A4A'], prof: [[62 * s, 0], [62 * s, 120 * s], [66 * s, 126 * s], [0, 170 * s]] });
  items.push({ d: dep(cam, tx, y + 100 * s, tz), svg: tk });
  const vx = x - 140 * s, vz = z + 90 * s;
  items.push({ d: dep(cam, vx, y, vz), svg: lathe(cam, { x: vx, y, z: vz, N: 10, cols: '#9AA0A6', prof: [[16 * s, 0], [16 * s, 120 * s], [26 * s, 124 * s], [26 * s, 140 * s], [0, 150 * s]] }) });
  items.push({ d: dep(cam, x - 60 * s, y, z - 120 * s), svg: lathe(cam, { x: x - 60 * s, y, z: z - 120 * s, N: 6, cols: '#6C7278', prof: [[5 * s, 0], [4 * s, 320 * s], [0, 340 * s]] }) });
  items.sort((a, b) => b.d - a.d); g = items.map(i => i.svg).join('');
  return { svg: g, z: dep(cam, x, y + 60 * s, z) };
}
function rail(cam, o) { // railing around a rectangle at height y (posts + top bar), drawn per side for sorting
  const { x0, x1, z0, z1, y } = o, h = o.h || 110, c = o.col || '#7A848C', out = [];
  const side = (ax, az, bx, bz) => { let g = ''; const n = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 120));
    for (let i = 0; i <= n; i++) { const u = i / n, px = ax + (bx - ax) * u, pz = az + (bz - az) * u; g += box(cam, px - 4, px + 4, y, y + h, pz - 4, pz + 4, c, { sw: 0.8 }); }
    g += box(cam, Math.min(ax, bx) - 5, Math.max(ax, bx) + 5, y + h - 8, y + h, Math.min(az, bz) - 5, Math.max(az, bz) + 5, c, { sw: 0.8 });
    g += box(cam, Math.min(ax, bx) - 3, Math.max(ax, bx) + 3, y + h * 0.5 - 4, y + h * 0.5, Math.min(az, bz) - 3, Math.max(az, bz) + 3, c, { sw: 0.6 });
    out.push({ z: dep(cam, (ax + bx) / 2, y + h / 2, (az + bz) / 2), svg: g }); };
  side(x0, z0, x1, z0); side(x1, z0, x1, z1); side(x1, z1, x0, z1); side(x0, z1, x0, z0);
  return out;
}
function crosswalk(cam, o) { // zebra stripes on the road (ground layer)
  const { x, z } = o, w = o.w || 600, len = o.len || 360, alongX = o.dir === 'x'; let g = '';
  for (let k = -w / 2; k < w / 2; k += 90) {
    const ps = alongX ? [[x + k, 1, z - len / 2], [x + k + 50, 1, z - len / 2], [x + k + 50, 1, z + len / 2], [x + k, 1, z + len / 2]]
      : [[x - len / 2, 1, z + k], [x + len / 2, 1, z + k], [x + len / 2, 1, z + k + 50], [x - len / 2, 1, z + k + 50]];
    const q = ps.map(p => cam.proj(...p)); if (q.every(Boolean)) g += `<path d="${pts(q)}" fill="#EDEAE0" opacity=".9"/>`;
  }
  return g;
}
function sidewalk(cam, o) { return { svg: box(cam, o.x0, o.x1, 0, o.h || 22, o.z0, o.z1, o.col || '#B9B4AA', { top: o.top || '#CFCAC0', sw: 1 }), z: dep(cam, (o.x0 + o.x1) / 2, 10, o.z0) }; }
function hydrant(cam, x, z) { return { svg: lathe(cam, { x, z, N: 12, cols: ['#C0392B', '#C0392B', '#A93226', '#C0392B'], prof: [[22, 0], [18, 12], [16, 70], [20, 74], [18, 90], [0, 104]] }), z: dep(cam, x, 50, z), shadow: [D.discShadow(x, z, 18, 100)] }; }
function bin(cam, x, z) { return { svg: lathe(cam, { x, z, N: 12, cols: ['#3E6B5A', '#2F5A4A'], prof: [[24, 0], [28, 90], [30, 96], [0, 104]] }), z: dep(cam, x, 50, z), shadow: [D.discShadow(x, z, 26, 100)] }; }
function billboard(cam, o) { // a lit sign on a building face (z = face), with text
  const { x, y, z } = o, w = o.w || 400, h = o.h || 160, col = o.col || '#E8483B';
  const q = [[x - w / 2, y, z - 3], [x + w / 2, y, z - 3], [x + w / 2, y + h, z - 3], [x - w / 2, y + h, z - 3]].map(p => cam.proj(...p)); if (q.some(p => !p)) return { svg: '', z: 1e9 };
  const c = cam.proj(x, y + h / 2, z - 3), fs = Math.abs(q[2].sy - q[1].sy) * 0.42;
  return { svg: `<path d="${pts(q)}" fill="${col}" stroke="${OUT}" stroke-width="2"/>` + (o.text && fs > 5 ? `<text x="${f(c.sx)}" y="${f(c.sy + fs * 0.35)}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${f(fs)}" fill="#FFFFFF">${o.text}</text>` : ''), z: c.z - 2 };
}

/* =================================================================== countryside */
function fence(cam, o) { // wooden posts and two rails along a polyline; y(x,z) gives the ground height
  const P = o.pts, h = o.h || 90, Y = o.y || (() => 0), out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, az] = P[i], [bx, bz] = P[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 140)); let g = '';
    for (let k = 0; k <= n; k++) { const u = k / n, px = ax + (bx - ax) * u, pz = az + (bz - az) * u, py = Y(px, pz); g += box(cam, px - 6, px + 6, py, py + h, pz - 6, pz + 6, '#8A6440', { sw: 0.8 }); }
    for (const v of [0.45, 0.85]) { const a = cam.proj(ax, Y(ax, az) + h * v, az), b = cam.proj(bx, Y(bx, bz) + h * v, bz); if (a && b) g += `<path d="M${f(a.sx)},${f(a.sy)} L${f(b.sx)},${f(b.sy)}" stroke="#6E4E30" stroke-width="${f(lw(cam, a.z, 7))}" stroke-linecap="round"/>`; }
    out.push({ z: dep(cam, (ax + bx) / 2, h / 2, (az + bz) / 2), svg: g });
  }
  return out;
}
function boat(cam, o) { // dugout / reed boat with a figure-less paddle
  const { x, y, z } = o, s = o.s || 1, col = o.col || '#8A5A34', L = 300 * s, Wd = 70 * s, h = 40 * s;
  const top = [[x - L / 2, y + h, z], [x - L * 0.3, y + h, z - Wd / 2], [x + L * 0.3, y + h, z - Wd / 2], [x + L / 2, y + h * 1.2, z], [x + L * 0.3, y + h, z + Wd / 2], [x - L * 0.3, y + h, z + Wd / 2]];
  const bot = [[x - L * 0.42, y, z], [x - L * 0.25, y, z - Wd * 0.3], [x + L * 0.25, y, z - Wd * 0.3], [x + L * 0.42, y, z], [x + L * 0.25, y, z + Wd * 0.3], [x - L * 0.25, y, z + Wd * 0.3]];
  let g = '';
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, q = [bot[i], bot[j], top[j], top[i]].map(p => cam.proj(...p)); if (q.some(p => !p)) continue; g += `<path d="${pts(q)}" fill="${shade(col, [0, 0.3, i < 3 ? -1 : 1])}" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/>`; }
  const tq = top.map(p => cam.proj(...p)); if (tq.every(Boolean)) g += `<path d="${pts(tq)}" fill="${mix(col, '#2A1A10', 0.45)}" stroke="${OUT}" stroke-width="1.5"/>`;
  const a = cam.proj(x + L * 0.1, y + h, z), b = cam.proj(x + L * 0.35, y - 10, z - Wd); if (a && b) g += `<path d="M${f(a.sx)},${f(a.sy)} L${f(b.sx)},${f(b.sy)}" stroke="#6E4E30" stroke-width="${f(lw(cam, a.z, 6))}" stroke-linecap="round"/>`;
  return { svg: g, z: dep(cam, x, y + h, z) };
}
function reeds(cam, x, y, z, s = 1) {
  let g = ''; const b = cam.proj(x, y, z); if (!b) return { svg: '', z: 1e9 };
  for (let k = 0; k < 9; k++) { const dx = (hash(k, x) - 0.5) * 90 * s, h = (120 + 90 * hash(x, k)) * s, a = cam.proj(x + dx, y, z + (hash(k, z) - 0.5) * 60 * s), t = cam.proj(x + dx + (hash(k, 3) - 0.5) * 40 * s, y + h, z); if (!a || !t) continue;
    g += `<path d="M${f(a.sx)},${f(a.sy)} Q${f((a.sx + t.sx) / 2)},${f((a.sy + t.sy) / 2)} ${f(t.sx)},${f(t.sy)}" stroke="${k % 3 ? '#5E8A3A' : '#7EA04A'}" stroke-width="${f(lw(cam, a.z, 4))}" stroke-linecap="round" fill="none"/>`;
    if (k % 3 === 0) g += `<ellipse cx="${f(t.sx)}" cy="${f(t.sy)}" rx="${f(lw(cam, a.z, 6))}" ry="${f(lw(cam, a.z, 16))}" fill="#7A4E2A"/>`; }
  return { svg: g, z: b.z };
}
function rock(cam, x, y, z, s = 1, col = '#8C8680') {
  const r = 60 * s, prof = [[r, 0], [r * (0.95 + 0.1 * hash(x, z)), r * 0.35], [r * 0.7, r * 0.75], [r * 0.3, r * 0.95], [0, r]];
  return { svg: lathe(cam, { x, y: y - 6, z, N: 7, cols: [col, mix(col, '#FFFFFF', 0.1), col, mix(col, '#2A1A10', 0.1)], prof }), z: dep(cam, x, y + r / 2, z), shadow: [D.discShadow(x, z, r, r)] };
}
function haystack(cam, x, y, z, s = 1) {
  return { svg: lathe(cam, { x, y, z, N: 14, cols: ['#D9B45A', '#C9A24A', '#E2C06A'], prof: [[70 * s, 0], [72 * s, 40 * s], [60 * s, 90 * s], [34 * s, 130 * s], [0, 150 * s]] }), z: dep(cam, x, y + 60 * s, z), shadow: [D.discShadow(x, z, 70 * s, 150 * s)] };
}
function field(cam, o) { // crop rows on a terrain patch (ground layer string)
  const { x0, x1, z0, z1 } = o, Y = o.h || (() => 0), rows = o.rows || 10; let g = '';
  for (let i = 0; i <= rows; i++) { const z = z0 + (z1 - z0) * i / rows; let d = ''; for (let x = x0; x <= x1; x += (x1 - x0) / 8) { const p = cam.proj(x, Y(x, z) + 2, z); if (p) d += (d ? ' L' : 'M') + f(p.sx) + ',' + f(p.sy); }
    const p = cam.proj(x0, 0, z); if (d) g += `<path d="${d}" stroke="${o.col || '#5E8A34'}" stroke-width="${f(lw(cam, p ? p.z : 2000, 14))}" stroke-linecap="round" fill="none" opacity=".75"/>`; }
  return g;
}

/* =================================================================== Roman */
function awning(cam, o) { // striped cloth awning sloping out from a face at z
  const { x, z } = o, w = o.w || 300, y = o.y || 300, d = o.d || 140, col = o.col || '#B5533C'; let g = '';
  const n = 6; for (let k = 0; k < n; k++) { const a = x - w / 2 + w * k / n, b = a + w / n;
    g += quad(cam, [[a, y, z - 2], [b, y, z - 2], [b, y - 60, z - d], [a, y - 60, z - d]], shade(k % 2 ? col : '#F1E6CF', [0, 1, -0.4]), 1); }
  for (const xx of [x - w / 2 + 6, x + w / 2 - 6]) g += box(cam, xx - 4, xx + 4, 0, y - 60, z - d - 4, z - d + 4, '#6E4E30', { sw: 0.8 });
  return { svg: g, z: dep(cam, x, y - 30, z - d) };
}
function cart(cam, o) {
  const { x, z } = o, s = o.s || 1; let g = '';
  const wl = (side) => disc(cam, [x + side * 110 * s, 70 * s, z], 70 * s, 'x', '#7A5230') + disc(cam, [x + side * 110 * s, 70 * s, z], 14 * s, 'x', '#4A3420', { sw: 1 });
  const nearRight = cam.x > x; g += wl(nearRight ? -1 : 1);
  g += box(cam, x - 100 * s, x + 100 * s, 70 * s, 90 * s, z - 150 * s, z + 150 * s, '#9A6A3E', { top: '#B07A45' });
  for (const sd of [-1, 1]) g += box(cam, x + sd * 100 * s - 6 * s, x + sd * 100 * s + 6 * s, 90 * s, 150 * s, z - 150 * s, z + 150 * s, '#8A5A34');
  g += box(cam, x - 8 * s, x + 8 * s, 70 * s, 82 * s, z - 360 * s, z - 150 * s, '#7A5230');
  for (let k = 0; k < 3; k++) g += D.lathe(cam, { x: x - 50 * s + k * 50 * s, y: 90 * s, z: z + 40 * s, N: 12, cols: '#B8643A', prof: [[10 * s, 0], [26 * s, 30 * s], [24 * s, 60 * s], [10 * s, 80 * s], [8 * s, 96 * s]] });
  g += wl(nearRight ? 1 : -1);
  return { svg: g, z: dep(cam, x, 80 * s, z), shadow: [D.boxShadow(x - 110 * s, x + 110 * s, 150 * s, z - 150 * s, z + 150 * s)] };
}
function fountainR(cam, o) { // Roman street fountain: stone basin + spout pillar with a water arc
  const { x, z } = o, s = o.s || 1;
  let g = box(cam, x - 120 * s, x + 120 * s, 0, 70 * s, z - 80 * s, z + 80 * s, '#9A9890', { top: '#6E93A8' });
  g += box(cam, x - 30 * s, x + 30 * s, 0, 200 * s, z + 60 * s, z + 100 * s, '#B9B4AA');
  const a = cam.proj(x, 150 * s, z + 60 * s), b = cam.proj(x, 72 * s, z - 10 * s); if (a && b) g += `<path d="M${f(a.sx)},${f(a.sy)} Q${f(a.sx)},${f((a.sy + b.sy) / 2 - 10)} ${f(b.sx)},${f(b.sy)}" stroke="#CDE8F4" stroke-width="${f(lw(cam, a.z, 8))}" fill="none" stroke-linecap="round"/>`;
  return { svg: g, z: dep(cam, x, 60 * s, z - 80 * s), shadow: [D.boxShadow(x - 120 * s, x + 120 * s, 70 * s, z - 80 * s, z + 80 * s)] };
}
function plant(cam, x, y, z, s = 1) { // potted shrub
  const g = lathe(cam, { x, y, z, N: 12, cols: '#B8643A', prof: [[26 * s, 0], [34 * s, 50 * s], [36 * s, 56 * s]] }) + sphere(cam, x, y + 95 * s, z, 50 * s, '#5E9A44') + sphere(cam, x + 24 * s, y + 120 * s, z - 10 * s, 30 * s, '#6FAA52');
  return { svg: g, z: dep(cam, x, y + 50 * s, z), shadow: [D.discShadow(x, z, 40 * s, 150 * s)] };
}
function amphoraRack(cam, x, z, s = 1) { let g = ''; for (let k = 0; k < 4; k++) g += D.vase(cam, x + (k - 1.5) * 50 * s, 0, z + (k % 2) * 30 * s, 1.1 * s, k % 2 ? '#A9583A' : '#C26A40'); return { svg: g, z: dep(cam, x, 60 * s, z) }; }

/* =================================================================== Egypt */
function colossus(cam, o) { // seated king statue: plinth, throne, legs, torso, nemes headdress
  const { x, z } = o, s = o.s || 1, c = o.col || '#D2AE76', y0 = 80 * s; let g = '';
  g += box(cam, x - 140 * s, x + 140 * s, 0, y0, z - 200 * s, z + 200 * s, mix(c, '#8A6A44', 0.2));
  g += box(cam, x - 120 * s, x + 120 * s, y0, y0 + 260 * s, z + 20 * s, z + 190 * s, c);                       // throne
  g += box(cam, x - 110 * s, x + 110 * s, y0, y0 + 200 * s, z - 170 * s, z + 20 * s, c);                       // shins
  g += box(cam, x - 110 * s, x + 110 * s, y0 + 200 * s, y0 + 260 * s, z - 170 * s, z + 60 * s, mix(c, '#FFFFFF', 0.08)); // lap
  g += D.frustum(cam, x, y0 + 260 * s, z + 100 * s, 200 * s, 110 * s, 240 * s, 120 * s, 230 * s, c);         // torso
  g += D.frustum(cam, x, y0 + 470 * s, z + 100 * s, 230 * s, 120 * s, 120 * s, 100 * s, 150 * s, '#C9A24A'); // nemes
  for (let k = 0; k < 4; k++) g += quad(cam, [[x - 110 * s + k * 4, y0 + 480 * s + k * 34 * s, z + 38 * s], [x + 110 * s - k * 4, y0 + 480 * s + k * 34 * s, z + 38 * s], [x + 108 * s - k * 4, y0 + 494 * s + k * 34 * s, z + 38 * s], [x - 108 * s + k * 4, y0 + 494 * s + k * 34 * s, z + 38 * s]], '#2E5E8C', 0.6);
  g += box(cam, x - 52 * s, x + 52 * s, y0 + 500 * s, y0 + 610 * s, z + 34 * s, z + 120 * s, c);             // face block
  g += box(cam, x - 12 * s, x + 12 * s, y0 + 440 * s, y0 + 510 * s, z + 30 * s, z + 50 * s, '#2E5E8C');      // beard
  for (const sd of [-1, 1]) g += box(cam, x + sd * 20 * s - 12 * s, x + sd * 20 * s + 12 * s, y0 + 570 * s, y0 + 580 * s, z + 31 * s, z + 34 * s, OUT);
  for (const sd of [-1, 1]) g += box(cam, x + sd * 130 * s - 30 * s, x + sd * 130 * s + 30 * s, y0 + 260 * s, y0 + 290 * s, z - 150 * s, z + 80 * s, mix(c, '#FFFFFF', 0.08)); // forearms
  return { svg: g, z: dep(cam, x, 300 * s, z - 170 * s), shadow: [D.boxShadow(x - 140 * s, x + 140 * s, 700 * s, z - 200 * s, z + 200 * s)] };
}
function sphinx(cam, o) { // recumbent sphinx facing -z
  const { x, z } = o, s = o.s || 1, c = o.col || '#D8B47E'; let g = '';
  g += box(cam, x - 180 * s, x + 180 * s, 0, 60 * s, z - 520 * s, z + 520 * s, mix(c, '#8A6A44', 0.2));
  g += box(cam, x - 140 * s, x + 140 * s, 60 * s, 260 * s, z - 120 * s, z + 460 * s, c, { top: mix(c, '#FFFFFF', 0.1) });   // body
  for (const sd of [-1, 1]) g += box(cam, x + sd * 80 * s - 45 * s, x + sd * 80 * s + 45 * s, 60 * s, 120 * s, z - 500 * s, z - 100 * s, c); // paws
  g += box(cam, x - 110 * s, x + 110 * s, 60 * s, 360 * s, z - 200 * s, z - 60 * s, c);                                     // chest
  g += D.frustum(cam, x, 300 * s, z - 130 * s, 230 * s, 140 * s, 110 * s, 110 * s, 220 * s, '#C9A24A');                     // nemes
  for (let k = 0; k < 4; k++) g += quad(cam, [[x - 104 * s + k * 6, 310 * s + k * 40 * s, z - 201 * s], [x + 104 * s - k * 6, 310 * s + k * 40 * s, z - 201 * s], [x + 100 * s - k * 6, 326 * s + k * 40 * s, z - 201 * s], [x - 100 * s + k * 6, 326 * s + k * 40 * s, z - 201 * s]], '#2E5E8C', 0.6);
  g += box(cam, x - 60 * s, x + 60 * s, 340 * s, 470 * s, z - 210 * s, z - 120 * s, c);                                     // face
  for (const sd of [-1, 1]) g += box(cam, x + sd * 24 * s - 14 * s, x + sd * 24 * s + 14 * s, 420 * s, 432 * s, z - 212 * s, z - 209 * s, OUT);
  return { svg: g, z: dep(cam, x, 200 * s, z - 200 * s), shadow: [D.boxShadow(x - 180 * s, x + 180 * s, 400 * s, z - 520 * s, z + 520 * s)] };
}
function flag(cam, o) { // pole with a waving pennant
  const { x, z } = o, h = o.h || 900, t = o.t || 0, col = o.col || '#B5533C';
  let g = lathe(cam, { x, z, N: 8, cols: '#8A6A44', prof: [[9, 0], [7, h], [0, h + 14]] });
  const P = []; for (let i = 0; i <= 6; i++) { const u = i / 6; P.push([x + 220 * u, h - 10 + 18 * Math.sin(t * 4 - u * 4) * u, z + 30 * Math.sin(t * 3 - u * 3) * u]); }
  for (let i = 6; i >= 0; i--) { const u = i / 6; P.push([x + 220 * u, h - 90 + 14 * u + 18 * Math.sin(t * 4 - u * 4) * u, z + 30 * Math.sin(t * 3 - u * 3) * u]); }
  const q = P.map(p => cam.proj(...p)); if (q.every(Boolean)) g += `<path d="${pts(q)}" fill="${col}" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/>`;
  return { svg: g, z: dep(cam, x, h / 2, z) };
}
function glyphs(cam, o) { // rows of carved hieroglyph marks on a face at z (ground-truth decoration, not text)
  const { x0, x1, y0, y1, z } = o, sd = o.seed || 3; let g = '';
  for (let y = y0; y < y1; y += 70) for (let x = x0 + 20; x < x1 - 30; x += 46) { const r = hash(Math.round(x), Math.round(y), sd); if (r < 0.15) continue;
    const a = cam.proj(x, y, z - 2), b = cam.proj(x + 30, y + 44, z - 2); if (!a || !b) continue; const w = Math.abs(b.sx - a.sx), hh = Math.abs(b.sy - a.sy); if (w < 1.2) continue;
    const cx = (a.sx + b.sx) / 2, cy = (a.sy + b.sy) / 2, k = Math.floor(r * 6);
    g += k === 0 ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(w * 0.35)}"/>` : k === 1 ? `<path d="M${f(cx - w / 2)},${f(cy + hh / 2)} L${f(cx)},${f(cy - hh / 2)} L${f(cx + w / 2)},${f(cy + hh / 2)} Z"/>`
      : k === 2 ? `<rect x="${f(cx - w * 0.1)}" y="${f(cy - hh / 2)}" width="${f(w * 0.2)}" height="${f(hh)}"/>` : k === 3 ? `<path d="M${f(cx - w / 2)},${f(cy)} Q${f(cx)},${f(cy - hh / 2)} ${f(cx + w / 2)},${f(cy)}" fill="none" stroke-width="${f(w * 0.12)}"/>`
      : k === 4 ? `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(w * 0.45)}" ry="${f(hh * 0.18)}"/>` : `<path d="M${f(cx - w * 0.3)},${f(cy + hh / 2)} L${f(cx - w * 0.3)},${f(cy - hh * 0.2)} Q${f(cx + w * 0.4)},${f(cy - hh / 2)} ${f(cx + w * 0.2)},${f(cy + hh * 0.1)}" fill="none" stroke-width="${f(w * 0.12)}"/>`; }
  return `<g fill="#6E4A2A" stroke="#6E4A2A" opacity=".55">${g}</g>`;
}

/* =================================================================== excavation */
function ladder(cam, o) { const { x, z, y0, y1 } = o, w = o.w || 70; let g = box(cam, x - w / 2 - 6, x - w / 2 + 6, y0, y1, z - 6, z + 6, '#9A6A3E') + box(cam, x + w / 2 - 6, x + w / 2 + 6, y0, y1, z - 6, z + 6, '#9A6A3E');
  for (let y = y0 + 40; y < y1; y += 60) g += box(cam, x - w / 2, x + w / 2, y, y + 8, z - 4, z + 4, '#8A5A34', { sw: 0.8 }); return { svg: g, z: dep(cam, x, (y0 + y1) / 2, z) }; }
function scaffold(cam, o) { const { x0, x1, z, y0, y1 } = o; let g = ''; const c = '#9AA0A6';
  for (let x = x0; x <= x1; x += 250) g += box(cam, x - 5, x + 5, y0, y1, z - 5, z + 5, c, { sw: 0.8 });
  for (let y = y0 + 200; y <= y1; y += 200) g += box(cam, x0, x1, y - 5, y + 5, z - 5, z + 5, c, { sw: 0.8 }) + box(cam, x0, x1, y, y + 10, z - 40, z + 40, '#B08A5E', { sw: 0.8 });
  return { svg: g, z: dep(cam, (x0 + x1) / 2, (y0 + y1) / 2, z) }; }
function wheelbarrow(cam, x, y, z, s = 1) {
  let g = disc(cam, [x, y + 34 * s, z - 120 * s], 34 * s, 'x', '#2A2A2A');
  g += D.frustum(cam, x, y + 50 * s, z, 110 * s, 160 * s, 170 * s, 220 * s, 70 * s, '#3E7A5A');
  g += box(cam, x - 60 * s, x - 50 * s, y + 40 * s, y + 52 * s, z, z + 230 * s, '#7A5230') + box(cam, x + 50 * s, x + 60 * s, y + 40 * s, y + 52 * s, z, z + 230 * s, '#7A5230');
  return { svg: g, z: dep(cam, x, y + 60 * s, z), shadow: [D.boxShadow(x - 85 * s, x + 85 * s, 120 * s, z - 150 * s, z + 230 * s)] };
}
function sieve(cam, x, y, z, s = 1) { let g = ''; for (const dx of [-80, 80]) for (const dz of [-50, 50]) g += box(cam, x + dx * s - 5, x + dx * s + 5, y, y + 90 * s, z + dz * s - 5, z + dz * s + 5, '#8A5A34', { sw: 0.8 });
  g += box(cam, x - 90 * s, x + 90 * s, y + 90 * s, y + 110 * s, z - 60 * s, z + 60 * s, '#B08A5E', { top: '#8C8680' }); return { svg: g, z: dep(cam, x, y + 60 * s, z) }; }
function tape(cam, P, col = '#F2C230') { const q = P.map(p => cam.proj(...p)); if (q.some(p => !p)) return ''; let d = 'M' + q.map(p => f(p.sx) + ',' + f(p.sy)).join(' L');
  return `<path d="${d}" stroke="${col}" stroke-width="${f(lw(cam, q[0].z, 5))}" fill="none"/><path d="${d}" stroke="#2A2A2A" stroke-width="${f(lw(cam, q[0].z, 5))}" stroke-dasharray="${f(lw(cam, q[0].z, 14))} ${f(lw(cam, q[0].z, 14))}" fill="none"/>`; }

/* =================================================================== screen-space life */
function smoke(cam, o) { // rising puffs from a chimney or fire at world point
  const p = cam.proj(o.x, o.y, o.z); if (!p) return ''; const k = 900 / p.z * (o.s || 1), t = o.t || 0; let g = '';
  for (let i = 0; i < 7; i++) { const u = ((t * 0.35 + i / 7) % 1); g += `<circle cx="${f(p.sx + (Math.sin(i * 2 + t) * 10 + u * 60) * k)}" cy="${f(p.sy - u * 260 * k)}" r="${f((14 + 40 * u) * k)}" fill="${o.col || '#E8E4DE'}" opacity="${f((1 - u) * 0.55 * 100) / 100}"/>`; }
  return g;
}
function birds(t, o = {}) { const n = o.n || 5; let g = ''; for (let k = 0; k < n; k++) { const s = (o.s || 1) * (0.7 + 0.5 * hash(k, 9)), x = (o.x || 300) + ((t * 60 + k * 70) % 900) - 100 + Math.sin(t + k) * 20, y = (o.y || 400) + k * 26 * Math.sin(k) + Math.sin(t * 2 + k) * 8, w = Math.sin(t * 9 + k * 1.7) * 10 * s;
  g += `M${f(x - 18 * s)},${f(y - w)} Q${f(x - 8 * s)},${f(y - 6 * s)} ${f(x)},${f(y)} Q${f(x + 8 * s)},${f(y - 6 * s)} ${f(x + 18 * s)},${f(y - w)} `; } return `<path d="${g}" stroke="${o.col || '#2B2118'}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
function sunGlare(o) { const { x, y } = o, a = o.a ?? 0.5; let g = ''; for (const [u, r, c] of [[0.3, 40, '#FFF2C0'], [0.55, 22, '#FFD8A0'], [0.8, 60, '#BFE0FF'], [1.15, 30, '#FFE6B0']]) g += `<circle cx="${f(x + (540 - x) * u * 2)}" cy="${f(y + (960 - y) * u * 2)}" r="${r}" fill="${c}" opacity="${f(a * 0.22 * 100) / 100}"/>`; return `<g style="mix-blend-mode:screen">${g}</g>`; }
function dust(t, o = {}) { const n = o.n || 40; let g = ''; for (let k = 0; k < n; k++) { const x = (hash(k, 1) * 1200 + t * (30 + 40 * hash(k, 2))) % 1200 - 60, y = o.y0 + hash(k, 3) * (o.y1 - o.y0) + Math.sin(t + k) * 14; g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 + 2.4 * hash(k, 4))}" fill="${o.col || '#FFF0D0'}" opacity="${f((0.25 + 0.45 * hash(k, 5)) * 100) / 100}"/>`; } return g; }

Object.assign(D, { disc, car, roofKit, rail, crosswalk, sidewalk, hydrant, bin, billboard, fence, boat, reeds, rock, haystack, field, awning, cart, fountainR, plant, amphoraRack, colossus, sphinx, flag, glyphs, ladder, scaffold, wheelbarrow, sieve, tape, smoke, birds, sunGlare, dust });
})(typeof window !== 'undefined' ? window : globalThis);
