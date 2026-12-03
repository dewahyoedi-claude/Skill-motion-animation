/* Persen imigran di tiap negara — LifeToonDaily Short with Bang Bule.
 * TIMING (voice segments + mouth envelope) is prepended by build.sh from timing.json. */
const R = window.ToonRig, M = R.MOVES;
const W = 1080, H = 1920, FLOOR = 1512;
const OUT = '#2B2118';
const SEG = {}; TIMING.segs.forEach(s => (SEG[s.id] = s));
window.DURATION = TIMING.total;
const f = n => Math.round(n * 10) / 10;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const eOut = u => 1 - Math.pow(1 - clamp(u), 3);
const eIn = u => Math.pow(clamp(u), 3);
const eBack = u => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const FD = `font-family="'Lilita One', 'Baloo 2', sans-serif"`;   // display font
const FB = `font-family="'Baloo 2', sans-serif" font-weight="800"`; // body font

/* ---------------------------------------------------------------- DATA (UN DESA, International Migrant Stock 2024) */
const DATA = [
  { id: 'IDN', name: 'INDONESIA', pct: 0.16 },
  { id: 'IND', name: 'INDIA', pct: 0.33 },
  { id: 'JPN', name: 'JAPAN', pct: 2.76 },
  { id: 'KOR', name: 'SOUTH KOREA', pct: 3.50 },
  { id: 'MYS', name: 'MALAYSIA', pct: 10.71 },
  { id: 'USA', name: 'UNITED STATES', pct: 15.16 },
  { id: 'DEU', name: 'GERMANY', pct: 19.81 },
  { id: 'CAN', name: 'CANADA', pct: 22.16 },
  { id: 'AUS', name: 'AUSTRALIA', pct: 30.36 },
  { id: 'SAU', name: 'SAUDI ARABIA', pct: 40.29 },
  { id: 'SGP', name: 'SINGAPORE', pct: 48.72 },
  { id: 'ARE', name: 'UNITED ARAB EMIRATES', pct: 73.97 },
  { id: 'QAT', name: 'QATAR', pct: 76.66 }
];
const N = DATA.length;
DATA.forEach((d, i) => { d.i = i; d.t0 = SEG[d.id].t0 - 0.3; d.t1 = i < N - 1 ? SEG[DATA[i + 1].id].t0 - 0.3 : SEG.outro.t0 - 0.3; });
const HOOK_END = DATA[0].t0, OUTRO = DATA[N - 1].t1;
const fmt = p => (p < 1 ? p.toFixed(2) : p.toFixed(1));

