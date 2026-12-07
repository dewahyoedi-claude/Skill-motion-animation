/* Action montage (3D, v2): 12 s, 9:16, eight fast shots. Shows the new human moves (kick, flip, handshake,
 * push-ups, sitting on the floor, squat, jab, 3D spin, group cheer) in a perspective world: a moving camera,
 * a tiled floor, depth-sorted props and characters, impact flashes, screen shake, speed lines and wipe cuts.
 *
 *   Render:  node ../scripts/render.js action_montage_scene.js out.mp4 [--audio sound.wav]
 *   Preview: node ../scripts/render.js action_montage_scene.js --preview 0.6,2.2,3.8,5.2,6.7,8.2,9.8,11.4 --outdir preview/montage
 *
 * Rules of this template: every shot is a pure function of time; characters are billboards (flat rig drawings
 * placed in 3D, scaled by distance); a shot cut is always covered by a wipe so the eye sees a deliberate edit.
 */
const R = window.ToonRig, M = R.MOVES, P = window.Props, W3 = window.World3D;
window.DURATION = 12;
const W = 1080, H = 1920, CX = 540, CY = 960, F = 880;
const lerp = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u);
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const INK = '#2B2118';

/* ---------- world dressing: fixed layout, built once, deterministic */
const RND = P.rng(11), PROPS = [];
const KINDS = ['round', 'pine', 'palm', 'tall', 'round', 'palm'];
for (let i = 0; i < 16; i++) PROPS.push({ type: 'tree', kind: KINDS[i % KINDS.length], k: RND(), z: 900 + RND() * 1500, x: (i % 2 ? 1 : -1) * (380 + RND() * 1300) });
for (let i = 0; i < 10; i++) PROPS.push({ type: i % 3 ? 'bush' : 'flowers', k: RND(), z: 350 + RND() * 500, x: (RND() - 0.5) * 1800 });
for (let i = 0; i < 6; i++) PROPS.push({ type: 'lamp', k: RND(), z: 700 + RND() * 400, x: (i % 2 ? 1 : -1) * (560 + RND() * 300) });
PROPS.push({ type: 'bench', k: 0.5, z: 750, x: -560 }, { type: 'fence', k: 0.5, z: 880, x: 620 });
const NEAR = ['grass', 'mushroom', 'rock', 'flowers', 'grass', 'bush', 'rock', 'mushroom'];
for (let i = 0; i < 18; i++) PROPS.push({ type: NEAR[i % NEAR.length], k: RND(), near: true, z: -240 - RND() * 480, x: (RND() - 0.5) * 1700 }); // foreground dressing (hidden in close-ups)

