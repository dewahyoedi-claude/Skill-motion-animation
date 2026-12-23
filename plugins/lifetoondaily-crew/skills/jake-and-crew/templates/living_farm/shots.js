/* Lomba Tanam Jagung, realistic 3D version: cameras (metres), the unchanged 2D crew, labels. Sets: sets3d.js. */
(function () {
const R = window.ToonRig, M = R.MOVES, P = window.Props, W3 = window.World3D, D = window.Depth, TL = window.TL;
window.DURATION = TL.duration;
const W = 1080, H = 1920, CX = 540, CY = 960, INK = '#2B2118';
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const ramp = (t, a, b) => sm((t - a) / (b - a));
const back = u => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const hash = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const n1 = v => Math.round(v * 10) / 10;
const K0 = (t, x, y, z, yaw, pitch, f = 880, roll = 0) => ({ t, x, y, z, yaw, pitch, f, roll });
const LN = id => TL.lines.find(l => l.id === id);
const wt = (id, w, n = 0) => LN(id).w.filter(x => x[0].startsWith(w))[n][1];
const camOf0 = p => W3.camera({ cx: CX, cy: CY, ...p });
const FONT = 'font-family="Arial Black, Liberation Sans, Arial, sans-serif" font-weight="900"';
const dep = (c, x, y, z) => { const p = c.proj(x, y, z); return p ? p.z : 1e9; };

/* ---------- acting */
const speaking = (who, t) => TL.lines.find(l => l.who === who && t >= l.t0 && t < l.t1);
function vis(l, t) { const x = (t - l.t0) * 30, i = Math.floor(x), u = x - i, n = l.v.length - 1, a = l.v[Math.min(i, n)], b = l.v[Math.min(i + 1, n)], g = k => a[k] + (b[k] - a[k]) * u; return { open: g(0) * 0.9, wide: g(1), round: g(2), teeth: g(3) }; }
const MOOD = { excited: [-7, 0, -7, 0], surprised: [-13, 0, -13, 0], shocked: [-15, -8, -15, -8], sad: [-3, -14, -3, -14], warm: [-2, 0, -2, 0], thoughtful: [0, 0, -9, -6], confident: [0, 3, -5, 0], sly: [3, 6, -9, 0] };
const blinkAt = (who, t) => ((t + (who === 'jake' ? 0.4 : 2.1)) % (who === 'jake' ? 3.3 : 3.9)) < 0.13;
function face(who, t, o = {}) {
  const l = speaking(who, t), e = { brow: (MOOD[o.mood] || MOOD.warm).slice(), eyes: o.eyes || 'open' };
  if (o.look) { e.eyes = 'look'; e.look = o.look; }
  if (l) { e.mouth = 'vis'; e.vis = vis(l, t); e.brow[0] -= 4 * e.vis.open; e.brow[2] -= 4 * e.vis.open; } else e.mouth = o.rest || 'smallsmile';
  return e;
}
const KW = { top: { color: '#E3A92F', shade: '#C68F1E', sleeve: 'short', neck: 'tee' }, bottom: { type: 'pants', color: '#2F3E55', shade: '#232F42', belt: '#3B2A1E' }, shoes: { type: 'boots', color: '#5A3A20' } };
function front(p) { return R.pose(p, R.STAND_FRONT); }
function body(who, t, o) {
  if (o.pose) return o.pose;
  if (speaking(who, t)) return M.talkFront(t * 1.1 + (who === 'jake' ? 0 : 1.3));
  const p = M.idleFront(t + (who === 'jake' ? 0 : 1.7)); p.head = (p.head || 0) + 3 * Math.sin(t * 5.2); return p;
}
function tag(x, y, txt, col, age, o = {}) {
  if (age < 0) return ''; const s = back(age / 0.28) * (o.s || 1), fs = o.fs || 58, w = o.w || (txt.length * fs * 0.68 + 56);
  return `<g transform="translate(${n1(x)},${n1(y)}) scale(${n1(s * 1000) / 1000}) rotate(${o.rot || 0})"><rect x="${-w / 2}" y="${-fs * 0.82}" width="${w}" height="${fs * 1.5}" rx="${fs * 0.4}" fill="${col}" stroke="${INK}" stroke-width="7"/><text y="${fs * 0.28}" text-anchor="middle" ${FONT} font-size="${fs}" fill="${o.ink || '#FFF'}">${txt}</text></g>`;
}
function meter(x, y, w, label, v, col, a = 1) {
  return `<g opacity="${a}"><rect x="${x}" y="${y}" width="${w}" height="104" rx="22" fill="#FFF8E8" stroke="${INK}" stroke-width="6"/><text x="${x + w / 2}" y="${y + 40}" text-anchor="middle" font-family="Liberation Sans, Arial" font-weight="800" font-size="31" fill="${INK}">${label}</text><rect x="${x + 22}" y="${y + 56}" width="${w - 44}" height="30" rx="15" fill="#D9CDB4"/><rect x="${x + 22}" y="${y + 56}" width="${n1((w - 44) * v)}" height="30" rx="15" fill="${col}"/></g>`;
}

const T = { b1: LN('s1b').t0 - 0.03, eq: wt('s1b', 'lahan') - 0.1, k: LN('s2a').t0 - 0.12, j: LN('s2b').t0 - 0.06, dim: wt('s2b', 'jaraknya') - 0.08, grow: LN('s3a').t0 - 0.25, lo: LN('s4a').t0 - 0.12, win: LN('s4b').t0 - 0.07, sci: LN('s5a').t0 - 0.18, root: LN('s5b').t0 - 0.12, stem: LN('s5b').c[3] - 0.1, tb: LN('s5b').c[4] - 0.05, ch: LN('s5c').t0 - 0.14, end: LN('s6a').t0 - 0.14, card: LN('s6b').t1 + 0.15 };
const holdPose = (t, up) => front({ head: 3 * Math.sin(t * 3), arms: { l: { sh: 16 + 5 * Math.sin(t * 3), el: up ? 60 : 30, hand: 'open' }, r: { sh: (up ? 84 : 62) + 4 * Math.sin(t * 4), el: up ? 78 : 86, hand: 'fist' } }, breath: t * 2 });
function subtitles(t) {
  const c = TL.subs.find(s => t >= s.t0 - 0.03 && t < s.t1 + 0.04); if (!c) return '';
  const y0 = 1500 - (c.lines.length - 1) * 33, pop = 1 + 0.07 * Math.exp(-Math.max(0, t - c.t0) * 16);
  return `<g transform="translate(540,1480) scale(${n1(pop * 1000) / 1000}) translate(-540,-1480)">` + c.lines.map((ln, i) => `<text x="540" y="${y0 + i * 68}" text-anchor="middle" font-family="Liberation Sans, Arial" font-weight="800" font-size="54" stroke="#111" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${ln.map(([w, hl], k) => `<tspan fill="${hl ? '#FFD23A' : '#FFFFFF'}">${(k ? ' ' : '') + w}</tspan>`).join('')}</text>`).join('') + '</g>';
}
/* ================================================= layout shared with sets3d.js (metres) */
const U = 326, LA = (t, x, y, z, tx, ty, tz, f = 1050, roll = 0) => { const dx = tx - x, dy = ty - y, dz = tz - z; return { t, x, y, z, yaw: Math.atan2(dx, dz) * 57.2958, pitch: -Math.atan2(dy, Math.hypot(dx, dz)) * 57.2958, f, roll }; };
const EP = window.EP = { clamp, lerp, ramp, hash, T, wt, LN };
{ const F = EP.farm = { K: [-5.05, -0.75], J: [0.75, 5.05], Z: [1.1, 8.3], jx: c => 1.15 + c * 0.7, KH: [], KP: [], JP: [] };
  for (let r = 0; r < 19; r++) for (let c = 0; c < 12; c++) { const x = -4.82 + c * 0.35, z = 1.4 + r * 0.36; F.KH.push([x, z]); for (let k = 0; k < 4; k++) F.KP.push({ x: x + (hash(r, c, k) - 0.5) * 0.24, y: 0.06, z: z + (hash(c, r, k + 9) - 0.5) * 0.24 }); }
  for (let c = 0; c < 6; c++) for (let r = 0; r < 34; r++) F.JP.push({ x: F.jx(c), y: 0.12, z: 1.4 + r * 0.2, r, c }); }
{ const S = EP.sci = { D: Array.from({ length: 24 }, (_, i) => ({ x: -2.02 + (i % 12) * 0.128, z: 0.14 + 0.2 * Math.floor(i / 12) + 0.06 * hash(i, 61), lean: hash(i, 63) > 0.3 ? 0.6 + 0.6 * hash(i, 65) : 0.15 })), S: [0.5, 1.2, 1.9].map(x => ({ x, z: 0.2 })), R: [] };
  for (let i = 0; i < 26; i++) { const x = -2.0 + i * 0.165, dense = x < -0.5; S.R.push([x, dense ? 1.35 + 0.4 * hash(i, 71) : 0.12 + 1.5 * hash(i, 72), 0.1]); } }
{ const mk = (cx, nx, dx, nz, dz, thin) => { const l = []; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) l.push({ x: cx + (a - (nx - 1) / 2) * dx + (thin ? (hash(a, b) - 0.5) * 0.1 : 0), y: 0.1, z: 1.6 + b * dz + (thin ? (hash(b, a) - 0.5) * 0.1 : 0) }); return l; }, c = LN('s5c').c;
  EP.tri = { t: [T.ch + 0.3, c[1] + 0.5, c[2] + 0.35], plots: [{ x: -4.3, list: mk(-4.3, 2, 1.6, 3, 1.5), ears: 7, dt: 0.1 }, { x: 4.3, list: mk(4.3, 16, 0.2, 18, 0.2, true), thin: true, ears: 13, dt: 0.06 }, { x: 0, list: mk(0, 5, 0.7, 18, 0.2), ears: 70, dt: 0.017 }] }; }

/* the crew: the same flat 2D characters, standing on the 3D ground */
const camU = p => W3.camera({ ...p, x: p.x * U, y: p.y * U, z: p.z * U, cx: CX, cy: CY });
function actor(C, who, x, z, t, o = {}) {
  const bb = C.billboard(x * U, 0, z * U); if (!bb) return null;
  const sc = 1.2 * bb.s, d = { x: bb.sx, y: bb.sy, scale: sc, facing: 1, pose: body(who, t, o), outfit: who === 'jake' ? 'jake_explorer' : KW, expr: face(who, t, o), blink: blinkAt(who, t), t, shadow: false }, svg = R.draw(who, d);
  const pool = `<ellipse cx="${n1(bb.sx)}" cy="${n1(bb.sy + 3 * sc)}" rx="${n1(95 * sc)}" ry="${n1(18 * sc)}" fill="url(#aoPool)"/>`;
  return { z: bb.z, svg, d, under: pool + D.charShadow(C, svg, x * U, z * U, 570, bb.sx, bb.sy, 500 * sc, { opacity: 0.3 }) };
}
const crew = L => { const a = L.filter(Boolean).sort((p, q) => q.z - p.z); return a.map(i => i.under).join('') + `<g filter="url(#${RIM})">` + a.map(i => i.svg).join('') + '</g>'; }; let RIM = 'rimL';
// world point on the plane z = wz (metres, camera yaw/pitch/roll included) under a screen point: puts a real 3D cob in a 2D hand
function unproj(c, sx, sy, dist) { const r = (c.roll || 0) / 57.2958, p = c.pitch / 57.2958, y = c.yaw / 57.2958; let X = (sx - CX) / c.f, Y = -(sy - CY) / c.f; [X, Y] = [X * Math.cos(r) - Y * Math.sin(r), X * Math.sin(r) + Y * Math.cos(r)]; const Y2 = Y * Math.cos(p) - Math.sin(p), Z = Y * Math.sin(p) + Math.cos(p); return { x: c.x + dist * (X * Math.cos(y) + Z * Math.sin(y)), y: c.y + dist * Y2, z: c.z + dist * (Z * Math.cos(y) - X * Math.sin(y)) }; }
function handEar(c, A, k, s, rot) { const w = R.where(k === 'bad' ? 'kwame' : 'jake', A.d, 'wrist_r'), sc = A.d.scale, dist = A.z / U - 0.05; return { k, s, rot, ...unproj(c, w[0] + 2 * sc, w[1] + 6 * sc, dist) }; }
const at = (C, x, y, z) => { const p = C.proj(x * U, y * U, z * U); return p ? [p.sx, p.sy] : [-999, -999]; };
const farmer = (C, x, z, t, o) => { const b = C.billboard(x * U, 0, z * U); return b ? D.extra(b.sx, b.sy, b.s * 0.82, o) : ''; };
// a few leaves drifting close to the lens (everything else that moves lives in the 3D sets)
const folk = (C, t) => Array.from({ length: 5 }, (_, i) => { const a = (t / (3.4 + hash(i, 3)) + hash(i, 1)) % 1, x = lerp(-80, 900, hash(i, 2)) + 260 * a + 60 * Math.sin(t * 2 + i), y = -60 + 2050 * a, r = t * 120 + i * 70, sy = 0.35 + 0.6 * Math.abs(Math.sin(t * 2.4 + i)); return `<path transform="translate(${n1(x)},${n1(y)}) rotate(${n1(r)}) scale(1,${n1(sy * 100) / 100})" d="M-26,0 Q0,-17 28,0 Q0,17 -26,0Z M-26,0L-38,2" fill="${['#C98A2C', '#A8642A', '#D9B23E'][i % 3]}" stroke="#5A3A18" stroke-width="3"/>`; }).join('');

/* ================================================= shots: each returns {i: set, cam, svg, ...state for the set} */
function shotOpen(t) {   // drone dives over the valley, down to the two rivals
  const cam = W3.keyCam([LA(0, -9, 9, -13, -1, 1.5, 8, 900, -4), LA(0.9, -3.4, 3.4, -7, 0, 1.3, 2, 1000, -2), LA(1.9, -0.5, 1.65, -4.5, 0.02, 1.25, 0, 1130), LA(T.b1, 0.1, 1.5, -3.9, 0.02, 1.22, 0, 1150)], t), C = camU(cam);
  return { i: 0, cam, kSeeds: 0, jSeeds: 0, water: 0, svg: D.birds(t, { x: 240, y: 330, n: 6, s: 1 }) + crew([actor(C, 'kwame', -0.62, 0, t, { mood: 'excited', look: t > 3 ? [6, 1] : null, pose: t < 1.6 ? M.cheer(t, 0.9) : null }), actor(C, 'jake', 0.62, -0.05, t, { mood: 'thoughtful', look: [-7, 1], rest: 'side' })]) };
}
function shotDeal(t) {   // push on Jake, then a crane over both beds while the sprinklers start
  const eq = t >= T.eq, cam = eq ? W3.keyCam([LA(T.eq, 2.6, 1.8, -4.6, 0, 0.9, 1.5, 1000, 2), LA((T.eq + T.k) / 2, 0.8, 4.2, -5.8, 0, 0.3, 3, 940, 0), LA(T.k, -1.8, 5.6, -5.6, 0, 0.1, 3.6, 940, -2)], t) : W3.keyCam([LA(T.b1, -0.7, 1.5, -3.4, 0.45, 1.3, 0, 1100), LA(T.eq, 0.9, 1.45, -2.9, 0.35, 1.32, 0, 1120)], t), C = camU(cam);
  let svg = crew([actor(C, 'kwame', -0.62, 0, t, { mood: 'confident', look: eq ? null : [7, 0] }), actor(C, 'jake', 0.62, -0.05, t, { mood: 'confident' })]);
  if (eq) { [['LAHAN', 'lahan', '#8A5A36'], ['AIR', 'air', '#2E86C8'], ['PUPUK', 'pupuknya', '#4E9136']].forEach(([w, k, c], i) => { svg += tag(230 + i * 300, 330, w, c, t - wt('s1b', k), { fs: 50, w: 270 }); }); svg += tag(540, 455, 'SAMA!', '#F2C230', t - wt('s1b', 'sama'), { ink: INK, fs: 72 }); }
  return { i: 0, cam, kSeeds: 0, jSeeds: 0, water: ramp(t, wt('s1b', 'air') - 0.35, wt('s1b', 'air') + 0.25), svg };
}
function shotKwame(t) {   // low arc around Kwame, seed flying past in 3D
  const u = (t - T.k) / (T.j - T.k), cam = W3.keyCam([LA(T.k, -4.3, 0.75, -2.7, -2.7, 1.15, 0.2, 1000, -5), LA((T.k + T.j) / 2, -2.6, 1.7, -3.6, -2.6, 1.05, 0.3, 1050, 0), LA(T.j, -1.0, 3.0, -3.5, -2.8, 0.7, 1.4, 1000, 4)], t), C = camU(cam);
  const sw = Math.sin(t * 9), pose = front({ head: 4 * sw, spine: 3 * sw, arms: { l: { sh: 78 + 34 * sw, el: 18, hand: 'open' }, r: { sh: 78 - 34 * sw, el: 18, hand: 'open' } }, legs: { l: { hip: 12, knee: 10 + 6 * sw }, r: { hip: 12, knee: 10 - 6 * sw } }, breath: t * 2 }), A = actor(C, 'kwame', -2.6, 0.2, t, { mood: 'excited', pose }), fly = [];
  for (let i = 0; i < 230; i++) { const t0 = T.k - 0.2 + i * 0.0165, a = (t - t0) / 0.75; if (a < 0 || a > 1) continue; const s = Math.floor(i / 10) % 2 ? 1 : -1, x0 = -2.6 + s * 0.62, x1 = -4.8 + 3.9 * hash(i, 41), z1 = 1.4 + 5 * hash(i, 42); fly.push([lerp(x0, x1, a), lerp(1.35, 0.1, a) + 3.4 * a * (1 - a), lerp(0.35, z1, a)]); }
  return { i: 0, cam, kSeeds: Math.round(clamp(u * 1.4) * 30) / 30, jSeeds: 0, fly, svg: crew([A]) + tag(540, 320, 'SERAPAT MUNGKIN!', '#D9472F', t - wt('s2a', 'rapatkan'), { rot: -3, fs: 62 }) };
}
function shotJake(t) {   // dolly along the ridges, then a crane straight up over the rows
  if (t < T.dim) { const cam = W3.keyCam([LA(T.j, 4.6, 1.1, -2.9, 2.75, 1.2, 0.2, 1050, 3), LA(T.dim, 2.0, 1.5, -2.8, 2.7, 1.22, 0.2, 1120, 0)], t), C = camU(cam), w = Math.sin((t - T.j) * 6), A = actor(C, 'jake', 2.7, 0.2, t, { mood: 'confident', pose: front({ head: 3 * w, arms: { l: { sh: 14, el: 20 }, r: { sh: 62 + 5 * w, el: 92, hand: 'point' } }, breath: t * 2 }) }), p = R.where('jake', A.d, 'wrist_r'), sc = A.d.scale;
    const seed = `<g transform="translate(${n1(p[0])},${n1(p[1] - 52 * sc)}) scale(${n1(sc * 1.35 * 100) / 100})"><path d="M0,-17 C15,-14 15,14 0,17 C-15,14 -15,-14 0,-17Z" fill="#FFC93A" stroke="${INK}" stroke-width="4"/><path d="M-5,-7 q5,-5 9,0" stroke="#FFF6C8" stroke-width="4" fill="none"/></g>`;
    return { i: 0, cam, kSeeds: 1, jSeeds: Math.round(ramp(t, T.j - 0.3, T.dim + 0.3) * 34) / 34, svg: crew([A]) + seed + tag(540, 320, '1 LUBANG = 1 BENIH', '#3F8CC8', t - wt('s2b', 'satu', 1), { fs: 58 }) }; }
  const cam = W3.keyCam([LA(T.dim, 2.0, 1.6, -0.6, 2.3, 0.1, 2.1, 1050, 0), LA(wt('s2b', 'antar'), 2.05, 2.1, 0.7, 2.2, 0.1, 2.2, 1050, 2), LA(T.grow, 2.3, 3.6, 0.2, 2.3, 0.1, 2.7, 1050, -2)], t), C = camU(cam);
  const arrow = (a, b, col, age, txt, lx, ly) => { if (age < 0) return ''; const p = at(C, ...a), q = at(C, ...b), u = sm(age / 0.3), ex = lerp(p[0], q[0], u), ey = lerp(p[1], q[1], u), ln = `M${n1(p[0])},${n1(p[1])} L${n1(ex)},${n1(ey)}`; return `<path d="${ln}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="${ln}" stroke="${col}" stroke-width="12" stroke-linecap="round"/>` + [[p[0], p[1]], [ex, ey]].map(e => `<circle cx="${n1(e[0])}" cy="${n1(e[1])}" r="15" fill="${col}" stroke="${INK}" stroke-width="5"/>`).join('') + tag((p[0] + q[0]) / 2 + lx, (p[1] + q[1]) / 2 + ly, txt, col, age - 0.12, { fs: 54 }); };
  const jx = EP.farm.jx; return { i: 0, cam, noBirds: 1, kSeeds: 1, jSeeds: 1, svg: arrow([jx(1), 0.16, 2.2], [jx(1), 0.16, 2.4], '#E0572E', t - wt('s2b', '20'), '20 cm', -170, 0) + arrow([jx(1), 0.16, 1.8], [jx(2), 0.16, 1.8], '#2E7FC0', t - wt('s2b', '70'), '70 cm', 0, 88) };
}
function shotGrow(t) {   // orbiting time-lapse: suns and nights race by
  const u = clamp((t - T.grow - 0.2) / (T.lo - T.grow - 0.9)), g = 0.03 + 0.97 * sm(u), cyc = (0.5 + u * 2) % 1, night = 0.65 * Math.pow(Math.max(0, Math.cos(cyc * 6.2832)), 1.5) /* two soft nights: about 1 a second, never a strobe */, cam = W3.keyCam([LA(T.grow, -5.5, 1.5, -4.4, -0.2, 0.7, 3, 900, -3), LA((T.grow + T.lo) / 2, 0, 3.0, -6.2, 0, 1.1, 3, 900, 0), LA(T.lo, 5.2, 4.2, -4.9, 0, 1.0, 3.2, 900, 3)], t);
  return { i: 0, cam, g, u, cyc: u >= 0.999 ? 0.5 : cyc, night, fast: 1, svg: `<g transform="translate(540,330)"><rect x="-210" y="-86" width="420" height="150" rx="34" fill="#FFF8E8" stroke="${INK}" stroke-width="8"/><text y="22" text-anchor="middle" ${FONT} font-size="86" fill="#D9472F">HARI ${Math.max(1, Math.round(90 * u))}</text></g>` };
}
function shotLose(t) { const cam = W3.keyCam([LA(T.lo, -4.6, 2.4, -5.0, -2.6, 1.3, 0.2, 1000, -4), LA(T.lo + 0.5, -2.75, 1.55, -2.9, -2.45, 1.38, 0.1, 1080, 3), LA(T.win, -2.2, 1.5, -2.6, -2.4, 1.38, 0.1, 1080, 2)], t), C = camU(cam), A = actor(C, 'kwame', -2.6, 0.1, t, { mood: 'shocked', look: [-5, 3], pose: holdPose(t, false) });
  return { i: 0, cam, g: 1, harvest: 1, ear: handEar(cam, A, 'bad', 4.2, 0.17), svg: crew([A]) + tag(540, 330, 'KECIL, OMPONG', '#D9472F', t - wt('s4a', 'ompong'), { fs: 56 }) }; }
function shotWin(t) { const cam = W3.keyCam([LA(T.win, 4.3, 0.6, -2.6, 2.75, 1.45, 0.1, 1000, 4), LA(T.win + 1.2, 2.9, 1.1, -2.95, 2.75, 1.45, 0.1, 1080, 0), LA(T.sci, 1.7, 1.6, -3.1, 2.7, 1.42, 0.1, 1050, -2)], t), C = camU(cam), A = actor(C, 'jake', 2.6, 0.1, t, { mood: 'excited', pose: holdPose(t, true) });
  return { i: 0, cam, g: 1, harvest: 1, shaft: ramp(t, T.win, T.win + 0.7), ear: handEar(cam, A, 'good', 3.4, 0.1), svg: crew([A]) + tag(540, 330, 'BIJI PENUH!', '#4E9136', t - wt('s4b', 'penuh'), { fs: 62 }) }; }

/* science */
const vs = (C, y = 2.5) => { const a = at(C, -1.3, y, 0.1), b = at(C, 1.2, y, 0.1), yy = Math.max(372, Math.min(a[1], b[1])); return tag(clamp(a[0], 150, 930), yy, 'RAPAT', '#D9472F', 9, { fs: 46 }) + tag(clamp(b[0], 200, 870), yy, 'BERJARAK', '#4E9136', 9, { fs: 46 }); };
function shotLight(t) {
  const [t0, tk, tp, td, tf, tg] = LN('s5a').c, cam = W3.keyCam([LA(T.sci, 3.6, 3.2, -6.4, 0, 0.9, 0, 1050, 3), LA(tk, 0.5, 1.3, -5.0, 0, 0.75, 0, 1050, 0), LA(tp, 0, 1.6, -4.7, 0, 0.9, 0, 1050), LA(td + 0.5, -1.9, 2.2, -3.6, -0.9, 1.05, 0, 1000, -3), LA(tf, -0.4, 1.5, -4.6, 0, 0.8, 0, 1040, 0), LA(tg + 0.6, 1.1, 1.2, -4.1, 0.35, 0.85, 0, 1040, 2), LA(T.root, 0, 0.9, -4.8, 0, 0.55, 0, 1050)], t), C = camU(cam);
  const sun = ramp(t, tp, tp + 0.6), dk = ramp(t, td, td + 0.6), fo = ramp(t, tf, tf + 0.9), su = ramp(t, tg, T.root - 0.4), sugar = [];
  if (su > 0) for (let i = 0; i < 40; i++) { const dense = i % 7 === 0, p = dense ? EP.sci.D[(i * 5) % 12] : EP.sci.S[i % 3], a = ((t - tg) * 0.9 + hash(i, 81)) % 1; sugar.push([lerp(p.x + (hash(i, 83) - 0.5) * (dense ? 0.25 : 0.8), p.x, sm(a)), lerp(dense ? 1.4 : 0.4 + 1.4 * hash(i, 82), dense ? 0.8 : 1.02, sm(a)), 0.02, Math.min(1, su * 5) * Math.min(1, (1 - a) * 5) * Math.min(1, a * 8)]); }
  let g = vs(C); if (t < tp - 0.1) g += t < tk ? `<g transform="translate(540,640) scale(${n1(back((t - T.sci - 0.15) / 0.35) * 100) / 100}) rotate(${n1(6 * Math.sin(t * 5))})"><text text-anchor="middle" ${FONT} font-size="330" fill="#FFD23A" stroke="${INK}" stroke-width="30" paint-order="stroke">?</text></g>` : tag(540, 250, 'KOMPETISI!', '#7A3FA8', t - tk, { fs: 92, rot: -3 });
  else g += tag(540, 250, t < tf ? '1. CAHAYA' : t < tg ? 'FOTOSINTESIS' : 'GULA UNTUK BIJI', '#F2A91E', t < tf ? t - tp : t < tg ? t - tf : t - tg, { fs: 60, ink: INK });
  const ma = ramp(t, td, td + 0.4); if (ma > 0) { const lb = t < tf ? 'Cahaya / tanaman' : t < tg ? 'Fotosintesis / tanaman' : 'Gula / tanaman', v = t < tf ? 1 - 0.65 * dk : 0.35 - 0.06 * fo; g += meter(70, 1270, 450, lb, v, '#D9472F', ma) + meter(560, 1270, 450, lb, 0.93, '#5FA23F', ma); }
  return { i: 1, cam, sun: t < tg + 0.6 ? sun : sun * (1 - 0.6 * ramp(t, tg + 0.6, T.root)), sugar, svg: g };
}
const NUT = []; for (let i = 0; i < 44; i++) for (const s of [-1, 1]) NUT.push({ x: s < 0 ? lerp(-2.3, -0.4, hash(i, 51)) : lerp(0.15, 2.3, hash(i, 51)), y: -0.2 - 1.35 * hash(i, 52), n: i % 2, s, i });
function shotRoot(t) {   // the camera sinks through the turf and glides along the roots
  const [t0, tu, tb] = LN('s5b').c, cam = W3.keyCam([LA(T.root, 0, 0.9, -4.8, 0, 0.55, 0, 1050), LA(tu, -1.5, 0.1, -3.3, -0.9, -0.35, 0, 1000, -3), LA(tu + 1.1, -0.9, -0.7, -3.3, -0.4, -0.55, 0, 1000, -1), LA(tb, 0.2, -0.45, -4.2, 0.05, -0.3, 0, 1020, 1), LA(T.stem, 0, -0.2, -4.6, 0, -0.2, 0, 1030, 0)], t), C = camU(cam), nut = []; let g = '';
  for (const n of NUT) { const S = n.s < 0 ? EP.sci.D.slice(0, 12) : EP.sci.S; let b = S[0]; for (const p of S) if (Math.abs(p.x - n.x) < Math.abs(b.x - n.x)) b = p; const a = sm((t - (tb - 0.25 + 1.5 * hash(n.i, 55))) / 0.6); if (a >= 1) continue; const s = (1 - 0.5 * a) * back((t - tu + 0.4 - 0.4 * hash(n.i, 56)) / 0.3); if (s <= 0) continue; const x = lerp(n.x + 0.02 * Math.sin(t * 2 + n.i), b.x, a), y = lerp(n.y, -0.05, a), z = -0.09; nut.push([x, y, z, n.n, s]); if (n.n) { const q = at(C, x, y, z - 0.03), k = cam.f / 4.2 / 1000 * 115; g += `<text x="${n1(q[0])}" y="${n1(q[1] + 5)}" text-anchor="middle" ${FONT} font-size="${n1(k * 0.13 * s * 1.0)}" fill="${INK}">N</text>`; } }
  g += tag(540, 250, '2. AKAR', '#2E86C8', t - t0, { fs: 60 }); if (t < tu - 0.2 || t > tb - 0.3) g += vs(C, 0.55 + 0 * t);
  const ma = ramp(t, tb, tb + 0.35); if (ma > 0) { const u = ramp(t, tb, tb + 1.4); g += meter(70, 1270, 450, 'Air + N / tanaman', 0.05 + 0.2 * u, '#D9472F', ma) + meter(560, 1270, 450, 'Air + N / tanaman', 0.05 + 0.88 * u, '#5FA23F', ma) + tag(295, 1210, '12 tanaman berebut', '#D9472F', t - tb - 0.2, { fs: 34, w: 420 }) + tag(785, 1210, '3 tanaman berbagi', '#4E9136', t - tb - 0.4, { fs: 34, w: 400 }); }
  return { i: 1, cam, nut, svg: g };
}
function shotStem(t) {   // weak stalks topple; then the balance tips toward the big cob
  const tr = wt('s5b', 'rebah'); if (t < T.tb) { const cam = W3.keyCam([LA(T.stem, 1.2, 1.7, -4.8, 0, 1.0, 0, 1050, 0), LA(tr, -1.4, 0.8, -3.9, -0.6, 0.95, 0, 1000, -4), LA(T.tb, -0.9, 0.9, -4.2, -0.35, 0.9, 0, 1000, -2)], t), l = clamp((t - tr + 0.35) / 0.65), fall = l * l * (1 + 0.1 * Math.sin(l * 9) * (1 - l)); return { i: 1, cam, lean: 1.05 * fall, svg: vs(camU(cam)) + tag(540, 250, 'KURUS, MUDAH REBAH', '#D9472F', t - wt('s5b', 'kurus'), { fs: 56 }) }; }
  const cam = W3.keyCam([LA(T.tb, -0.9, 1.7, -8.3, 0, 1.15, -6, 1050, -4), LA(T.tb + 1.1, 0, 1.45, -7.85, 0, 1.12, -6, 1250, 0), LA(T.ch, 0.5, 1.4, -7.65, 0.02, 1.12, -6, 1250, 2)], t), C = camU(cam), k = t - T.tb - 0.35, tip = k < 0 ? 0 : 0.3 * (1 - Math.exp(-k * 4) * Math.cos(k * 9)), e = wt('s5b', 'kosong'); const a = at(C, -0.42, 1.55, -6), b = at(C, 0.42, 1.55, -6);
  return { i: 2, cam, tip, svg: tag(280, 560, e < t ? 'BAHKAN KOSONG' : 'KECIL', '#D9472F', t - (e < t ? e : wt('s5b', 'kecil')), { fs: 42 }) + tag(800, 560, 'BESAR, PENUH', '#4E9136', t - wt('s5b', 'kecil') - 0.1, { fs: 42 }) };
}
function shotChart(t) {   // crane past three trial plots; harvest heaps grow while the curve is drawn
  const [a, b, c] = LN('s5c').c, cam = W3.keyCam([LA(T.ch, -7.0, 2.2, -5.6, -4.3, 0.95, 1, 1000, -3), LA(b - 0.15, -3.9, 2.4, -5.8, -4.0, 0.95, 1, 1000, 0), LA(b + 0.75, 4.0, 2.4, -5.6, 4.3, 0.95, 1, 1000, 2), LA(c - 0.05, 4.9, 2.3, -5.4, 4.3, 0.95, 1, 1000, 1), LA(c + 0.75, 0.6, 2.2, -5.2, 0, 0.95, 1, 1000, -1), LA(T.end, 0, 1.9, -4.5, 0, 0.95, 1, 1000, 0)], t);
  const s = back((t - T.ch) / 0.35), X0 = 190, X1 = 930, Y0 = 640, YH = 300, fy = d => Math.max(0, 1 - Math.pow((d - 0.48) / 0.5, 2) * 0.86), PX = d => lerp(X0, X1, d), PY = d => Y0 - YH * fy(d), d = t < b ? lerp(0.02, 0.1, ramp(t, a, a + 0.4)) : t < c ? lerp(0.1, 0.92, ramp(t, b, b + 0.9)) : lerp(0.92, 0.48, ramp(t, c, c + 0.8)), opt = t > c + 0.75, dm = t < b ? d : t < c ? Math.max(0.1, d) : 0.92; let cv = ''; for (let i = 0; i <= 60; i++) { const q = 0.02 + (Math.max(dm, 0.03) - 0.02) * i / 60; cv += (i ? 'L' : 'M') + n1(PX(q)) + ',' + n1(PY(q)); }
  const p = `<rect x="70" y="190" width="940" height="530" rx="42" fill="#FFF8E8" fill-opacity=".94" stroke="${INK}" stroke-width="8"/><text x="540" y="262" text-anchor="middle" ${FONT} font-size="44" fill="${INK}">HASIL PANEN PER LAHAN</text><rect x="${PX(0.36)}" y="290" width="${PX(0.6) - PX(0.36)}" height="${Y0 - 290}" fill="#BFE39A" opacity="${n1(ramp(t, c + 0.5, c + 0.9) * 80) / 100}"/><path d="M${X0},300V${Y0}H${X1 + 15}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${cv}" stroke="#E0572E" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g font-family="Liberation Sans, Arial" font-weight="800" font-size="30" fill="${INK}"><text transform="translate(150,470) rotate(-90)" text-anchor="middle">Hasil panen →</text><text x="560" y="690" text-anchor="middle">Kerapatan tanaman →  (ilustrasi)</text></g><circle cx="${n1(PX(d))}" cy="${n1(PY(d))}" r="${opt ? n1(26 + 4 * Math.sin(t * 9)) : 21}" fill="${opt ? '#4E9136' : '#FFD23A'}" stroke="${INK}" stroke-width="7"/>`;
  const L = t < b ? ['TERLALU JARANG', '#2E86C8', t - a - 0.15] : t < c ? ['TERLALU RAPAT', '#D9472F', t - b - 0.6] : ['TITIK OPTIMAL', '#4E9136', t - c - 0.7];
  return { i: 2, cam, svg: `<g transform="translate(540,455) scale(${n1(s * 1000) / 1000}) translate(-540,-455)">${p}</g>` + tag(540, 800, L[0], L[1], L[2], { fs: 54 }) };
}
function shotEnd(t) {
  const jb = LN('s6b').t0 - 0.04, ch = t > T.card - 0.25, tw = wt('s6b', 'ruang'), cam = t < jb ? W3.keyCam([LA(T.end, 0.4, 2.2, -5.0, 2.3, 1.25, 0, 1000, -3), LA(jb, 2.0, 1.5, -3.4, 2.2, 1.28, 0, 1100, 0)], t) : W3.keyCam([LA(jb, 3.9, 1.3, -3.0, 2.8, 1.3, 0, 1080, 3), LA(T.card, 2.5, 1.6, -4.1, 2.45, 1.2, 0, 1050, 0), LA(60, 0.5, 8.5, -11.5, 1.2, 1.6, 6, 900, -2)], t), C = camU(cam);
  let g = D.birds(t, { x: 300, y: 260, n: 6, s: 1 }) + crew([actor(C, 'jake', 3.02, 0, t, { mood: 'excited', look: t < jb ? [-7, 0] : null, pose: ch ? M.cheer(t, 0.9) : t > tw && t < T.card ? front({ arms: { l: { sh: 84 + 4 * Math.sin(t * 8), el: 6, hand: 'open' }, r: { sh: 84 - 4 * Math.sin(t * 8), el: 6, hand: 'open' } }, breath: t * 2 }) : null }), actor(C, 'kwame', 1.75, 0.05, t, { mood: ch ? 'excited' : t < jb ? 'surprised' : 'warm', look: t > jb && !ch ? [7, 0] : null, pose: ch ? M.cheer(t + 0.4, 0.9) : null })]);
  if (t > jb && t < T.card) g += tag(540, 320, 'RUANG UNTUK TUMBUH', '#4E9136', t - tw, { fs: 58 });
  if (t > T.card) { const u = ramp(t, T.card, T.card + 0.4); g += `<rect width="${W}" height="${H}" fill="#0E0A08" opacity="${n1(u * 35) / 100}"/><g opacity="${n1(u * 100) / 100}" transform="translate(540,${n1(455 - 30 * (1 - u))})" text-anchor="middle" ${FONT} stroke="${INK}" stroke-width="16" paint-order="stroke"><text font-size="104" fill="#FFD23A">LIFETOON</text><text y="112" font-size="104" fill="#FFF">DAILY</text><text y="215" font-size="46" fill="#FFF" stroke-width="10">KAMU TIM JAKE ATAU KWAME?</text></g>`; }
  return { i: 0, cam, g: 1, harvest: 1, shaft: 0.8, svg: g };
}
// light tells the story: fresh morning, a cold grey moment for the failed crop, golden light for the good harvest and the finale
const MOODS = { shotOpen: t => ['dawn', 'morning', ramp(t, 0.4, 2.6)], shotDeal: () => ['morning'], shotKwame: () => ['morning'], shotJake: () => ['morning'], shotGrow: () => ['morning'], shotLose: t => ['morning', 'gloom', ramp(t, T.lo, T.lo + 0.7)], shotWin: t => ['morning', 'golden', ramp(t, T.win - 0.2, T.win + 0.6)], shotLight: t => ['studio'], shotRoot: () => ['studio'], shotStem: t => t < T.tb ? ['studio', 'gloom', 0.45 * ramp(t, T.stem, wt('s5b', 'rebah'))] : ['morning', 'golden', 0.5], shotChart: t => ['morning', 'golden', ramp(t, LN('s5c').c[2], LN('s5c').c[2] + 0.8)], shotEnd: () => ['golden'] };
const SHOTS = [[0, shotOpen], [T.b1, shotDeal], [T.k, shotKwame], [T.j, shotJake], [T.grow, shotGrow], [T.lo, shotLose], [T.win, shotWin], [T.sci, shotLight], [T.root, shotRoot], [T.stem, shotStem], [T.ch, shotChart], [T.end, shotEnd]], CUTS = [T.b1, T.eq, T.k, T.j, T.dim, T.grow, T.lo, T.win, T.sci, T.stem, T.tb, T.ch, T.end];
window.EXTRA_DEFS = `<radialGradient id="aoPool"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".6" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></radialGradient>`;
window.SHOT = function (t) {
  D.begin(); RIM = t >= T.lo && t < T.win ? 'rimLc' : 'rimL'; let f = SHOTS[0][1]; for (const [a, fn] of SHOTS) if (t >= a) f = fn; const s = f(t); s.mood = MOODS[f.name] ? MOODS[f.name](t) : undefined;
  const hit = f === shotStem && s.i === 1 ? t - wt('s5b', 'rebah') - 0.25 : f === shotLose ? t - T.lo : -1; if (hit > 0 && hit < 0.6) { const k = 0.035 * Math.exp(-hit * 7); s.cam = { ...s.cam, x: s.cam.x + k * Math.sin(hit * 70), y: s.cam.y + k * Math.cos(hit * 83) }; }
  let svg = D.defs() + (s.i !== 2 && f !== shotRoot && !s.noBirds ? folk(null, t) : '') + s.svg + `<rect width="${W}" height="${H}" fill="url(#vign)" pointer-events="none"/>`;
  for (const c of CUTS) if (t >= c && t - c < 0.13) svg += `<rect width="${W}" height="${H}" fill="#FFF8E8" opacity="${n1(50 * (1 - (t - c) / 0.13)) / 100}"/>`;
  if (t > TL.duration - 0.3) svg += `<rect width="${W}" height="${H}" fill="#000" opacity="${n1(clamp((t - TL.duration + 0.3) / 0.3) * 100) / 100}"/>`;
  if (!window.NO_SUBS) svg += subtitles(t); return { i: s.i, cam: s.cam, svg, t, s };
};
})();
