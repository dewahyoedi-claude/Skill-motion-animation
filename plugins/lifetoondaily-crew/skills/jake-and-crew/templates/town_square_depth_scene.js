/* Town square in the "lit 3D world" look (v1.4): 9 s, 9:16, everything sharp.
 * The crew stay flat, outlined 2D characters; the world is real 3D geometry lit by one sun (scripts/depth.js):
 * shaded brick buildings with recessed windows, sills, lintels, quoins, cornices, tile roofs and chimneys, a town hall
 * with a columned portico, balustrade and clock tower, a tiered fountain, cones, lamps, bollards, benches and trees,
 * and ground shadows from all of them (and the crew) falling the same way.
 *
 *   Shot A 0.0-3.2  low-angle push-in on a long lens, Jake talks, fountain and cones close to the camera
 *   Shot B 3.2-6.2  orbit around Jake: the buildings turn and show their sides, roofs and window depth
 *   Shot C 6.2-9.0  crane up over the square: the whole set, roofs and shadows, the crew cheers
 *
 *   Sound:   node ../scripts/cues.js town_square_depth_scene.js sound.json && python3 ../scripts/soundscape.py sound.json sound.wav
 *   Render:  node ../scripts/render.js town_square_depth_scene.js out.mp4 --audio sound.wav
 *   Preview: node ../scripts/render.js town_square_depth_scene.js --preview 1.5,4.0,5.6,7.6 --outdir preview/depth
 */
const R = window.ToonRig, M = R.MOVES, P = window.Props, W3 = window.World3D, D = window.Depth;
window.DURATION = 9;
const W = 1080, H = 1920, CX = 540, CY = 960, INK = '#2B2118';
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const K = (t, x, y, z, yaw, pitch, f = 880) => ({ t, x, y, z, yaw, pitch, f });

window.STORY = {
  duration: 9, beds: ['city'], fade_in: 0.4, fade_out: 0.8, seed: 11,
  cues: [
    { t: 0.6, type: 'bird', pan: 0.5, gain: 0.25 },
    { t: 3.2, type: 'swish', pan: 0.2, gain: 0.35 },
    { t: 4.6, type: 'chime', pan: 0.3, gain: 0.25 },
    { t: 6.2, type: 'swish', pan: -0.2, gain: 0.35 },
    { t: 6.5, type: 'cheer', dur: 2.4, pan: 0, gain: 0.35 }
  ]
};

/* ---------- the set (world units: a person is about 570 tall at scale 1.2) */
const BUILDINGS = [
  { x: 0, z: 1750, w: 1500, h: 760, d: 560, brick: '#B24F3B', door: true, portico: true, roof: 'flat', cols: 7, tower: { w: 260, h: 420 } }, // town hall
  { x: -1250, z: 950, w: 760, h: 640, d: 700, brick: '#C0674A', cols: 3, roof: 'gable', roofCol: '#6E4436', chimneys: [0.3, 0.75], shutters: '#3E6B5A' },
  { x: -1450, z: 1750, w: 700, h: 820, d: 600, brick: '#E3D3B6', trim: '#FFFFFF', cols: 3, roof: 'gable', roofCol: '#5D6A78', chimneys: [0.6] },
  { x: 1300, z: 850, w: 820, h: 760, d: 700, brick: '#A9473A', cols: 3, roof: 'gable', roofCol: '#6E4436', chimneys: [0.25], shutters: '#2F4F6B' },
  { x: 1450, z: 1700, w: 700, h: 620, d: 600, brick: '#D9B48A', trim: '#FFFFFF', cols: 3, roof: 'gable', roofCol: '#7B4A3A', chimneys: [0.7] },
  { x: -2500, z: 2700, w: 1500, h: 900, d: 600, brick: '#B95D45', cols: 6, roof: 'gable', roofCol: '#5D6A78' },
  { x: 2500, z: 2700, w: 1500, h: 860, d: 600, brick: '#C98E66', cols: 6, roof: 'gable', roofCol: '#6E4436' },
  { x: -2300, z: 0, w: 900, h: 700, d: 900, brick: '#9E4636', cols: 3, roof: 'gable', roofCol: '#6E4436' },
  { x: 2350, z: -100, w: 900, h: 740, d: 900, brick: '#C0674A', cols: 3, roof: 'gable', roofCol: '#5D6A78' }
];
const PROPS = [
  ['tree', -760, 1300, 1.15, 'green'], ['tree', 800, 1300, 1.05, 'dark'], ['tree', -880, 420, 0.95, 'green'],
  ['lamp', -560, 700, 1], ['lamp', 620, 760, 1], ['lamp', -380, 1420, 1], ['lamp', 380, 1420, 1],
  ['bench', 800, 420, 1], ['bench', -760, 1000, 1],
  ['bollard', -260, 1350, 1], ['bollard', 0, 1350, 1], ['bollard', 260, 1350, 1],
  ['cone', 330, -560, 1.4], ['cone', 640, 160, 1.2], ['cone', -760, 200, 1.2]
];
const FOUNTAIN = { x: -560, z: -520, r: 200, h: 100, spout: true };

