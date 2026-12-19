/* The Last Dragon: Komodo dragons (Lifetoon 3D, Earth facts): cameras, Jake (the only narrator), flat 2D cartoon Komodo dragons
 * (adult and hatchling: walk cycle, tongue flicks, a jaw that opens), Timor deer and a water buffalo, park rangers with forked sticks,
 * real photographs (Wikimedia Commons, credited on every card), fact cards, map labels and word-by-word captions
 * (English, or Bahasa Indonesia when TL.subLang = 'id'). The 3D sets live in sets3d.js; both read layout and timing from window.EP.
 * Builds: viewpoint (0: scene 1), map (1: scenes 2, 7), savanna (2: scenes 3, 4, 5), forest (3: scene 6), ranger post at sunset (4: scene 8).
 */
(function () {
const R = window.ToonRig, M = R.MOVES, W3 = window.World3D, D = window.Depth, TL = window.TL;
window.DURATION = TL.duration;
const U = 400;
const KDS = 1.25;   // must match dragon3d.js
let KD3 = [];
const W = 1080, H = 1920, CX = 540, CY = 960, INK = '#2B2118';
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const ramp = (t, a, b) => sm((t - a) / (b - a));
const K = (t, x, y, z, yaw, pitch, f = 1000, roll = 0) => ({ t, x, y, z, yaw, pitch, f, roll });
const SC = TL.scenes, LN = id => TL.lines.find(l => l.id === id);
const camU = p => W3.camera({ ...p, x: p.x * U, y: p.y * U, z: p.z * U, cx: CX, cy: CY });
const norm = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
const wordT = (id, w, n = 1) => { const l = LN(id); let k = 0; for (const c of TL.subs) if (c.t0 >= l.t0 - 0.01 && c.t0 < l.t1) for (const ln of c.lines) for (const [x, , tt] of ln) if (norm(x).startsWith(w) && ++k === n) return tt; return l.t0; };
const hsh = (k, i) => { const v = Math.sin(k * 127.1 + i * 311.7) * 43758.5453; return v - Math.floor(v); };
const PHDIR = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/\/[^\/]*$/, '') : '.') + '/photos';
// real photographs (Wikimedia Commons): size and credit
const PH = { p1: [1600, 1263, 'Charles J. Sharp', 'CC BY-SA 4.0'], p2: [1600, 1068, 'Jakub Hałun', 'CC BY 4.0'], p3: [1600, 1067, 'Alexander Vasenin', 'CC BY-SA 3.0'],
  p5: [1600, 1178, 'Charles J. Sharp', 'CC BY-SA 4.0'], p6: [1600, 1067, 'Ivuvisual', 'CC BY-SA 4.0'], p8: [1600, 1600, 'Devagonal', 'CC BY-SA 4.0'],
  p10: [1600, 1067, 'Syselpunk', 'CC BY-SA 4.0'], p11: [1600, 1116, 'Charles J. Sharp', 'CC BY-SA 4.0'] };

/* ------------------------------------------------------------------ shared layout + timing (read by sets3d.js too) */
const EP = window.EP = { U, clamp, sm, lerp, ramp, LN, SC };
EP.sceneAt = t => { let i = SC.findIndex(([a, b]) => t >= a && t < b); return i < 0 ? SC.length - 1 : i; };
{ const MP = EP.mp = { lon: [100, 156], lat: [-46, 18], inset: [118.95, 120.75, -10.55, -6.65], xz: (lon, lat) => [(lon - 119.5) * 4, (lat + 8.6) * 4] };
  MP.pins = [[119.5, -8.6, 0xe8402a], [150.5, -23.2, 0xe8b020]];   // Komodo National Park; the Mount Etna fossil caves, Queensland
  MP.islands = [[119.467, -8.584, 0.13, 0.19], [119.684, -8.70, 0.12, 0.16], [120.05, -8.62, 0.24, 0.22], [119.772, -8.585, 0.035, 0.03], [119.788, -8.805, 0.035, 0.035]];
  MP.tPin = [SC[1][0] + 1.2, wordT('s7a', 'australia') - 0.1];
  MP.pinPop = (k, t) => k === 0 ? ramp(t, MP.tPin[0], MP.tPin[0] + 0.35) : (t < SC[6][0] ? 0 : ramp(t, MP.tPin[1], MP.tPin[1] + 0.35));
  MP.tIsl = [wordT('s2a', 'komodo', 2), wordT('s2a', 'rinca'), wordT('s2a', 'flores'), wordT('s2a', 'gili'), wordT('s2a', 'nusa')];
  MP.pinScale = (k, t) => k === 0 && t < SC[2][0] ? lerp(1, 0.14, ramp(t, MP.tIsl[0] - 1.6, MP.tIsl[0] - 0.4)) : 1;
  MP.islPop = (k, t) => t >= SC[2][0] ? 0 : ramp(t, MP.tIsl[k] - 0.05, MP.tIsl[k] + 0.25); }
{ const s5 = SC[4];
  EP.val = { hole: [7, 19, 3.2], trail: z => -1.6 + 0.7 * Math.sin(z * 0.18),
    palms: [[-9, 14, 14, 1], [12, 30, 16, 2], [-18, 34, 15, 3], [22, 12, 13, 4], [-28, 22, 17, 5], [4, 44, 15, 6]], tree: [-12, 26],
    rocks: [['boulder_01', -5.5, 6, 1.3, 20], ['rock_07', 4.2, 3.0, 0.6, 50], ['rock_09', 10.5, 14, 1.1, 10], ['dead_tree_trunk', -7.5, 11, 0.7, 70], ['stone_01', 2.6, 9, 0.35, 0],
      ['shrub_02', 15, 9, 1.6, 0], ['shrub_02', -14, 8, 1.4, 90], ['rock_07', 9.5, 22, 0.8, 30]],
    dustAt: [5.6, 17.4], clear: (x, z) => Math.abs(x - lerp(1.2, 6, clamp((z - 4) / 12))) < 1.4 && z < 15, dust: t => t < s5[0] || t > s5[1] ? 0 : fade(t, wordT('s5a', 'ambush') - 0.1, wordT('s5a', 'water') + 0.4) };
}
EP.fo = { mound: [2.6, 8.5], holes: [[-0.9, -1.5, 0.2], [1.0, -1.1, 0.17], [0.1, 0.6, 0.18]], tree: [-2.6, 5.2, 0.5],
  props: [['fern_02', -5, 3, 0.9, 0], ['fern_02', 5.5, 4, 1.0, 60], ['shrub_04', 7, 9, 1.4, 20], ['tree_stump_01', -6.5, 9, 0.6, 0], ['rock_07', 4.6, 2.2, 0.5, 40], ['fern_02', -1.2, 11, 0.8, 30], ['boulder_01', 9, 14, 1.3, 10]] };
EP.rp = { huts: [[-9.5, 15, 0], [9.5, 17, 0]], walkX: 0.2, sign: [-4.6, 5.6], signYaw: -12,
  palms: [[-16, 9, 14, 1], [15, 8, 15, 2], [-22, 24, 16, 3], [21, 26, 14, 4]],
  props: [['wooden_crate_01', -6.4, 11.5, 0.5, 20], ['wooden_bucket_01', 6.4, 13, 0.4, 0], ['rock_07', 5, 4, 0.5, 30], ['shrub_02', -13, 4, 1.3, 0], ['boulder_01', 12, 6, 1.1, 40]] };
EP.end = { tEnd: LN('s8b').t1 + 0.15 };
function fade(t, a, b, d = 0.25) { return ramp(t, a, a + d) * (1 - ramp(t, b - d, b)); }
const fadeIO = fade;

/* ------------------------------------------------------------------ acting (Jake only) */
function speaking(who, t) { for (const l of TL.lines) if (l.who === who && t >= l.t0 && t < l.t1) return l; return null; }
function vis(l, t) {
  const x = (t - l.t0) * 30, i = Math.floor(x), u = x - i, n = l.v.length - 1;
  const a = l.v[Math.min(i, n)], b = l.v[Math.min(i + 1, n)], g = k => a[k] + (b[k] - a[k]) * u;
  return { open: g(0) * 0.9, wide: g(1), round: g(2), teeth: g(3) };
}
const MOOD = { excited: [-7, 0, -7, 0], curious: [2, 0, -12, -10], surprised: [-13, 0, -13, 0], serious: [3, 7, 3, 7], warm: [-2, 0, -2, 0],
  amazed: [-11, 0, -11, 0], thoughtful: [0, 0, -9, -6], confident: [0, 3, -4, 0], proud: [-4, 2, -4, 2], worried: [6, -6, 6, -6] };
