/* Street market episode template: "Market Food Adventure" with Jake & Budi (30 s, 9:16).
 * Stalls (fruit, grill, bread, flowers, veg, cloth), shophouses, bunting, a walking crowd, cloth-wipe transitions,
 * props (durian, skewers, stink lines, hearts, sweat, sniff marks), holding props with R.where().
 * Matching sound: templates/market_sound.json (beds ["market"], footsteps, sniffs, sizzle, chew, whooshes).
 */
const R = window.ToonRig, M = R.MOVES;
const W = 1080, H = 1920, CX = 540, CY = 960, OUT = '#2B2118', D2R = Math.PI / 180;
window.DURATION = 30;
window.EXTRA_DEFS = `
<linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE9C4"/><stop offset=".6" stop-color="#F9D9A6"/><stop offset="1" stop-color="#F2C98E"/></linearGradient>
<radialGradient id="msun" cx=".8" cy=".05" r=".7"><stop offset="0" stop-color="#FFF6DA" stop-opacity=".95"/><stop offset="1" stop-color="#FFF6DA" stop-opacity="0"/></radialGradient>
<radialGradient id="mvig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2A1606" stop-opacity=".42"/></radialGradient>`;

const f = n => Math.round(n * 10) / 10;
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const lerp = R.lerp, ease = R.ease, clamp = R.clamp;
function kf(t, keys) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t <= b) return lerp(va, vb, ease((t - a) / (b - a))); } return keys[keys.length - 1][1]; }
const blink = (t, s) => ((t * 0.93 + s) % 3.4) < 0.12;
const YUCK = { brow: [2, 14, 2, 14], eyes: 'closed', mouth: 'wavy' };
const YUM = { brow: [-6, -4, -6, -4], eyes: 'happy', mouth: 'talkO' };
const CHEW = (t) => ({ brow: [-4, 0, -4, 0], eyes: 'happy', mouth: Math.sin(t * 14) > 0 ? 'flatsmile' : 'talkO' });

/* ------------------------------------------------------------- shots, camera, cast positions */
const SHOTS = [0, 5, 11, 17, 24, 30];
const shotOf = t => Math.min(4, SHOTS.findIndex((s, i) => t >= s && t < SHOTS[i + 1]) < 0 ? 4 : SHOTS.findIndex((s, i) => t >= s && t < SHOTS[i + 1]));
function cam(t) {
  const s = shotOf(t), lt = t - SHOTS[s];
  if (s === 0) return { x: 330 + 205 * lt, y: -620 + 6 * Math.sin(t * 1.7), z: 0.97 };
  if (s === 1) { const e = ease(lt / 6); return { x: lerp(1455, 1455, e), y: lerp(-560, -470, e), z: lerp(0.95, 1.38, e) }; }
  if (s === 2) { const e = ease(clamp(lt / 4.2)); return { x: lerp(2715, 2715, e), y: lerp(-430, -540, e), z: lerp(2.1, 0.95, e) }; }
  if (s === 3) return { x: 3050 + 190 * lt, y: -600 - 10 * lt, z: 1.22 };
  const e = ease(lt / 6); return { x: 5410 + 20 * lt, y: lerp(-560, -520, e), z: lerp(1.0, 1.08, e) };
}

