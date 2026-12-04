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
  let g = pill(110, 60, 860, 96, '#FFFFFF', 'LONGEST HIGHWAY BY COUNTRY', 50, OUT);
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