function propSVG(p, bb) {
  const s = bb.s;
  switch (p.type) {
    case 'tree': return P.tree(bb.sx, bb.sy, s * 0.9 * (0.8 + 0.4 * p.k), p.kind, p.k > 0.5 ? 'green' : 'sage');
    case 'bush': return P.bush(bb.sx, bb.sy, s * (0.9 + 0.4 * p.k));
    case 'flowers': return P.flowers(bb.sx, bb.sy, s);
    case 'lamp': return P.lamp(bb.sx, bb.sy, s * 0.9);
    case 'bench': return P.bench(bb.sx, bb.sy, s);
    case 'fence': return P.fence(bb.sx, bb.sy, s, 6, 70);
    case 'grass': return P.grass(bb.sx, bb.sy, s * 1.1);
    case 'mushroom': return P.mushroom(bb.sx, bb.sy, s * 1.1);
    case 'rock': return P.rock(bb.sx, bb.sy, s * (0.8 + 0.5 * p.k));
  }
  return '';
}
function sky(t) {
  let birds = '';
  for (let i = 0; i < 3; i++) birds += P.bird(260 + i * 90, 300 + i * 34, 1.1, t * 10 + i * 1.7);
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ECBE3"/><stop offset="1" stop-color="#FBF4E4"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="820" cy="360" r="120" fill="#FFE7A8" opacity=".95"/>
  ${P.cloud(230, 470, 1.1)}${P.cloud(790, 640, 0.8)}${birds}`;
}

/* ---------- camera, placement and hits */
function camAt(sh, lt) {
  const u = ease(clamp(lt / sh.dur)), p = {};
  for (const k of Object.keys(sh.c0)) p[k] = lerp(sh.c0[k], sh.c1[k], u);
  return W3.camera({ ...p, cx: CX, cy: CY });
}
function place(a, cam) { // character in 3D -> draw options in screen space (feet on the floor at z)
  const bb = cam.billboard(a.x, 0, a.z); if (!bb) return null;
  return { who: a.who, x: bb.sx, y: bb.sy, scale: a.scale * bb.s, facing: a.facing || 1, pose: a.pose,
    outfit: a.outfit, expr: a.expr || 'happy', blink: false, t: a.lt || 0, z: bb.z };
}
function hitAt(lt, cam, a, tHit, joint, poseFn, sz = 1.2) { // impact flash + shake at a joint on the hit frame
  const o = place({ ...a, pose: poseFn(tHit) }, cam); if (!o) return { svg: '', shake: [0, 0] };
  const [hx, hy] = R.where(o.who, o, joint), age = lt - tHit;
  return { svg: P.Fx.impact(age, hx, hy, sz * o.scale), shake: age > 0 ? P.Fx.shake(age, 14 * sz, 26, 3.4) : [0, 0] };
}
const NONE = { svg: '', shake: [0, 0] };

/* ---------- shots: cam0 -> cam1 over dur seconds; actors(lt) gives the poses for local time lt */
const SHOTS = [
  { t0: 0.0, dur: 1.5, c0: { x: -60, y: 150, z: -1000, yaw: -6, pitch: 1, f: F }, c1: { x: 40, y: 190, z: -930, yaw: 6, pitch: -1, f: F },
    actors: lt => [{ who: 'jake', x: 0, z: 0, scale: 1.5, outfit: 'jake_explorer', expr: 'determined', pose: M.kick(Math.min(lt, 1.0), 1.0) }],
    fx: (lt, cam, A) => hitAt(lt, cam, A[0], 0.46, 'ankle_f', p => M.kick(p, 1.0), 1.4) },

  { t0: 1.5, dur: 1.5, noNear: true, c0: { x: 0, y: 260, z: -1050, yaw: -10, pitch: 6, f: F }, c1: { x: 0, y: 250, z: -1000, yaw: 10, pitch: 4, f: F },
    actors: lt => [{ who: 'emma', x: 0, z: 0, scale: 1.5, outfit: 'emma_explorer', expr: 'happy', pose: M.flip(Math.min(lt, 1.25), 1.25) }],
    fx: (lt, cam, A) => {
      const o = place(A[0], cam);
      return { svg: o ? P.Fx.dust(lt - 1.22, o.x, o.y, o.scale * 1.1) : '', shake: lt > 1.22 ? P.Fx.shake(lt - 1.22, 10, 24, 4) : [0, 0] };
    } },

  { t0: 3.0, dur: 1.6, c0: { x: 0, y: 200, z: -1050, yaw: 0, pitch: 2, f: F }, c1: { x: 0, y: 200, z: -980, yaw: 0, pitch: 0, f: F },
    actors: lt => [
      { who: 'jake', x: -230, z: 0, scale: 1.25, outfit: 'jake_casual', expr: 'happy', pose: M.handshake(lt) },
      { who: 'budi', x: 230, z: 0, scale: 1.25, facing: -1, outfit: 'budi_batik', expr: 'laugh', pose: M.handshake(lt + 0.3) }],
    fx: () => NONE },

  { t0: 4.6, dur: 1.5, c0: { x: 0, y: 820, z: -1100, yaw: 0, pitch: 24, f: F }, c1: { x: 0, y: 720, z: -1000, yaw: 0, pitch: 18, f: F },
    actors: lt => [{ who: 'kwame', x: 0, z: 0, scale: 1.4, outfit: 'kwame_casual', expr: 'determined', pose: M.pushUp(lt, 1.3) }],
    fx: () => NONE },

  { t0: 6.1, dur: 1.5, noNear: true, c0: { x: -40, y: 200, z: -1100, yaw: -10, pitch: 4, f: F }, c1: { x: 40, y: 190, z: -960, yaw: 10, pitch: 0, f: F },
    actors: lt => [
      { who: 'emma', x: -190, z: 0, scale: 1.4, outfit: 'emma_dress', expr: 'curious', pose: M.sitFloorCross(lt) },
      { who: 'budi', x: 190, z: 0, scale: 1.4, facing: -1, outfit: 'budi_batik', expr: 'happy', pose: M.squat(lt, 1.6) }],
    fx: () => NONE },

  { t0: 7.6, dur: 1.5, noNear: true, c0: { x: -20, y: 200, z: -1000, yaw: 0, pitch: 0, f: 1150 }, c1: { x: 20, y: 210, z: -960, yaw: 0, pitch: 0, f: 1150 },
    actors: lt => [{ who: 'kwame', x: 0, z: 0, scale: 1.0, outfit: 'kwame_print', expr: 'angry', pose: M.punch(lt % 0.9, 0.8) }],
    fx: (lt, cam, A) => {
      const lc = lt % 0.9, h = hitAt(lc, cam, A[0], 0.4, 'wrist_f', p => M.punch(p, 0.8), 1.2);
      return { svg: h.svg + P.Fx.speedLines(lt, CX, 760, 22, 5, 360, 1100, INK), shake: h.shake };
    } },

  { t0: 9.1, dur: 1.5, c0: { x: -500, y: 220, z: -866, yaw: 30, pitch: 2, f: F }, c1: { x: 500, y: 220, z: -866, yaw: -30, pitch: 2, f: F },
    actors: lt => [{ who: 'emma', x: 0, z: 0, scale: 1.6, outfit: 'emma_dress', expr: 'laugh', pose: M.spinFront(lt, 1.2) }],
    fx: () => NONE },

  { t0: 10.6, dur: 1.4, c0: { x: 0, y: 250, z: -1200, yaw: 0, pitch: -2, f: F }, c1: { x: 0, y: 330, z: -1400, yaw: 0, pitch: -4, f: F },
    actors: lt => [
      { who: 'jake', x: -390, z: 0, scale: 1.2, outfit: 'jake_casual', expr: 'laugh', pose: M.cheer(lt, 0.9) },
      { who: 'budi', x: -130, z: 0, scale: 1.2, outfit: 'budi_batik', expr: 'laugh', pose: M.cheer(lt + 0.2, 0.9) },
      { who: 'emma', x: 130, z: 0, scale: 1.2, outfit: 'emma_dress', expr: 'laugh', pose: M.cheer(lt + 0.4, 0.9) },
      { who: 'kwame', x: 390, z: 0, scale: 1.2, outfit: 'kwame_print', expr: 'laugh', pose: M.cheer(lt + 0.1, 0.9) }],
    fx: () => NONE }
];

window.frame = function (t) {
  const sh = SHOTS.find(s => t >= s.t0 && t < s.t0 + s.dur) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.t0, cam = camAt(sh, lt);
  const A = sh.actors(lt).map(a => ({ ...a, lt }));
  const fx = sh.fx(lt, cam, A);

  const items = [];
  for (const p of PROPS) {
    if (p.near && sh.noNear) continue;
    const bb = cam.billboard(p.x, 0, p.z); if (bb) items.push({ z: bb.z, svg: propSVG(p, bb) });
  }
  for (const a of A) { const o = place(a, cam); if (o) items.push({ z: o.z, svg: R.draw(o.who, o) }); }
  items.sort((a, b) => b.z - a.z); // far to near: the depth order of the whole world

  let g = sky(t) + `<g transform="translate(${fx.shake[0].toFixed(1)},${fx.shake[1].toFixed(1)})">`
    + cam.floor(-2400, 2400, -1400, 3600, 200, '#BFDC93', '#AED185')
    + items.map(i => i.svg).join('') + '</g>' + fx.svg;

  for (const s of SHOTS.slice(0, -1)) g += P.Fx.wipe(t, s.t0 + s.dur - 0.2, 0.4, INK); // every cut is a wipe
  if (t < 0.25) g += `<rect width="${W}" height="${H}" fill="${INK}" opacity="${(1 - t / 0.25).toFixed(2)}"/>`;
  if (t > 11.2) g += `<rect width="${W}" height="${H}" fill="${INK}" opacity="${clamp((t - 11.2) / 0.8).toFixed(2)}"/>`;
  document.getElementById('root').innerHTML = g;
};