/* ------------------------------------------------------------- stalls */
const STALLS = [[-400, 'bread'], [200, 'flowers'], [820, 'veg'], [1455, 'fruit'], [2080, 'cloth'], [2715, 'grill'], [3260, 'bread'], [3820, 'fruit'], [4420, 'veg'], [5000, 'cloth'], [5600, 'flowers'], [6200, 'bread']];
const AWN = { bread: ['#E07A3E', '#FFF4DE'], flowers: ['#D94F7A', '#FFF4DE'], veg: ['#3E9B5B', '#FFF4DE'], fruit: ['#F2B630', '#E0543E'], cloth: ['#3E7CC0', '#FFF4DE'], grill: ['#C23B2E', '#2B2118'] };
function durian(x, y, s = 1, rot = 0) {
  let g = `<g transform="translate(${f(x)},${f(y)}) scale(${s}) rotate(${rot})">`;
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const [cx, cy] = [Math.cos(a) * 36, Math.sin(a) * 30];
    g += `<path d="M${f(cx * 0.85)},${f(cy * 0.85)} L${f(Math.cos(a) * 48)},${f(Math.sin(a) * 41)} L${f(Math.cos(a + 0.2) * 34)},${f(Math.sin(a + 0.2) * 29)} Z" fill="#7F9A2E" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`; }
  g += `<ellipse cx="0" cy="0" rx="38" ry="32" fill="#9DB83A" stroke="${OUT}" stroke-width="4.5"/>`;
  for (let i = 0; i < 10; i++) g += `<path d="M${f(-24 + (i % 4) * 16)},${f(-16 + Math.floor(i / 4) * 14)} l5,-8 l5,8" fill="#7F9A2E" stroke="${OUT}" stroke-width="2"/>`;
  g += `<path d="M0,-32 L0,-46" stroke="#6E5A2A" stroke-width="6" stroke-linecap="round"/>`;
  return g + '</g>';
}
function fruitPile(x, y, t, i) {
  let g = '';
  const pile = (cx, col, r, n, hi = '#ffffff') => { for (let k = 0; k < n; k++) { const row = k < n * 0.6 ? 0 : 1, px = cx + (k % 5 - 2) * r * 1.7 + row * r * 0.8, py = y - r - row * r * 1.5;
    g += `<circle cx="${f(px)}" cy="${f(py)}" r="${r}" fill="${col}" stroke="${OUT}" stroke-width="3.5"/><circle cx="${f(px - r * 0.3)}" cy="${f(py - r * 0.35)}" r="${f(r * 0.28)}" fill="${hi}" opacity=".45"/>`; } };
  pile(x - 130, '#F28C28', 17, 8); pile(x + 10, '#D93B3B', 16, 8);
  g += `<path d="M${x + 110},${y - 6} q30,-60 70,-50 q-36,10 -46,52 Z M${x + 126},${y - 6} q34,-56 72,-38 q-38,4 -52,40 Z" fill="#F7D547" stroke="${OUT}" stroke-width="3.5"/>`;
  g += durian(x - 30, y - 70, 0.85) + durian(x + 160, y - 40, 0.7, 20);
  return g;
}
function grillTop(x, y, t) {
  let g = `<rect x="${x - 170}" y="${y - 60}" width="340" height="60" rx="8" fill="#3A3A3E" stroke="${OUT}" stroke-width="5"/>`;
  g += `<rect x="${x - 156}" y="${y - 52}" width="312" height="20" fill="#E8622C"/>`;
  for (let k = 0; k < 14; k++) g += `<circle cx="${x - 145 + k * 22}" cy="${y - 42}" r="${f(6 + 3 * Math.abs(Math.sin(t * 6 + k)))}" fill="#FFB347" opacity=".85"/>`;
  for (let k = 0; k < 7; k++) { const sx = x - 140 + k * 46; g += `<path d="M${sx - 20},${y - 62} L${sx + 40},${y - 70}" stroke="#B58B5A" stroke-width="5" stroke-linecap="round"/>`;
    for (let m = 0; m < 3; m++) g += `<rect x="${sx - 6 + m * 16}" y="${y - 82 - m * 2}" width="14" height="18" rx="5" fill="#8A4A22" stroke="${OUT}" stroke-width="3"/>`; }
  for (let k = 0; k < 6; k++) { const u = ((t * 0.45 + k / 6) % 1), sx = x - 120 + k * 50 + 30 * Math.sin(t + k), sy = y - 90 - u * 420;
    g += `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(26 + u * 50)}" fill="#FFFFFF" opacity="${f((1 - u) * 0.55 * 100) / 100}"/>`; }
  return g;
}
function goods(kind, x, y, t, i) {
  let g = '';
  if (kind === 'fruit') return fruitPile(x, y, t, i);
  if (kind === 'grill') return grillTop(x, y, t);
  if (kind === 'bread') for (let k = 0; k < 6; k++) { const bx = x - 150 + k * 60; g += `<ellipse cx="${bx}" cy="${y - 22 - (k % 2) * 16}" rx="34" ry="20" fill="#D9A05B" stroke="${OUT}" stroke-width="3.5"/><path d="M${bx - 16},${y - 28 - (k % 2) * 16} l8,-6 M${bx},${y - 30 - (k % 2) * 16} l8,-6 M${bx + 16},${y - 28 - (k % 2) * 16} l6,-5" stroke="#A46B2E" stroke-width="3"/>`; }
  if (kind === 'flowers') for (let k = 0; k < 5; k++) { const bx = x - 160 + k * 80; g += `<rect x="${bx - 24}" y="${y - 50}" width="48" height="50" rx="6" fill="#7AA6C9" stroke="${OUT}" stroke-width="3.5"/>`;
    for (let m = 0; m < 4; m++) { const fx = bx - 18 + m * 12, fy = y - 80 - (m % 2) * 18; g += `<path d="M${fx},${y - 50} L${fx},${fy}" stroke="#3E8B4C" stroke-width="3"/><circle cx="${fx}" cy="${fy}" r="10" fill="${['#F25C8A', '#F2C230', '#FFFFFF', '#E0452F'][(k + m) % 4]}" stroke="${OUT}" stroke-width="2.5"/>`; } }
  if (kind === 'veg') { for (let k = 0; k < 4; k++) g += `<circle cx="${x - 140 + k * 50}" cy="${y - 26}" r="26" fill="#7DBA4A" stroke="${OUT}" stroke-width="3.5"/><path d="M${x - 152 + k * 50},${y - 30} q12,-10 24,0" stroke="#4E8A2E" stroke-width="3" fill="none"/>`;
    for (let k = 0; k < 6; k++) g += `<path d="M${x + 60 + k * 22},${y - 4} L${x + 50 + k * 22},${y - 60} L${x + 70 + k * 22},${y - 60} Z" fill="#F07D2A" stroke="${OUT}" stroke-width="3"/>`; }
  if (kind === 'cloth') for (let k = 0; k < 5; k++) { const cols = ['#C0392B', '#2E7D9C', '#E3A92F', '#6B3FA0', '#2E8B57']; g += `<rect x="${x - 170 + k * 68}" y="${y - 70}" width="60" height="70" rx="5" fill="${cols[k]}" stroke="${OUT}" stroke-width="3.5"/><path d="M${x - 166 + k * 68},${y - 50} l52,0 M${x - 166 + k * 68},${y - 28} l52,0" stroke="#FFF4DE" stroke-width="4" stroke-dasharray="8 6"/>`; }
  return g;
}
function stall(x, kind, t, i) {
  const [c1, c2] = AWN[kind]; const top = -330, base = -36, ay = -770;
  let g = `<rect x="${x - 236}" y="${ay}" width="16" height="${-ay + base}" fill="#7A5232" stroke="${OUT}" stroke-width="4"/><rect x="${x + 220}" y="${ay}" width="16" height="${-ay + base}" fill="#7A5232" stroke="${OUT}" stroke-width="4"/>`;
  g += `<rect x="${x - 230}" y="${top}" width="460" height="${base - top}" fill="#B07A45" stroke="${OUT}" stroke-width="5"/>`;
  for (let k = 1; k < 4; k++) g += `<path d="M${x - 230},${top + k * 72} L${x + 230},${top + k * 72}" stroke="#8E5E32" stroke-width="4"/>`;
  g += `<rect x="${x - 246}" y="${top - 14}" width="492" height="22" rx="6" fill="#C98D55" stroke="${OUT}" stroke-width="5"/>`;
  g += goods(kind, x, top - 12, t, i);
  // striped awning with scallops, gently flapping
  const fl = 4 * Math.sin(t * 2.2 + i);
  let aw = '';
  for (let k = 0; k < 8; k++) { const x0 = x - 270 + k * 67.5; aw += `<path d="M${x0 + 10},${ay - 90} L${x0 + 77.5 - 10},${ay - 90} L${x0 + 67.5},${ay + 10} L${x0},${ay + 10} Z" fill="${k % 2 ? c2 : c1}"/>`;
    aw += `<path d="M${x0},${ay + 10} Q${x0 + 33},${ay + 46 + fl} ${x0 + 67.5},${ay + 10} Z" fill="${k % 2 ? c2 : c1}" stroke="${OUT}" stroke-width="4"/>`; }
  g += aw + `<path d="M${x - 260},${ay - 90} L${x + 260},${ay - 90} L${x + 270},${ay + 10} L${x - 270},${ay + 10} Z" fill="none" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  // hanging lantern
  const sw = 6 * Math.sin(t * 1.8 + i);
  g += `<g transform="translate(${x + 150},${ay + 30}) rotate(${f(sw)})"><path d="M0,0 L0,40" stroke="${OUT}" stroke-width="3"/><ellipse cx="0" cy="66" rx="22" ry="28" fill="#E8452F" stroke="${OUT}" stroke-width="4"/><path d="M-20,66 L20,66" stroke="#F2C230" stroke-width="4"/></g>`;
  return g;
}

/* ------------------------------------------------------------- background layers */
function layer(p, c, inner) { return `<g transform="translate(${CX},${CY}) scale(${f(c.z * 1000) / 1000}) translate(${f(-c.x * p)},${f(-c.y * p)})">${inner}</g>`; }
function range(p, c, sp, extra = 700) { const lo = Math.floor((c.x * p - (CX + extra) / c.z) / sp), hi = Math.ceil((c.x * p + (CX + extra) / c.z) / sp); const a = []; for (let i = lo; i <= hi; i++) a.push(i); return a; }
function buildings(c, t) {
  const p = 0.4, gy = -150; let g = '';
  const cols = ['#F4C7A1', '#BFD8C6', '#F2D89B', '#C9C3E6', '#F3B7A6', '#BFD3E8'];
  for (const i of range(p, c, 340)) {
    const x = i * 340, w = 330, h = 650 + rnd(i, 1) * 420, col = cols[Math.floor(rnd(i, 2) * cols.length)];
    g += `<rect x="${x}" y="${f(gy - h)}" width="${w}" height="${f(h + 400)}" fill="${col}" stroke="#8C6B4E" stroke-width="4"/>`;
    g += `<path d="M${x - 14},${f(gy - h)} L${x + w / 2},${f(gy - h - 70)} L${x + w + 14},${f(gy - h)} Z" fill="#B5553C" stroke="#8C6B4E" stroke-width="4"/>`;
    for (let r = 0; r < Math.floor(h / 190); r++) for (let k = 0; k < 3; k++) { const wx = x + 40 + k * 95, wy = gy - h + 60 + r * 190;
      g += `<rect x="${wx}" y="${wy}" width="60" height="96" rx="6" fill="#7FA9C4" stroke="#8C6B4E" stroke-width="4"/><path d="M${wx + 30},${wy} L${wx + 30},${wy + 96}" stroke="#8C6B4E" stroke-width="3"/>`;
      if (rnd(i * 7 + r, k) > 0.6) g += `<rect x="${wx - 8}" y="${wy + 96}" width="76" height="12" fill="#8C6B4E"/><path d="M${wx - 4},${wy + 108} L${wx - 4},${wy + 130} M${wx + 64},${wy + 108} L${wx + 64},${wy + 130}" stroke="#8C6B4E" stroke-width="3"/>`; }
  }
  return layer(p, c, g);
}
function bunting(c, t) {
  const p = 0.62, y0 = -980; let g = '';
  for (const i of range(p, c, 700)) {
    const x0 = i * 700, x1 = x0 + 700, sag = 90 + 10 * Math.sin(t * 1.2 + i);
    g += `<path d="M${x0},${y0} Q${x0 + 350},${y0 + sag * 2} ${x1},${y0}" stroke="#5A4632" stroke-width="4" fill="none"/>`;
    for (let k = 1; k < 12; k++) { const u = k / 12, bx = lerp(x0, x1, u), by = y0 + 2 * sag * u * (1 - u) * 2 * 0.5 * 2;
      const col = ['#E0452F', '#F2C230', '#3E9B5B', '#3E7CC0', '#D94F7A'][(k + i) % 5];
      g += `<path d="M${f(bx - 18)},${f(by)} L${f(bx + 18)},${f(by)} L${f(bx + 2 * Math.sin(t * 3 + k))},${f(by + 44)} Z" fill="${col}" stroke="${OUT}" stroke-width="2.5"/>`; }
  }
  return layer(p, c, g);
}
function crowd(c, t) {
  const p = 0.7, gy = -70; let g = '';
  const cols = ['#C98D7A', '#8FA8C9', '#B9A77A', '#A88FC0', '#9FC0A0', '#D0A0A0'];
  for (const i of range(p, c, 150)) {
    if (rnd(i, 40) < 0.35) continue;
    const dir = rnd(i, 41) > 0.5 ? 1 : -1, sp = 30 + rnd(i, 42) * 40, x = i * 150 + dir * sp * t, s = 0.75 + rnd(i, 43) * 0.3;
    const bob = Math.abs(Math.sin(t * 5 + i)) * 6, col = cols[Math.floor(rnd(i, 44) * cols.length)];
    g += `<g transform="translate(${f(x)},${gy}) scale(${f(s * 100) / 100})" opacity=".85">
      <rect x="-14" y="-150" width="12" height="150" rx="6" fill="#6E6A72" transform="rotate(${f(10 * Math.sin(t * 5 + i))} -8 -150)"/>
      <rect x="2" y="-150" width="12" height="150" rx="6" fill="#6E6A72" transform="rotate(${f(-10 * Math.sin(t * 5 + i))} 8 -150)"/>
      <rect x="-34" y="${f(-330 - bob)}" width="68" height="190" rx="28" fill="${col}"/>
      <circle cx="0" cy="${f(-372 - bob)}" r="40" fill="#D9B79A"/>
      <path d="M-40,${f(-380 - bob)} Q0,${f(-430 - bob)} 40,${f(-380 - bob)} Q0,${f(-400 - bob)} -40,${f(-380 - bob)} Z" fill="#4A3A30"/></g>`;
  }
  return layer(p, c, g);
}
function street(c, t) {
  let g = `<rect x="${f(c.x - 4000)}" y="-60" width="8000" height="3000" fill="#D8C7A4"/>`;
  g += `<rect x="${f(c.x - 4000)}" y="-60" width="8000" height="26" fill="#BFA982"/>`;
  for (const i of range(1, c, 120)) { const x = i * 120;
    for (let r = 0; r < 6; r++) g += `<path d="M${x + (r % 2) * 60},${-20 + r * 70} l0,70 M${x - 60},${50 + r * 70} l${120},0" stroke="#C4B08A" stroke-width="3"/>`; }
  return g;
}
function foreground(c, t) {
  const p = 1.3; let g = '';
  for (const i of range(p, c, 900)) {
    if (rnd(i, 50) < 0.5) continue;
    const x = i * 900 + rnd(i, 51) * 300;
    g += `<g transform="translate(${f(x)},250)"><path d="M-110,0 L110,0 L90,-130 L-90,-130 Z" fill="#B98B4E" stroke="${OUT}" stroke-width="6"/>
      <path d="M-100,-40 L100,-40 M-96,-85 L96,-85" stroke="#8E6532" stroke-width="5"/>
      ${[0, 1, 2, 3, 4].map(k => `<circle cx="${-70 + k * 35}" cy="-150" r="24" fill="${rnd(i, 52) > 0.5 ? '#F28C28' : '#D93B3B'}" stroke="${OUT}" stroke-width="4"/>`).join('')}</g>`;
  }
  return layer(p, c, g);
}
function rays(t) { let g = ''; [[760, .12], [930, .09], [600, .07]].forEach(([x, o], k) => { g += `<path d="M${x},-40 L${x + 130},-40 L${x - 480},${H + 40} L${x - 720},${H + 40} Z" fill="#FFF3CF" opacity="${f(o * (0.8 + 0.2 * Math.sin(t * 0.7 + k)) * 100) / 100}"/>`; }); return g; }
function clothWipe(t) {
  for (const tc of [5, 11, 17, 24]) { const u = (t - (tc - 0.3)) / 0.6; if (u < 0 || u > 1) continue;
    const x = lerp(540 + 1750, 540 - 1750, u); let g = `<g transform="translate(${f(x)},0) skewX(-8)">`;
    const cols = ['#C0392B', '#F2C230', '#2E7D9C', '#E07A3E', '#3E9B5B', '#6B3FA0'];
    for (let k = 0; k < 6; k++) g += `<rect x="${-700 + k * 235}" y="-60" width="240" height="${H + 120}" fill="${cols[k]}" stroke="${OUT}" stroke-width="8"/><path d="M${-640 + k * 235},-60 L${-640 + k * 235},${H + 60}" stroke="#FFF4DE" stroke-width="10" stroke-dasharray="40 30"/>`;
    return g + '</g>'; }
  return '';
}

/* ------------------------------------------------------------- small props / fx */
function skewer(x, y, ang, s = 1, bites = 0) {
  let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)}) scale(${s})"><path d="M0,10 L0,-150" stroke="#C9A06A" stroke-width="6" stroke-linecap="round"/>`;
  for (let m = 0; m < 4 - bites; m++) g += `<rect x="-13" y="${-50 - m * 26}" width="26" height="22" rx="8" fill="#8A4A22" stroke="${OUT}" stroke-width="3.5"/><path d="M-8,${-44 - m * 26} l16,0" stroke="#C0672E" stroke-width="3"/>`;
  return g + '</g>';
}
function stink(x, y, t, a) { if (a <= 0) return ''; let g = `<g opacity="${f(a * 100) / 100}">`;
  for (let k = 0; k < 3; k++) { const u = ((t * 0.8 + k / 3) % 1); g += `<path d="M${f(x - 30 + k * 30)},${f(y - u * 140)} q-12,-16 0,-32 t0,-32" fill="none" stroke="#8DBF3A" stroke-width="7" stroke-linecap="round" opacity="${f((1 - u) * 100) / 100}"/>`; }
  return g + '</g>'; }