const blinkAt = (who, t) => ((t + 0.4) % 3.3) < 0.13;
function face(who, t, mood, o = {}) {
  const l = speaking(who, t), br = MOOD[mood] || MOOD.warm, e = { brow: br.slice(), eyes: o.eyes || 'open' };
  if (o.look) { e.eyes = 'look'; e.look = o.look; }
  if (l) { e.mouth = 'vis'; e.vis = vis(l, t); const lift = 4 * e.vis.open; e.brow[0] -= lift; e.brow[2] -= lift; }
  else e.mouth = o.rest || 'smallsmile';
  return e;
}
function body(who, t, o = {}) {
  if (o.move) return o.move(t);
  if (speaking(who, t)) return M.talkFront(t * 1.3);
  const p = M.idleFront(t); p.head = (p.head || 0) + 3.5 * Math.sin(t * 5.2); return p;
}
function jakeOutfit() { const base = (R.OUTFITS && R.OUTFITS.jake_explorer) || null; return base ? { ...base, hat: 'explorer' } : 'jake_explorer'; }
function actor(C, who, x, y, z, t, o = {}) {
  const bb = C.billboard(x * U, y * U, z * U); if (!bb) return null;
  const sc = (o.scale || 1.15) * bb.s;
  const d = { x: bb.sx, y: bb.sy, scale: sc, facing: o.facing || 1, pose: o.pose || body(who, t, o),
    outfit: jakeOutfit(t), expr: face(who, t, o.mood || 'warm', speaking(who, t) || o.eyes ? o : { ...o, look: o.look || [7, 1] }), blink: blinkAt(who, t), t, shadow: false };
  const svg = R.draw(who, d), k = sc;
  const pool = `<ellipse cx="${bb.sx.toFixed(1)}" cy="${(bb.sy + 3 * k).toFixed(1)}" rx="${(95 * k).toFixed(1)}" ry="${(20 * k).toFixed(1)}" fill="url(#aoPool)" opacity="${o.poolOp ?? 1}"/>`;
  const sh = o.noShadow ? '' : D.charShadow(C, svg, x * U, z * U, 475 * (o.scale || 1.15), bb.sx, bb.sy, 500 * sc, { y: y * U, opacity: o.shOp ?? EP.shadowOp ?? 0.3 });
  return { z: bb.z, svg, d, under: pool + sh, sx: bb.sx, sy: bb.sy, s: sc };
}
function jake(C, t, P, o = {}) {
  const l = speaking('jake', t), a = actor(C, 'jake', P.x, o.y || 0, P.z, t, { mood: l ? (o.mood || 'excited') : (o.rest || 'warm'), rest: o.restMouth, move: P.move || null, facing: P.facing || 1, scale: o.scale, noShadow: o.noShadow, look: o.look });
  return a ? { ...a, html: a.under + a.svg } : { html: '', z: 1e9 };
}
function pill(x, y, txt, o = {}) {
  const fs = o.fs || 40, w = txt.length * fs * 0.7 + 48, h = fs + 26, a = o.a ?? 1;
  if (a <= 0) return '';
  return `<g opacity="${a.toFixed(2)}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(o.s || 1).toFixed(3)}) rotate(${o.rot || 0})"><rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="${h / 2}" fill="${o.bg || 'rgba(16,22,30,.80)'}" stroke="${o.stroke || '#FFD23A'}" stroke-width="4"/>
    <text y="${(fs * 0.36).toFixed(1)}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${fs}" fill="${o.col || '#FFFFFF'}" letter-spacing="2">${txt}</text></g>`;
}
function callout(C, t, a, p3, lx, ly, txt, o = {}) {
  if (a <= 0) return ''; const p = C.proj(p3[0] * U, p3[1] * U, p3[2] * U); if (!p) return '';
  const pulse = 1 + 0.12 * Math.sin(t * 9);
  return `<g opacity="${a.toFixed(2)}"><line x1="${lx}" y1="${ly + 30}" x2="${p.sx.toFixed(1)}" y2="${p.sy.toFixed(1)}" stroke="${o.stroke || '#FFD23A'}" stroke-width="6" stroke-dasharray="14 10"/>
    <circle cx="${p.sx.toFixed(1)}" cy="${p.sy.toFixed(1)}" r="${((o.r || 34) * pulse).toFixed(1)}" fill="none" stroke="${o.stroke || '#FFD23A'}" stroke-width="7"/></g>` + pill(lx, ly, txt, { fs: o.fs || 38, a, stroke: o.stroke, s: 0.85 + 0.15 * sm(a) });
}
const WALKV = 0.75;
function walkPath(t, keys) {
  if (t <= keys[0][0]) return { x: keys[0][1], z: keys[0][2] };
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, xa, za] = keys[i], [tb, xb, zb] = keys[i + 1]; if (t >= tb) continue;
    const u = (t - ta) / (tb - ta), x = lerp(xa, xb, u), z = lerp(za, zb, u), d = Math.hypot(xb - xa, zb - za);
    if (d < 0.05) return { x, z };
    const T = clamp(1.1 * WALKV / (d / (tb - ta)), 0.55, 1.4), dx = xb - xa;
    if (Math.abs(dx) > Math.abs(zb - za) * 0.6) return { x, z, move: tt => M.walk(tt - ta, T), facing: Math.sign(dx) };
    return { x, z, move: tt => M.walkFront(tt - ta, T) };
  }
  const k = keys[keys.length - 1]; return { x: k[1], z: k[2] };
}
const pointArm = (side, sh = 112) => tt => { const p = M.talkFront(tt); p.arms[side].sh = sh; p.arms[side].el = 12; p.arms[side].hand = 'point'; return p; };
const GEST = {
  wave: tt => M.waveFront(tt), cheer: tt => M.cheer(tt), point: (side, sh) => pointArm(side, sh), shrug: tt => M.shrug(tt),
  present: tt => { const p = M.talkFront(tt); for (const s of ['l', 'r']) { p.arms[s].sh = 62; p.arms[s].el = 28; p.arms[s].hand = 'open'; } return p; },
  wide: tt => { const p = M.talkFront(tt); for (const s of ['l', 'r']) { p.arms[s].sh = 118 + 6 * Math.sin(tt * 3); p.arms[s].el = 18; p.arms[s].hand = 'open'; } return p; },
  down: tt => { const p = M.talkFront(tt); for (const s of ['l', 'r']) { p.arms[s].sh = 40; p.arms[s].el = 60; p.arms[s].hand = 'open'; } p.spine = 4; return p; },
  up: tt => { const p = M.talkFront(tt); p.arms.r.sh = 160; p.arms.r.el = 10; p.arms.r.hand = 'point'; return p; },
  thumbs: tt => { const p = M.talkFront(tt); p.arms.r.sh = 80; p.arms.r.el = 100; p.arms.r.hand = 'fist'; return p; },
  shh: tt => { const p = M.idleFront(tt); p.arms.r.sh = 30; p.arms.r.el = 150; p.arms.r.hand = 'point'; p.spine = 6; p.head = 4; return p; },
  scared: tt => { const p = M.idleFront(tt); for (const s of ['l', 'r']) { p.arms[s].sh = 70; p.arms[s].el = 120 + 6 * Math.sin(tt * 30); p.arms[s].hand = 'open'; } p.spine = -4; return p; }
};
function act(t, path, list) {
  const w = walkPath(t, path); if (w.move) return w;
  for (const [a, b, mv] of list) if (t >= a && t < b) return { ...w, move: mv };
  return w;
}
function stage(list, jk) { const all = list.concat(jk ? [{ z: jk.z, svg: jk.html }] : []); return all.sort((a, b) => b.z - a.z).map(p => p.svg).join(''); }

/* ------------------------------------------------------------------ the 2D Komodo dragon (flat cartoon, side view)
 * drawn facing right in local units (about 600 long, ground at y = 0) and placed with a transform, so the scale pattern scales too.
 * o: x, y (screen, under the belly), k (scale), facing, ph (walk phase, radians), w (walk amount 0..1), tongue (0..1), jaw (0..1),
 *    baby, look (head turn: -1 down .. 1 up), alpha, lunge (0..1: body stretched low and forward) */
