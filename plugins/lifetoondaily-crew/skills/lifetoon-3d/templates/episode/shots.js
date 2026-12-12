/* Buried cities v3 (realistic sets): cameras, the 2D crew overlay, subtitles and screen-space weather.
 * The 3D sets live in sets3d.js (three.js PBR); both read the same metres and timing from window.EP, so the crew's feet land
 * on the rendered ground. Camera keys are in METRES (World3D conventions: z forward, + pitch looks down, f in px).
 */
(function () {
const R = window.ToonRig, M = R.MOVES, W3 = window.World3D, D = window.Depth, TL = window.TL;
window.DURATION = TL.duration;
const U = 400;                                  // overlay world units per metre (the crew are ~1.8 m tall)
const W = 1080, H = 1920, CX = 540, CY = 960, INK = '#2B2118';
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const ramp = (t, a, b) => sm((t - a) / (b - a));
const K = (t, x, y, z, yaw, pitch, f = 1000, roll = 0) => ({ t, x, y, z, yaw, pitch, f, roll });
const SC = TL.scenes, LN = id => TL.lines.find(l => l.id === id);
const camU = p => W3.camera({ ...p, x: p.x * U, y: p.y * U, z: p.z * U, cx: CX, cy: CY });

/* ------------------------------------------------------------------ shared layout + timing (read by sets3d.js too) */
const EP = window.EP = { U, clamp, sm, lerp, ramp, LN, SC };
// scene 1 / 8: city
EP.city = { ROOF: 20, CUT: -16, tDive: LN('s1b').t0 + 1.9 };
// scene 2: river village
EP.vil = {
  hill: (x, z) => 3.6 * Math.exp(-((x + 14) ** 2 / 144 + z ** 2 / 300)) + 16 * sm((z - 60) / 45) + 10 * sm((Math.abs(x - 6) - 42) / 25),
  river: (x) => -1.9 * Math.exp(-((x - 24) ** 2) / 22),
  mask: (x, z) => clamp(1 - Math.hypot((x - 4) / 24, (z - 24) / 22) ** 4),
  sed: t => { const lb = LN('s2b'); return 4.8 * ramp(t, lb.t0 + 1.0, lb.t1 - 0.4); },
  flood: t => { const lb = LN('s2b'); return 2.6 * Math.sin(Math.PI * clamp((t - lb.t0 + 0.1) / 2.6)); },
  regrow: t => { const lb = LN('s2b'); return ramp(t, lb.t1 - 1.6, lb.t1); },
  storm: t => { const lb = LN('s2b'), a = lb.t0 - 0.2, b = lb.t0 + 2.2; return clamp(Math.min((t - a) / 0.4, (b + 0.6 - t) / 0.6)); },
  day: t => { const lb = LN('s2b'); return t > lb.t0 + 2.2 ? 0.5 + 0.5 * Math.cos((t - lb.t0 - 2.2) * 5.5) : 1; },
};
EP.vil.ground = (x, z) => EP.vil.hill(x, z) + EP.vil.river(x) + 0.25 * Math.sin(x * 0.31 + z * 0.17) * Math.cos(z * 0.23);
// scene 3: Pompeii
{ const lb = LN('s3b'), e0 = lb.t0 + 0.15; EP.pom = { e0, tRuin: lb.t1 - 1.0, ash: t => 4.6 * ramp(t, e0 + 0.9, e0 + 2.6), dark: t => ramp(t, e0 + 0.4, e0 + 1.8), u: t => clamp((t - e0) / 2.2) }; }
// scene 4: museum diorama (layers rise after each generation)
{ const lb = LN('s4b'), gt = [lb.t0 + 0.3, lb.t0 + 1.3, lb.t0 + 2.3];
  EP.mus = { gt, base: 0.8, L0: 1.35, LH: 0.5, top: t => 1.35 + 0.5 * (ramp(t, gt[0], gt[0] + 0.7) + ramp(t, gt[1], gt[1] + 0.7) + ramp(t, gt[2], gt[2] + 0.7)),
    born: k => k === 0 ? -1 : gt[k - 1] + 0.4 }; }
// scene 5: desert
{ const lb = LN('s5b');
  const dune = (x, z) => 1.4 * Math.sin(x * 0.07 + z * 0.035) + 0.9 * Math.sin(x * 0.15 - z * 0.07) + 0.35 * Math.sin(x * 0.4 + z * 0.2);
  const site = (x, z) => clamp(1 - Math.hypot(x / 30, (z - 16) / 22) ** 6);
  EP.des = { dune, site,
    sand: t => 13 * ramp(t, lb.t0 + 0.3, lb.t1 - 0.2), front: t => lerp(-40, 55, ramp(t, lb.t0, lb.t1)),
    h: (x, z, t) => Math.max(0, dune(x, z) * (1 - 0.8 * site(x, z)) + 1.2) + EP.des.sand(t) * (0.7 + 0.3 * sm((EP.des.front(t) - x) / 14)) * site(x, z)
      + 22 * sm((z - 55) / 30) + 4.5 * Math.exp(-((x + 13) ** 2 / 70 + (z - 1) ** 2 / 90)) };
}
// scene 6: tomb
EP.tomb = {};
// scene 7: excavation
{ const lb = LN('s7b'), per = (lb.t1 - lb.t0 - 0.4) / 5;
  EP.dig = { FACE: 3.2, FLOOR: -2.6, layers: [[0, -0.35], [-0.35, -0.85], [-0.85, -1.35], [-1.35, -1.8], [-1.8, -4.5]],
    glow: t => { if (t < lb.t0 + 0.2) return null; const k = Math.floor((t - lb.t0 - 0.2) / per); if (k >= 5) return { i: 2, a: 0.6 };
      return { i: k, a: 0.55 + 0.45 * Math.sin(((t - lb.t0 - 0.2) % per) / per * Math.PI) }; } }; }
// scene 8: glow layer while descending
{ const lb = LN('s8b'); EP.end = { glow: t => t > lb.t0 ? { i: Math.min(4, Math.floor((t - lb.t0) / 0.5)), a: 0.85 } : null, tEnd: lb.t1 + 0.15 }; }

/* ------------------------------------------------------------------ acting: lip-sync, faces, blinks, looks */
function speaking(who, t) { for (const l of TL.lines) if (l.who === who && t >= l.t0 && t < l.t1) return l; return null; }
function vis(l, t) {
  const x = (t - l.t0) * 30, i = Math.floor(x), u = x - i, n = l.v.length - 1;
  const a = l.v[Math.min(i, n)], b = l.v[Math.min(i + 1, n)], g = k => a[k] + (b[k] - a[k]) * u;
  return { open: g(0) * 0.9, wide: g(1), round: g(2), teeth: g(3) };
}
const MOOD = { excited: [-7, 0, -7, 0], curious: [2, 0, -12, -10], surprised: [-13, 0, -13, 0], serious: [3, 7, 3, 7], warm: [-2, 0, -2, 0],
  amazed: [-11, 0, -11, 0], thoughtful: [0, 0, -9, -6], confident: [0, 3, -4, 0] };
const blinkAt = (who, t) => { const ph = who === 'jake' ? 0.4 : 2.1, per = who === 'jake' ? 3.3 : 3.9; return ((t + ph) % per) < 0.13; };
function face(who, t, mood, o = {}) {
  const l = speaking(who, t), br = MOOD[mood] || MOOD.warm, e = { brow: br.slice(), eyes: o.eyes || 'open' };
  if (o.look) { e.eyes = 'look'; e.look = o.look; }
  if (l) { e.mouth = 'vis'; e.vis = vis(l, t); const lift = 4 * e.vis.open; e.brow[0] -= lift; e.brow[2] -= lift; }
  else e.mouth = o.rest || 'smallsmile';
  return e;
}
function body(who, t, o = {}) {
  const l = speaking(who, t);
  if (o.move) return o.move(t);
  if (l) return M.talkFront(t * 1.25 + (who === 'jake' ? 0 : 1.3));
  const p = M.idleFront(t + (who === 'jake' ? 0 : 1.7));
  p.head = (p.head || 0) + 3.5 * Math.sin(t * 5.2) * (o.nod ?? 1);
  return p;
}
// a crew member standing at world point (metres); contact shadow + soft occlusion pool under the feet
function actor(C, who, x, y, z, t, o = {}) {
  const bb = C.billboard(x * U, y * U, z * U); if (!bb) return null;
  const sc = (o.scale || 1.15) * bb.s;
  const jl = speaking(who, t), side = who === 'jake' ? 1 : -1;
  const d = { x: bb.sx, y: bb.sy, scale: sc, facing: o.facing || 1, pose: o.pose || body(who, t, o),
    outfit: who === 'jake' ? 'jake_explorer' : 'kwame_explorer', expr: face(who, t, o.mood || 'warm', jl || o.eyes ? o : { ...o, look: o.look || [side * 7, 1] }),
    blink: blinkAt(who, t), t, shadow: false };
  const svg = R.draw(who, d);
  const k = sc;
  const pool = `<ellipse cx="${bb.sx.toFixed(1)}" cy="${(bb.sy + 3 * k).toFixed(1)}" rx="${(95 * k).toFixed(1)}" ry="${(20 * k).toFixed(1)}" fill="url(#aoPool)"/>`;
  const sh = o.noShadow ? '' : D.charShadow(C, svg, x * U, z * U, 475 * (o.scale || 1.15), bb.sx, bb.sy, 500 * sc, { y: y * U, opacity: o.shOp ?? 0.26 });
  return { z: bb.z, svg, d, under: pool + sh };
}
function cast(C, t, list) {   // list of [who, x, y, z, opts]; draws far-to-near
  const a = list.map(([who, x, y, z, o]) => actor(C, who, x, y, z, t, o || {})).filter(Boolean).sort((p, q) => q.z - p.z);
  return a.map(i => i.under).join('') + a.map(i => i.svg).join('');
}
const pointArm = (side) => tt => { const p = M.talkFront(tt); p.arms[side].sh = 112; p.arms[side].el = 12; p.arms[side].hand = 'point'; return p; };

/* ------------------------------------------------------------------ shots */
const SHOTS = [];
// 1. city rooftop, then a dive under the street
SHOTS.push(t => {
  const [s0, s1] = SC[0], la = LN('s1a'), lb = LN('s1b'), { ROOF, tDive } = EP.city;
  let cam, under = false;
  if (t < la.t0 - 0.15) cam = W3.keyCam([K(0, 16, ROOF + 32, -38, -16, 30, 950), K(la.t0 - 0.15, 5, ROOF + 9, -11, -10, 26, 1000)], t);
  else if (t < lb.t0 - 0.1) cam = W3.keyCam([K(la.t0 - 0.15, 0.05, ROOF + 1.6, -0.6, 0, 4, 1150), K(lb.t0, 0.05, ROOF + 1.58, -0.2, 0, 4, 1180)], t);
  else if (t < tDive) cam = W3.keyCam([K(lb.t0 - 0.1, 0.5, ROOF + 1.8, -0.8, -3, 8, 1050), K(lb.t0 + 0.7, 0.5, ROOF + 2.4, -2.2, -3, 14, 1000), K(lb.t0 + 1.3, 0, ROOF + 7, -15, 0, 30, 950), K(tDive, 0, 4, -17, 0, 24, 950)], t);
  else { under = true; cam = W3.keyCam([K(tDive, -0.4, -3.8, -27.5, 0, 2, 900), K(s1, 0.3, -4.6, -29.0, 0, 1, 880)], t); }
  const C = camU(cam);
  let svg = '';
  if (!under) {
    const jl = speaking('jake', t), kl = speaking('kwame', t);
    svg += cast(C, t, [['jake', -0.75, ROOF, 4, { mood: jl ? 'excited' : 'warm' }], ['kwame', 0.8, ROOF, 4.3, { mood: kl ? 'confident' : 'curious' }]]);
  }
  if (t > tDive - 0.28 && t < tDive + 0.3) { const u = 1 - Math.abs(t - tDive) / 0.3; svg += `<rect width="${W}" height="${H}" fill="#3A2818" opacity="${clamp(u * 1.4).toFixed(2)}"/>` + D.motes(t, { n: 80, x0: 0, x1: W, y0: 0, y1: H, col: '#8A6A48' }); }
  if (under) svg += D.motes(t, { n: 40, x0: 0, x1: W, y0: 0, y1: H, col: '#E8D0A0' });
  return { cam, svg, under };
});
// 2. river village: floods, rivers and soil bury it
SHOTS.push(t => {
  const [s0, s1] = SC[1], lb = LN('s2b'), V = EP.vil;
  let cam;
  if (t < lb.t0 - 0.1) cam = W3.keyCam([K(s0, -13.6, 5.3, -5.6, 8, 6, 1000), K(lb.t0, -13.7, 5.25, -5.1, 8, 6, 1020)], t);
  else cam = W3.keyCam([K(lb.t0 - 0.1, -22, 17, -10, 28, 28, 900), K(s1, -20, 15.5, -8, 26, 27, 920)], t);
  const C = camU(cam);
  const jl = speaking('jake', t), kl = speaking('kwame', t);
  let svg = cast(C, t, [['jake', -15.1, V.ground(-15.1, -1) - 0.02, -1, { mood: jl ? 'curious' : 'amazed' }],
    ['kwame', -13.3, V.ground(-13.3, -0.4) - 0.02, -0.4, { mood: kl ? 'confident' : 'warm', move: kl && t > lb.t0 + 0.8 ? pointArm('r') : null }]]);
  const storm = V.storm(t);
  if (storm > 0.01) svg += `<g opacity="${storm.toFixed(2)}">${D.rain(t, { n: 260, alpha: 0.5 })}</g>`;
  if (storm < 0.2 && t < lb.t0) svg += D.birds(t, { x: 380, y: 420, n: 5, s: 1.0 });
  return { cam, svg };
});
// 3. Pompeii: Vesuvius erupts, ash buries the town; then the excavated ruins
SHOTS.push(t => {
  const [s0, s1] = SC[2], lb = LN('s3b'), P = EP.pom, ruin = t >= P.tRuin;
  let cam;
  if (t < lb.t0 + 0.05) cam = W3.keyCam([K(s0, 0.3, 1.62, -1.9, 0, 3, 1050), K(lb.t0, 0.15, 1.6, -1.5, 0, 3, 1080)], t);
  else if (!ruin) cam = W3.keyCam([K(lb.t0, 0, 1.8, -4, 0, -9, 820), K(P.e0 + 1.0, 0, 2.6, -6.5, 0, -11, 800), K(P.tRuin, 0, 6.5, -10, 0, 2, 780)], t);
  else cam = W3.keyCam([K(P.tRuin, -1.1, 1.62, -1.7, 8, 2, 1000), K(s1, -0.9, 1.64, -1.45, 8, 2, 1040)], t);
  const C = camU(cam);
  let svg = '';
  if (t < lb.t0 + 0.05 || ruin) {
    const jl = speaking('jake', t), kl = speaking('kwame', t);
    svg += cast(C, t, [['jake', -0.8, 0, 2.5, { mood: jl ? 'serious' : 'curious' }], ['kwame', 0.9, 0, 3.0, { mood: kl ? 'serious' : 'warm' }]]);
  }
  if (!ruin) {   // townsfolk running from the eruption
    const flee = ramp(t, P.e0 + 0.5, P.e0 + 2.0);
    let ex = [];
    for (const [x, z, col, dir] of [[-1.6, 9, '#F2EEE4', 1], [1.4, 13, '#B5533C', -1], [-0.9, 17, '#E2B97A', 1], [1.8, 21, '#7A8EAE', -1], [-2.0, 25, '#F2EEE4', 1], [0.6, 29, '#8C6A4A', -1]]) {
      if (t < lb.t0) continue;
      const zz = z - flee * 9, xx = x + dir * flee * 0.8, bb = C.billboard(xx * U, P.ash(t) * U, zz * U); if (!bb || bb.s > 1.2 || P.ash(t) > 1.2) continue;
      ex.push({ z: bb.z, svg: D.extra(bb.sx, bb.sy, bb.s * 1.05, { col, walk: t * (6 + 8 * flee) + x, scared: flee > 0.1, skin: '#D9A27A', belt: '#7A4A2A' }) });
    }
    svg += ex.sort((a, b) => b.z - a.z).map(e => e.svg).join('');
    if (t > P.e0 + 0.6) svg += D.ash(t, { n: 300, alpha: 0.8 * ramp(t, P.e0 + 0.6, P.e0 + 1.2) });
    if (t > P.e0 && t < P.e0 + 0.35) svg += `<rect width="${W}" height="${H}" fill="#FFD08A" opacity="${(0.45 * (1 - (t - P.e0) / 0.35)).toFixed(2)}"/>`;
  } else {
    for (const [x, z] of [[-2.2, 8], [1.6, 12]]) { const bb = C.billboard(x * U, 0, z * U); if (bb) svg = D.extra(bb.sx, bb.sy, bb.s, { col: '#C9B48A', hat: '#E8D8A8', kneel: true, arm: 40 * Math.sin(t * 6 + x), tool: true }) + svg; }
  }
  return { cam, svg, ruin };
});
// 4. museum diorama: cities built on cities
SHOTS.push(t => {
  const [s0, s1] = SC[3], lb = LN('s4b'), Mu = EP.mus;
  const cam = t < lb.t0 - 0.05 ? W3.keyCam([K(s0, 1.5, 1.9, -5.0, 2, 9, 880), K(lb.t0, 1.45, 1.9, -4.7, 2, 9, 900)], t)
    : W3.keyCam([K(lb.t0, 1.3, 1.9, -5.2, 1, 9, 860), K(s1, 1.2, 3.2, -5.6, 1, 21, 860)], t);
  const C = camU(cam);
  const jl = speaking('jake', t), kl = speaking('kwame', t);
  let svg = '';
  // era labels on the cut face, like a museum diorama
  const top = Mu.top(t), lv = k => Mu.L0 + Mu.LH * k, ERA = [['3000 BC', '#A0583A'], ['AD 79', '#B98A52'], ['AD 1200', '#7E5A3E'], ['TODAY', '#4E8A3C']];
  for (let k = 0; k < 4; k++) {
    const show = k < 3 ? top >= lv(k + 1) - 0.05 : t > Mu.born(3); if (!show) continue;
    const yy = k < 3 ? lv(k) + Mu.LH * 0.5 : top + 0.25, p = C.proj(-2.25 * U, yy * U, -0.03 * U), q = C.proj(-1.05 * U, yy * U, -0.03 * U); if (!p || !q) continue;
    const wd = Math.abs(q.sx - p.sx), ht = wd * 0.27, a = k === 3 ? ramp(t, Mu.born(3), Mu.born(3) + 0.3) : 1;
    svg += `<g opacity="${a.toFixed(2)}" transform="translate(${p.sx.toFixed(1)},${(p.sy - ht / 2).toFixed(1)})"><rect width="${wd.toFixed(1)}" height="${ht.toFixed(1)}" rx="${(ht * 0.2).toFixed(1)}" fill="#F4EEDC" stroke="${INK}" stroke-width="2.5"/><rect width="${(ht * 0.5).toFixed(1)}" height="${ht.toFixed(1)}" rx="${(ht * 0.2).toFixed(1)}" fill="${ERA[k][1]}" stroke="${INK}" stroke-width="2.5"/><text x="${(wd * 0.58).toFixed(1)}" y="${(ht * 0.72).toFixed(1)}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${(ht * 0.6).toFixed(1)}" fill="${INK}">${ERA[k][0]}</text></g>`;
  }
  svg += cast(C, t, [['jake', 2.75, 0, -1.1, { mood: jl ? 'surprised' : 'amazed', facing: -1, pose: jl ? M.point(t) : M.idle(t), eyes: 'open' }],
    ['kwame', 3.55, 0, -0.5, { mood: kl ? 'warm' : 'curious' }]]);
  return { cam, svg };
});
// 5. desert: dunes cover a temple
SHOTS.push(t => {
  const [s0, s1] = SC[4], la = LN('s5a'), lb = LN('s5b'), De = EP.des;
  const cam = t < lb.t0 - 0.05 ? W3.keyCam([K(s0, -11.2, De.h(-11.2, -3.4, s0) + 1.75, -3.4, 7, 4, 1000), K(lb.t0, -11.3, De.h(-11.3, -3.0, s0) + 1.72, -3.0, 7, 4, 1030)], t)
    : W3.keyCam([K(lb.t0, -24, 15, -14, 30, 17, 880), K(s1, -19, 19, -16, 24, 22, 880)], t);
  const C = camU(cam);
  const jl = speaking('jake', t), kl = speaking('kwame', t);
  let svg = cast(C, t, [['jake', -12.1, De.h(-12.1, 1, t) - 0.03, 1, { mood: jl ? 'amazed' : 'curious', facing: 1, pose: t > la.t0 + 0.6 && t < lb.t0 + 1.2 ? M.point(t) : null, eyes: 'open' }],
    ['kwame', -10.6, De.h(-10.6, 2.2, t) - 0.03, 2.2, { mood: kl ? 'confident' : 'warm' }]]);
  const wind = ramp(t, la.t1 - 0.2, la.t1 + 0.6);
  svg += D.dust(t, { n: 30, y0: 600, y1: 1500, col: '#FFF2D8' });
  if (wind > 0) svg += `<g opacity="${wind.toFixed(2)}">${D.sandWind(t, { n: 170, y0: 600, y1: 1750, alpha: 0.5 })}</g>`;
  return { cam, svg };
});
// 6. tomb: burials, treasures, sacred objects
SHOTS.push(t => {
  const [s0, s1] = SC[5], lb = LN('s6b');
  const cam = t < lb.t0 - 0.05 ? W3.keyCam([K(s0, -0.25, 1.52, -2.9, 0, 2, 1000), K(lb.t0, -0.2, 1.52, -2.65, 0, 2, 1030)], t)
    : W3.keyCam([K(lb.t0, 0.9, 1.65, -3.4, -8, 3, 900), K(s1, 0.5, 2.25, -2.1, -4, 9, 900)], t);
  const C = camU(cam);
  const jl = speaking('jake', t), kl = speaking('kwame', t);
  const ja = actor(C, 'jake', -1.15, 0, 1.1, t, { mood: jl ? 'curious' : 'amazed', facing: 1, eyes: 'open', pose: (() => { const p = M.idle(t); p.arms.f.sh = 70 + 6 * Math.sin(t * 2); p.arms.f.el = 70; p.head = -8; return p; })() });
  const ka = actor(C, 'kwame', 0.55, 0, 1.3, t, { mood: kl ? 'confident' : 'warm' });
  let svg = '';
  const all = [ja, ka].filter(Boolean).sort((a, b) => b.z - a.z);
  svg += all.map(a => a.under).join('');
  for (const a of all) {
    svg += a.svg;
    if (a === ja) { const [wx, wy] = R.where('jake', ja.d, 'wrist_f'), s = ja.d.scale, vy = wy - 10 * s;
      svg += `<g transform="translate(${wx.toFixed(1)},${vy.toFixed(1)}) scale(${(s * 0.9).toFixed(3)})"><path d="M-22,0 Q-34,-40 -18,-70 L-12,-86 L12,-86 L18,-70 Q34,-40 22,0 Z" fill="#E8B83A" stroke="${INK}" stroke-width="5"/><path d="M-26,-40 L26,-40" stroke="#2E5E8C" stroke-width="8"/><path d="M-12,-74 Q-20,-40 -12,-8" stroke="#FFF0A0" stroke-width="5" fill="none" opacity=".8"/></g>`; }
  }
  svg += D.motes(t, { n: 70, x0: 0, x1: W, y0: 0, y1: 1500, col: '#FFD8A0' });
  return { cam, svg };
});
// 7. excavation: the strata are pages of history
SHOTS.push(t => {
  const [s0, s1] = SC[6], lb = LN('s7b'), G = EP.dig, F = G.FLOOR;
  const cam = t < lb.t0 - 0.05 ? W3.keyCam([K(s0, -0.3, F + 1.6, -3.0, 0, 2, 1000), K(lb.t0, -0.25, F + 1.6, -2.7, 0, 2, 1030)], t)
    : W3.keyCam([K(lb.t0, 0.2, F + 1.65, -2.9, -2, -3, 900), K(s1, 0, F + 2.1, -4.6, 0, -5, 880)], t);
  const C = camU(cam);
  const jl = speaking('jake', t), kl = speaking('kwame', t);
  let svg = '';
  for (const [x, z, c] of [[-2.6, 2.0, '#C9B48A'], [2.4, 1.8, '#B5533C']]) { const bb = C.billboard(x * U, F * U, z * U); if (bb) svg += D.extra(bb.sx, bb.sy, bb.s * 1.05, { col: c, hat: '#E8D8A8', kneel: true, arm: 30 * Math.sin(t * 7 + x), tool: true }); }
  svg += cast(C, t, [['jake', -0.75, F, 0.6, { mood: jl ? 'amazed' : 'curious' }], ['kwame', 0.3, F, 0.8, { mood: 'warm', move: kl && t > lb.t0 + 0.6 ? pointArm('r') : null }]]);
  svg += D.motes(t, { n: 30, x0: 0, x1: W, y0: 200, y1: 1300, col: '#F2E2C0' });
  return { cam, svg };
});
// 8. back to the city: what is under your street?  + end card
SHOTS.push(t => {
  const [s0, s1] = SC[7], lb = LN('s8b'), { CUT } = EP.city, tEnd = EP.end.tEnd;
  const cam = t < lb.t0 - 0.05 ? W3.keyCam([K(s0, 0, 1.6, CUT - 4.6, 0, 3, 1000), K(lb.t0, 0, 1.58, CUT - 4.2, 0, 3, 1020)], t)
    : W3.keyCam([K(lb.t0, 0, 1.4, CUT - 5.2, 0, 5, 920), K(lb.t0 + 1.6, 0, -3.6, CUT - 15, 0, -6, 860), K(s1, 0, -4.2, CUT - 16, 0, -7, 860)], t);
  const C = camU(cam);
  const jl = speaking('jake', t), kl = speaking('kwame', t);
  let svg = cast(C, t, [['jake', -0.75, 0, CUT + 1.6, { mood: jl ? 'excited' : 'warm' }], ['kwame', 0.8, 0, CUT + 1.9, { mood: kl ? 'thoughtful' : 'warm' }]]);
  if (t > tEnd) {
    const u = ramp(t, tEnd, tEnd + 0.5);
    svg += `<rect width="${W}" height="${H}" fill="#0E0A08" opacity="${(0.62 * u).toFixed(2)}"/><g opacity="${u.toFixed(2)}" transform="translate(540,${(860 - 30 * (1 - u)).toFixed(1)})">
      <text text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="104" fill="#FFD23A" stroke="${INK}" stroke-width="16" paint-order="stroke" letter-spacing="4">LIFETOON</text>
      <text y="112" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="104" fill="#FFFFFF" stroke="${INK}" stroke-width="16" paint-order="stroke" letter-spacing="4">DAILY</text>
      <text y="210" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="54" fill="#FFFFFF" stroke="${INK}" stroke-width="10" paint-order="stroke" letter-spacing="6">THE WORLD, ANIMATED!</text></g>`;
  }
  return { cam, svg };
});

/* ------------------------------------------------------------------ subtitles + main */
function subtitles(t) {
  const c = TL.subs.find(s => t >= s.t0 - 0.05 && t < s.t1 + 0.12); if (!c) return '';
  const n = c.lines.length, y0 = 1490 - (n - 1) * 62, pop = 1 + 0.06 * Math.exp(-(t - c.t0) * 16);
  let g = '';
  c.lines.forEach((ln, i) => {
    const sp = ln.map(([w, hl], k) => `<tspan fill="${hl ? '#FFD23A' : '#FFFFFF'}">${(k ? ' ' : '') + w}</tspan>`).join('');
    g += `<text x="540" y="${y0 + i * 66}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="50" stroke="#111" stroke-width="10" stroke-linejoin="round" paint-order="stroke">${sp}</text>`;
  });
  return `<g transform="translate(540,1470) scale(${pop.toFixed(3)}) translate(-540,-1470)" filter="url(#subsh)">${g}</g>`;
}
window.EXTRA_DEFS = `<filter id="subsh" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".55"/></filter>
<radialGradient id="aoPool"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".6" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>`;
window.SHOT = function (t) {
  let i = SC.findIndex(([a, b]) => t >= a && t < b); if (i < 0) i = SC.length - 1;
  D.begin();
  const s = SHOTS[i](t);
  let svg = D.defs() + s.svg + `<rect width="${W}" height="${H}" fill="url(#vign)"/>`;
  // a quick white flash on every cut keeps the energy up and hides the set change
  const since = t - SC[i][0]; if (i > 0 && since < 0.12) svg += `<rect width="${W}" height="${H}" fill="#FFF8E8" opacity="${(0.55 * (1 - since / 0.12)).toFixed(2)}"/>`;
  if (t < 0.3) svg += `<rect width="${W}" height="${H}" fill="#000" opacity="${(1 - t / 0.3).toFixed(2)}"/>`;
  if (t > TL.duration - 0.4) svg += `<rect width="${W}" height="${H}" fill="#000" opacity="${clamp((t - TL.duration + 0.4) / 0.4).toFixed(2)}"/>`;
  if (!window.NO_SUBS) svg += subtitles(t);
  return { i, cam: s.cam, svg, t, s };
};
})();