/* ---------------------------------------------------------------- FLAGS (drawn 300×200, simplified) */
function star(cx, cy, r, n = 5, inner = 0.45, rot = -90, fill = '#fff') {
  let d = ''; for (let k = 0; k < n * 2; k++) { const a = (rot + k * 180 / n) * Math.PI / 180, rr = k % 2 ? r * inner : r; d += (k ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ',' + f(cy + Math.sin(a) * rr); }
  return `<path d="${d}Z" fill="${fill}"/>`;
}
function stripes(n, cols) { let g = ''; const h = 200 / n; for (let k = 0; k < n; k++) g += `<rect y="${f(k * h)}" width="300" height="${f(h + 0.6)}" fill="${cols[k % cols.length]}"/>`; return g; }
function unionJack(w, h) {
  return `<rect width="${w}" height="${h}" fill="#012169"/><path d="M0,0 L${w},${h} M${w},0 L0,${h}" stroke="#fff" stroke-width="${h * 0.2}"/><path d="M0,0 L${w},${h} M${w},0 L0,${h}" stroke="#C8102E" stroke-width="${h * 0.07}"/><path d="M${w / 2},0 V${h} M0,${h / 2} H${w}" stroke="#fff" stroke-width="${h * 0.32}"/><path d="M${w / 2},0 V${h} M0,${h / 2} H${w}" stroke="#C8102E" stroke-width="${h * 0.19}"/>`;
}
const FLAG = {
  IDN: () => `<rect width="300" height="100" fill="#E8112D"/><rect y="100" width="300" height="100" fill="#fff"/>`,
  IND: () => { let g = stripes(3, ['#FF9933', '#FFFFFF', '#138808']) + `<circle cx="150" cy="100" r="27" fill="none" stroke="#000080" stroke-width="5"/>`;
    for (let k = 0; k < 24; k++) { const a = k * 15 * Math.PI / 180; g += `<path d="M150,100 L${f(150 + Math.cos(a) * 26)},${f(100 + Math.sin(a) * 26)}" stroke="#000080" stroke-width="1.8"/>`; } return g; },
  JPN: () => `<rect width="300" height="200" fill="#fff"/><circle cx="150" cy="100" r="60" fill="#BC002D"/>`,
  KOR: () => { let g = `<rect width="300" height="200" fill="#fff"/><g transform="translate(150,100) rotate(33.7)"><path d="M-50,0 A50,50 0 0,1 50,0 A25,25 0 0,1 0,0 A25,25 0 0,0 -50,0 Z" fill="#CD2E3A"/><path d="M-50,0 A50,50 0 0,0 50,0 A25,25 0 0,0 0,0 A25,25 0 0,1 -50,0 Z" fill="#0047A0"/></g>`;
    const tri = (x, y, a, pat) => { let s = `<g transform="translate(${x},${y}) rotate(${a})">`; pat.forEach((br, k) => { const yy = -16 + k * 13; s += br ? `<rect x="-25" y="${yy}" width="50" height="9" fill="#000"/>` : `<rect x="-25" y="${yy}" width="22" height="9" fill="#000"/><rect x="3" y="${yy}" width="22" height="9" fill="#000"/>`; }); return s + '</g>'; };
    return g + tri(62, 42, -56.3, [1, 1, 1]) + tri(238, 158, -56.3, [0, 0, 0]) + tri(238, 42, 56.3, [1, 0, 1]) + tri(62, 158, 56.3, [0, 1, 0]); },
  MYS: () => `${stripes(14, ['#CC0001', '#FFFFFF'])}<rect width="150" height="114" fill="#010066"/><circle cx="58" cy="57" r="38" fill="#FFCC00"/><circle cx="70" cy="57" r="32" fill="#010066"/>${star(112, 57, 30, 14, 0.5, -90, '#FFCC00')}`,
  USA: () => { let g = stripes(13, ['#B22234', '#FFFFFF']) + `<rect width="130" height="108" fill="#3C3B6E"/>`;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) g += star(12 + c * 21 + (r % 2) * 10, 12 + r * 21, 6, 5, 0.42); return g; },
  DEU: () => stripes(3, ['#000000', '#DD0000', '#FFCE00']),
  CAN: () => `<rect width="300" height="200" fill="#fff"/><rect width="75" height="200" fill="#D52B1E"/><rect x="225" width="75" height="200" fill="#D52B1E"/><path transform="translate(150,104) scale(0.62)" d="M0,-110 L-18,-74 Q-24,-68 -32,-74 L-48,-82 L-38,-24 Q-38,-16 -46,-20 L-72,-46 L-78,-30 L-108,-36 L-96,0 Q-92,8 -100,12 L-108,16 L-50,56 Q-42,62 -46,72 L-52,92 L-4,84 L-4,130 L4,130 L4,84 L52,92 L46,72 Q42,62 50,56 L108,16 L100,12 Q92,8 96,0 L108,-36 L78,-30 L72,-46 L46,-20 Q38,-16 38,-24 L48,-82 L32,-74 Q24,-68 18,-74 Z" fill="#D52B1E"/>`,
  AUS: () => `<rect width="300" height="200" fill="#012169"/>${unionJack(150, 100)}${star(75, 150, 30, 7, 0.45)}${star(225, 166, 14, 7, 0.45)}${star(186, 86, 14, 7, 0.45)}${star(225, 40, 14, 7, 0.45)}${star(262, 76, 14, 7, 0.45)}${star(240, 108, 7, 5, 0.45)}`,
  SAU: () => `<rect width="300" height="200" fill="#006C35"/><path d="M70,74 q10,-26 20,0 t20,0 t20,-6 q8,-22 16,0 t18,6 t22,-4 q10,-18 18,2 t22,-2" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M76,138 H220 L232,132 L220,126 H76 Z" fill="#fff"/><rect x="66" y="124" width="14" height="22" rx="3" fill="#fff"/>`,
  SGP: () => { let g = `<rect width="300" height="100" fill="#EF3340"/><rect y="100" width="300" height="100" fill="#fff"/><circle cx="62" cy="50" r="34" fill="#fff"/><circle cx="76" cy="50" r="32" fill="#EF3340"/>`;
    for (let k = 0; k < 5; k++) { const a = (-90 + k * 72) * Math.PI / 180; g += star(f(104 + Math.cos(a) * 20), f(52 + Math.sin(a) * 20), 8, 5, 0.42); } return g; },
  ARE: () => `<rect width="300" height="67" fill="#00732F"/><rect y="66" width="300" height="68" fill="#fff"/><rect y="133" width="300" height="67" fill="#000"/><rect width="80" height="200" fill="#FF0000"/>`,
  QAT: () => { let d = 'M0,0 H90'; for (let k = 0; k < 9; k++) { const y0 = k * 200 / 9; d += ` L130,${f(y0 + 100 / 9)} L90,${f(y0 + 200 / 9)}`; } return `<rect width="300" height="200" fill="#8A1538"/><path d="${d} H0 Z" fill="#fff"/>`; }
};
function flag(id, x, y, w, rot = 0, wave = 0) {
  const s = w / 300;
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) skewY(${f(wave)}) scale(${f(s * 1000) / 1000})">
    <rect x="6" y="10" width="300" height="200" rx="20" fill="#000" opacity=".22"/>
    <g clip-path="url(#flagclip)">${FLAG[id]()}<path d="M0,0 H300 V70 Q150,40 0,90 Z" fill="#fff" opacity=".13"/></g>
    <rect width="300" height="200" rx="20" fill="none" stroke="${OUT}" stroke-width="${f(8 / Math.max(s, 0.3))}"/></g>`;
}

/* ---------------------------------------------------------------- BACKGROUND */
function heatColor(p) { // 0..1 -> cool teal to hot red
  const stops = [[0, [46, 196, 241]], [0.25, [86, 205, 140]], [0.5, [255, 196, 60]], [0.75, [255, 120, 50]], [1, [240, 50, 80]]];
  let k = 0; while (k < stops.length - 2 && p > stops[k + 1][0]) k++;
  const [a, ca] = stops[k], [b, cb] = stops[k + 1], u = clamp((p - a) / (b - a));
  return `rgb(${ca.map((c, i) => Math.round(lerp(c, cb[i], u))).join(',')})`;
}
function background(t, heat, flash = 0) {
  const col = heatColor(heat);
  let g = `<rect width="${W}" height="${H}" fill="${col}"/><rect width="${W}" height="${H}" fill="url(#vign)"/>`;
  // rotating sunburst rays
  g += `<g transform="translate(540,620) rotate(${f(t * 8)})" opacity=".16">`;
  for (let k = 0; k < 16; k++) g += `<path d="M0,0 L${f(Math.cos(k * 22.5 * Math.PI / 180) * 1700)},${f(Math.sin(k * 22.5 * Math.PI / 180) * 1700)} L${f(Math.cos((k * 22.5 + 9) * Math.PI / 180) * 1700)},${f(Math.sin((k * 22.5 + 9) * Math.PI / 180) * 1700)} Z" fill="#fff"/>`;
  g += `</g>`;
  // floating dots
  for (let i = 0; i < 26; i++) { const x = rnd(i, 1) * W, y = (rnd(i, 2) * H - t * (30 + rnd(i, 3) * 60)) % H; g += `<circle cx="${f(x)}" cy="${f(y < 0 ? y + H : y)}" r="${f(4 + rnd(i, 4) * 10)}" fill="#fff" opacity="${f(0.12 + rnd(i, 5) * 0.18)}"/>`; }
  // floor
  g += `<path d="M0,${FLOOR - 10} Q540,${FLOOR - 40} 1080,${FLOOR - 10} V${H} H0 Z" fill="#2B2118" opacity=".18"/>`;
  if (flash > 0) g += `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(flash * 100) / 100}"/>`;
  return g;
}

