/* The Last Expedition – 1756 · SCENE 01 "The Departure" (00:00–00:07). 9:16, 24 fps.
 * Jake (LifeToon Daily host, locked design) in the jake_1756 costume plays the explorer. */
(function () {
const R = window.ToonRig, M = R.MOVES, L = window.LIB;
const W = 1080, H = 1920, CX = 540, CY = 960, OUT = '#2B2118';
const DEFS1 = `<linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CC4DE"/><stop offset=".7" stop-color="#E9E2CC"/><stop offset="1" stop-color="#F2DDB4"/></linearGradient>
<radialGradient id="hvig" cx=".5" cy=".5" r=".78"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1A1208" stop-opacity=".42"/></radialGradient>`;
const f = n => Math.round(n * 10) / 10;
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const lerp = R.lerp, ease = R.ease, clamp = R.clamp;
const OUTFIT = 'jake_1756'; const T0 = 0;
const RAMP = { x0: 700, x1: 1190, y1: -330 };            // gangplank from the quay up to the deck

/* ------------------------------------------------------------ Jake's performance (beginning → middle → end) */
const T_STOP = 2.2, T_BOARD = 6.9;
function jake(t) {
  if (t < T_STOP) return { x: 100 + 205 * t, pose: R.pose({ head: -2 + 3 * Math.sin(t * 1.4) }, M.walk(t)), expr: 'curious', facing: 1 };
  const xStop = 100 + 205 * T_STOP;
  if (t < T_BOARD) {
    const lt = t - T_STOP, open = ease(clamp((lt - 0.25) / 0.7));
    const mapUp = R.pose({ arms: { l: { sh: 30, el: 62 - 12 * open, hand: 'fist' }, r: { sh: 30, el: 62 - 12 * open, hand: 'fist' } }, breath: t * 2 }, R.STAND_FRONT);
    const comp = R.pose({ arms: { l: { sh: 14, el: 40, hand: 'fist' }, r: { sh: 34, el: 118, hand: 'open' } }, breath: t * 2 }, R.STAND_FRONT);
    const P = R.keyed(lt, [[0, R.STAND_FRONT], [0.25, R.pose({ lift: -6 }, R.STAND_FRONT)], [0.95, mapUp], [2.2, mapUp], [2.7, comp], [4.7, comp]]);
    let expr = lt < 0.95 ? 'neutral' : lt < 2.3 ? { brow: [-4, -2, -10, -8], eyes: 'look', look: [0, 6], mouth: 'flat' } : lt < 3.9 ? { brow: [-2, 0, -2, 0], eyes: 'look', look: [2, 7], mouth: 'smallsmile' } : { brow: [2, 9, 2, 9], eyes: 'look', look: [7, -2], mouth: 'flatsmile' };
    return { x: xStop, pose: P, expr, facing: 1, mapOpen: lt < 2.4 ? open : 0, mapTucked: lt >= 2.4, compass: lt >= 2.3 };
  }
  const lt = t - T_BOARD, x = xStop + 205 * lt;
  const y = x < RAMP.x0 ? 0 : RAMP.y1 * clamp((x - RAMP.x0) / (RAMP.x1 - RAMP.x0));
  const P = R.pose({ spine: x > RAMP.x0 ? 8 : 3, head: x > RAMP.x0 ? -8 : -3 }, M.walk(lt));
  return { x, y, pose: P, expr: 'determined', facing: 1, mapTucked: true };
}
/* ------------------------------------------------------------ camera: establish → follow → dolly in → follow up the ramp */
function cam(t) {
  if (t < T_STOP) { const e = ease(t / T_STOP); return { x: lerp(1050, 900, e), y: lerp(-1050, -900, e), z: lerp(0.5, 0.58, e) }; }
  if (t < T_BOARD) { const e = ease((t - T_STOP) / 1.2); return { x: lerp(900, 510, e), y: lerp(-900, -330, e), z: lerp(0.58, 1.42, e) }; }
  const e = ease((t - T_BOARD) / 2.7); return { x: lerp(510, 1080, e), y: lerp(-330, -720, e), z: lerp(1.42, 0.82, e) };
}

/* ------------------------------------------------------------ environment */
function layer(p, c, inner) { return `<g transform="translate(${CX},${CY}) scale(${f(c.z * 1000) / 1000}) translate(${f(-c.x * p)},${f(-c.y * p)})">${inner}</g>`; }
function townLayer(c, t) { // 18th-century harbour town: gabled brick houses, a church spire, warehouse cranes
  const p = 0.45, gy = -330; let g = '';
  const cols = ['#B5654A', '#C98B5E', '#9E6E52', '#D2A672', '#8E5E4A'];
  for (let i = -4; i < 14; i++) {
    const x = i * 170, h = 260 + rnd(i, 1) * 160, col = cols[((i % 5) + 5) % 5];
    g += `<rect x="${x}" y="${f(gy - h)}" width="160" height="${f(h + 40)}" fill="${col}" stroke="#5A4232" stroke-width="3"/>`;
    g += `<path d="M${x},${f(gy - h)} L${x + 20},${f(gy - h - 30)} L${x + 40},${f(gy - h - 30)} L${x + 40},${f(gy - h - 60)} L${x + 80},${f(gy - h - 110)} L${x + 120},${f(gy - h - 60)} L${x + 120},${f(gy - h - 30)} L${x + 140},${f(gy - h - 30)} L${x + 160},${f(gy - h)} Z" fill="${col}" stroke="#5A4232" stroke-width="3"/>`;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) g += `<rect x="${x + 30 + k * 62}" y="${f(gy - h + 30 + r * 80)}" width="38" height="50" fill="#E9D9A8" stroke="#5A4232" stroke-width="2.5"/>`;
  }
  g += `<rect x="-1200" y="${gy}" width="4000" height="240" fill="#A89C86"/><path d="M-1200,${gy + 4} L2800,${gy + 4}" stroke="#8A7E6A" stroke-width="6"/>`;
  const sx = 930; g += `<rect x="${sx}" y="${gy - 640}" width="90" height="660" fill="#A89A86" stroke="#5A4232" stroke-width="3"/><path d="M${sx - 10},${gy - 640} L${sx + 45},${gy - 900} L${sx + 100},${gy - 640} Z" fill="#6E7A70" stroke="#5A4232" stroke-width="3"/><circle cx="${sx + 45}" cy="${gy - 560}" r="26" fill="#F2E6C8" stroke="#5A4232" stroke-width="3"/>`;
  return layer(p, c, g);
}
function farShips(c, t) { const p = 0.6, gy = -150; let g = '';
  for (const [x, s] of [[-300, 0.5], [200, 0.42], [1500, 0.5]]) { g += `<g transform="translate(${x},${gy}) scale(${s})" opacity=".8"><path d="M-260,-60 L260,-60 L220,20 L-220,20 Z" fill="#5E4632"/>${[-120, 0, 120].map(m => `<rect x="${m - 5}" y="-520" width="10" height="460" fill="#4A3828"/><rect x="${m - 80}" y="-470" width="160" height="16" fill="#D8CDB4"/><rect x="${m - 70}" y="-340" width="140" height="16" fill="#D8CDB4"/>`).join('')}</g>`; }
  return layer(p, c, g); }
function water(c, t) { const p = 0.8, y0 = -120; let g = `<rect x="${f(c.x * p - 3000)}" y="${y0}" width="6000" height="3000" fill="#5A8FA8"/>`;
  for (let r = 0; r < 10; r++) { let d = ''; for (let x = -1600; x <= 1600; x += 60) d += `${d ? ' L' : 'M'}${f(c.x * p + x + 18 * Math.sin(t + r))},${f(y0 + 20 + r * 40 + (3 + r * 0.6) * Math.sin(x * 0.02 + t * 2 + r))}`; g += `<path d="${d}" stroke="#86B4CA" stroke-width="${2 + r * 0.3}" fill="none" opacity=".75"/>`; }
  return layer(p, c, g); }
function ship(x, y, s, t) { // three-masted 18th-century merchant ship, sails furled, pennants in the wind, gently rocking
  const rock = 1.2 * Math.sin(t * 1.1);
  let g = `<g transform="translate(${x},${y}) rotate(${f(rock)}) scale(${s})">`;
  for (const [mx, mh] of [[-170, 620], [40, 700], [240, 560]]) {
    g += `<rect x="${mx - 9}" y="${-250 - mh}" width="18" height="${mh}" fill="#5E3B20" stroke="${OUT}" stroke-width="4"/>`;
    for (const yy of [mh * 0.25, mh * 0.55, mh * 0.82]) g += `<rect x="${mx - 110 + yy * 0.08}" y="${f(-250 - mh + yy)}" width="${f(220 - yy * 0.16)}" height="22" rx="11" fill="#E6DAC0" stroke="${OUT}" stroke-width="4"/><rect x="${mx - 116 + yy * 0.08}" y="${f(-250 - mh + yy + 20)}" width="${f(232 - yy * 0.16)}" height="7" fill="#4A3220"/>`;
    const fl = 10 * Math.sin(t * 6 + mx);
    g += `<path d="M${mx},${-250 - mh} q30,${f(-6 + fl * 0.4)} 70,${f(fl * 0.3)} q-30,6 -70,18 Z" fill="#B83A2E" stroke="${OUT}" stroke-width="3"/>`;
  }
  g += `<path d="M-170,-870 L-460,-260 M240,-810 L560,-250 M40,-950 L-170,-870 M40,-950 L240,-810" stroke="#3B2A1E" stroke-width="3"/>`;
  g += `<path d="M-480,-330 L-330,-330 L-320,-250 L380,-250 L470,-300 L500,-290 L410,-90 Q340,10 0,16 Q-360,10 -440,-80 Z" fill="#7A4E2C" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>`;
  g += `<path d="M-450,-190 L440,-190 M-430,-130 L420,-130" stroke="#5A3820" stroke-width="5"/><path d="M-470,-300 L-330,-300" stroke="#D4A537" stroke-width="6"/>`;
  for (let k = 0; k < 8; k++) g += `<rect x="${-300 + k * 82}" y="-232" width="30" height="24" fill="#2A1A10" stroke="#D4A537" stroke-width="2.5"/>`;
  g += `<path d="M470,-300 L640,-360" stroke="#5E3B20" stroke-width="12" stroke-linecap="round"/>`;
  g += `<path d="M-470,6 Q-200,${f(30 + 6 * Math.sin(t * 2))} 0,22 Q260,34 460,0" stroke="#FFFFFF" stroke-width="10" fill="none" opacity=".7" stroke-linecap="round"/>`;
  return g + '</g>';
}
function quay(c, t) { // stone quay (ends at x 1500 where the water begins), barrels, crates, coiled rope, bollard, oil lamp
  let g = `<rect x="1150" y="-20" width="3000" height="3000" fill="#4F86A0"/>${[0,1,2,3,4,5,6].map(r => `<path d="M1170,${20 + r * 60} q40,${f(-8 + 4 * Math.sin(t * 3 + r))} 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0" stroke="#86B4CA" stroke-width="5" fill="none"/>`).join('')}<rect x="-3000" y="-30" width="4150" height="3000" fill="#B9AE98"/><rect x="-3000" y="-30" width="4150" height="20" fill="#9E927C"/>`;
  for (let x = -3000; x < 1110; x += 120) for (let r = 0; r < 6; r++) g += `<path d="M${x + (r % 2) * 60},${-10 + r * 70} l0,70 M${x - 60},${60 + r * 70} l120,0" stroke="#A89C86" stroke-width="3"/>`;
  g += `<rect x="1124" y="-30" width="26" height="3000" fill="#8A7E6A" stroke="${OUT}" stroke-width="4"/>`;
  const barrel = (x, s = 1) => `<g transform="translate(${x},0) scale(${s})"><path d="M-40,-120 Q-52,-60 -40,0 L40,0 Q52,-60 40,-120 Z" fill="#9A6A3C" stroke="${OUT}" stroke-width="5"/><path d="M-46,-90 L46,-90 M-48,-30 L48,-30" stroke="#5A4232" stroke-width="7"/></g>`;
  const crate = (x, y = 0, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-55" y="-110" width="110" height="110" fill="#C49A62" stroke="${OUT}" stroke-width="5"/><path d="M-55,-110 L55,0 M55,-110 L-55,0" stroke="#9A7444" stroke-width="5"/></g>`;
  g += crate(-160) + crate(-160, -110, 0.85) + barrel(-50) + barrel(30, 0.9);
  g += `<g transform="translate(700,0)"><rect x="-18" y="-70" width="36" height="70" rx="10" fill="#4A4A4E" stroke="${OUT}" stroke-width="4"/><ellipse cx="0" cy="-70" rx="26" ry="10" fill="#5A5A60" stroke="${OUT}" stroke-width="4"/></g>`;
  g += `<g transform="translate(1040,0)">${[0, 1, 2].map(k => `<ellipse cx="0" cy="${-12 - k * 14}" rx="${56 - k * 8}" ry="12" fill="none" stroke="#B9955A" stroke-width="10"/>`).join('')}</g>`;
  const sw = 4 * Math.sin(t * 2.4);
  g += `<g transform="translate(-330,0)"><rect x="-8" y="-460" width="16" height="460" fill="#2F2F33" stroke="${OUT}" stroke-width="3"/><g transform="translate(0,-460) rotate(${f(sw)})"><path d="M-30,0 L30,0 L22,-60 L-22,-60 Z" fill="#F6D98A" stroke="${OUT}" stroke-width="4"/></g></g>`;
  return g;
}
function gangplank() { const { x0, x1, y1 } = RAMP; let g = `<path d="M${x0},0 L${x1},${y1} L${x1},${y1 + 24} L${x0 + 20},24 Z" fill="#9A6A3C" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  for (let k = 1; k < 8; k++) { const u = k / 8; g += `<path d="M${f(x0 + (x1 - x0) * u)},${f(y1 * u)} l0,24" stroke="#6E4A2C" stroke-width="4"/>`; }
  return g + `<path d="M${x0},-70 L${x1},${y1 - 70}" stroke="#B9955A" stroke-width="6"/><path d="M${x0},0 L${x0},-70 M${x1},${y1} L${x1},${y1 - 70}" stroke="#6E4A2C" stroke-width="8"/>`; }
function gulls(t) { let g = ''; for (let i = 0; i < 4; i++) { const x = ((i * 320 + t * (70 + i * 18)) % 1500) - 200, y = 300 + i * 70 + 26 * Math.sin(t * 1.7 + i), w = 18 * Math.sin(t * 9 + i);
  g += `<path d="M${f(x - 30)},${f(y - w)} Q${f(x - 14)},${f(y - 16)} ${f(x)},${f(y)} Q${f(x + 14)},${f(y - 16)} ${f(x + 30)},${f(y - w)}" stroke="#F4F1EA" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${f(x - 30)},${f(y - w)} Q${f(x - 14)},${f(y - 16)} ${f(x)},${f(y)} Q${f(x + 14)},${f(y - 16)} ${f(x + 30)},${f(y - w)}" stroke="#3A3A3E" stroke-width="2" fill="none"/>`; } return g; }
function dockworkers(c, t) { const p = 0.45; let g = '';
  for (let i = 0; i < 3; i++) { const x = [-100, 420, 900][i] + (i % 2 ? -40 : 45) * t, bob = Math.abs(Math.sin(t * 5 + i)) * 4;
    g += `<g transform="translate(${f(x)},${-150 - bob}) scale(${i % 2 ? -0.55 : 0.55},0.55)" opacity=".85"><rect x="-26" y="-250" width="52" height="150" rx="20" fill="#7A6A5A"/><circle cx="0" cy="-290" r="34" fill="#C9A88A"/><rect x="-14" y="-100" width="12" height="100" fill="#5A4A3E"/><rect x="4" y="-100" width="12" height="100" fill="#5A4A3E"/><rect x="10" y="-360" width="70" height="70" fill="#C49A62" stroke="#5A4232" stroke-width="3"/></g>`; }
  return layer(p, c, g); }

/* ------------------------------------------------------------ props held by Jake */
function mapProp(o, open) { if (open <= 0.02) return '';
  const l = R.where('jake', o, 'wrist_l'), r = R.where('jake', o, 'wrist_r'), w = Math.max(30, Math.abs(r[0] - l[0])), cx = (l[0] + r[0]) / 2, cy = (l[1] + r[1]) / 2 - 30;
  const hh = 150 * (0.35 + 0.65 * open);
  return `<g transform="translate(${f(cx)},${f(cy)})"><path d="M${f(-w / 2 - 14)},${f(-hh / 2)} Q0,${f(-hh / 2 - 10)} ${f(w / 2 + 14)},${f(-hh / 2)} L${f(w / 2 + 14)},${f(hh / 2)} Q0,${f(hh / 2 - 10)} ${f(-w / 2 - 14)},${f(hh / 2)} Z" fill="#E8D7A8" stroke="${OUT}" stroke-width="4"/>
    <path d="M${f(-w / 4)},${f(-hh / 2 + 6)} L${f(-w / 4)},${f(hh / 2 - 6)} M${f(w / 4)},${f(-hh / 2 + 6)} L${f(w / 4)},${f(hh / 2 - 6)}" stroke="#C9B482" stroke-width="2.5"/>
    <path d="M${f(-w / 3)},${f(hh * 0.1)} q${f(w * 0.15)},${f(-hh * 0.2)} ${f(w * 0.3)},0 t${f(w * 0.3)},0" stroke="#9A5A3A" stroke-width="3.5" fill="none" stroke-dasharray="8 6" opacity="${f(open)}"/>
    <path d="M${f(w / 3 - 12)},${f(hh * 0.1 - 12)} l24,24 m0,-24 l-24,24" stroke="#B83A2E" stroke-width="4" opacity="${f(open)}"/></g>`; }
function compassProp(o, t, look) { const r = R.where('jake', o, 'wrist_r'), x = r[0] - 4, y = r[1] - 22, needle = 40 * Math.sin(t * 5) * Math.exp(-(t - 3.6) * 1.6) - 25;
  return `<g transform="translate(${f(x)},${f(y)})"><circle r="24" fill="#C9A24A" stroke="${OUT}" stroke-width="4"/><circle r="17" fill="#F2E8CC"/><g transform="rotate(${f(needle)})"><path d="M0,-14 L4,0 L0,14 L-4,0 Z" fill="#B83A2E"/></g><circle r="2.5" fill="${OUT}"/></g>`; }
function tuckedMap(o) { const l = R.where('jake', o, 'shoulder_l') || R.where('jake', o, 'wrist_l'); return ''; }

function dateTag(t) { const u = Math.min(clamp((t - 0.3) / 0.3), clamp((2.6 - t) / 0.3)); if (u <= 0) return '';
  return `<g opacity="${f(u * 100) / 100}"><text x="60" y="160" font-family="DejaVu Serif, Georgia, serif" font-style="italic" font-size="40" fill="#FFF6E0" stroke="#1A120C" stroke-width="7" paint-order="stroke">A European harbour · 1756</text></g>`; }

/* ------------------------------------------------------------ frame */
function frame(t) {
  const c = cam(t), J = jake(t);
  let g = `<rect width="${W}" height="${H}" fill="url(#hsky)"/>`;
  for (let i = 0; i < 5; i++) { const x = ((i * 280 + t * 16) % 1500) - 250, y = 170 + (i % 3) * 120; g += `<g fill="#FFFFFF" opacity=".75"><ellipse cx="${f(x)}" cy="${y}" rx="150" ry="40"/><ellipse cx="${f(x + 70)}" cy="${y - 26}" rx="90" ry="40"/></g>`; }
  g += townLayer(c, t) + dockworkers(c, t) + farShips(c, t) + water(c, t);
  const o = { x: J.x, y: J.y || 0, scale: 1, facing: J.facing, pose: J.pose, expr: L.speak(T0 + t, J.expr), outfit: OUTFIT, blink: (t % 3.1) < 0.11 || Math.abs(t - 4.5) < 0.05, t, shadow: !(J.y < -5) };
  let main = ship(1960, 60, 1.6, t) + quay(c, t) + gangplank();
  main += R.draw('jake', o);
  if (J.mapOpen) main += mapProp(o, J.mapOpen);
  if (J.compass) main += compassProp(o, t);
  if (J.mapTucked) { const lw = R.where('jake', o, J.pose.view === 'front' ? 'wrist_l' : 'wrist_b'); main += `<g transform="translate(${f(lw[0])},${f(lw[1] - 6)}) rotate(-60)"><rect x="-10" y="-50" width="20" height="100" rx="9" fill="#E8D7A8" stroke="${OUT}" stroke-width="4"/><path d="M-10,-30 L10,-30" stroke="#9A5A3A" stroke-width="4"/></g>`; }
  g += layer(1, c, main);
  g += gulls(t) + `<rect width="${W}" height="${H}" fill="url(#hvig)"/>`;
  g += dateTag(t);
  let blk = 0; if (t < 0.3) blk = 1 - t / 0.3; if (t > 9.4) blk = clamp((t - 9.4) / 0.2) * 0.9;
  if (blk > 0) g += `<rect width="${W}" height="${H}" fill="#F4F6FF" opacity="${f(blk * 100) / 100}"/>`;     // white storm flash into Scene 02
  return g;
}
window.SCENES.push({ n: 1, t0: 0, dur: 9.6, defs: DEFS1, frame });
})();
