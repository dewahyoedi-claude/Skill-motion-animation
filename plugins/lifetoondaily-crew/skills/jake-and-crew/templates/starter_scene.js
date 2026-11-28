/* Starter scene: the smallest useful ToonRig episode (9:16, 12 s). Copy this file and edit BEATS.
 * Render:  node ../scripts/render.js starter_scene.js out.mp4 [--audio sound.wav]
 * Preview: node ../scripts/render.js starter_scene.js --preview 1,4,8
 */
const R = window.ToonRig, M = R.MOVES;
const W = 1080, H = 1920, FLOOR = 1560;
window.DURATION = 12;
const f = n => Math.round(n * 10) / 10;

/* A beat = what one character does between t0 and t1.
 * x can be a number or a function of local time lt (for walking/running across). */
const BEATS = [
  { who: 'jake', t0: 0, t1: 4, x: lt => -150 + 200 * lt, move: lt => M.walk(lt), expr: 'happy', outfit: 'jake_casual' },
  { who: 'jake', t0: 4, t1: 7, x: 650, move: lt => M.waveFront(lt), expr: 'laugh', outfit: 'jake_casual' },
  { who: 'budi', t0: 2, t1: 7, x: 860, move: lt => M.idleFront(lt), expr: 'happy', outfit: 'budi_batik' },
  { who: 'jake', t0: 7, t1: 12, x: 330, move: lt => (lt < 1.4 ? M.jump(lt) : M.idle(lt)), expr: 'surprised', outfit: 'jake_casual' },
  { who: 'budi', t0: 7, t1: 12, x: 760, move: lt => M.dance(lt, 0.8, 1), expr: 'laugh', outfit: 'budi_batik' },
];

function background(t) {
  return `<rect width="${W}" height="${H}" fill="#FBF4E4"/>
  <circle cx="860" cy="430" r="150" fill="#FFE7A8" opacity=".7"/>
  <path d="M0,${FLOOR - 220} Q300,${FLOOR - 300} 640,${FLOOR - 230} T1080,${FLOOR - 240} L1080,${FLOOR} L0,${FLOOR} Z" fill="#C2DEA6"/>
  <rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#E9D7AE"/>
  <path d="M0,${FLOOR} L${W},${FLOOR}" stroke="#B89F6E" stroke-width="5"/>`;
}

window.frame = function (t) {
  let g = background(t);
  for (const b of BEATS) {
    if (t < b.t0 || t >= b.t1) continue;
    const lt = t - b.t0;
    const x = typeof b.x === 'function' ? b.x(lt) : b.x;
    g += R.draw(b.who, { x, y: FLOOR, scale: b.scale || 1.0, facing: b.facing || 1, pose: b.move(lt),
      expr: b.expr, outfit: b.outfit, blink: ((t + x * 0.01) % 3.2) < 0.12, t });
  }
  if (t < 0.4) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f(1 - t / 0.4)}"/>`;
  if (t > window.DURATION - 0.8) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f((t - window.DURATION + 0.8) / 0.8)}"/>`;
  document.getElementById('root').innerHTML = g;
};