/* ---------------------------------------------------------------- PIECES */
function person(x, y, s, fill) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${s})"><circle cx="0" cy="-12" r="8.5" fill="${fill}"/><path d="M-13,16 Q-13,-2 0,-2 Q13,-2 13,16 Z" fill="${fill}"/></g>`;
}
function grid(x, y, cell, filled, lt, appear) {
  let g = `<rect x="${x - 18}" y="${y - 18}" width="${cell * 10 + 36}" height="${cell * 10 + 36}" rx="26" fill="#fff" opacity=".9" stroke="${OUT}" stroke-width="6"/>`;
  for (let k = 0; k < 100; k++) {
    const r = Math.floor(k / 10), c = k % 10;
    const a = eBack((appear - k * 0.006) / 0.25); if (a <= 0) continue;
    const on = k < filled;
    const bump = on && filled - k < 1.5 ? 1.25 : 1;
    g += person(x + c * cell + cell / 2, y + r * cell + cell / 2 + 2, f(a * bump * cell / 46 * 100) / 100, on ? '#FF6B1A' : '#B9C4D6');
  }
  return g;
}
function pill(x, y, w, h, fill, text, size, col = '#fff', anchor = 'middle') {
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${OUT}" stroke-width="5"/>
  <text x="${f(anchor === 'middle' ? x + w / 2 : x + 24)}" y="${f(y + h / 2 + size * 0.36)}" text-anchor="${anchor}" ${FD} font-size="${size}" fill="${col}">${text}</text>`;
}
function outlined(x, y, text, size, fill, opts = '') {
  return `<text x="${f(x)}" y="${f(y)}" ${FD} font-size="${size}" fill="${fill}" stroke="${OUT}" stroke-width="${f(size * 0.16)}" stroke-linejoin="round" paint-order="stroke" ${opts}>${text}</text>`;
}
function topBar(t, idx) {
  let g = pill(140, 60, 800, 96, '#FFFFFF', '% IMMIGRANTS BY COUNTRY', 54, OUT);
  // progress dots
  for (let k = 0; k < N; k++) { const done = k <= idx; const cx = 540 - (N - 1) * 22 + k * 44; g += `<circle cx="${cx}" cy="186" r="${done ? 13 : 9}" fill="${done ? '#FFE14D' : '#ffffff'}" opacity="${done ? 1 : 0.55}" stroke="${OUT}" stroke-width="${done ? 4 : 0}"/>`; }
  return g;
}
function confetti(t, t0, n = 90) {
  if (t < t0) return ''; let g = ''; const cols = ['#FFE14D', '#FF6B1A', '#2EC4F1', '#FF3D7F', '#7CE06A', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const lt = t - t0 - rnd(i, 9) * 0.6; if (lt < 0) continue;
    const x = rnd(i, 1) * W + Math.sin(lt * 3 + i) * 40, y = -40 + lt * (420 + rnd(i, 2) * 380);
    if (y > H) continue;
    g += `<rect x="${f(x)}" y="${f(y)}" width="18" height="10" rx="3" fill="${cols[i % cols.length]}" transform="rotate(${f(lt * 300 * (rnd(i, 3) - 0.5))},${f(x + 9)},${f(y + 5)})"/>`;
  }
  return g;
}
function speedLines(t, u, dir) { // u: 0..1 transition strength
  if (u <= 0) return ''; let g = `<g opacity="${f(u * 0.8 * 100) / 100}">`;
  for (let i = 0; i < 18; i++) { const y = rnd(i, 7) * H, len = 300 + rnd(i, 8) * 600, x = ((rnd(i, 6) * 1600 + t * 4000 * dir) % 1600 + 1600) % 1600 - 300;
    g += `<rect x="${f(x)}" y="${f(y)}" width="${f(len)}" height="${f(6 + rnd(i, 5) * 10)}" rx="6" fill="#fff"/>`; }
  return g + '</g>';
}

/* ---------------------------------------------------------------- COUNTRY CARD */
const CX = 60, CY = 232, CW = 960, CH = 770;
function card(d, t) {
  const lt = t - d.t0, seg = SEG[d.id];
  const cStart = seg.t0 - d.t0 + 0.55, cDur = d.pct > 40 ? 1.3 : 0.9; // count while the number is spoken
  const cu = eOut((lt - cStart) / cDur);
  const val = d.pct * cu, done = lt >= cStart + cDur;
  const pop = done ? 1 + 0.22 * Math.exp(-(lt - cStart - cDur) * 7) * Math.cos((lt - cStart - cDur) * 22) : 1;
  let g = `<rect x="${CX + 10}" y="${CY + 16}" width="${CW}" height="${CH}" rx="48" fill="#000" opacity=".18"/>
  <rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="48" fill="#FFF8EC" stroke="${OUT}" stroke-width="8"/>`;
  // rank badge
  g += pill(CX + 36, CY + 34, 210, 74, '#2B2118', `#${d.i + 1} / ${N}`, 46, '#FFE14D');
  g += `<text x="${CX + CW - 40}" y="${CY + 86}" text-anchor="end" ${FB} font-size="34" fill="#8a7a62">${d.i === 0 ? 'SMALLEST' : d.i === N - 1 ? 'LARGEST!' : 'smallest → largest'}</text>`;
  // flag + name
  const fa = eBack(lt / 0.45);
  g += flag(d.id, CX + 50 + (1 - fa) * -60, CY + 130, 290 * fa, -4 + 3 * Math.sin(t * 3), 2 * Math.sin(t * 4));
  const fs = Math.min(84, Math.floor(540 / (d.name.length * 0.56)));
  const words = d.name.length > 10 && d.name.includes(' ') ? [d.name.slice(0, d.name.lastIndexOf(' ')), d.name.slice(d.name.lastIndexOf(' ') + 1)] : [d.name];
  const nfs = words.length > 1 ? Math.min(66, Math.floor(560 / (Math.max(...words.map(w => w.length)) * 0.56))) : fs;
  words.forEach((w, k) => { g += outlined(CX + 390, CY + 200 + k * (nfs + 6) - (words.length - 1) * nfs * 0.45, w, nfs, '#FFFFFF'); });
  // big percentage
  const pcol = heatColor(d.pct / 80);
  g += `<g transform="translate(${CX + 390},${CY + 370}) scale(${f(pop * 100) / 100})">${outlined(0, 0, fmt(val) + '%', 134, pcol)}</g>`;
  // people grid
  const cell = 31, gx = CX + 70, gy = CY + 392;
  g += grid(gx, gy, cell, Math.round(val), lt, lt / 0.9);
  // explanation on the right of the grid
  const filled = Math.round(d.pct);
  const tx = CX + 450, ty = CY + 460, ea = eOut((lt - cStart - cDur + 0.1) / 0.35);
  if (ea > 0) {
    g += `<g opacity="${f(ea * 100) / 100}" transform="translate(${f((1 - ea) * 40)},0)">`;
    if (filled < 1) g += `<text x="${tx}" y="${ty}" ${FD} font-size="56" fill="${OUT}">Less than</text><text x="${tx}" y="${ty + 66}" ${FD} font-size="56" fill="#FF6B1A">1 in 100</text><text x="${tx}" y="${ty + 126}" ${FD} font-size="50" fill="${OUT}">people!</text>`;
    else g += `<text x="${tx}" y="${ty}" ${FD} font-size="56" fill="${OUT}">${d.pct >= 45 && d.pct < 50 ? 'Almost' : 'About'}</text><text x="${tx}" y="${ty + 66}" ${FD} font-size="60" fill="#FF6B1A">${filled} in 100</text><text x="${tx}" y="${ty + 126}" ${FD} font-size="50" fill="${OUT}">are immigrants</text>`;
    g += `</g>`;
  }
  // legend + source
  g += person(gx + 4, CY + 748, 0.9, '#FF6B1A') + `<text x="${gx + 26}" y="${CY + 758}" ${FB} font-size="28" fill="${OUT}">immigrants</text>`;
  g += person(gx + 200, CY + 748, 0.9, '#B9C4D6') + `<text x="${gx + 222}" y="${CY + 758}" ${FB} font-size="28" fill="${OUT}">born there</text>`;
  // stickers for special facts
  if (d.id === 'USA' && lt > 3.0) g += sticker(CX + 760, CY + 700, lt - 3.0, ['52 MILLION', 'MOST IN', 'THE WORLD'], '#FFE14D', 8);
  if (d.id === 'IDN' && lt > 2.0) g += sticker(CX + 760, CY + 700, lt - 2.0, ['GUYS LIKE ME?', 'RARE!'], '#FF3D7F', -8, '#fff');
  if (d.id === 'AUS' && lt > 2.0) g += sticker(CX + 760, CY + 700, lt - 2.0, ['ALMOST', '1 IN 3!'], '#7CE06A', 7);
  if (d.id === 'SGP' && lt > 0.9) g += sticker(CX + 760, CY + 700, lt - 0.9, ['ALMOST', 'HALF!'], '#2EC4F1', -7, '#fff');
  if (d.id === 'QAT' && lt > 3.4) g += sticker(CX + 760, CY + 700, lt - 3.4, ['LOCALS ARE', 'MINORITY!'], '#FFE14D', 8);
  if (d.id === 'QAT') g += crown(CX + 345, CY + 135, lt);
  return g;
}
function sticker(x, y, lt, lines, fill, rot, col = OUT) {
  const a = eBack(lt / 0.35); const w = Math.max(250, 40 + Math.max(...lines.map(l => l.length)) * 24), h = 40 + lines.length * 52;
  let g = `<g transform="translate(${x},${y}) rotate(${f(rot + 3 * Math.sin(lt * 5))}) scale(${f(a * 82) / 100})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="24" fill="${fill}" stroke="${OUT}" stroke-width="7"/>`;
  lines.forEach((l, k) => { g += `<text x="0" y="${f(-h / 2 + 68 + k * 52)}" text-anchor="middle" ${FD} font-size="${l.length > 9 ? 42 : 48}" fill="${col}">${l}</text>`; });
  return g + '</g>';
}
function crown(x, y, lt) {
  const a = eBack((lt - 1.2) / 0.4); if (a <= 0) return '';
  return `<g transform="translate(${x},${f(y - 30 + 6 * Math.sin(lt * 6))}) rotate(14) scale(${f(a * 100) / 100})"><path d="M-70,30 L-80,-40 L-40,-6 L0,-56 L40,-6 L80,-40 L70,30 Z" fill="#FFD23F" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><circle cx="0" cy="6" r="11" fill="#FF3D7F" stroke="${OUT}" stroke-width="4"/><circle cx="-80" cy="-40" r="9" fill="#FFD23F" stroke="${OUT}" stroke-width="4"/><circle cx="80" cy="-40" r="9" fill="#FFD23F" stroke="${OUT}" stroke-width="4"/><circle cx="0" cy="-56" r="9" fill="#FFD23F" stroke="${OUT}" stroke-width="4"/></g>`;
}

