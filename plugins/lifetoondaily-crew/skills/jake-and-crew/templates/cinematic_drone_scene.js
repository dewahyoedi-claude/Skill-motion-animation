/* Cinematic drone story (v1.2): 15 s, 9:16. "Kick-off at the village field".
 * Camera language: drone descent from above, low-angle tracking, a Dutch tilt on the kick, a dolly zoom (Vertigo)
 * on the trap, an orbit during the celebration, a close-up high five, and a drone pull-up to the final picture.
 * Sound follows the story: window.STORY holds the cues; cues.js turns them into the sound spec.
 *
 *   Sound:   node ../scripts/cues.js cinematic_drone_scene.js sound.json && python3 ../scripts/soundscape.py sound.json sound.wav
 *   Render:  node ../scripts/render.js cinematic_drone_scene.js out.mp4 --audio sound.wav
 *   Preview: node ../scripts/render.js cinematic_drone_scene.js --preview 1.2,3.5,5.6,6.9,7.6,9.0,11.0,13.0 --outdir preview/drone
 */
const R = window.ToonRig, M = R.MOVES, P = window.Props, W3 = window.World3D;
window.DURATION = 15;
const W = 1080, H = 1920, CX = 540, CY = 960, F = 880;
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const INK = '#2B2118';
const K = (t, x, y, z, yaw, pitch, f = F, roll = 0) => ({ t, x, y, z, yaw, pitch, f, roll });

/* ---------- the story, as data (the sound reads this block too) */
window.STORY = {
  duration: 15, beds: ['field', 'stadium'], fade_in: 0.4, fade_out: 1.0, seed: 7,
  steps: { period: 0.62, ranges: [[2.0, 5.0]], surface: 'grass', pan: -0.2 },
  cues: [
    { t: 0.1, type: 'rotor', dur: 2.6, pan: 0, gain: 0.45 },          // drone takes off over the field
    { t: 2.4, type: 'swish', pan: 0.4, gain: 0.3 },                   // camera drops to ground level
    { t: 5.46, type: 'kick', pan: -0.3, gain: 0.7 },                  // boot meets the ball
    { t: 6.86, type: 'bounce', pan: 0.25, gain: 0.45 },               // ball lands at Emma's feet
    { t: 7.0, type: 'bonk', pan: 0, gain: 0.25 },                     // Dutch tilt snaps level
    { t: 8.0, type: 'cheer', dur: 4.0, pan: 0, gain: 0.45 },          // the crowd cheers the trap
    { t: 8.3, type: 'swish', pan: -0.2, gain: 0.25 },                 // Emma's celebration flip
    { t: 9.52, type: 'land', pan: -0.2, gain: 0.4 },                  // flip lands
    { t: 10.0, type: 'swish', pan: 0, gain: 0.3 },                    // cut to close-up
    { t: 10.62, type: 'clap', pan: 0, gain: 0.35 },                   // high five
    { t: 12.0, type: 'cheer', dur: 3.0, pan: 0, gain: 0.5 },          // final group cheer
    { t: 12.0, type: 'rotor', dur: 3.0, pan: 0, gain: 0.35 }          // drone pulls up for the final picture
  ]
};

/* ---------- world dressing: a field with cones, trees around the edge */
const RND = P.rng(5), PROPS = [];
for (let i = 0; i < 14; i++) PROPS.push({ type: 'tree', kind: ['round', 'palm', 'pine', 'round'][i % 4], k: RND(), z: 1000 + RND() * 1400, x: (i % 2 ? 1 : -1) * (500 + RND() * 1200) });
for (let i = 0; i < 6; i++) PROPS.push({ type: 'bush', k: RND(), z: 500 + RND() * 500, x: (i % 2 ? 1 : -1) * (560 + RND() * 300) });
for (const [x, z] of [[-620, -360], [-260, -420], [260, -420], [620, -360], [-620, 1040], [620, 1040]]) PROPS.push({ type: 'cone', k: 0.5, z, x });
for (let i = 0; i < 12; i++) PROPS.push({ type: i % 2 ? 'grass' : 'flowers', k: RND(), near: true, z: -900 - RND() * 500, x: (RND() - 0.5) * 2400 });