const KD = { adult: { base: '#7E6F58', dark: '#5C5141', belly: '#A9977B', head: '#857560' }, baby: { base: '#5E6B36', dark: '#3E4824', belly: '#CFC086', head: '#66733C' } };
function dragon(o) {
  const P = o.baby ? KD.baby : KD.adult, ph = o.ph || 0, w = o.w ?? 0, t = o.t || 0, lg = o.lunge || 0;
  const bob = -3 * w * Math.abs(Math.sin(ph)), sway = 14 * Math.sin(ph * 0.5 + 0.6) * (0.4 + w) + 4 * Math.sin(t * 1.7);
  const hy = (o.look || 0) * -18 + bob * 1.4 - lg * 6;
  // tail: a tapering ribbon from the hip
  const tail = [], tl2 = [];
  for (let i = 0; i <= 14; i++) { const s = i / 14, x = -108 - 236 * s * (1 + 0.1 * lg), y = -50 + 44 * s * s + sway * s * s * 0.6 + bob * (1 - s), hw = 27 * (1 - s) + 2.5;
    tail.push([x, y - hw]); tl2.unshift([x, y + hw * 0.9]); }
  const pts = a => a.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
  // legs: [rootX, rootY, phase offset, near?]
  const legs = [[78, -52, 0, false], [-82, -50, Math.PI, false], [78, -52, Math.PI, true], [-82, -50, 0, true]];
  const leg = ([rx, ry, off, near]) => {
    const p = ph + off, dx = 30 * Math.sin(p) * w + (rx > 0 ? 10 : -6) + lg * (rx > 0 ? 34 : -20), lift = Math.max(0, Math.cos(p)) * 14 * w;
    const fx = rx + dx, fy = -lift, ex = rx + dx * 0.45 + (rx > 0 ? -6 : 10), ey = ry + 26 - lift * 0.5 - lg * 6;
    const c = near ? P.base : P.dark, ws = near ? 22 : 19;
    let s = `<path d="M${rx},${ry} L${ex.toFixed(1)},${ey.toFixed(1)} L${fx.toFixed(1)},${(fy - 6).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="${ws + 10}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${rx},${ry} L${ex.toFixed(1)},${ey.toFixed(1)} L${fx.toFixed(1)},${(fy - 6).toFixed(1)}" fill="none" stroke="${c}" stroke-width="${ws}" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (let k = 0; k < 4; k++) { const cx = fx + 4 + k * 7; s += `<path d="M${(cx - 4).toFixed(1)},${(fy - 2).toFixed(1)} q8,0 12,5" fill="none" stroke="#2A2218" stroke-width="3.5" stroke-linecap="round"/>`; }
    return s;
  };
  // body + neck + head silhouette (the head end is shifted by hy)
  const by = bob, H_ = (x, y) => [x, y + hy];
  const top = [[-112, -76 + by], [-60, -94 + by], [0, -99 + by], [58, -92 + by], [96, -80 + by]].concat([[132, -76], [160, -82], [182, -84], [214, -73], [244, -60], [258, -52]].map(([x, y]) => H_(x, y + by)));
  const jawA = (o.jaw || 0) * 22 * Math.PI / 180;
  const jawPt = (x, y) => { const cx = 166, cy = -50 + hy + by, dx = x - cx, dy = y + hy + by - cy; return [cx + dx * Math.cos(jawA) - dy * Math.sin(jawA), cy + dx * Math.sin(jawA) + dy * Math.cos(jawA)]; };
  const upperLip = [[258, -46], [214, -45], [176, -48]].map(([x, y]) => H_(x, y + by));
  const jaw = [[172, -46], [212, -42], [254, -42], [250, -34], [206, -32], [168, -34]].map(([x, y]) => jawPt(x, y));
  const bottom = [[150, -30 + by], [120, -26 + by], [80, -30 + by], [30, -26 + by], [-40, -24 + by], [-100, -30 + by]];
  const bodyPath = 'M' + pts(top).replace(/ /g, ' L') + ' L' + pts(upperLip).replace(/ /g, ' L') + ' L' + pts([jaw[0]]) + ' L' + pts([jawPt(160, -30)]) + ' L' + pts(bottom).replace(/ /g, ' L') + ' Z';
  const tailPath = 'M' + pts(tail).replace(/ /g, ' L') + ' L' + pts(tl2).replace(/ /g, ' L') + ' Z';
  const jawPath = 'M' + pts(jaw).replace(/ /g, ' L') + ' Z';
  const mouthIn = o.jaw > 0.05 ? `<path d="M${pts([upperLip[0], upperLip[1], upperLip[2]]).replace(/ /g, ' L')} L${pts([jaw[0], jaw[1], jaw[2]].reverse().map(p => p)).replace(/ /g, ' L')} Z" fill="#6A1E1E" stroke="${INK}" stroke-width="3"/>` +
    // serrated teeth along the upper lip
    Array.from({ length: 8 }, (_, k) => { const u = k / 8, [x0, y0] = [lerp(upperLip[0][0], upperLip[2][0], u), lerp(upperLip[0][1], upperLip[2][1], u)]; return `<path d="M${(x0 - 3).toFixed(1)},${y0.toFixed(1)} l3,7 l3,-7 Z" fill="#F4EEDD"/>`; }).join('') : '';
  // tongue: a long yellow fork that flicks out of the mouth
  let tongue = '';
  const tg = clamp(o.tongue || 0);
  if (tg > 0.02) { const [mx, my] = [256, -45 + hy + by + (o.jaw || 0) * 4], L_ = 86 * tg, wv = 5 * Math.sin(t * 40), ex = mx + L_, ey = my + 6 * tg + wv;
    tongue = `<path d="M${mx},${my} Q${(mx + L_ * 0.5).toFixed(1)},${(my + 3 + wv * 0.5).toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} M${ex.toFixed(1)},${ey.toFixed(1)} l${(26 * tg).toFixed(1)},${(-9 * tg).toFixed(1)} M${ex.toFixed(1)},${ey.toFixed(1)} l${(25 * tg).toFixed(1)},${(9 * tg).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M${mx},${my} Q${(mx + L_ * 0.5).toFixed(1)},${(my + 3 + wv * 0.5).toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} M${ex.toFixed(1)},${ey.toFixed(1)} l${(26 * tg).toFixed(1)},${(-9 * tg).toFixed(1)} M${ex.toFixed(1)},${ey.toFixed(1)} l${(25 * tg).toFixed(1)},${(9 * tg).toFixed(1)}" fill="none" stroke="#F2C230" stroke-width="5" stroke-linecap="round"/>`; }
  const [ex, ey] = H_(190, -70 + by), blink = ((t + (o.seed || 0)) % 4.1) < 0.12;
  const eye = blink ? `<path d="M${ex - 9},${ey} q9,4 18,0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` :
    `<ellipse cx="${ex}" cy="${ey}" rx="${o.baby ? 11 : 9}" ry="${o.baby ? 10 : 8}" fill="#F2E6B8" stroke="${INK}" stroke-width="4"/><circle cx="${ex + 2.5}" cy="${ey}" r="${o.baby ? 5.5 : 4.5}" fill="#1A1410"/><circle cx="${ex + 4}" cy="${ey - 2.5}" r="1.6" fill="#FFF"/>`;
  const brow = `<path d="M${ex - 14},${ey - 10} Q${ex},${ey - 18} ${ex + 16},${ey - 9}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  const nose = `<ellipse cx="${(H_(244, 0)[0]).toFixed(1)}" cy="${(H_(0, -55 + by)[1]).toFixed(1)}" rx="4" ry="2.6" fill="${INK}"/>`;
  const fold = `<path d="M${(H_(150, 0)[0])},${(H_(0, -36 + by)[1]).toFixed(1)} q14,10 30,4 M${(H_(140, 0)[0])},${(H_(0, -46 + by)[1]).toFixed(1)} q16,8 34,2" fill="none" stroke="${P.dark}" stroke-width="4" stroke-linecap="round"/>`;
  const pat = o.baby ? 'url(#kdBand)' : 'url(#kdScale)';
  const s = `${leg(legs[0])}${leg(legs[1])}
    <path d="${tailPath}" fill="${P.base}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${tailPath}" fill="${pat}" opacity=".55"/>
    <path d="${jawPath}" fill="${P.head}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${mouthIn}
    <path d="${bodyPath}" fill="${P.base}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${bodyPath}" fill="${pat}" opacity=".55"/>
    <path d="M-100,${-34 + by} Q-30,${-22 + by} 40,${-28 + by} Q100,${-30 + by} 140,${-30 + by}" fill="none" stroke="${P.belly}" stroke-width="9" stroke-linecap="round" opacity=".8"/>
    <path d="M-60,${-90 + by} Q0,${-100 + by} 56,${-90 + by}" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity=".18"/>
    ${fold}${nose}${eye}${brow}${tongue}${leg(legs[2])}${leg(legs[3])}`;
  const k = o.k, f = o.facing || 1;
  const shadow = `<ellipse cx="${o.x.toFixed(1)}" cy="${(o.y + 2 * k).toFixed(1)}" rx="${(260 * k).toFixed(1)}" ry="${(22 * k).toFixed(1)}" fill="url(#aoPool)"/>`;
  return `<g opacity="${(o.alpha ?? 1).toFixed(2)}">${o.noShadow ? '' : shadow}<g transform="translate(${o.x.toFixed(1)},${o.y.toFixed(1)}) scale(${(k * f).toFixed(4)},${k.toFixed(4)})${o.rot ? ` rotate(${o.rot})` : ''}">${s}</g></g>`;
}
// a dragon placed in the 3D world: length in metres; returns a stage item
function kd(C, t, x, y, z, len, o = {}) {
  const bb = C.billboard(x * U, y * U, z * U); if (!bb) return null;
  KD3.push({ ...o, x, y, z, len });   // drawn in 3D by dragon3d.js (sets3d.js update)
  const f = o.facing || 1, Lm = len * KDS, nose = C.proj((x + f * 0.36 * Lm) * U, 0.06 * U, z * U), tail = C.proj((x - f * 0.64 * Lm) * U, 0.03 * U, z * U);
  return { z: bb.z, svg: '', sx: bb.sx, sy: bb.sy, nose, tail };
}
// tongue flick rhythm: quick out-in flicks every ~1.6 s
const flick = (t, rate = 1.6, ph = 0) => { const u = ((t + ph) % rate) / rate; return u < 0.28 ? Math.sin(Math.PI * u / 0.28) : 0; };
const walkPh = (t, speed) => t * speed * 2 * Math.PI;

/* ---- Timor deer (rusa) and a water buffalo, flat cartoon, side view facing right, ground y = 0 */
function deer(o) {
  const ph = o.ph || 0, run = o.run || 0, graze = o.graze || 0, t = o.t || 0;
  const gal = run > 0 ? Math.sin(ph) : 0, by = -110 - 10 * run * Math.abs(Math.sin(ph));
  const legs = [[44, 0], [-46, Math.PI * 0.8], [36, Math.PI * 0.3], [-52, Math.PI * 1.1]];
  let s = '';
  const leg = ([rx, off], near) => { const p = ph + off, sw = run * 34 * Math.sin(p) + (1 - run) * 3 * Math.sin(t * 2 + off), lift = run * Math.max(0, Math.cos(p)) * 26;
    const kx = rx + sw * 0.4, ky = by + 52 - lift * 0.5, fx = rx + sw, fy = -lift;
    return `<path d="M${rx},${by + 14} L${kx.toFixed(1)},${ky.toFixed(1)} L${fx.toFixed(1)},${fy.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="${near ? 17 : 15}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${rx},${by + 14} L${kx.toFixed(1)},${ky.toFixed(1)} L${fx.toFixed(1)},${fy.toFixed(1)}" fill="none" stroke="${near ? '#8E6A45' : '#6E5034'}" stroke-width="${near ? 9 : 8}" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="${(fx - 6).toFixed(1)}" y="${(fy - 7).toFixed(1)}" width="12" height="8" rx="2" fill="#2A1E14"/>`; };
  s += leg(legs[1], false) + leg(legs[0], false);
  const hx = lerp(112, 124, graze), hy = lerp(by - 92, -26, graze), nx = 52, ny = by - 16;
  s += `<path d="M${nx},${ny} Q${(nx + hx) / 2 + 10},${((ny + hy) / 2 - 10 * (1 - graze)).toFixed(1)} ${hx},${hy.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/>
    <path d="M${nx},${ny} Q${(nx + hx) / 2 + 10},${((ny + hy) / 2 - 10 * (1 - graze)).toFixed(1)} ${hx},${hy.toFixed(1)}" fill="none" stroke="#8E6A45" stroke-width="24" stroke-linecap="round"/>
    <ellipse cx="0" cy="${by}" rx="78" ry="36" fill="#8E6A45" stroke="${INK}" stroke-width="5"/><path d="M-60,${by + 18} Q0,${by + 36} 56,${by + 18}" fill="none" stroke="#C8A880" stroke-width="10" stroke-linecap="round"/>
    <path d="M-76,${by - 12} q-14,-6 -12,10 q4,8 14,2 Z" fill="#F4EEE0" stroke="${INK}" stroke-width="4"/>`;
  const ang = graze * 60;
  s += `<g transform="translate(${hx},${hy.toFixed(1)}) rotate(${ang})"><path d="M-14,-10 Q10,-20 38,-4 Q40,6 30,10 Q4,14 -14,8 Z" fill="#9A7650" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="36" cy="0" r="4" fill="${INK}"/><circle cx="6" cy="-6" r="3.6" fill="${INK}"/>
    <path d="M-10,-12 q-14,-16 -24,-14 q6,12 20,18 Z" fill="#8E6A45" stroke="${INK}" stroke-width="4"/>
    ${o.antlers ? `<path d="M-2,-14 q-6,-40 -24,-60 M-10,-44 q-14,-4 -22,-14 M0,-14 q4,-38 18,-58 M8,-46 q12,-6 18,-18" fill="none" stroke="#6A5034" stroke-width="5" stroke-linecap="round"/>` : ''}</g>`;
  s += leg(legs[2], true) + leg(legs[3], true);
  const k = o.k, f = o.facing || 1;
  return `<g opacity="${(o.alpha ?? 1).toFixed(2)}"><ellipse cx="${o.x.toFixed(1)}" cy="${(o.y + 2 * k).toFixed(1)}" rx="${(100 * k).toFixed(1)}" ry="${(16 * k).toFixed(1)}" fill="url(#aoPool)"/><g transform="translate(${o.x.toFixed(1)},${o.y.toFixed(1)}) scale(${(k * f).toFixed(4)},${k.toFixed(4)})">${s}</g></g>`;
}
function buffalo(o) {
  const t = o.t || 0, by = -120, chew = Math.sin(t * 3) * 2;
  let s = '';
  for (const [x, near] of [[54, false], [-60, false], [44, true], [-70, true]]) s += `<rect x="${x - 11}" y="${by + 10}" width="22" height="${-by - 8}" rx="8" fill="${near ? '#4A4646' : '#363232'}" stroke="${INK}" stroke-width="4"/>`;
  s += `<path d="M-100,${by - 10} Q-96,${by - 62} -20,${by - 62} Q60,${by - 70} 90,${by - 40} Q104,${by + 20} 70,${by + 34} L-80,${by + 34} Q-106,${by + 24} -100,${by - 10} Z" fill="#4A4646" stroke="${INK}" stroke-width="5"/>
    <path d="M-100,${by - 6} q-12,30 -6,60" fill="none" stroke="${INK}" stroke-width="5"/>
    <g transform="translate(110,${by - 6 + chew})"><path d="M-26,-26 Q6,-34 30,-10 Q34,14 18,22 Q-10,26 -26,10 Z" fill="#555050" stroke="${INK}" stroke-width="4.5"/>
      <path d="M-14,-26 Q-60,-50 -56,-12 Q-48,-36 -20,-20 M6,-30 Q50,-60 60,-20 Q44,-40 14,-24" fill="#D8CCB4" stroke="${INK}" stroke-width="4"/><circle cx="8" cy="-10" r="4" fill="#111"/><ellipse cx="24" cy="12" rx="5" ry="3" fill="#222"/></g>`;
  const k = o.k, f = o.facing || 1;
  return `<g opacity="${(o.alpha ?? 1).toFixed(2)}"><ellipse cx="${o.x.toFixed(1)}" cy="${(o.y + 2 * k).toFixed(1)}" rx="${(130 * k).toFixed(1)}" ry="${(18 * k).toFixed(1)}" fill="url(#aoPool)"/><g transform="translate(${o.x.toFixed(1)},${o.y.toFixed(1)}) scale(${(k * f).toFixed(4)},${k.toFixed(4)})">${s}</g></g>`;
}
const animal = (C, fn, x, z, mh, o = {}) => { const bb = C.billboard(x * U, (o.y || 0) * U, z * U); if (!bb) return null; const k = mh * 312 * bb.s / 230 * 1.5; return { z: bb.z, svg: fn({ ...o, x: bb.sx, y: bb.sy, k }), sx: bb.sx, sy: bb.sy }; };

/* ---- park rangers: green uniform, a cap, a long forked stick (the dragons respect it) */
const RANGER = {};
function ranger(k) {
  if (RANGER[k]) return RANGER[k];
  const female = k % 2 === 1, [skin, skinS] = [['#B87D52', '#9E6842'], ['#C68E62', '#AC774E']][k % 2];
  const C = { name: 'Ranger', skin, skinS, hair: '#151212', hairHi: '#4a4040', hairStyle: female ? 'wavy' : 'sidepart', lashes: female, blush: '#C9785E', eye: '#1E1612', lips: female ? '#9A3A3A' : '#7A3A2E',
    body: { s: 1.0, Lt: 134, Ln: 90, sw: 66, side: 1.0, hipW: 24, arm: [74, 60], leg: [98, 84], w: { arm: 33, fore: 26, thigh: 43, shin: 39 }, head: [66, 72], waist: 0.95 } };
  const O = { top: { color: '#4E6B3A', shade: '#3E5630', sleeve: 'long', neck: 'collar', buttons: true, pocket: true }, bottom: { type: 'pants', color: '#7A6A48', shade: '#665838', belt: '#3A2A1A' },
    shoes: { type: 'boots', color: '#3A2A1E' }, hat: 'cap', capColor: '#3E5630' };
  return (RANGER[k] = { C, O });
}
function rangers(C, t, list) {
  return list.map(([x, z, o = {}], j) => {
    const bb = C.billboard(x * U, 0, z * U); if (!bb) return null;
    const F = ranger(o.idx ?? j), sc = bb.s * 1.15, ph = j * 1.3, facing = o.facing || 1;
    const pose = M.idleFront(t + ph); pose.arms.r.sh = 24; pose.arms.r.el = 64; pose.arms.r.hand = 'fist';
    const d = { x: bb.sx, y: bb.sy, scale: sc, facing, pose, outfit: F.O, expr: o.expr || 'happy', blink: ((t + ph) % 3.7) < 0.12, t, shadow: false };
    const [wx, wy] = R.where(F.C, d, 'wrist_r');
    const sx0 = wx + facing * 10 * sc, sy0 = wy - 150 * sc, sx1 = wx + facing * 60 * sc, sy1 = bb.sy - 18 * sc;
    const fk = `M${sx1.toFixed(1)},${sy1.toFixed(1)} l${(-facing * 22 * sc).toFixed(1)},${(28 * sc).toFixed(1)} M${sx1.toFixed(1)},${sy1.toFixed(1)} l${(facing * 24 * sc).toFixed(1)},${(26 * sc).toFixed(1)}`;
    const stick = `<path d="M${sx0.toFixed(1)},${sy0.toFixed(1)} L${sx1.toFixed(1)},${sy1.toFixed(1)} ${fk}" fill="none" stroke="${INK}" stroke-width="${(15 * sc).toFixed(1)}" stroke-linecap="round"/><path d="M${sx0.toFixed(1)},${sy0.toFixed(1)} L${sx1.toFixed(1)},${sy1.toFixed(1)} ${fk}" fill="none" stroke="#A07A4A" stroke-width="${(8 * sc).toFixed(1)}" stroke-linecap="round"/>`;
    const svg = `<ellipse cx="${bb.sx.toFixed(1)}" cy="${(bb.sy + 3 * sc).toFixed(1)}" rx="${(85 * sc).toFixed(1)}" ry="${(18 * sc).toFixed(1)}" fill="url(#aoPool)"/>` + R.draw(F.C, d) + stick;
    return { z: bb.z, svg, sx: bb.sx, sy: bb.sy };
  }).filter(Boolean);
}

/* ------------------------------------------------------------------ real photographs: a polaroid card with a slow Ken Burns move */
let CLIPN = 0;
function photo(id, cx, cy, w, a, t, o = {}) {
  if (a <= 0) return ''; const [pw, ph, au, lic] = PH[id], hh = o.h || w * ph / pw, pad = 14, bot = o.title ? 92 : 58, n = ++CLIPN;
  const u = clamp((t - (o.t0 ?? t)) / (o.dur || 6)), z = (o.zoom ?? 1.12) + 0.08 * u, cov = Math.max(w / pw, hh / ph) * z;
  const iw = pw * cov, ih = ph * cov, [fx, fy] = o.focus || [0.5, 0.5], [px, py] = o.pan || [0, 0];
  const ix = -iw * (fx + px * (u - 0.5)) + w / 2, iy = -ih * (fy + py * (u - 0.5)) + hh / 2;
  const cxx = clamp(ix, w - iw, 0), cyy = clamp(iy, hh - ih, 0);
  const s = (o.s || 1) * (0.75 + 0.25 * sm(a)), rot = (o.rot || 0) + (1 - sm(a)) * 8;
  return `<g opacity="${clamp(a * 1.5).toFixed(2)}" transform="translate(${cx.toFixed(1)},${(cy + (1 - sm(a)) * 60).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})" filter="url(#cardsh)">
    <defs><clipPath id="pc${n}"><rect x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh.toFixed(1)}"/></clipPath></defs>
    <rect x="${-w / 2 - pad}" y="${-hh / 2 - pad}" width="${w + 2 * pad}" height="${(hh + pad + bot).toFixed(1)}" rx="6" fill="#FBF8F0"/>
    <g clip-path="url(#pc${n})"><use href="#ph_${id}" transform="translate(${(-w / 2 + cxx).toFixed(1)},${(-hh / 2 + cyy).toFixed(1)}) scale(${cov.toFixed(4)})"/>${o.over ? o.over(w, hh, -w / 2 + cxx, -hh / 2 + cyy, iw, ih) : ''}</g>
    ${o.title ? `<text x="0" y="${(hh / 2 + 44).toFixed(1)}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="34" fill="#1A1A1A" letter-spacing="1">${o.title}</text>` : ''}
    <text x="0" y="${(hh / 2 + bot - 20).toFixed(1)}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="19" fill="#6A6258">Photo: ${au} · ${lic} · Wikimedia Commons</text>
    <g transform="translate(${(-w / 2 + 8).toFixed(1)},${(-hh / 2 - 22).toFixed(1)}) rotate(-6)"><rect x="0" y="0" width="178" height="44" rx="8" fill="#E8402A" stroke="#FFFFFF" stroke-width="3"/>
      <text x="89" y="31" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="24" fill="#FFFFFF" letter-spacing="1">REAL PHOTO</text></g></g>`;
}

/* ---- 2D graphics */
const CARD = (x, y, a, w, h, col, title, inner) => a <= 0 ? '' : `<g opacity="${a.toFixed(2)}" transform="translate(${x},${y}) scale(${(0.85 + 0.15 * sm(a)).toFixed(3)})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28" fill="rgba(16,22,30,.88)" stroke="${col}" stroke-width="5"/>
  ${title ? `<text y="${-h / 2 + 50}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="32" fill="${col}" letter-spacing="2">${title}</text>` : ''}${inner}</g>`;
const TXT = (x, y, s, fs, col = '#FFFFFF', o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${fs}" fill="${col}" ${o}>${s}</text>`;
function badge(x, y, big, sub, a, col = '#FFD23A', o = {}) {
  if (a <= 0) return ''; const s = (o.s || 1) * (0.8 + 0.2 * sm(a)), w = o.w || 640;
  return `<g opacity="${a.toFixed(2)}" transform="translate(${x},${y}) scale(${s.toFixed(3)})"><rect x="${-w / 2}" y="-84" width="${w}" height="${sub ? 196 : 160}" rx="30" fill="rgba(16,22,30,.86)" stroke="${col}" stroke-width="5"/>
    <text y="30" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${o.fs || 92}" fill="#FFFFFF" letter-spacing="3">${big}</text>
    ${sub ? `<text y="88" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${o.fs2 || 30}" fill="${col}" letter-spacing="2">${sub}</text>` : ''}</g>`;
}
// a weighing scale: the dragon against a grown man (both ~70 kg)
function weighCard(x, y, t, a, u) {
  const tilt = 8 * Math.sin(t * 3) * (1 - u);
  const man = `<g transform="translate(150,-6)"><circle cx="0" cy="-92" r="20" fill="#E8B48A" stroke="${INK}" stroke-width="4"/><path d="M-22,-70 h44 v58 h-44 Z" fill="#3F7CC0" stroke="${INK}" stroke-width="4"/><path d="M-18,-12 v40 M18,-12 v40" stroke="#33476B" stroke-width="14" stroke-linecap="round"/></g>`;
  const inner = `<g transform="translate(0,40) rotate(${tilt.toFixed(2)})"><rect x="-250" y="-4" width="500" height="10" rx="5" fill="#D8C8A0"/>
    <g transform="translate(-150,0)">${dragon({ x: 0, y: 0, k: 0.36, t, noShadow: true })}</g>${man}</g>
    <path d="M0,46 l-40,90 h80 Z" fill="#8A7A5A" stroke="${INK}" stroke-width="4"/>
    ${TXT(-150, 176, '≈ 70 KG', 38)}${TXT(150, 176, '≈ 70 KG', 38)}${TXT(0, 176, '=', 44, '#FFD23A')}`;
  return CARD(x, y, a, 640, 430, '#7FE07F', 'AS HEAVY AS A GROWN MAN', inner);
}
// the forked tongue: two tips smell in stereo
function tongueCard(x, y, t, a) {
  const L_ = ramp(t, EP.tTongue, EP.tTongue + 0.4), p = (k, s) => ramp(t, EP.tTongue + 0.4 + k * 0.4, EP.tTongue + 0.7 + k * 0.4);
  const inner = `<path d="M-200,30 Q-60,30 ${(-60 + 120 * L_).toFixed(1)},30" fill="none" stroke="#F2C230" stroke-width="16" stroke-linecap="round"/>
    <path d="M60,30 l90,-50 M60,30 l90,50" fill="none" stroke="#F2C230" stroke-width="14" stroke-linecap="round" opacity="${L_.toFixed(2)}"/>
    <g opacity="${p(0).toFixed(2)}">${TXT(220, -24, 'LEFT', 26, '#7FD0FF')}</g><g opacity="${p(0).toFixed(2)}">${TXT(220, 96, 'RIGHT', 26, '#FF9A6A')}</g>
    ${Array.from({ length: 10 }, (_, k) => { const u = ((t * 0.7 + k * 0.1) % 1); return `<circle cx="${(260 - 180 * u).toFixed(1)}" cy="${(-30 + 14 * Math.sin(k * 3 + t * 4)).toFixed(1)}" r="${(6 + 4 * Math.sin(k)).toFixed(1)}" fill="#C8F0A0" opacity="${((1 - u) * p(1)).toFixed(2)}"/>`; }).join('')}
    <g opacity="${p(1).toFixed(2)}">${TXT(0, 160, 'STRONGER SMELL ON ONE TIP = THAT WAY!', 26)}</g>`;
  return CARD(x, y, a, 660, 400, '#F2C230', 'IT SMELLS IN STEREO', inner);
}
// myth vs fact: germs vs venom, with the jaw and its venom glands
function mythCard(x, y, t, a) {
  const g = ramp(t, EP.tGerm, EP.tGerm + 0.3), x1 = ramp(t, EP.tBut, EP.tBut + 0.3), v = ramp(t, EP.tVen, EP.tVen + 0.4), c = ramp(t, EP.tClot, EP.tClot + 0.4);
  const inner = `<g opacity="${g.toFixed(2)}"><rect x="-300" y="-110" width="280" height="150" rx="18" fill="rgba(255,255,255,.08)"/>${TXT(-160, -66, 'OLD IDEA', 26, '#FF9A6A')}
      ${Array.from({ length: 7 }, (_, k) => `<circle cx="${-250 + k * 30}" cy="${-20 + 12 * Math.sin(k * 2 + t * 3)}" r="11" fill="#8AC850" stroke="${INK}" stroke-width="3"/>`).join('')}${TXT(-160, 26, 'DIRTY GERMS', 28)}
      <path d="M-290,-100 L-30,30 M-30,-100 L-290,30" stroke="#FF3A2A" stroke-width="12" stroke-linecap="round" opacity="${x1.toFixed(2)}"/></g>
    <g opacity="${v.toFixed(2)}"><rect x="20" y="-110" width="280" height="150" rx="18" fill="rgba(255,255,255,.08)"/>${TXT(160, -66, 'SCIENCE 2009', 26, '#7FE07F')}
      <path d="M50,-20 Q120,-60 270,-30 L270,-6 Q150,10 50,0 Z" fill="#857560" stroke="${INK}" stroke-width="4"/><ellipse cx="150" cy="-4" rx="46" ry="10" fill="#B8E040" stroke="${INK}" stroke-width="3"/>
      ${TXT(160, 26, 'VENOM GLANDS', 28, '#B8E040')}</g>
    <g opacity="${c.toFixed(2)}"><rect x="-300" y="64" width="600" height="80" rx="18" fill="#7A1A1A"/>${TXT(0, 116, 'BLOOD CAN\'T CLOT → PREY GETS WEAK', 30)}</g>`;
  return CARD(x, y, a, 660, 360, '#B8E040', '', inner);
}
// one meal = 80 % of its body weight
function mealCard(x, y, t, a, u) {
  const p = Math.round(80 * u), bw = 520;
  const inner = `${TXT(0, -40, p + '%', 110, '#FFD23A')}<rect x="${-bw / 2}" y="10" width="${bw}" height="38" rx="19" fill="rgba(255,255,255,.15)"/><rect x="${-bw / 2}" y="10" width="${(bw * 0.8 * u).toFixed(1)}" height="38" rx="19" fill="#FF8A3A"/>
    ${TXT(0, 100, 'OF ITS BODY WEIGHT IN ONE MEAL', 28)}<g opacity="${ramp(t, EP.tMeal2, EP.tMeal2 + 0.3).toFixed(2)}">${TXT(0, 150, 'LIKE YOU EATING 56 KG OF FOOD!', 26, '#7FD0FF')}</g>`;
  return CARD(x, y, a, 640, 380, '#FF8A3A', 'ONE GIANT MEAL', inner);
}
// virgin birth: an egg cracks open, no dad needed
function eggCard(x, y, t, a) {
  const c = ramp(t, EP.tHatch, EP.tHatch + 0.6), dad = ramp(t, EP.tMale, EP.tMale + 0.3);
  const inner = `<g transform="translate(-140,20)"><ellipse cx="0" cy="0" rx="62" ry="84" fill="#F2ECD8" stroke="${INK}" stroke-width="5"/>
      <path d="M-58,-6 l20,-14 l16,14 l18,-16 l16,14 l18,-14 l26,12" fill="none" stroke="${INK}" stroke-width="5" opacity="${c.toFixed(2)}"/>
      <g opacity="${c.toFixed(2)}" transform="translate(0,${(-30 * c).toFixed(1)})">${dragon({ x: -40, y: 10, k: 0.22, t, baby: true, noShadow: true, tongue: flick(t, 1.1) })}</g></g>
    <g opacity="${dad.toFixed(2)}" transform="translate(150,10)"><circle cx="0" cy="-30" r="56" fill="none" stroke="#FF5A4A" stroke-width="10"/><path d="M-40,-70 L40,10" stroke="#FF5A4A" stroke-width="10"/>${TXT(0, -16, '♂', 64, '#7FD0FF')}${TXT(0, 70, 'NO DAD', 30)}</g>
    ${TXT(0, 170, 'PARTHENOGENESIS · SEEN IN ZOOS', 26, '#FFD23A')}`;
  return CARD(x, y, a, 640, 420, '#FFD23A', 'BABIES WITHOUT A FATHER', inner);
}
// the ancestry timeline: Australia 3.8 million years ago → Flores
function timeCard(x, y, t, a) {
  const u = ramp(t, EP.tFoss, EP.tMil + 0.6), yrs = '3.8';
  const inner = `${TXT(0, -10, yrs + ' MILLION', 72, '#FFFFFF')}${TXT(0, 40, 'YEARS AGO · QUEENSLAND, AUSTRALIA', 26, '#FFD23A')}
    <g transform="translate(-230,96)"><rect x="0" y="-10" width="460" height="20" rx="10" fill="rgba(255,255,255,.15)"/><rect x="0" y="-10" width="${(460 * u).toFixed(1)}" height="20" rx="10" fill="#E8B020"/>
      ${TXT(0, 46, '3.8 M', 22, '#E8B020', 'text-anchor="start"')}${TXT(460, 46, 'TODAY', 22, '#FFFFFF', 'text-anchor="end"')}</g>
    <g transform="translate(250,-80) scale(1.1)"><path d="M-30,10 q10,-30 30,-26 q24,4 30,24 q-10,16 -30,14 q-22,0 -30,-12 Z" fill="#D8CCB0" stroke="${INK}" stroke-width="4"/><path d="M-14,0 h30 M-8,-8 v16 M4,-8 v16" stroke="${INK}" stroke-width="3"/></g>`;
  return CARD(x, y, a, 640, 320, '#E8B020', 'FOSSILS FOUND', inner);
}
// the lineup: the giant lizards that are gone, and the last one left
function lineup(x, y, t, a) {
  const g = k => ramp(t, EP.tLast + k * 0.25, EP.tLast + k * 0.25 + 0.35);
  const inner = `<g opacity="${g(0).toFixed(2)}" transform="translate(-140,0)">${dragon({ x: 0, y: 30, k: 0.5, t, noShadow: true, alpha: 0.35 })}${TXT(0, 80, 'MEGALANIA', 28, '#AAAAAA')}${TXT(0, 112, 'EXTINCT', 24, '#FF6A5A')}</g>
    <g opacity="${g(1).toFixed(2)}" transform="translate(190,0)">${dragon({ x: 0, y: 30, k: 0.36, t, noShadow: true, tongue: flick(t, 1.3) })}${TXT(0, 80, 'KOMODO', 30)}${TXT(0, 112, 'STILL HERE!', 24, '#7FE07F')}</g>`;
  return CARD(x, y, a, 660, 340, '#7FE07F', 'THE LAST GIANT LIZARD', inner);
}
// the facts chip: which of the episode's facts we are on
const FACTS = ['REAL DRAGONS', '5 ISLANDS ONLY', 'BIGGEST LIZARD', 'SUPER SNIFFER', 'VENOM BITE', 'NO DAD NEEDED', '4 MILLION YEARS', 'PROTECT THEM'];
function factChip(t) {
  const i = EP.sceneAt(t); if (t < EP.tChip || t > EP.end.tEnd) return '';
  const a = ramp(t, EP.tChip, EP.tChip + 0.3), flash = 1 + 0.12 * Math.exp(-(t - SC[i][0]) * 6);
  let g = `<g opacity="${a.toFixed(2)}" transform="translate(40,70)"><rect width="490" height="98" rx="22" fill="rgba(16,22,30,.74)" stroke="#FFD23A" stroke-width="3"/>
    <g transform="translate(44,52) scale(0.075)">${dragon({ x: 0, y: 40, k: 1, t, noShadow: true })}</g>
    <text x="96" y="40" font-family="Arial Black, Arial" font-weight="900" font-size="20" fill="#FFD23A" letter-spacing="1">DRAGON FACT ${i + 1}/8</text>
    <text x="96" y="76" font-family="Arial Black, Arial" font-weight="900" font-size="${(28 * flash).toFixed(1)}" fill="#FFFFFF">${FACTS[i]}</text>`;
  for (let k = 0; k < 8; k++) g += `<circle cx="${372 + k * 14}" cy="34" r="5" fill="${k <= i ? '#FFD23A' : 'rgba(255,255,255,.25)'}"/>`;
  return g + '</g>';
}

/* ------------------------------------------------------------------ shots */
const SHOTS = [], SETMAP = [0, 1, 2, 2, 2, 3, 1, 4];
EP.tChip = wordT('s1a', 'and') - 0.2;
// 1. hook: a real photo of a wild dragon, then Jake at the lookout above the bays as a dragon strolls past
SHOTS.push(t => {
  const [s0, s1] = SC[0], la = LN('s1a'), tCut = EP.tChip, tIndo = wordT('s1a', 'indonesia');
  if (t < tCut) {
    const u = clamp(t / tCut), [pw, ph] = PH.p1, cov = H / ph * 1.06 * (1 + 0.05 * u), iw = pw * cov, ix = -lerp(0.18, 0.36, sm(u)) * (iw - W);
    let s = `<use href="#ph_p1" transform="translate(${ix.toFixed(1)},${(-(ph * cov - H) / 2).toFixed(1)}) scale(${cov.toFixed(4)})"/>`;
    s += `<rect width="${W}" height="${H}" fill="url(#vign)"/>`;
    s += pill(540, 340, 'REAL DRAGONS?', { fs: 64, a: ramp(t, 0.3, 0.6), stroke: '#FF3A1A', s: 1 + 0.05 * Math.sin(t * 9) });
    const pop = ramp(t, wordT('s1a', 'dragons'), wordT('s1a', 'dragons') + 0.35), d = { x: 300, y: 1420 + 300 * (1 - sm(pop)), scale: 1.35, facing: 1, pose: GEST.wide(t), outfit: jakeOutfit(t),
      expr: face('jake', t, 'amazed'), blink: blinkAt('jake', t), t, shadow: false };
    if (pop > 0) s += R.draw('jake', d);
    s += `<text x="1050" y="1890" text-anchor="end" font-family="Arial" font-weight="700" font-size="20" fill="#FFFFFF" opacity=".85">Photo: ${PH.p1[2]} · ${PH.p1[3]} · Wikimedia Commons</text>`;
    s += `<g transform="translate(40,60) rotate(-4)"><rect width="210" height="54" rx="10" fill="#E8402A" stroke="#FFFFFF" stroke-width="4"/><text x="105" y="38" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="30" fill="#FFFFFF">REAL PHOTO</text></g>`;
    return { cam: { ...K(t, 0, 1.5, -3, 0, 7, 980), near: 0.3, far: 60000 }, svg: s, photoFull: true };
  }
  const cam = { ...W3.keyCam([K(tCut, -0.5, 1.7, -2.6, 2, 3.5, 980), K(s1, -0.8, 1.8, -3.6, 3, 3.5, 940)], t), near: 0.3, far: 60000 };
  const C = camU(cam), J = act(t, [[0, 1.4, 2.2]], [[tCut, tIndo - 0.1, GEST.present], [tIndo - 0.1, 99, GEST.wide]]);
  const dx = lerp(-3.4, -0.6, ramp(t, tCut, s1)), dr = kd(C, t, dx, 0, 3.4, 2.6, { ph: walkPh(t, 0.9), w: 1, tongue: flick(t, 1.4), facing: 1, seed: 1 });
  let s = stage(dr ? [dr] : [], jake(C, t, J, { mood: 'excited' }));
  s += pill(540, 420, 'INDONESIA', { fs: 66, a: ramp(t, tIndo - 0.05, tIndo + 0.3), stroke: '#E8402A', s: 1 + 0.05 * Math.sin(t * 9) });
  s += pill(540, 520, 'THE LAST DRAGONS ON EARTH', { fs: 36, a: ramp(t, tIndo + 0.2, tIndo + 0.5), bg: 'rgba(255,255,255,.93)', col: '#1A1A1A', stroke: '#E8402A' });
  return { cam, svg: s };
});
// 2. the map: Indonesia, the pin on Komodo National Park, the five islands one by one
SHOTS.push(t => {
  const [s0, s1] = SC[1], la = LN('s2a'), MP = EP.mp, [kx, kz] = MP.xz(119.65, -8.62), tFive = wordT('s2a', 'five'), tN = MP.tIsl[0];
  const cam = W3.keyCam([K(s0, kx - 10, 110, kz - 90, 4, 52, 950), K(s0 + 1.6, kx - 2, 30, kz - 24, 1, 52, 980), K(tN - 0.4, kx + 0.2, 7.4, kz - 1.6, 0, 78, 1000), K(s1, kx + 0.3, 6.9, kz - 1.4, 0, 79, 1000)], t);
  const C = camU(cam);
  let s = '';
  const q = C.proj(kx * U, 4.6 * U, kz * U), ca = fade(t, MP.tPin[0] + 0.1, tFive - 0.1);
  if (q && ca > 0) s += pill(q.sx, q.sy - 90, 'KOMODO NATIONAL PARK', { fs: 42, a: ca, stroke: '#E8402A' });
  s += photo('p2', 540, 620, 800, fade(t, tFive - 0.15, tN - 0.1), t, { t0: tFive, dur: 2.5, title: 'PADAR ISLAND, KOMODO NATIONAL PARK' });
  s += badge(540, 400, '5 ISLANDS', 'IN THE WHOLE WORLD', fade(t, wordT('s2a', 'world') - 0.2, s1 + 0.5), '#FFD23A', { fs: 92 });
  const names = ['KOMODO', 'RINCA', 'FLORES', 'GILI MOTANG', 'NUSA KODE'], off = [[-60, -30], [40, 40], [60, -60], [40, -90], [50, 60]];
  MP.islands.forEach(([lon, lat], k) => { const [x, z] = MP.xz(lon, lat), p = C.proj(x * U, 0, z * U), a = ramp(t, MP.tIsl[k] - 0.05, MP.tIsl[k] + 0.25); if (!p || a <= 0) return;
    s += pill(p.sx + off[k][0], p.sy + off[k][1], names[k], { fs: 34, a, stroke: '#FFD23A', s: 0.9 + 0.1 * Math.exp(-(t - MP.tIsl[k]) * 6) }); });
  return { cam, svg: s };
});
// 3. the largest lizard: a dragon walks up the trail and stops beside Jake; a 3 m tape, then the scale
SHOTS.push(t => {
  const [s0, s1] = SC[2], la = LN('s3a'), t3 = wordT('s3a', '3'), tHv = wordT('s3a', 'heavy');
  const cam = W3.keyCam([K(s0, 0.6, 1.25, -3.6, -2, 4, 900), K(t3, 0.4, 1.2, -4.2, -2, 4, 900), K(s1, 0.3, 1.25, -4.6, -2, 5, 900)], t);
  const C = camU(cam);
  const stop = la.t0 + 0.6, dx = lerp(-6.5, -1.0, ramp(t, s0, stop)), walking = t < stop;
  const dr = kd(C, t, dx, 0, 2.6, 2.8, { ph: walkPh(t, 0.8), w: walking ? 1 : 0, tongue: flick(t, 1.6, 0.3), facing: 1, seed: 2 });
  const J = act(t, [[0, 1.7, 2.0]], [[la.t0, t3, GEST.point('l', 100)], [t3, tHv, GEST.wide], [tHv, 99, GEST.present]]);
  let s = stage(dr ? [dr] : [], jake(C, t, J, { mood: 'amazed' }));
  // the tape: nose to tail tip, ticking out to 3 m
  if (dr) { const a = fade(t, t3 - 0.2, tHv - 0.1), r = ramp(t, t3 - 0.1, t3 + 0.6);
    if (a > 0 && dr.nose && dr.tail) { const yT = Math.max(dr.nose.sy, dr.tail.sy) + 60, xa = Math.min(dr.tail.sx, dr.nose.sx), xb = Math.max(dr.tail.sx, dr.nose.sx), xm = lerp(xa, xb, r);
      let tk = ''; for (let k = 0; k <= 6; k++) { const xx = lerp(xa, xb, k / 6); if (xx <= xm + 1) tk += `<line x1="${xx.toFixed(1)}" y1="${yT - 14}" x2="${xx.toFixed(1)}" y2="${yT + 14}" stroke="#1A1A1A" stroke-width="4"/>`; }
      s += `<g opacity="${a.toFixed(2)}"><rect x="${xa.toFixed(1)}" y="${yT - 16}" width="${(xm - xa).toFixed(1)}" height="32" rx="6" fill="#FFD23A" stroke="${INK}" stroke-width="4"/>${tk}</g>`;
      s += pill((xa + xb) / 2, yT + 80, `${(3 * r).toFixed(1)} METRES`, { fs: 48, a, stroke: '#FFD23A' }); } }
  s += photo('p11', 540, 500, 700, fade(t, s0 + 0.1, t3 - 0.25), t, { t0: s0, dur: 3, title: 'THE LARGEST LIZARD ON EARTH', focus: [0.45, 0.5] });
  s += weighCard(540, 520, t, fade(t, tHv - 0.1, s1 + 0.3), ramp(t, tHv, tHv + 1));
  return { cam, svg: s };
});
// 4. the forked tongue: low and close to the dragon's head, scent drifting in from far away
SHOTS.push(t => {
  const [s0, s1] = SC[3], la = LN('s4a'), tTo = wordT('s4a', 'tongue'), tKm = wordT('s4a', 'kilometres');
  EP.tTongue = wordT('s4a', 'forked') - 0.1;
  const cam = W3.keyCam([K(s0, -0.4, 0.45, -1.7, 6, -2, 900), K(tTo, -0.3, 0.42, -1.55, 8, -2, 940), K(s1, -0.2, 0.4, -1.45, 10, -2, 960)], t);
  const C = camU(cam);
  const dr = kd(C, t, -0.9, 0, 1.6, 2.7, { w: 0, tongue: Math.max(flick(t, 0.9), t > tTo - 0.1 && t < tTo + 0.7 ? 1 : 0), look: 0.4, facing: 1, seed: 3 });
  const J = act(t, [[0, 2.6, 4.6]], [[la.t0, 99, GEST.shh]]);
  let s = stage(dr ? [dr] : [], jake(C, t, J, { mood: 'curious' }));
  // scent ribbons from the far right: a carcass kilometres away
  const sa = fade(t, tKm - 0.6, s1 + 0.3);
  if (sa > 0) { for (let k = 0; k < 3; k++) { let d = ''; for (let i = 0; i <= 30; i++) { const u = i / 30, x = 1100 - u * 560, y = 980 + k * 40 + 26 * Math.sin(u * 9 + t * 4 + k); d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }
      s += `<path d="${d}" fill="none" stroke="#C8F0A0" stroke-width="8" stroke-linecap="round" stroke-dasharray="20 16" stroke-dashoffset="${(-t * 160).toFixed(0)}" opacity="${(0.8 * sa).toFixed(2)}"/>`; }
    s += pill(860, 900, 'SMELLS FOOD KILOMETRES AWAY', { fs: 28, a: sa, stroke: '#C8F0A0' }); }
  s += photo('p6', 540, 480, 680, fade(t, s0 + 0.1, tTo + 0.6), t, { t0: s0, dur: 3, title: 'THE FORKED TONGUE', focus: [0.5, 0.62] });
  s += tongueCard(540, 470, t, fade(t, tTo + 0.6, tKm - 0.55));
  return { cam, svg: s };
});
// 5. the ambush at the waterhole; germs vs venom; one giant meal
SHOTS.push(t => {
  const [s0, s1] = SC[4], la = LN('s5a'), lb = LN('s5b'), tAm = wordT('s5a', 'ambush'), tBuf = wordT('s5a', 'buffalo'), [wx, wz] = EP.val.hole;
  EP.tGerm = wordT('s5a', 'people') - 0.1; EP.tBut = wordT('s5a', 'but'); EP.tVen = wordT('s5a', 'venom') - 0.1; EP.tClot = wordT('s5a', 'stops') - 0.1; EP.tMeal2 = wordT('s5b', 'body') + 0.3;
  const atCard = t >= EP.tGerm - 0.2;
  const cam = !atCard ? W3.keyCam([K(s0, 2.4, 1.6, 8.0, 12, 5, 900), K(tAm, 2.8, 1.6, 9.2, 14, 5, 940), K(EP.tGerm - 0.2, 3.2, 1.6, 9.8, 16, 5, 960)], t)
    : W3.keyCam([K(EP.tGerm - 0.2, 0.4, 1.45, -1.4, 2, 4, 900), K(s1, 0.3, 1.45, -1.8, 2, 4, 900)], t);
  const C = camU(cam);
  const items = [];
  // deer drinking, then bolting when the dragon bursts out of the grass
  const bolt = ramp(t, tAm + 0.15, tAm + 0.4), dX = wx - 1.2 + 9 * ramp(t, tAm + 0.15, tAm + 2.4), dZ = wz - 2.2 + 3 * ramp(t, tAm + 0.15, tAm + 2.4);
  const dd = animal(C, deer, dX, dZ, 1.0, { t, graze: 1 - bolt, run: bolt, ph: walkPh(t, 2.2), facing: 1, antlers: true }); if (dd && dX < wx + 8) items.push(dd);
  const d2 = animal(C, deer, wx + 2.4, wz + 1.4, 0.9, { t, graze: 1 - ramp(t, tAm + 0.3, tAm + 0.5), run: ramp(t, tAm + 0.3, tAm + 0.5), ph: walkPh(t, 2.2) + 1, facing: 1 }); if (d2) { d2.svg = d2.svg; items.push(d2); }
  const bf = animal(C, buffalo, wx + 4.6, wz + 5.5, 1.5, { t, facing: -1, alpha: ramp(t, tBuf - 0.6, tBuf - 0.2) }); if (bf) items.push(bf);
  // the dragon: hidden low in the grass, then a lunge toward the waterhole
  const lu = ramp(t, tAm - 0.05, tAm + 0.25), back = ramp(t, tAm + 0.7, tAm + 1.6);
  const drX = lerp(wx - 5.6, wx - 2.6, lu) - back * 0.6, drZ = wz - 3.6;
  const dr = kd(C, t, drX, 0, drZ, 2.7, { ph: walkPh(t, 1.6), w: lu * (1 - back), lunge: lu * (1 - back), jaw: fade(t, tAm, tAm + 0.9, 0.15), tongue: flick(t, 1.3), facing: 1, seed: 4 });
  if (dr) items.push(dr);
  if (atCard) { KD3.length = 0; const dc = kd(C, t, -0.9, 0, 3.9, 2.6, { w: 0, jaw: 0.25 + 0.2 * Math.sin(t * 2), tongue: flick(t, 1.5), facing: 1, seed: 5 }); items.length = 0; if (dc) items.push(dc); }
  const J = atCard ? act(t, [[0, 1.5, 2.4]], [[EP.tGerm, EP.tVen, GEST.shrug], [EP.tVen, lb.t0, GEST.point('l', 95)], [lb.t0, 99, GEST.wide]]) : { x: 99, z: 99 };
  let s = stage(items, atCard ? jake(C, t, J, { mood: 'excited' }) : null);
  if (!atCard) { s += pill(540, 400, 'AMBUSH!', { fs: 70, a: fade(t, tAm - 0.05, tAm + 1.1), stroke: '#FF3A1A', s: 1 + 0.06 * Math.sin(t * 12) });
    s += pill(540, 400, 'DEER · WILD PIGS · WATER BUFFALO', { fs: 30, a: fade(t, tAm + 1.1, EP.tGerm - 0.2), stroke: '#FFD23A' });
    s += photo('p5', 540, 560, 640, fade(t, s0 + 0.1, tAm - 0.1), t, { t0: s0, dur: 2, title: 'SHARK-LIKE SERRATED TEETH', focus: [0.3, 0.45] }); }
  s += mythCard(540, 440, t, fade(t, EP.tGerm - 0.1, lb.t0 - 0.05));
  s += mealCard(540, 440, t, fade(t, lb.t0 - 0.05, s1 + 0.3), ramp(t, wordT('s5b', '80') - 0.2, wordT('s5b', '80') + 0.8));
  return { cam, svg: s };
});
// 6. the monsoon forest: a mother at her nest mound; virgin birth; the babies climb up into the trees
SHOTS.push(t => {
  const [s0, s1] = SC[5], la = LN('s6a'), lb = LN('s6b'), [mx, mz] = EP.fo.mound, [tx, tz, tr] = EP.fo.tree;
  EP.tHatch = wordT('s6a', 'hatch') - 0.1; EP.tMale = wordT('s6a', 'without') - 0.1;
  const inTree = t >= lb.t0 - 0.2;
  const cam = !inTree ? W3.keyCam([K(s0, 0.2, 1.4, 1.4, 6, 8, 900), K(s0 + 1.5, 0.4, 1.35, 2.4, 6, 9, 930), K(lb.t0 - 0.2, 0.5, 1.3, 3.0, 6, 9, 940)], t)
    : W3.keyCam([K(lb.t0 - 0.2, -1.0, 1.5, 0.2, -6, -8, 900), K(s1, -1.1, 1.7, 0.6, -6, -15, 900)], t);
  const C = camU(cam);
  const items = [];
  const mom = inTree ? null : kd(C, t, mx - 2.4, 0.05, mz - 1.6, 2.4, { w: 0, tongue: flick(t, 1.8), look: 0.1, facing: 1, seed: 6 }); if (mom) items.push(mom);
  // the hatchling: scampers to the trunk and climbs (drawn rotated up the bark)
  const up = ramp(t, lb.t0 + 0.9, s1), cy = 0.35 + 2.3 * up;
  if (inTree) KD3.push({ x: tx + 0.12, y: cy, z: tz - tr - 0.02, len: 0.75, baby: true, free: true, F: [0, 1, 0], Up: [0, 0, -1], ph: walkPh(t, 2.4), w: up > 0 && up < 1 ? 1 : 0.2, tongue: flick(t, 1.0), seed: 9 });
  const adult2 = inTree ? kd(C, t, tx + 2.6, 0, tz + 2.2, 2.5, { w: 0, look: 1, tongue: flick(t, 1.2, 0.5), facing: -1, seed: 7 }) : null; if (adult2) items.push(adult2);
  const J = act(t, [[0, inTree ? 0.6 : 1.8, inTree ? 3.6 : 5.6]], [[la.t0, EP.tMale, GEST.present], [EP.tMale, lb.t0, GEST.wide], [lb.t0, 99, GEST.up]]);
  let s = stage(items, jake(C, t, J, { mood: inTree ? 'excited' : 'amazed' }));
  if (!inTree) s += callout(C, t, fade(t, s0 + 0.4, la.t0 + 0.2), [mx, 1.0, mz], 540, 430, 'NEST MOUND: EGGS BURIED INSIDE', { stroke: '#FFD23A', fs: 32 });
  s += eggCard(540, 520, t, fade(t, la.t0 - 0.05, lb.t0 - 0.2));
  s += photo('p3', 540, 470, 660, fade(t, lb.t0 - 0.1, lb.t0 + 1.0), t, { t0: lb.t0, dur: 2, title: 'A YOUNG KOMODO, RINCA', focus: [0.55, 0.45] });
  s += pill(540, 400, 'SAFE UP HIGH: ADULTS CAN\'T CLIMB WELL', { fs: 30, a: fade(t, wordT('s6b', 'safe') - 0.1, s1 + 0.3), stroke: '#7FE07F' });
  return { cam, svg: s };
});
// 7. the map again: fossils in Australia, the route to Flores, the last giant lizard
SHOTS.push(t => {
  const [s0, s1] = SC[6], la = LN('s7a'), MP = EP.mp, [ax, az] = MP.xz(150.5, -23.2), [kx, kz] = MP.xz(119.5, -8.6), mx = (ax + kx) / 2, mz = (az + kz) / 2;
  EP.tFoss = wordT('s7a', 'fossils') - 0.1; EP.tMil = wordT('s7a', 'million'); EP.tLast = wordT('s7a', 'last') - 0.2;
  const tToday = wordT('s7a', 'today');
  const cam = W3.keyCam([K(s0, mx, 150, mz - 80, 0, 64, 900), K(la.t0 + 0.8, ax - 6, 70, az - 36, 4, 64, 920), K(tToday - 0.4, mx - 2, 120, mz - 64, 0, 64, 900), K(s1, kx + 4, 46, kz - 24, 0, 62, 940)], t);
  const C = camU(cam);
  let s = '';
  const ra = ramp(t, EP.tMil, tToday - 0.2);
  if (ra > 0) { let d = ''; for (let k = 0; k <= 40; k++) { const u = k / 40 * ra, p = C.proj(lerp(ax, kx, u) * U, (1 + 14 * Math.sin(Math.PI * u)) * U, lerp(az, kz, u) * U); if (p) d += (k ? 'L' : 'M') + p.sx.toFixed(1) + ',' + p.sy.toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="#E8B020" stroke-width="8" stroke-dasharray="18 12" stroke-linecap="round"/>`;
    const p = C.proj(lerp(ax, kx, ra) * U, (1 + 14 * Math.sin(Math.PI * ra)) * U, lerp(az, kz, ra) * U); if (p) s += `<g transform="translate(${p.sx.toFixed(1)},${p.sy.toFixed(1)})">${dragon({ x: 0, y: 14, k: 0.16, t, ph: walkPh(t, 2), w: 1, facing: -1, noShadow: true })}</g>`; }
  const qa = C.proj(ax * U, 4.6 * U, az * U); if (qa) s += pill(qa.sx, qa.sy - 80, 'FOSSILS: QUEENSLAND', { fs: 34, a: fade(t, MP.tPin[1] + 0.1, tToday), stroke: '#E8B020' });
  const qk = C.proj(kx * U, 4.6 * U, kz * U); if (qk) s += pill(qk.sx, qk.sy - 80, 'KOMODO TODAY', { fs: 34, a: fade(t, tToday - 0.2, s1 + 0.3), stroke: '#E8402A' });
  s += timeCard(540, 420, t, fade(t, EP.tFoss - 0.1, tToday - 0.2));
  s += lineup(540, 440, t, fade(t, EP.tLast - 0.1, s1 + 0.3));
  return { cam, svg: s };
});
// 8. sunset at the ranger post (Jake only): a dragon strolls past the huts; 3,000 left; UNESCO; follow; end card
SHOTS.push(t => {
  const [s0, s1] = SC[7], la = LN('s8a'), lb = LN('s8b'), tEnd = EP.end.tEnd, t3k = wordT('s8a', '3000'), tRg = wordT('s8a', 'rangers'), tUn = wordT('s8a', 'unesco'), tF = wordT('s8b', 'follow') - 0.1;
  const cam = W3.keyCam([K(s0, -0.2, 1.4, -1.2, 2, 3, 960), K(tRg, -0.4, 1.4, -1.6, 0, 3, 960), K(tEnd, -0.3, 1.45, -1.2, 0, 3, 1000), K(s1, -0.4, 2.0, -4.0, 0, 4, 920)], t);
  const C = camU(cam);
  const items = rangers(C, t, [[2.3, 3.4, { idx: 0, facing: -1 }], [3.6, 5.4, { idx: 1, facing: -1 }]]);   // silent extras: Jake is the only narrator
  const dr = kd(C, t, lerp(-5.2, -1.5, ramp(t, s0, s1)), 0, 4.6, 2.6, { ph: walkPh(t, 0.7), w: 1, tongue: flick(t, 1.6), facing: 1, seed: 8 }); if (dr) items.push(dr);
  const J = act(t, [[0, 0.5, 2.0]], [[la.t0, tRg, GEST.present], [tRg, tUn, GEST.point('l', 95)], [tUn, tF, GEST.thumbs], [tF, 99, GEST.point('r', 95)]]);
  let s = stage(items, jake(C, t, J, { mood: 'excited' }));
  const n = Math.round(3000 * ramp(t, t3k - 0.3, t3k + 0.5) / 10) * 10;
  s += badge(540, 400, `≈ ${n.toLocaleString('en-US')}`, 'LEFT IN THE WILD · ENDANGERED', fade(t, t3k - 0.3, tRg - 0.1), '#FF6A5A', { fs: 100 });
  s += photo('p10', 540, 470, 660, fade(t, tRg - 0.1, tUn - 0.15), t, { t0: tRg, dur: 2.4, title: 'A DRAGON NAPS BY A RANGER HUT', focus: [0.45, 0.55] });
  s += badge(540, 400, 'UNESCO', 'WORLD HERITAGE SITE · SINCE 1991', fade(t, tUn - 0.15, tEnd), '#4ADE80', { fs: 84 });
  s += pill(540, 1180, 'NEVER GET CLOSE: STAY WITH A RANGER!', { fs: 30, a: fade(t, tRg + 0.3, tUn - 0.1), stroke: '#FFD23A' });
  if (t > tEnd) {
    const u = ramp(t, tEnd, tEnd + 0.5);
    s += `<rect width="${W}" height="${H}" fill="#0E0A14" opacity="${(0.72 * u).toFixed(2)}"/><g opacity="${u.toFixed(2)}" transform="translate(540,${(860 - 30 * (1 - u)).toFixed(1)})">
      <text text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="104" fill="#FFD23A" stroke="${INK}" stroke-width="16" paint-order="stroke" letter-spacing="4">LIFETOON</text>
      <text y="112" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="104" fill="#FFFFFF" stroke="${INK}" stroke-width="16" paint-order="stroke" letter-spacing="4">DAILY</text>
      <text y="210" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="54" fill="#FFFFFF" stroke="${INK}" stroke-width="10" paint-order="stroke" letter-spacing="6">THE WORLD, ANIMATED!</text></g>`;
  }
  return { cam, svg: s };
});

/* ------------------------------------------------------------------ word-by-word captions + main */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function subtitles(t) {
  const c = (TL.subLang === 'id' && TL.subs_id ? TL.subs_id : TL.subs).find(s => t >= s.t0 - 0.05 && t < s.t1 + 0.12); if (!c) return '';
  const n = c.lines.length, y0 = 1560 - (n - 1) * 66;
  let g = '';
  c.lines.forEach((ln, i) => {
    let active = -1; ln.forEach(([w, hl, tt], k) => { if (t >= tt - 0.03) active = k; });
    let lift = 0;
    const sp = ln.map(([w, hl, tt], k) => {
      const on = t >= tt - 0.03, pop = k === active ? Math.exp(-Math.max(0, t - tt) * 12) : 0, dy = -12 * pop + lift; lift = 12 * pop;
      return `<tspan fill="${hl ? '#FFD23A' : '#FFFFFF'}" fill-opacity="${on ? 1 : 0}" stroke-opacity="${on ? 1 : 0}" dy="${dy.toFixed(2)}">${(k ? ' ' : '') + esc(w)}</tspan>`;
    }).join('');
    g += `<text x="540" y="${y0 + i * 70}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="54" stroke="#111" stroke-width="11" stroke-linejoin="round" paint-order="stroke">${sp}</text>`;
  });
  return `<g filter="url(#subsh)">${g}</g>`;
}
window.EXTRA_DEFS = `<filter id="subsh" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".55"/></filter>
<filter id="cardsh" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".45"/></filter>
<filter id="glowf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="aoPool"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".6" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
<pattern id="kdScale" width="16" height="12" patternUnits="userSpaceOnUse"><path d="M0,12 q8,-10 16,0" fill="none" stroke="#2B2118" stroke-width="2" opacity=".55"/><circle cx="8" cy="3" r="1.6" fill="#D8C8A0" opacity=".5"/></pattern>
<pattern id="kdBand" width="44" height="200" patternUnits="userSpaceOnUse"><rect x="0" y="0" width="18" height="200" fill="#E0C24A"/><circle cx="30" cy="40" r="3" fill="#2B2118"/><circle cx="34" cy="110" r="3" fill="#2B2118"/><circle cx="8" cy="160" r="3" fill="#2B2118"/></pattern>
${Object.entries(PH).map(([k, [w, h]]) => `<image id="ph_${k}" href="${PHDIR}/${k}.jpg" width="${w}" height="${h}" preserveAspectRatio="none"/>`).join('')}`;
window.SHOT = function (t) {
  const i = EP.sceneAt(t); CLIPN = 0; KD3 = [];
  D.begin(); EP.shadowOp = 0.26;
  const s = SHOTS[i](t);
  let svg = D.defs() + s.svg + (s.photoFull ? '' : `<rect width="${W}" height="${H}" fill="url(#vign)"/>`);
  const since = t - SC[i][0]; if (i > 0 && since < 0.12) svg += `<rect width="${W}" height="${H}" fill="#F4FAFF" opacity="${(0.55 * (1 - since / 0.12)).toFixed(2)}"/>`;
  { const tc = EP.tChip, d = t - tc; if (d > -0.12 && d < 0.12) svg += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${(0.6 * (1 - Math.abs(d) / 0.12)).toFixed(2)}"/>`; }
  svg += factChip(t);
  if (t < 0.3) svg += `<rect width="${W}" height="${H}" fill="#000" opacity="${(1 - t / 0.3).toFixed(2)}"/>`;
  if (t > TL.duration - 0.4) svg += `<rect width="${W}" height="${H}" fill="#000" opacity="${clamp((t - TL.duration + 0.4) / 0.4).toFixed(2)}"/>`;
  if (!window.NO_SUBS) svg += subtitles(t);
  return { i: SETMAP[i], cam: s.cam, svg, t, s, kd: KD3 };
};
})();