/* ---------------------------------------------------------------- LEADERBOARD (bottom right) */
function leaderboard(t, idx) {
  const x = 440, y = 1060, w = 610;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="400" rx="34" fill="#2B2118" opacity=".82"/>
  <text x="${x + w / 2}" y="${y + 52}" text-anchor="middle" ${FD} font-size="38" fill="#FFE14D">LEADERBOARD</text>`;
  g += `<text x="${x + w / 2}" y="${y + 388}" text-anchor="middle" ${FB} font-size="22" fill="#cdbfa6">Data: UN DESA, International Migrant Stock 2024</text>`;
  const shown = DATA.slice(0, idx + 1).slice(-5).reverse(); // newest on top
  shown.forEach((d, k) => {
    const lt = t - d.t0, a = eOut((lt - 0.2) / 0.35), slide = k === 0 ? (1 - a) * 300 : 0;
    const ry = y + 86 + k * 57 + (k > 0 ? (1 - eOut((t - shown[0].t0 - 0.2) / 0.35)) * -57 : 0);
    if (k === 0 && a <= 0) return;
    const bw = 30 + 190 * Math.sqrt(d.pct / 77);
    g += `<g transform="translate(${f(slide)},0)" opacity="${f((k === 0 ? a : 1 - k * 0.12) * 100) / 100}">`;
    g += flag(d.id, x + 22, ry - 4, 60) + `<text x="${x + 96}" y="${f(ry + 32)}" ${FB} font-size="27" fill="#fff">${({ USA: 'USA', ARE: 'UAE', KOR: 'S. KOREA', SAU: 'S. ARABIA' })[d.id] || d.name}</text>`;
    g += `<rect x="${x + 262}" y="${f(ry + 8)}" width="${f(bw * (k === 0 ? a : 1))}" height="30" rx="15" fill="${heatColor(d.pct / 80)}" stroke="#fff" stroke-width="3"/>`;
    g += `<text x="${f(x + 274 + bw * (k === 0 ? a : 1))}" y="${f(ry + 33)}" ${FD} font-size="28" fill="#fff">${fmt(d.pct)}%</text></g>`;
  });
  return g;
}

/* ---------------------------------------------------------------- BANG BULE */
function envAt(t) { return TIMING.env[Math.max(0, Math.min(TIMING.env.length - 1, Math.round(t * 30)))] || 0; }
function bule(t, x = 222, scale = 0.76) {
  const e = envAt(t), talking = e > 0.1;
  let base = 'happy', move = talking ? M.talkFront(t) : M.idleFront(t);
  const seg = TIMING.segs.find(s => t >= s.t0 - 0.3 && t < s.t0 + s.dur + 0.4) || null, id = seg ? seg.id : null, lt = seg ? t - seg.t0 : 0;
  if (t < 2.4) { move = M.waveFront(t); base = 'happy'; }
  if (id === 'IDN' && lt > 2.0) { move = M.shrug ? M.shrug(lt - 2.0) : move; base = 'laugh'; }
  if (id === 'USA' && lt > 3.0) base = 'surprised';
  if (id === 'MYS') base = 'happy';
  if ((id === 'SAU' || id === 'SGP')) base = 'surprised';
  if (id === 'ARE' && lt < 1.2) { move = M.jumpFront(lt); base = 'surprised'; }
  if (id === 'ARE' && lt >= 1.2) base = 'surprised';
  if (id === 'QAT' && lt > 1.0 && lt < 3.4) { move = M.cheer(lt - 1.0); base = 'laugh'; }
  if (id === 'QAT' && lt >= 3.4) base = 'surprised';
  if (t > OUTRO + 0.2) { move = lt > 2.2 ? M.dance(t, 0.8, 1) : M.waveFront(t); base = 'happy'; }
  const E = Object.assign({}, R.EXPR[base]);
  if (talking && E.eyes !== 'happy') E.mouth = e > 0.42 ? 'talkA' : 'talkO';
  else if (talking) E.mouth = e > 0.42 ? 'laugh' : 'talkO';
  const blink = (t % 3.3) < 0.12;
  return R.draw('jake', { x, y: FLOOR, scale, facing: 1, pose: move, expr: E, outfit: 'jake_explorer', blink, t });
}

/* ---------------------------------------------------------------- HOOK + OUTRO */
function globe(t, cx, cy, r) {
  let g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#3BA7E8" stroke="${OUT}" stroke-width="8"/>`;
  const sp = t * 0.6;
  const land = [[0.2, -0.3, 0.32, 0.22], [0.9, 0.2, 0.25, 0.35], [1.8, -0.1, 0.4, 0.25], [2.7, 0.35, 0.22, 0.18], [3.6, -0.4, 0.3, 0.2], [4.6, 0.1, 0.35, 0.3], [5.5, -0.25, 0.2, 0.15]];
  g += `<clipPath id="gclip"><circle cx="${cx}" cy="${cy}" r="${r - 4}"/></clipPath><g clip-path="url(#gclip)">`;
  for (const [lon, lat, w, h] of land) { const a = lon + sp, x = Math.sin(a); if (Math.cos(a) < -0.1) continue; g += `<ellipse cx="${f(cx + x * r * 0.85)}" cy="${f(cy + lat * r)}" rx="${f(w * r * Math.max(0.2, Math.cos(a)))}" ry="${f(h * r)}" fill="#6DD67A" stroke="${OUT}" stroke-width="5"/>`; }
  g += `</g><path d="M${cx - r * 0.55},${cy - r * 0.6} Q${cx - r * 0.2},${cy - r * 0.9} ${cx + r * 0.25},${cy - r * 0.8}" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".55"/>`;
  return g;
}
function hook(t) {
  let g = background(t, 0.55 + 0.1 * Math.sin(t));
  const zoom = 1 + 0.04 * Math.sin(t * 1.3);
  g += `<g transform="translate(540,960) scale(${f(zoom * 1000) / 1000}) translate(-540,-960)">`;
  // orbiting flags around a globe
  const gy = 800, gr = 170, ga = eBack((t - 0.2) / 0.6);
  g += `<g transform="translate(540,${gy}) scale(${f(ga * 100) / 100}) translate(-540,${-gy})">`;
  const orbit = DATA.map((d, k) => { const a = k / N * Math.PI * 2 + t * 0.7; return { d, x: 540 + Math.cos(a) * 340, y: gy + Math.sin(a) * 100, z: Math.sin(a) }; });
  orbit.filter(o => o.z < 0).forEach(o => (g += flag(o.d.id, o.x - 45, o.y - 30, 90 * (0.8 + 0.2 * o.z))));
  g += globe(t, 540, gy, gr);
  orbit.filter(o => o.z >= 0).forEach(o => (g += flag(o.d.id, o.x - 55, o.y - 36, 110 * (0.85 + 0.25 * o.z))));
  g += `</g>`;
  // title words
  const words = [['WHAT %', 0.4, 124, 300, '#FFFFFF'], ['OF PEOPLE ARE', 0.9, 100, 425, '#FFE14D'], ['IMMIGRANTS?', 1.7, 112, 560, '#FFFFFF']];
  for (const [w, t0, size, y, col] of words) { const a = eBack((t - t0) / 0.35); if (a <= 0) continue; g += `<g transform="translate(540,${y}) scale(${f(a * 100) / 100}) rotate(${f(-3 + 2 * Math.sin(t * 3))})">${outlined(0, 0, w, size, col, 'text-anchor="middle"')}</g>`; }
  g += `</g>`;
  // ordering banner
  const ba = eBack((t - 3.3) / 0.4);
  if (ba > 0) {
    g += `<g transform="translate(610,1110) scale(${f(ba * 100) / 100})"><rect x="-400" y="-62" width="800" height="124" rx="62" fill="#2B2118"/>
      <text x="-225" y="20" text-anchor="middle" ${FD} font-size="54" fill="#7CE6FF">SMALLEST</text>
      <path d="M-90,0 H70 M40,-26 L76,0 L40,26" stroke="#FFE14D" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${f(10 * Math.sin(t * 8))},0)"/>
      <text x="235" y="20" text-anchor="middle" ${FD} font-size="54" fill="#FF7A7A">LARGEST</text></g>`;
  }
  const ca = eBack((t - 5.3) / 0.3);
  if (ca > 0) g += `<g transform="translate(800,1300) rotate(${f(8 + 4 * Math.sin(t * 12))}) scale(${f(ca * 100) / 100})">${pill(-150, -50, 300, 100, '#FF3D7F', 'CRAZY!', 64)}</g>`;
  g += bule(t, 190, 0.76);
  return g;
}
function outro(t) {
  const lt = t - OUTRO;
  let g = background(t, 0.65);
  g += `<rect x="50" y="200" width="980" height="860" rx="48" fill="#FFF8EC" stroke="${OUT}" stroke-width="8"/>`;
  g += `<text x="540" y="282" text-anchor="middle" ${FD} font-size="60" fill="${OUT}">FULL RANKING</text>`;
  DATA.forEach((d, k) => {
    const a = eOut((lt - k * 0.06) / 0.4), y = 316 + k * 56;
    const bw = 30 + 470 * (d.pct / 77) * a;
    g += `<g opacity="${f(a * 100) / 100}">${flag(d.id, 80, y, 66)}<text x="160" y="${y + 36}" ${FB} font-size="30" fill="${OUT}">${({ USA: 'USA', ARE: 'UAE', KOR: 'S. KOREA' })[d.id] || d.name}</text>
      <rect x="370" y="${y + 6}" width="${f(bw)}" height="40" rx="20" fill="${heatColor(d.pct / 80)}" stroke="${OUT}" stroke-width="4"/>
      <text x="${f(384 + bw)}" y="${y + 38}" ${FD} font-size="32" fill="${OUT}">${fmt(d.pct)}%</text></g>`;
  });
  const qa = eBack((lt - 1.0) / 0.4); if (qa > 0) g += `<g transform="translate(960,${316 + 12 * 56 + 6}) scale(${f(qa * 0.5 * 100) / 100})">${crown(0, 0, 9)}</g>`;
  const pa = eBack((lt - 0.6) / 0.4);
  if (pa > 0) g += `<g transform="translate(410,1200) rotate(${f(-3 + 2 * Math.sin(t * 4))}) scale(${f(pa * 100) / 100})"><rect x="-330" y="-90" width="660" height="180" rx="40" fill="#FFE14D" stroke="${OUT}" stroke-width="8"/><path d="M160,86 L260,150 L100,88 Z" fill="#FFE14D" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><rect x="104" y="80" width="54" height="12" fill="#FFE14D"/>
    <text x="0" y="-14" text-anchor="middle" ${FD} font-size="52" fill="${OUT}">WHICH COUNTRY</text><text x="0" y="52" text-anchor="middle" ${FD} font-size="52" fill="#FF3D7F">WOULD YOU LIVE IN?</text></g>`;
  const ka = eBack((lt - 2.3) / 0.35);
  if (ka > 0) g += `<g transform="translate(410,1400) scale(${f(ka * (1 + 0.05 * Math.sin(t * 10)) * 100) / 100})">${pill(-300, -44, 600, 88, '#FF3D3D', 'TELL ME IN THE COMMENTS!', 42)}</g>`;
  g += bule(t, 870, 0.74);
  g += confetti(t, OUTRO + 2.3, 60);
  return g;
}