function hearts(x, y, t, t0) { const u = t - t0; if (u < 0 || u > 2.2) return ''; let g = '';
  for (let k = 0; k < 3; k++) { const v = clamp((u - k * 0.25) / 1.4); if (v <= 0 || v >= 1) continue; const hx = x + (k - 1) * 50 + 14 * Math.sin(u * 4 + k), hy = y - v * 180;
    g += `<path transform="translate(${f(hx)},${f(hy)}) scale(${f(0.7 + v * 0.5)})" d="M0,10 C-26,-8 -18,-30 0,-18 C18,-30 26,-8 0,10 Z" fill="#E8453F" stroke="${OUT}" stroke-width="3" opacity="${f((1 - v) * 100) / 100}"/>`; }
  return g; }
function sniffMarks(x, y, a, flip = 1) { if (a <= 0) return ''; return `<g transform="translate(${f(x)},${f(y)}) scale(${flip},1)" opacity="${f(a * 100) / 100}" fill="none" stroke="#5A4632" stroke-width="4" stroke-linecap="round"><path d="M10,-8 Q16,0 10,8"/><path d="M22,-14 Q32,0 22,14"/></g>`; }
function sweat(x, y, t, a) { if (a <= 0) return ''; return `<path transform="translate(${f(x)},${f(y + 10 * ((t * 2) % 1))})" d="M0,-14 Q10,2 0,8 Q-10,2 0,-14 Z" fill="#8CC8F0" stroke="${OUT}" stroke-width="2.5" opacity="${f(a * 100) / 100}"/>`; }