function propSVG(p, bb) {
  const s = bb.s;
  switch (p.type) {
    case 'tree': return P.tree(bb.sx, bb.sy, s * 0.9 * (0.8 + 0.4 * p.k), p.kind, p.k > 0.5 ? 'green' : 'sage');
    case 'bush': return P.bush(bb.sx, bb.sy, s * (0.9 + 0.4 * p.k));
    case 'cone': return P.cone(bb.sx, bb.sy, s * 0.9);
    case 'grass': return P.grass(bb.sx, bb.sy, s * 0.5);
    case 'flowers': return P.flowers(bb.sx, bb.sy, s * 0.5);
  }
  return '';
}
function sky(t) {
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ECBE3"/><stop offset="1" stop-color="#FBF4E4"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="820" cy="360" r="120" fill="#FFE7A8" opacity=".95"/>
  ${P.cloud(230, 470, 1.1)}${P.cloud(790, 640, 0.8)}${P.bird(260, 300, 1.1, t * 10)}${P.bird(350, 336, 1.1, t * 10 + 1.7)}`;
}
function pitchLines(cam) { // white pitch outline on the grass, drawn with the camera's projection
  const c = [[-900, -500], [900, -500], [900, 1200], [-900, 1200]].map(([x, z]) => cam.proj(x, 0, z));
  const mid = [cam.proj(-900, 0, 350), cam.proj(900, 0, 350)];
  if (c.some(p => !p) || mid.some(p => !p)) return '';
  const d = 'M' + c.map(p => p.sx.toFixed(1) + ',' + p.sy.toFixed(1)).join(' L') + ' Z';
  return `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-opacity=".85"/>
  <path d="M${mid[0].sx.toFixed(1)},${mid[0].sy.toFixed(1)} L${mid[1].sx.toFixed(1)},${mid[1].sy.toFixed(1)}" stroke="#FFFFFF" stroke-width="7" stroke-opacity=".85"/>`;
}

/* ---------- camera: one keyframed move per segment (cuts between segments) */
const SEG = [
  { t0: 0, t1: 2.4, keys: [K(0, 0, 1500, -1100, 0, 82), K(2.4, 0, 380, -1000, 0, 22)] },                     // drone descends
  { t0: 2.4, t1: 5.0, noNear: true, keys: [K(2.4, -620, 25, -700, 0, -3), K(5.0, -150, 28, -700, 0, -3)] },                // low-angle track
  { t0: 5.0, t1: 7.0, noNear: true, keys: [K(5.0, -150, 30, -700, 0, -3, 880, 0), K(5.8, -150, 40, -720, 0, -2, 900, 9), K(7.0, -100, 60, -760, 0, 0, 900, 9)] }, // Dutch tilt on the kick
  { t0: 7.0, t1: 8.0, noNear: true, keys: [K(7.0, -100, 60, -760, 0, 0, 669, 9), K(8.0, -100, 120, -1300, 0, 2, 1144, 0)] }, // dolly zoom (Vertigo)
  { t0: 8.0, t1: 10.0, keys: [K(8.0, -260, 150, -966, 15, 6), K(10.0, 260, 150, -966, -15, 6)] },              // orbit the celebration
  { t0: 10.0, t1: 12.0, noNear: true, keys: [K(10.0, -60, 220, -860, 0, 2), K(12.0, -40, 230, -900, 0, 0)] },  // close-up high five
  { t0: 12.0, t1: 15.0, keys: [K(12.0, 0, 250, -1200, 0, -2), K(14.5, 0, 900, -1000, 0, 50), K(15.0, 0, 1500, -900, 0, 78)] } // drone pull-up
];
function camAt(t) {
  const sg = SEG.find(s => t >= s.t0 && t < s.t1) || SEG[SEG.length - 1];
  const p = W3.keyCam(sg.keys, t);
  return { cam: W3.camera({ ...p, cx: CX, cy: CY }), noNear: !!sg.noNear };
}
function place(a, cam) {
  const bb = cam.billboard(a.x, 0, a.z); if (!bb) return null;
  return { who: a.who, x: bb.sx, y: bb.sy, scale: a.scale * bb.s, facing: a.facing || 1, pose: a.pose, outfit: a.outfit, expr: a.expr || 'happy', blink: false, t: a.t || 0, z: bb.z };
}

/* ---------- the story: positions and poses, all functions of global time t */
function actors(t) {
  const L = [];
  // Jake: stands, runs in from the left, kicks, celebrates with a high five, then cheers at the front
  const jx = t < 2 ? -700 : t < 5 ? -700 + 588 * (t - 2) / 3 : -112;
  const jp = t < 2 ? M.idle(t) : t < 5 ? M.run(t - 2) : t < 6 ? M.kick(t - 5, 1.0) : t < 10 ? M.idle(t) : t < 11.1 ? M.highFive(t - 10, 1.1) : t < 12 ? M.idle(t) : null;
  if (jp) L.push({ who: 'jake', x: jx, z: 0, scale: 1.2, outfit: 'jake_explorer', expr: t < 5 ? 'determined' : 'laugh', pose: jp, t });
  else L.push({ who: 'jake', x: -390, z: 0, scale: 1.1, outfit: 'jake_casual', expr: 'laugh', pose: M.cheer(t, 0.9), t });
  // Emma: waits for the pass, traps it, flips in celebration, then cheers at the front
  if (t < 8.3) L.push({ who: 'emma', x: 420, z: 0, scale: 1.2, outfit: 'emma_explorer', expr: t < 7 ? 'curious' : 'happy', pose: M.idle(t), t });
  else if (t < 9.55) L.push({ who: 'emma', x: 420, z: 0, scale: 1.2, outfit: 'emma_explorer', expr: 'laugh', pose: M.flip(t - 8.3, 1.25), t });
  else if (t < 12) L.push({ who: 'emma', x: 420, z: 0, scale: 1.2, outfit: 'emma_explorer', expr: 'laugh', pose: M.idle(t), t });
  else L.push({ who: 'emma', x: 130, z: 0, scale: 1.2, outfit: 'emma_dress', expr: 'laugh', pose: M.cheer(t + 0.3, 0.9), t });
  // Budi and Kwame: watch from the touchline, then cheer
  const cheering = t >= 8;
  const bx = t < 12 ? -330 : -130, kx = t < 12 ? 330 : 390;
  L.push({ who: 'budi', x: bx, z: 0, scale: 1.1, outfit: 'budi_batik', expr: cheering ? 'laugh' : 'happy', pose: cheering ? M.cheer(t + 0.2, 0.9) : M.idleFront(t), t });
  L.push({ who: 'kwame', x: kx, z: 0, scale: 1.15, outfit: 'kwame_print', expr: cheering ? 'laugh' : 'determined', pose: cheering ? M.cheer(t + 0.5, 0.9) : M.idleFront(t), t });
  return L;
}

/* the ball: it leaves the boot at the kick, arcs to Emma and bounces once */
function ballAt(t) {
  if (t < 5.46) return { x: -60, y: 26, rot: 0 };
  if (t < 6.86) { const u = (t - 5.46) / 1.4; return { x: -60 + 480 * u, y: 26 + 360 * 4 * u * (1 - u), rot: (t - 5.46) * 12 }; }
  const b = t - 6.86;
  return { x: 420, y: 26 + 60 * Math.exp(-b * 9) * Math.abs(Math.sin(10 * b)), rot: 16 + b * 4 };
}

window.frame = function (t) {
  const { cam, noNear } = camAt(t);
  const items = [];
  for (const p of PROPS) {
    if (p.near && noNear) continue;
    const bb = cam.billboard(p.x, 0, p.z); if (bb) items.push({ z: bb.z, svg: propSVG(p, bb) });
  }
  for (const a of actors(t)) { const o = place(a, cam); if (o) items.push({ z: o.z, svg: R.draw(o.who, o) }); }
  const b = ballAt(t), bbb = cam.billboard(b.x, b.y, -20);
  if (bbb) items.push({ z: bbb.z - 1, svg: P.ball(bbb.sx, bbb.sy, bbb.s * 1.1, b.rot) });
  items.sort((a, c) => c.z - a.z);

  const hz = cam.proj(0, 0, 60000), hy = hz ? Math.max(0, hz.sy) : CY;
  let g = sky(t) + `<rect y="${hy.toFixed(1)}" width="${W}" height="${H}" fill="#BFDC93"/>`
    + cam.floor(-2400, 2400, Math.max(-1400, cam.z + 320), 3600, 200, '#BFDC93', '#AED185') + pitchLines(cam)
    + items.map(i => i.svg).join('');

  // effects: the kick hit, the landing dust, and the speed of the drone pull-up
  if (t > 5.46 && t < 5.96) { const o = place({ who: 'jake', x: -112, z: 0, scale: 1.2, outfit: 'jake_explorer', pose: M.kick(0.46, 1.0) }, cam);
    const [fx, fy] = R.where('jake', o, 'ankle_f'); g += P.Fx.impact(t - 5.46, fx, fy, 1.2); }
  if (t > 9.52 && t < 10.1) { const d = cam.billboard(420, 0, 0); if (d) g += P.Fx.dust(t - 9.52, d.sx, d.sy, d.s * 1.2); }
  if (t > 12.6) g += P.Fx.speedLines(t, CX, CY, 20, 4, 380, 1100, INK);
  for (const s of SEG.slice(0, -1)) g += P.Fx.wipe(t, s.t1 - 0.1, 0.2, INK); // cuts are wipes
  if (t < 0.4) g += `<rect width="${W}" height="${H}" fill="${INK}" opacity="${(1 - t / 0.4).toFixed(2)}"/>`;
  if (t > 14.2) g += `<rect width="${W}" height="${H}" fill="${INK}" opacity="${clamp((t - 14.2) / 0.8).toFixed(2)}"/>`;
  document.getElementById('root').innerHTML = g;
};