/* ---------------------------------------------------------------- FRAME */
window.frame = function (t) {
  let g;
  if (t < HOOK_END) g = hook(t);
  else if (t >= OUTRO) g = outro(t);
  else {
    let idx = DATA.findIndex(d => t >= d.t0 && t < d.t1); if (idx < 0) idx = N - 1;
    const d = DATA[idx], lt = t - d.t0;
    const seg = SEG[d.id], countEnd = seg.t0 - d.t0 + 0.55 + (d.pct > 40 ? 1.3 : 0.9);
    const heatTarget = d.pct / 80, prevHeat = idx ? DATA[idx - 1].pct / 80 : 0.2;
    const heat = lerp(prevHeat, heatTarget, eOut((lt - 0.4) / 1.4));
    const flash = d.id === 'QAT' ? Math.max(0, 0.75 - (lt - countEnd) * 2.5) * (lt > countEnd ? 1 : 0) : Math.max(0, 0.25 - (lt - countEnd) * 1.5) * (lt > countEnd ? 1 : 0);
    g = background(t, heat, flash);
    // camera: punch-in on entry, shake on big numbers
    const enter = lt / 0.35, exit = (t - (d.t1 - 0.22)) / 0.22, dir = idx % 2 ? -1 : 1;
    const dx = (1 - eBack(enter)) * 1100 * dir + (exit > 0 ? -eIn(exit) * 1100 * dir : 0);
    const shakeAmt = d.pct > 40 && lt > countEnd && lt < countEnd + 0.5 ? (1 - (lt - countEnd) / 0.5) * (d.id === 'QAT' ? 26 : 12) : 0;
    const sx = shakeAmt * Math.sin(t * 90), sy = shakeAmt * Math.cos(t * 77);
    const z = 1 + 0.05 * Math.exp(-lt * 3) + 0.015 * Math.sin(t * 1.7), rot = 0.8 * Math.sin(t * 1.1 + idx);
    g += `<g transform="translate(${f(540 + dx + sx)},${f(631 + sy)}) scale(${f(z * 1000) / 1000}) rotate(${f(rot)}) translate(-540,-631)">${card(d, t)}</g>`;
    g += speedLines(t, Math.max(1 - enter * 1.6, exit > 0 ? exit : 0), dir);
    g += topBar(t, idx);
    g += leaderboard(t, idx);
    g += bule(t);
    if (d.id === 'QAT') g += confetti(t, d.t0 + countEnd, 110);
  }
  // fade in/out
  if (t < 0.3) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f(1 - t / 0.3)}"/>`;
  if (t > window.DURATION - 0.5) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f((t - window.DURATION + 0.5) / 0.5)}"/>`;
  document.getElementById('root').innerHTML = g;
};
window.EXTRA_DEFS = `<clipPath id="flagclip"><rect width="300" height="200" rx="20"/></clipPath>
<radialGradient id="vign" cx="50%" cy="40%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".35"/></radialGradient>`;