/* ------------------------------------------------------------- the cast, per shot */
const JO = 'jake_casual', BO = 'budi_batik';
function cast(t) {
  const s = shotOf(t), lt = t - SHOTS[s]; let back = '', front = '';
  if (s === 0) { // stroll in
    const jx = 120 + 205 * lt, bx = jx + 210;
    back += R.draw('budi', { x: bx, y: 0, pose: M.walk(lt + 0.4), expr: Math.sin(t * 2.6) > 0 ? 'talkA' : 'happy', blink: blink(t, 1), t, outfit: BO });
    front += R.draw('jake', { x: jx, y: 0, pose: R.pose({ head: -6 + 6 * Math.sin(t * 1.3) }, M.walk(lt)), expr: lt < 2.5 ? 'curious' : 'happy', blink: blink(t, 2), t, outfit: JO });
  }
  if (s === 1) { // durian
    const bo = { x: 1600, y: 0, facing: -1, t, outfit: BO };
    const offer = R.keyed(lt, [[0, R.pose({ arms: { f: { sh: 10, el: 20, hand: 'fist' } } })], [0.8, R.pose({ arms: { f: { sh: 92, el: 16, hand: 'fist' } } })], [6, R.pose({ arms: { f: { sh: 92, el: 16, hand: 'fist' } } })]]);
    const laugh = lt > 3.7; const bpose = R.pose({ head: laugh ? 6 * Math.sin(t * 16) : 0, spine: laugh ? 6 + 3 * Math.sin(t * 16) : 0 }, offer);
    bo.pose = bpose;
    const bExpr = lt < 2.2 ? (Math.sin(t * 15) > 0 ? 'talkA' : 'talkO') : lt < 3.6 ? 'curious' : 'laugh';
    back += R.draw('budi', { ...bo, expr: bExpr, blink: blink(t, 3) });
    const hw = R.where('budi', bo, 'wrist_f');
    const sniffP = R.pose({ spine: 20, head: -10, arms: { f: { sh: 8, el: 30 }, b: { sh: -12, el: 20 } } });
    const recoil = R.pose({ spine: -24, head: 12, arms: { f: { sh: 88, el: 80, hand: 'open' }, b: { sh: 60, el: 90, hand: 'open' } } });
    const fan = t2 => R.pose({ spine: -8, head: 4, arms: { f: { sh: 98, el: 52 + 24 * Math.sin(t2 * 18), hand: 'open' }, b: { sh: -6, el: 14 } } });
    let jp, jEx;
    if (lt < 1.2) { jp = M.idle(t); jEx = 'curious'; }
    else if (lt < 3.4) { jp = R.keyed(lt, [[1.2, M.idle(t)], [2.0, sniffP], [3.4, sniffP]]); jEx = 'curious'; }
    else if (lt < 4.0) { jp = R.keyed(lt, [[3.4, sniffP], [3.65, recoil], [4.0, recoil]]); jp.lift = 40 * Math.sin(clamp((lt - 3.4) / 0.5) * Math.PI); jEx = 'scared'; }
    else { jp = R.keyed(lt, [[4.0, recoil], [4.4, fan(t)], [6, fan(t)]]); jEx = YUCK; }
    const jo = { x: 1330, y: 0, pose: jp, expr: jEx, blink: blink(t, 4), t, outfit: JO };
    front += R.draw('jake', jo);
    front += durian(hw[0] - 18, hw[1] - 34, 0.95);
    front += stink(hw[0] - 18, hw[1] - 90, t, lt > 2.6 ? clamp((lt - 2.6) / 0.4) : 0);
    const jh = R.where('jake', jo, 'head');
    let sn = 0; for (const e of [2.2, 2.5, 2.8, 3.1]) { const d = lt - e; if (d >= 0 && d < 0.3) sn = Math.max(sn, 1 - d / 0.3); }
    front += sniffMarks(jh[0] + 86, jh[1] + 30, sn);
    front += sweat(jh[0] - 60, jh[1] - 60, t, lt > 3.6 ? 1 : 0);
  }
  if (s === 2) { // grill + eating
    const pos = { jake: 2590, budi: 2845 };
    if (lt < 1.3) { // walk in from both sides while the camera is on the grill
      front += R.draw('jake', { x: 2590 - 205 * (1.3 - lt), y: 0, pose: M.walk(lt), expr: 'curious', t, outfit: JO, blink: blink(t, 5) });
      front += R.draw('budi', { x: 2845 + 205 * (1.3 - lt), y: 0, facing: -1, pose: M.walk(lt + 0.5), expr: 'happy', t, outfit: BO, blink: blink(t, 6) });
      front += hearts(2590, -640, t, 13.9);
      return [back, front];
    }
    for (const id of ['jake', 'budi']) {
      const off = id === 'jake' ? 0 : 0.6, start = id === 'jake' ? 1.9 : 1.6;
      const cyc = (lt + off) % 1.5, biting = lt > start && cyc < 0.55;
      const bitesDone = Math.max(0, Math.min(3, Math.floor((lt - start + off) / 1.5)));
      const P = R.pose({ head: biting ? 5 : 2 * Math.sin(t * 2), arms: { r: { sh: biting ? 72 : 36, el: biting ? 158 : 104, hand: 'fist' }, l: { sh: 10, el: 6 } }, breath: t * 2.2 }, R.STAND_FRONT);
      const o = { x: pos[id], y: 0, pose: P, t, outfit: id === 'jake' ? JO : BO, blink: blink(t, id === 'jake' ? 5 : 6) };
      let ex = lt < start ? 'happy' : biting ? CHEW(t) : 'happy';
      if (id === 'jake' && lt > 3.2 && lt < 4.6) ex = 'laugh';
      if (id === 'budi' && lt > 3.6 && lt < 4.8) ex = 'laugh';
      front += R.draw(id, { ...o, expr: ex });
      const w = R.where(id, o, 'wrist_r'), hd = R.where(id, o, 'head');
      const ang = biting ? Math.atan2(hd[0] - w[0], -(hd[1] + 40 - w[1])) / D2R : 8;
      front += skewer(w[0], w[1] + 8, ang, 1, bitesDone);
    }
    front += hearts(2590, -640, t, 13.9);
  }
  if (s === 3) { // walking on, durian panic
    const jx0 = 2900 + 205 * Math.min(lt, 4.2), bx = 2690 + 205 * lt;
    back += R.draw('budi', { x: bx, y: 0, pose: M.walk(lt + 0.3), expr: lt > 4.6 ? 'laugh' : CHEW(t), blink: blink(t, 7), t, outfit: BO });
    const bw = R.where('budi', { x: bx, y: 0, pose: M.walk(lt + 0.3), outfit: BO }, 'wrist_f');
    back += skewer(bw[0], bw[1] + 6, 30, 1, 2);
    let jo;
    if (lt < 4.2) jo = { x: jx0, pose: M.walk(lt), expr: lt < 3.6 ? CHEW(t) : 'curious' };
    else if (lt < 4.8) jo = { x: jx0, pose: R.pose({ lift: 30 * Math.sin(clamp((lt - 4.2) / 0.3) * Math.PI) }, M.idleFront(t)), expr: 'scared' };
    else jo = { x: jx0 + 520 * (lt - 4.8), pose: M.run(lt), expr: 'scared' };
    const jopt = { ...jo, y: 0, t, outfit: JO, blink: blink(t, 8) };
    front += R.draw('jake', jopt);
    const jw = R.where('jake', jopt, jo.pose.view === 'front' ? 'wrist_r' : 'wrist_f');
    front += skewer(jw[0], jw[1] + 6, jo.pose.view === 'front' ? 10 : 30, 1, 2);
    if (lt > 4.2) { const jh = R.where('jake', jopt, 'head'); front += sweat(jh[0] - 70, jh[1] - 50, t, 1) + sweat(jh[0] + 70, jh[1] - 60, t + 0.5, 1); }
  }
  if (s === 4) { // cheer + wave
    const pos = { jake: 5300, budi: 5530 };
    for (const id of ['jake', 'budi']) {
      const d = id === 'jake' ? 0 : 0.12;
      const P = lt < 2.6 ? M.cheer(lt + d) : M.waveFront(lt + d);
      const o = { x: pos[id], y: 0, pose: P, t, outfit: id === 'jake' ? JO : BO, blink: blink(t, id === 'jake' ? 9 : 10) };
      front += R.draw(id, { ...o, expr: 'laugh' });
      const w = R.where(id, o, id === 'jake' && lt >= 2.6 ? 'wrist_l' : 'wrist_l');
      front += skewer(w[0], w[1] + 6, lt < 2.6 ? -4 : -14, 1, 3);
    }
  }
  return [back, front];
}

window.frame = function (t) {
  const c = cam(t);
  let g = `<rect width="${W}" height="${H}" fill="url(#msky)"/><rect width="${W}" height="${H}" fill="url(#msun)"/>`;
  g += buildings(c, t) + `<rect width="${W}" height="${H}" fill="#FCE8C8" opacity=".25"/>`;
  g += bunting(c, t);
  g += crowd(c, t) + `<rect width="${W}" height="${H}" fill="#FCE8C8" opacity=".14"/>`;
  const [back, front] = cast(t);
  let main = street(c, t);
  for (const [x, k] of STALLS) if (Math.abs(x - c.x) < 700 / c.z + 300) main += stall(x, k, t, x);
  main += back + front;
  g += layer(1, c, main);
  g += rays(t) + `<rect width="${W}" height="${H}" fill="url(#mvig)"/>`;
  g += clothWipe(t);
  let blk = 0; if (t < 0.5) blk = 1 - t / 0.5; if (t > 29.1) blk = clamp((t - 29.1) / 0.9);
  if (blk > 0) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f(blk * 100) / 100}"/>`;
  document.getElementById('root').innerHTML = g;
};