/* ---------- camera */
const SHOTS = [
  { t0: 0, t1: 3.2, cam: t => W3.keyCam([K(0, -90, 240, -2000, 0, 1.5, 1400), K(3.2, -40, 230, -1680, 0, 1.5, 1450)], t) },
  { t0: 3.2, t1: 6.2, cam: t => { const u = (t - 3.2) / 3, a = 28 - 56 * (u * u * (3 - 2 * u)), p = W3.orbit(-40, 0, 1150, 180 + a); return { ...p, y: 330, yaw: a, pitch: 4, f: 1050 }; } },
  { t0: 6.2, t1: 9.0, cam: t => W3.keyCam([K(6.2, -900, 420, -950, 34, 14), K(9.0, 520, 1150, -1150, -18, 34)], t) }
];
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];

/* ---------- the crew */
function actors(t) {
  const talk = Math.floor(t * 8) % 2 ? 'talkA' : 'talkO', cheer = t >= 6.3;
  return [
    { who: 'jake', x: -40, z: 0, scale: 1.2, outfit: 'jake_casual', pose: cheer ? M.cheer(t, 0.9) : t < 4.3 ? M.talkFront(t) : M.idleFront(t), expr: cheer ? 'laugh' : t < 2.8 || (t > 3.3 && t < 4.3) ? talk : 'happy' },
    { who: 'emma', x: 300, z: 420, scale: 1.2, outfit: 'emma_casual', pose: cheer ? M.cheer(t + 0.3, 0.9) : t > 4.6 ? M.waveFront(t) : M.idleFront(t + 1), expr: cheer || t > 4.6 ? 'laugh' : 'curious' },
    { who: 'kwame', x: -380, z: 520, scale: 1.2, outfit: 'kwame_casual', pose: cheer ? M.cheer(t + 0.6, 0.9) : M.idleFront(t + 2), expr: cheer ? 'laugh' : 'happy' },
    { who: 'budi', x: 80, z: 820, scale: 1.2, outfit: 'budi_casual', pose: cheer ? M.cheer(t + 0.15, 0.9) : M.idleFront(t + 0.5), expr: cheer ? 'laugh' : 'happy' }
  ];
}

const CAPS = [[0.3, 1.4, 'Our town'], [1.4, 2.9, 'is fully 3D now'], [3.4, 4.6, 'Look around!'], [4.8, 6.0, 'Every brick!'], [6.6, 8.6, "Let's go!"]];
function caption(t) {
  const c = CAPS.find(([a, b]) => t >= a && t < b); if (!c) return '';
  const pop = 1 + 0.18 * Math.exp(-(t - c[0]) * 14);
  return `<g transform="translate(540,1215) scale(${pop.toFixed(3)})"><text text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="74" fill="#FFFFFF" stroke="${INK}" stroke-width="14" paint-order="stroke" stroke-linejoin="round">${c[2]}</text></g>`;
}

window.frame = function (t) {
  D.begin();
  const cam = W3.camera({ ...shotAt(t).cam(t), cx: CX, cy: CY });
  const hz = cam.proj(cam.x, 0, cam.z + 80000), hy = hz ? hz.sy : CY;
  let g = D.sky({ t, sunX: 880, sunY: 230, cloudY: Math.min(hy - 260, 520) });
  g += `<rect y="${(hy - 2).toFixed(1)}" width="${W}" height="${H}" fill="#9C5A46"/>`;
  g += D.paving(cam, { x0: -3200, x1: 3200, z0: -2400, z1: 3000 });

  const items = [], shadows = [];
  const add = o => { if (!o) return; items.push({ z: o.z, svg: D.at(o.svg, o.z) }); if (o.shadow) shadows.push(...o.shadow); };
  for (const b of BUILDINGS) add(D.building(cam, b));
  for (const [type, x, z, s, pal] of PROPS) add(D[type](cam, x, z, s, pal));
  add(D.cylinder(cam, { ...FOUNTAIN, t }));
  let charShadows = '';
  for (const a of actors(t)) {
    const bb = cam.billboard(a.x, 0, a.z); if (!bb) continue;
    const sc = a.scale * bb.s, o = { x: bb.sx, y: bb.sy, scale: sc, pose: a.pose, outfit: a.outfit, expr: a.expr, blink: (t * 0.7 + a.x * 0.001) % 1 > 0.95, t, shadow: false };
    const svg = R.draw(a.who, o);
    charShadows += D.charShadow(cam, svg, a.x, a.z, 475 * a.scale, bb.sx, bb.sy, 500 * sc);
    items.push({ z: bb.z, svg });
  }
  items.sort((a, b) => b.z - a.z);
  g += D.groundShadows(cam, shadows) + charShadows + items.map(i => i.svg).join('');

  g += D.grade({ sunX: 880, sunY: 230 });
  for (const s of SHOTS.slice(0, -1)) g += P.Fx.wipe(t, s.t1 - 0.12, 0.24, INK);
  g += caption(t);
  if (t < 0.35) g += `<rect width="${W}" height="${H}" fill="${INK}" opacity="${(1 - t / 0.35).toFixed(2)}"/>`;
  if (t > 8.4) g += `<rect width="${W}" height="${H}" fill="${INK}" opacity="${clamp((t - 8.4) / 0.6).toFixed(2)}"/>`;
  document.getElementById('root').innerHTML = D.defs() + g;
};
