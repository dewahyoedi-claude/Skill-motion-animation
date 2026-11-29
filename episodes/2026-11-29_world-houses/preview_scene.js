/* World Houses: preview stills of 4 key scenes (0 credits, code-drawn).
 * t in [0,1) World Street · [1,2) Santorini · [2,3) Djenné · [3,4) West Sumatra · [4,5) Los Angeles
 * node <rig>/scripts/render.js preview_scene.js --preview 0.5,1.5,2.5,3.5 --outdir preview
 */
const R = window.ToonRig, M = R.MOVES;
const W = 1080, H = 1920, FLOOR = 1500, OUT = '#2B2118';
window.DURATION = 5;
const f = n => Math.round(n * 10) / 10;
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const S = (w = 5) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

window.EXTRA_DEFS = `
<linearGradient id="skyBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC8F0"/><stop offset=".7" stop-color="#CBEBFA"/><stop offset="1" stop-color="#FFF3DA"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F86C4"/><stop offset="1" stop-color="#1D5F99"/></linearGradient>
<linearGradient id="skyHot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6B25C"/><stop offset=".6" stop-color="#FAD79A"/><stop offset="1" stop-color="#FCEBC7"/></linearGradient>
<linearGradient id="skyGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD6F2"/><stop offset=".65" stop-color="#E3F4F2"/><stop offset="1" stop-color="#FFF6DE"/></linearGradient>
<linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FB8F0"/><stop offset=".6" stop-color="#FBD9B4"/><stop offset="1" stop-color="#FFE9C2"/></linearGradient>
<linearGradient id="skyLA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B3F7A"/><stop offset=".45" stop-color="#A35C8E"/><stop offset=".8" stop-color="#F29E6B"/><stop offset="1" stop-color="#FFD39A"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".75"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2A1606" stop-opacity=".38"/></radialGradient>
<pattern id="ukir" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#7A1F1A"/><path d="M0,18 Q9,4 18,18 T36,18" fill="none" stroke="#E8B53A" stroke-width="3"/><path d="M0,18 Q9,32 18,18 T36,18" fill="none" stroke="#1F1410" stroke-width="3"/><circle cx="18" cy="18" r="3.5" fill="#E8B53A"/></pattern>
<pattern id="thatch" width="22" height="14" patternUnits="userSpaceOnUse"><rect width="22" height="14" fill="#4A3B30"/><path d="M2,14 L6,0 M10,14 L13,0 M18,14 L21,0" stroke="#2E241D" stroke-width="2.5"/></pattern>
<pattern id="mudtex" width="60" height="40" patternUnits="userSpaceOnUse"><rect width="60" height="40" fill="#B9834E"/><path d="M5,10 q8,-4 16,0 M30,28 q10,-5 20,0 M40,8 q6,3 12,0" fill="none" stroke="#A06E3E" stroke-width="3"/><circle cx="22" cy="30" r="2" fill="#C99760"/></pattern>`;

/* ============================== shared bits */
const cloud = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" opacity=".95"><path d="M-90,20 q-10,-45 40,-45 q15,-40 60,-25 q40,-30 75,10 q45,0 35,40 Z" fill="#fff" ${S(4)}/></g>`;
const gull = (x, y, s = 1) => `<path d="M${x - 18 * s},${y} q${9 * s},${-10 * s} ${18 * s},0 q${9 * s},${-10 * s} ${18 * s},0" fill="none" ${S(4)}/>`;
const sun = (x, y, r, c = '#FFE07A') => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${S(5)}/>`;
const palm = (x, y, h, lean = 0) => {
  const tx = x + lean, ty = y - h;
  let g = `<path d="M${x},${y} Q${x + lean * 0.3},${y - h * 0.5} ${tx},${ty}" fill="none" stroke="${OUT}" stroke-width="22"/><path d="M${x},${y} Q${x + lean * 0.3},${y - h * 0.5} ${tx},${ty}" fill="none" stroke="#9A7650" stroke-width="13"/>`;
  for (let i = 0; i < 7; i++) { const a = -150 + i * 50 + 10 * Math.sin(i); const ex = tx + Math.cos(a * Math.PI / 180) * 130, ey = ty + Math.sin(a * Math.PI / 180) * 70 + 40;
    g += `<path d="M${tx},${ty} Q${(tx + ex) / 2},${Math.min(ty, ey) - 40} ${ex},${ey} Q${(tx + ex) / 2 + 8},${Math.min(ty, ey) - 5} ${tx},${ty}" fill="#4E9A3A" ${S(4)}/>`; }
  return g + `<circle cx="${tx - 8}" cy="${ty + 14}" r="11" fill="#7A5A30" ${S(3)}/><circle cx="${tx + 10}" cy="${ty + 16}" r="11" fill="#7A5A30" ${S(3)}/>`;
};
const flower = (x, y, c, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${OUT}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r / 3}" fill="#FFE07A"/>`;
const bougain = (x, y, w, h, seed) => { let g = `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="#3E7D33" ${S(4)}/>`;
  for (let i = 0; i < 26; i++) { const a = rnd(seed, i) * 6.28, rr = Math.sqrt(rnd(seed, i + 50)); g += flower(x + Math.cos(a) * rr * w * 0.45, y + Math.sin(a) * rr * h * 0.45, i % 3 ? '#D8327A' : '#F25BA0', 7); } return g; };
const cat = (x, y, c = '#E8A04A', fl = 1) => `<g transform="translate(${x},${y}) scale(${fl},1)"><ellipse cx="0" cy="-14" rx="24" ry="14" fill="${c}" ${S(3)}/><circle cx="22" cy="-30" r="12" fill="${c}" ${S(3)}/><path d="M14,-38 l2,-12 l7,8 M26,-40 l6,-10 l3,11" fill="${c}" ${S(3)}/><path d="M-22,-16 q-22,-6 -18,-30" fill="none" ${S(5)}/><path d="M-22,-16 q-22,-6 -18,-30" fill="none" stroke="${c}" stroke-width="2"/><circle cx="26" cy="-31" r="2" fill="${OUT}"/></g>`;
const goat = (x, y, fl = 1) => `<g transform="translate(${x},${y}) scale(${fl},1)"><ellipse cx="0" cy="-48" rx="40" ry="22" fill="#F3EBDD" ${S(4)}/><path d="M-26,-30 v30 M-12,-30 v30 M14,-30 v30 M28,-30 v30" ${S(6)}/><path d="M32,-58 l22,-18 l14,12 l-6,20 l-18,4 Z" fill="#F3EBDD" ${S(4)}/><path d="M52,-74 q-6,-18 -18,-20 M58,-72 q2,-18 -6,-24" fill="none" ${S(4)}/><circle cx="58" cy="-62" r="2.5" fill="${OUT}"/><path d="M64,-46 q2,10 -4,14" fill="none" ${S(3)}/></g>`;
const chicken = (x, y, c = '#C0582E', fl = 1) => `<g transform="translate(${x},${y}) scale(${fl},1)"><ellipse cx="0" cy="-22" rx="20" ry="15" fill="${c}" ${S(3)}/><circle cx="16" cy="-38" r="9" fill="${c}" ${S(3)}/><path d="M24,-38 l8,3 l-8,3 Z" fill="#F2C230" ${S(2)}/><path d="M12,-47 q4,-8 8,0" fill="#D8322E" ${S(2)}/><path d="M-20,-26 q-14,-16 -4,-26 q4,10 10,8" fill="${c}" ${S(3)}/><path d="M-4,-8 v8 M6,-8 v8" ${S(3)}/></g>`;
const person = (x, y, s, body, skin, head = null) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-22,0 L-16,-70 Q0,-80 16,-70 L22,0 Z" fill="${body}" ${S(4)}/><circle cx="0" cy="-92" r="20" fill="${skin}" ${S(4)}/>${head || ''}<path d="M-16,-60 l-14,40 M16,-60 l14,40" ${S(6)}/></g>`;

function placeTag(txt, sub) {
  return `<g transform="translate(60,150)"><rect x="0" y="0" width="${34 + txt.length * 26}" height="78" rx="18" fill="#FFF7E6" ${S(5)}/><text x="22" y="54" font-family="'Baloo 2', cursive" font-weight="700" font-size="44" fill="${OUT}">📍 ${txt}</text>
  ${sub ? `<text x="24" y="118" font-family="'Baloo 2', cursive" font-weight="700" font-size="32" fill="#fff" stroke="${OUT}" stroke-width="7" paint-order="stroke">${sub}</text>` : ''}</g>`;
}
function caption(txt, y = 1190) {
  return `<text x="540" y="${y}" text-anchor="middle" font-family="'Baloo 2', cursive" font-weight="900" font-size="72" fill="#fff" stroke="${OUT}" stroke-width="14" paint-order="stroke">${txt}</text>`;
}
function label(x, y, lines, w = 420) {
  let g = `<g transform="translate(${x},${y})"><rect x="0" y="0" width="${w}" height="${24 + lines.length * 42}" rx="16" fill="#FFF7E6" opacity=".95" ${S(4)}/>`;
  lines.forEach((l, i) => g += `<text x="18" y="${48 + i * 42}" font-family="Patrick Hand, cursive" font-size="36" fill="${OUT}">${l}</text>`);
  return g + '</g>';
}
const ch = (id, x, pose, expr, outfit, o = {}) => R.draw(id, Object.assign({ x, y: FLOOR, scale: 1, facing: 1, pose, expr, outfit, t: 0.3 }, o));

/* foreground dressing for the lower frame: stones, tufts, pebbles, petals (seeded) */
function ground(y0, seed, cols, kinds) {
  let g = '';
  for (let i = 0; i < 70; i++) {
    const x = rnd(seed, i) * W, y = y0 + rnd(seed + 1, i) * (H - y0 - 20), s = 0.6 + (y - y0) / (H - y0) * 0.9, k = kinds[i % kinds.length], c = cols[i % cols.length];
    if (k === 'stone') g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(22 * s)}" ry="${f(12 * s)}" fill="${c}" ${S(3)}/>`;
    if (k === 'tuft') g += `<path d="M${f(x - 14 * s)},${f(y)} l${f(6 * s)},${f(-26 * s)} l${f(6 * s)},${f(20 * s)} l${f(6 * s)},${f(-30 * s)} l${f(6 * s)},${f(28 * s)} l${f(6 * s)},${f(-22 * s)} l${f(4 * s)},${f(26 * s)}" fill="${c}" ${S(3)}/>`;
    if (k === 'pebble') g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(5 * s)}" fill="${c}"/>`;
    if (k === 'petal') g += flower(x, y, c, 7 * s);
    if (k === 'tile') g += `<path d="M${f(x)},${f(y)} h${f(70 * s)}" stroke="${c}" stroke-width="${f(4 * s)}" stroke-linecap="round"/>`;
  }
  return g;
}

/* ============================== 1. WORLD STREET */
function worldStreet() {
  let g = `<rect width="${W}" height="${H}" fill="url(#skyDusk)"/>` + sun(820, 300, 80) + cloud(220, 260, 1) + cloud(700, 520, .8) + gull(480, 380) + gull(530, 350, .8);
  // far hills + mini skyline
  g += `<path d="M0,900 Q200,780 420,860 T820,830 T1080,860 L1080,1100 L0,1100 Z" fill="#B9D7A0" ${S(4)}/>`;
  for (let i = 0; i < 14; i++) { const x = i * 80 + 10, h = 60 + rnd(i, 1) * 120; g += `<rect x="${x}" y="${960 - h}" width="64" height="${h}" fill="#D9C7E6" stroke="#9C88B5" stroke-width="3"/><rect x="${x + 14}" y="${975 - h}" width="12" height="14" fill="#FFF4C2"/><rect x="${x + 38}" y="${975 - h}" width="12" height="14" fill="#FFF4C2"/>`; }
  // six houses side by side (mid layer)
  const base = 1260;
  // a) Santorini cube + dome
  g += `<rect x="20" y="${base - 200}" width="170" height="200" fill="#FBFBF7" ${S(5)}/><path d="M50,${base - 200} a55,55 0 0 1 110,0 Z" fill="#2F6FC0" ${S(5)}/><rect x="80" y="${base - 110}" width="50" height="110" rx="25" fill="#2F6FC0" ${S(4)}/>`;
  // b) gassho
  g += `<path d="M190,${base} L190,${base - 120} L285,${base - 330} L380,${base - 120} L380,${base} Z" fill="#C9A577" ${S(5)}/><path d="M175,${base - 110} L285,${base - 345} L395,${base - 110} Z" fill="url(#thatch)" ${S(5)}/><rect x="255" y="${base - 230}" width="60" height="40" fill="#F5E6C8" ${S(3)}/>`;
  // c) Djenné mud
  g += `<rect x="395" y="${base - 230}" width="150" height="230" fill="url(#mudtex)" ${S(5)}/>`;
  for (let k = 0; k < 4; k++) g += `<path d="M${410 + k * 38},${base - 230} l12,-30 l12,30" fill="#B9834E" ${S(4)}/><path d="M${405 + k * 38},${base - 170} h-22" ${S(5)}/>`;
  g += `<rect x="450" y="${base - 90}" width="44" height="90" fill="#6E4528" ${S(4)}/>`;
  // d) Amsterdam narrow
  g += `<path d="M560,${base} V${base - 330} h20 v-20 h20 v-20 h40 v20 h20 v20 h20 V${base} Z" fill="#8E3B2E" ${S(5)}/><path d="M620,${base - 370} v-30 h30" fill="none" ${S(5)}/>`;
  for (let r = 0; r < 4; r++) g += `<rect x="585" y="${base - 300 + r * 70}" width="34" height="46" fill="#FFF4C2" ${S(3)}/><rect x="642" y="${base - 300 + r * 70}" width="34" height="46" fill="#FFF4C2" ${S(3)}/>`;
  // e) Ger
  g += `<path d="M700,${base} V${base - 90} Q790,${base - 190} 880,${base - 90} V${base} Z" fill="#F6F0E2" ${S(5)}/><path d="M700,${base - 90} Q790,${base - 190} 880,${base - 90}" fill="none" stroke="#C23B3B" stroke-width="12"/><rect x="772" y="${base - 70}" width="36" height="70" fill="#E8A030" ${S(4)}/><rect x="783" y="${base - 210}" width="14" height="40" fill="#777" ${S(3)}/>`;
  // f) Rumah Gadang
  g += `<rect x="900" y="${base - 140}" width="170" height="100" fill="url(#ukir)" ${S(5)}/><path d="M890,${base - 290} Q985,${base - 120} 1080,${base - 290} L1060,${base - 140} L910,${base - 140} Z" fill="url(#thatch)" ${S(5)}/><path d="M905,${base} V${base - 40} M1060,${base} V${base - 40} M985,${base} V${base - 40}" ${S(8)}/>`;
  // sidewalk + road + bunting + signposts + details
  g += `<rect x="0" y="${base}" width="${W}" height="${FLOOR - base}" fill="#E8D7B4" ${S(4)}/>`;
  for (let i = 0; i < 12; i++) g += `<path d="M${i * 95},${base} v${FLOOR - base}" stroke="#CDBA92" stroke-width="3"/>`;
  g += `<path d="M0,${base - 380} Q540,${base - 300} 1080,${base - 390}" fill="none" ${S(3)}/>`;
  for (let i = 0; i < 16; i++) { const x = 30 + i * 66, y = base - 378 + Math.sin(i / 15 * Math.PI) * 60; g += `<path d="M${x},${y} l18,40 l18,-40 Z" fill="${['#FF6B4A', '#FFD93D', '#4FB0E8', '#7DD87D'][i % 4]}" ${S(3)}/>`; }
  g += `<rect x="1000" y="${base - 10}" width="12" height="${FLOOR - base + 10}" fill="#6E4528" ${S(3)}/>`;
  [['GREECE', -1], ['JAPAN', 1], ['MALI', -1], ['NL', 1], ['MONGOLIA', -1], ['INDONESIA', 1]].forEach(([n, d], i) => {
    const y = base - 210 + i * 34; g += `<path d="M1006,${y} h${d * 100} l${d * 18},14 l${-d * 18},14 h${-d * 100} Z" fill="${['#4FB0E8', '#FF6B4A', '#E8A030', '#7DD87D', '#FFD93D', '#D8327A'][i]}" ${S(3)}/><text x="${1006 + d * 54}" y="${y + 22}" text-anchor="middle" font-family="'Baloo 2', cursive" font-weight="700" font-size="18" fill="${OUT}">${n}</text>`; });
  g += `<rect x="30" y="${base - 10}" width="46" height="90" rx="10" fill="#C23B3B" ${S(4)}/><rect x="38" y="${base + 10}" width="30" height="8" fill="${OUT}"/>` + cat(140, base + 40, '#555') + flower(220, base + 30, '#FF6B4A') + flower(240, base + 44, '#FFD93D');
  g += `<rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#9AA0A6"/><path d="M0,${FLOOR + 140} h${W}" stroke="#fff" stroke-width="10" stroke-dasharray="60 40"/>`;
  g += ground(FLOOR + 10, 11, ['#80868C', '#B3B8BD', '#6E7378'], ['pebble', 'tile', 'pebble']) + `<rect x="620" y="1700" width="160" height="26" rx="13" fill="#6E7378" ${S(3)}/><ellipse cx="250" cy="1800" rx="110" ry="26" fill="#8FC6E8" opacity=".8"/>`;
  for (let i = 0; i < 6; i++) g += `<rect x="${380 + i * 60}" y="1760" width="36" height="130" fill="#F2EFE6" opacity=".9"/>`;
  // crew
  g += ch('emma', 170, M.cheer(0.2), 'laugh', 'emma_casual', { scale: .85, y: FLOOR + 40 }) + ch('kwame', 935, M.cheer(0.5), 'laugh', 'kwame_casual', { scale: .85, y: FLOOR + 40 })
    + ch('budi', 690, M.waveFront(0.3), 'happy', 'budi_casual', { scale: .85, y: FLOOR + 40 }) + ch('jake', 420, M.jumpFront(0.55), 'surprised', 'jake_explorer', { scale: .95, y: FLOOR + 40 });
  g += `<text x="540" y="150" text-anchor="middle" font-family="'Baloo 2', cursive" font-weight="900" font-size="66" fill="#FFD93D" stroke="${OUT}" stroke-width="14" paint-order="stroke">WHY IS EVERY HOUSE</text><text x="540" y="230" text-anchor="middle" font-family="'Baloo 2', cursive" font-weight="900" font-size="66" fill="#FFD93D" stroke="${OUT}" stroke-width="14" paint-order="stroke">DIFFERENT?! 🌍</text>`;
  return g + caption('every house is an ANSWER!', 720);
}

/* ============================== 2. SANTORINI */
function santorini() {
  let g = `<rect width="${W}" height="${H}" fill="url(#skyBlue)"/>` + sun(900, 160, 70, '#FFE58A') + cloud(180, 120, .7) + gull(620, 210) + gull(680, 180, .7) + gull(300, 250, .8);
  // sea + Thirasia island + boats
  g += `<rect x="0" y="560" width="${W}" height="500" fill="url(#sea)"/><path d="M-20,600 Q160,520 360,580 Q420,600 460,600 Z" fill="#B88A6A" ${S(4)}/><path d="M-20,600 Q160,540 360,590" fill="none" stroke="#fff" stroke-width="5"/>`;
  for (let i = 0; i < 8; i++) g += `<path d="M${40 + i * 140},${640 + (i % 3) * 30} q20,-8 40,0" fill="none" stroke="#9FD3F5" stroke-width="4"/>`;
  g += `<path d="M560,700 h120 l-20,26 h-80 Z" fill="#fff" ${S(4)}/><path d="M615,700 v-80 l40,70 Z" fill="#F6F0E2" ${S(3)}/><path d="M760,780 h70 l-12,16 h-46 Z" fill="#E86A3A" ${S(3)}/><path d="M200,820 h90 l-14,18 h-62 Z" fill="#FFD93D" ${S(3)}/>`;
  // volcanic cliff strata
  g += `<path d="M0,1500 L0,820 Q140,760 260,800 Q420,700 600,760 Q780,640 1080,700 L1080,1500 Z" fill="#9A5A3E" ${S(5)}/>`;
  for (let k = 0; k < 6; k++) g += `<path d="M0,${880 + k * 90} Q300,${840 + k * 90} 540,${870 + k * 90} T1080,${800 + k * 100}" fill="none" stroke="${['#B8704C', '#7E4630', '#C98D62', '#6B3A28', '#B8704C', '#8A5036'][k]}" stroke-width="16" opacity=".8"/>`;
  // stacked cave houses: terraces of white boxes
  const rows = [[760, 9, 0.55], [880, 8, 0.66], [1010, 7, 0.78], [1150, 6, 0.9]];
  rows.forEach(([y, n, s], ri) => {
    for (let i = 0; i < n; i++) {
      const w = (110 + rnd(ri, i) * 50) * s, h = (90 + rnd(i, ri) * 50) * s, x = i * (W / n) + rnd(ri + 3, i) * 30 - 20;
      const type = Math.floor(rnd(ri * 7, i) * 4);
      g += `<rect x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="#FCFCF8" ${S(4)}/>`;
      if (type === 0) g += `<path d="M${f(x)},${f(y - h)} q${f(w / 2)},${f(-h * 0.45)} ${f(w)},0" fill="#FCFCF8" ${S(4)}/>`; // barrel vault (yposkafa)
      if (type === 1) g += `<path d="M${f(x + w * 0.2)},${f(y - h)} a${f(w * 0.3)},${f(w * 0.3)} 0 0 1 ${f(w * 0.6)},0 Z" fill="#2F6FC0" ${S(4)}/><path d="M${f(x + w / 2)},${f(y - h - w * 0.3)} v-22 m-9,9 h18" ${S(3)}/>`;
      g += `<rect x="${f(x + w * 0.38)}" y="${f(y - h * 0.62)}" width="${f(w * 0.24)}" height="${f(h * 0.62)}" rx="${f(w * 0.12)}" fill="${type === 2 ? '#2F6FC0' : '#3C8FD8'}" ${S(3)}/>`;
      if (w > 70) g += `<rect x="${f(x + w * 0.08)}" y="${f(y - h * 0.7)}" width="${f(w * 0.18)}" height="${f(h * 0.25)}" fill="#7EC0E8" ${S(2.5)}/><rect x="${f(x + w * 0.74)}" y="${f(y - h * 0.7)}" width="${f(w * 0.18)}" height="${f(h * 0.25)}" fill="#7EC0E8" ${S(2.5)}/>`;
      if (rnd(i, ri + 9) > 0.6) g += bougain(x + w, y - h * 0.3, 60 * s, 46 * s, ri * 10 + i);
      if (rnd(i + 2, ri) > 0.75) g += `<rect x="${f(x + 6)}" y="${f(y - 18 * s)}" width="${f(16 * s)}" height="${f(18 * s)}" fill="#C86A3C" ${S(2)}/>` + flower(x + 14, y - 22 * s, '#FF6B4A', 6);
    }
    g += `<path d="M0,${y} H${W}" ${S(4)}/><rect x="0" y="${y}" width="${W}" height="12" fill="#F2EFE6"/>`;
  });
  // bell tower + windmill
  g += `<rect x="830" y="640" width="70" height="130" fill="#FCFCF8" ${S(4)}/><path d="M845,700 a20,20 0 0 1 40,0 v20 h-40 Z" fill="#7EC0E8" ${S(3)}/><circle cx="865" cy="712" r="8" fill="#C99A3A" ${S(2)}/><path d="M820,640 h90 l-45,-40 Z" fill="#2F6FC0" ${S(4)}/><path d="M865,600 v-30 m-12,12 h24" ${S(4)}/>`;
  g += `<path d="M120,760 l20,-110 h40 l20,110 Z" fill="#FCFCF8" ${S(4)}/><path d="M140,650 a20,16 0 0 1 40,0 Z" fill="#6E4528" ${S(3)}/>`;
  for (let k = 0; k < 6; k++) { const a = k * 60 + 15, x2 = 160 + Math.cos(a * Math.PI / 180) * 90, y2 = 640 + Math.sin(a * Math.PI / 180) * 90; g += `<path d="M160,640 L${f(x2)},${f(y2)}" ${S(4)}/><path d="M${f(160 + Math.cos(a * Math.PI / 180) * 30)},${f(640 + Math.sin(a * Math.PI / 180) * 30)} L${f(x2)},${f(y2)} L${f(x2 + Math.cos((a + 90) * Math.PI / 180) * 26)},${f(y2 + Math.sin((a + 90) * Math.PI / 180) * 26)} Z" fill="#F6F0E2" ${S(2.5)}/>`; }
  // foreground terrace: steps, wall, laundry, cats, pots
  g += `<path d="M0,1300 H${W} V${H} H0 Z" fill="#F2EFE6" ${S(5)}/><path d="M0,1300 H${W}" stroke="#2F6FC0" stroke-width="10"/>`;
  for (let i = 0; i < 5; i++) g += `<path d="M${640 + i * 60},${1300 + i * 40} h${440 - i * 60}" ${S(4)}/>`;
  g += `<path d="M40,1100 Q300,1160 560,1100" fill="none" ${S(3)}/><rect x="120" y="1120" width="60" height="70" fill="#FF6B4A" ${S(3)}/><rect x="230" y="1135" width="50" height="60" fill="#4FB0E8" ${S(3)}/><rect x="330" y="1132" width="70" height="56" fill="#FFD93D" ${S(3)}/><rect x="440" y="1118" width="44" height="66" fill="#fff" ${S(3)}/>`;
  g += `<rect x="20" y="1220" width="90" height="80" fill="#FCFCF8" ${S(4)}/><rect x="960" y="1200" width="100" height="100" fill="#FCFCF8" ${S(4)}/>` + cat(65, 1220, '#E8A04A') + cat(1010, 1200, '#555', -1) + bougain(80, 1310, 150, 90, 99) + bougain(1010, 1320, 140, 80, 98);
  for (let i = 0; i < 4; i++) g += `<path d="M${130 + i * 40},${FLOOR + 20} l8,-46 h24 l8,46 Z" fill="#C86A3C" ${S(3)}/>` + flower(150 + i * 40, FLOOR - 36, i % 2 ? '#FF6B4A' : '#D8327A', 10);
  g += ground(FLOOR - 160, 21, ['#E3DED2', '#2F6FC0', '#D8327A', '#C86A3C'], ['tile', 'tile', 'petal', 'stone']);
  // sun arrows bouncing off a wall (diagram)
  g += label(560, 300, ['☀️ White lime bounces', 'the heat away', '⛰️ Yposkafa: homes dug', 'into volcanic rock'], 470);
  g += `<path d="M700,520 l90,90" stroke="#FF6B4A" stroke-width="8" marker-end=""/><path d="M790,610 l90,-90" stroke="#FFB03A" stroke-width="8" stroke-dasharray="14 10"/>`;
  // characters
  g += ch('emma', 470, M.point(0.4), 'talkA', 'emma_dress', { scale: 1.05, y: FLOOR + 120 }) + ch('jake', 230, M.idleFront(0.3), 'curious', 'jake_casual', { scale: .9, y: FLOOR + 120 });
  return g + placeTag('Santorini, Greece') + caption('Why so WHITE? 🤔', 900);
}

/* ============================== 3. DJENNÉ */
function djenne() {
  let g = `<rect width="${W}" height="${H}" fill="url(#skyHot)"/>` + sun(150, 200, 90, '#FFF0B0') + gull(700, 240) + gull(760, 210, .7);
  // Great Mosque silhouette (back)
  const mx = 240, my = 900;
  g += `<rect x="${mx}" y="${my - 170}" width="600" height="170" fill="#C6905A" ${S(5)}/>`;
  [[mx + 60, 330], [mx + 300, 420], [mx + 540, 330]].forEach(([x, h]) => {
    g += `<path d="M${x - 55},${my - 170} L${x - 40},${my - h} Q${x},${my - h - 50} ${x + 40},${my - h} L${x + 55},${my - 170} Z" fill="#C6905A" ${S(5)}/><ellipse cx="${x}" cy="${my - h - 46}" rx="12" ry="16" fill="#F6F0E2" ${S(3)}/>`;
    for (let r = 0; r < 6; r++) g += `<path d="M${x - 44 + r * 2},${my - 200 - r * ((h - 220) / 6)} h-24 M${x + 44 - r * 2},${my - 200 - r * ((h - 220) / 6)} h24" ${S(5)}/>`;
  });
  for (let i = 0; i < 18; i++) g += `<path d="M${mx + 20 + i * 33},${my - 170} l10,-36 l10,36" fill="#C6905A" ${S(3)}/>`;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) g += `<path d="M${mx + 30 + i * 36},${my - 140 + r * 45} v-1 h-16" ${S(4)}/>`;
  // river band + pirogues
  g += `<rect x="0" y="${my}" width="${W}" height="70" fill="#6FA7B8" ${S(4)}/><path d="M80,${my + 40} q60,18 140,0 l-10,-10 h-120 Z" fill="#6E4528" ${S(3)}/><path d="M640,${my + 30} q70,18 160,0 l-10,-10 h-140 Z" fill="#8A5A30" ${S(3)}/>` + person(150, my + 30, .45, '#2F6FC0', '#5E3720') + person(720, my + 20, .45, '#E8A030', '#5E3720');
  // mid row of two-storey mud houses with toron poles
  const hy = 1300;
  for (let i = 0; i < 5; i++) {
    const x = -40 + i * 230, w = 210, h = 300 + rnd(i, 4) * 80;
    g += `<rect x="${x}" y="${hy - h}" width="${w}" height="${h}" fill="url(#mudtex)" ${S(5)}/>`;
    for (let k = 0; k < 5; k++) g += `<path d="M${x + 8 + k * 46},${hy - h} l10,-38 l10,38" fill="#B9834E" ${S(4)}/>`;
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) g += `<path d="M${x + 25 + k * 52},${hy - h + 60 + r * 110} v-1 h-18" ${S(5)}/>`;
    g += `<rect x="${x + 75}" y="${hy - 130}" width="60" height="130" fill="#6E4528" ${S(4)}/><circle cx="${x + 124}" cy="${hy - 66}" r="5" fill="#E8B53A"/>`;
    g += `<rect x="${x + 70}" y="${hy - h + 90}" width="70" height="56" fill="#3B2A1E" ${S(4)}/><path d="M${x + 70},${hy - h + 118} h70 M${x + 105},${hy - h + 90} v56" stroke="#C6905A" stroke-width="4"/>`;
  }
  // plasterer on a ladder
  g += `<path d="M880,1300 L940,1000 M940,1300 L1000,1000" ${S(6)}/>`; for (let k = 0; k < 7; k++) g += `<path d="M${886 + k * 8.5},${1270 - k * 42} h60" ${S(5)}/>`;
  g += person(960, 1130, .8, '#F6F0E2', '#5E3720') + `<path d="M990,1060 l40,-20" ${S(6)}/><rect x="1020" y="1030" width="34" height="16" fill="#8A5A30" ${S(3)}/>`;
  // market in front: mats, pots, calabashes, goats
  g += `<rect x="0" y="${hy}" width="${W}" height="${H - hy}" fill="#D9A86A"/><path d="M0,${hy} H${W}" ${S(5)}/>`;
  for (let i = 0; i < 40; i++) g += `<circle cx="${f(rnd(i, 1) * W)}" cy="${f(hy + 20 + rnd(i, 2) * 180)}" r="${f(2 + rnd(i, 3) * 4)}" fill="#B88550"/>`;
  g += `<path d="M30,1440 l20,-60 h240 l20,60 Z" fill="#E86A3A" ${S(4)}/><path d="M60,1420 h220" stroke="#FFD93D" stroke-width="6" stroke-dasharray="20 12"/>`;
  [[80, '#8A4A22'], [140, '#B5652E'], [200, '#6E3A1E'], [250, '#E8B53A']].forEach(([x, c], i) => g += i < 3 ? `<path d="M${x - 24},1400 q-8,-40 24,-50 q32,10 24,50 Z" fill="${c}" ${S(3)}/>` : `<ellipse cx="${x}" cy="1396" rx="28" ry="18" fill="${c}" ${S(3)}/>`);
  g += goat(860, 1470, -1) + goat(980, 1430) + chicken(700, 1440) + person(70, 1380, .7, '#7A1F7A', '#7A4A2C', `<path d="M-22,-104 q22,-30 44,0" fill="#FFD93D" ${S(3)}/>`);
  g += ground(FLOOR - 120, 31, ['#B88550', '#8A5A30', '#E8B53A', '#C99760'], ['stone', 'pebble', 'pebble', 'stone']) + `<path d="M380,1820 q20,-50 60,-40 M460,1860 q20,-50 60,-40" fill="none" stroke="#A07040" stroke-width="8"/><ellipse cx="200" cy="1760" rx="70" ry="40" fill="#C8A060" ${S(4)}/><ellipse cx="200" cy="1748" rx="52" ry="18" fill="#E86A3A" ${S(3)}/>` + chicken(120, 1880, '#E8A030');
  // diagram: brick -> plaster layers
  g += `<g transform="translate(620,300)"><rect x="0" y="0" width="420" height="230" rx="20" fill="#FFF7E6" ${S(5)}/>`;
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g += `<rect x="${24 + k * 64 + (r % 2) * 30}" y="${30 + r * 46}" width="60" height="40" fill="#A86E3C" ${S(3)}/>`;
  g += `<rect x="300" y="26" width="34" height="140" fill="#C99760" ${S(3)}/><path d="M340,96 h20" ${S(4)}/><text x="24" y="210" font-family="Patrick Hand, cursive" font-size="30" fill="${OUT}">earth bricks + river mud, yearly</text></g>`;
  g += ch('kwame', 520, M.kneel(0.2), 'curious', 'kwame_print', { scale: 1.05, y: FLOOR + 80, groundAll: true });
  return g + placeTag('Djenné, Mali') + caption('MUD! 🤩', 900);
}

/* ============================== 4. WEST SUMATRA */
function sumatra() {
  let g = `<rect width="${W}" height="${H}" fill="url(#skyGreen)"/>` + cloud(800, 300, .8) + cloud(260, 420, .6);
  // volcano + hills
  g += `<path d="M120,900 L430,420 Q480,380 530,420 L860,900 Z" fill="#7C8FA6" ${S(5)}/><path d="M400,470 L430,420 Q480,380 530,420 L560,470 Q520,450 480,480 Q440,450 400,470 Z" fill="#E9EEF4" ${S(3)}/>` + cloud(480, 380, .5);
  g += `<path d="M0,880 Q250,760 520,860 T1080,820 L1080,1000 L0,1000 Z" fill="#5E9C48" ${S(5)}/>`;
  // rice terraces (sawah) with water reflections
  for (let k = 0; k < 6; k++) { const y = 950 + k * 55; g += `<path d="M0,${y} Q270,${y - 30} 540,${y} T1080,${y - 10} V${y + 55} H0 Z" fill="${k % 2 ? '#8CC25A' : '#A9D67A'}" ${S(3)}/>`;
    for (let i = 0; i < 22; i++) g += `<path d="M${i * 50 + (k % 2) * 25},${y + 30} v-14 m-5,7 l5,-7 l5,7" stroke="#3E7D33" stroke-width="3" fill="none"/>`; }
  // palms
  g += palm(60, 1150, 360, 40) + palm(1010, 1120, 330, -50) + palm(930, 1060, 250, 30);
  // rangkiang rice barns
  const barn = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-40" y="-120" width="80" height="80" fill="url(#ukir)" ${S(4)}/><path d="M-60,-180 Q0,-90 60,-180 L44,-120 L-44,-120 Z" fill="url(#thatch)" ${S(4)}/><path d="M-30,0 V-40 M30,0 V-40" ${S(7)}/></g>`;
  g += barn(150, 1310, 1) + barn(260, 1300, .85);
  // Rumah Gadang (hero house)
  const hx = 640, hy = 1320;
  g += `<rect x="${hx - 330}" y="${hy - 40}" width="660" height="40" fill="#3B2A1E" ${S(4)}/>`;
  for (let i = 0; i < 9; i++) g += `<path d="M${hx - 310 + i * 77},${hy} V${hy - 50}" ${S(10)}/><path d="M${hx - 310 + i * 77},${hy} V${hy - 50}" stroke="#6E4528" stroke-width="5"/>`;
  g += `<path d="M${hx - 320},${hy - 40} L${hx - 300},${hy - 250} H${hx + 300} L${hx + 320},${hy - 40} Z" fill="url(#ukir)" ${S(5)}/>`;
  for (let i = 0; i < 7; i++) g += `<rect x="${hx - 280 + i * 82}" y="${hy - 210}" width="54" height="70" fill="#1F1410" ${S(3)}/><path d="M${hx - 280 + i * 82},${hy - 175} h54" stroke="#E8B53A" stroke-width="4"/>`;
  g += `<path d="M${hx - 320},${hy - 120} H${hx + 320}" stroke="#E8B53A" stroke-width="8"/>`;
  // gonjong roofs: two side, one main (tips like buffalo horns)
  const gonjong = (cx, w, top, dip, fill = 'url(#thatch)') => `<path d="M${cx - w / 2},${top} Q${cx - w * 0.25},${dip} ${cx},${dip + 20} Q${cx + w * 0.25},${dip} ${cx + w / 2},${top} L${cx + w * 0.38},${hy - 240} L${cx - w * 0.38},${hy - 240} Z" fill="${fill}" ${S(5)}/><path d="M${cx - w / 2},${top} l-6,-22 M${cx + w / 2},${top} l6,-22" stroke="#E8B53A" stroke-width="6"/>`;
  g += gonjong(hx - 250, 260, hy - 560, hy - 330) + gonjong(hx + 250, 260, hy - 560, hy - 330) + gonjong(hx, 520, hy - 700, hy - 420);
  // stairs + grandmother & granddaughter
  g += `<path d="M${hx - 50},${hy} l20,-40 h60 l20,40 Z" fill="#8A5A30" ${S(4)}/>`;
  g += person(hx - 90, hy - 40, .75, '#2E9C94', '#C98D5E', `<path d="M-22,-100 q22,-26 44,0 v8 h-44 Z" fill="#E86A3A" ${S(3)}/>`) + person(hx - 40, hy - 40, .5, '#FFD93D', '#C98D5E');
  // yard: fence, chickens, flowers
  g += `<rect x="0" y="${hy}" width="${W}" height="${H - hy}" fill="#9BC66A"/><path d="M0,${hy} H${W}" ${S(4)}/>`;
  for (let i = 0; i < 18; i++) g += `<path d="M${i * 62},${hy + 150} v-70" ${S(6)}/>`; g += `<path d="M0,${hy + 100} H${W} M0,${hy + 130} H${W}" ${S(5)}/>`;
  g += chicken(860, 1480) + chicken(940, 1470, '#F3EBDD', -1) + chicken(340, 1475, '#2B2118', 1);
  for (let i = 0; i < 9; i++) g += flower(40 + i * 120, 1495 + (i % 2) * 14, ['#FF6B4A', '#FFD93D', '#D8327A'][i % 3], 11);
  g += ground(FLOOR - 140, 41, ['#5E9C48', '#7DBA55', '#FF6B4A', '#FFD93D', '#B3A58A'], ['tuft', 'tuft', 'petal', 'petal', 'stone']) + `<path d="M540,${H} Q600,1700 640,${hy}" fill="none" stroke="#D9C29A" stroke-width="90"/>`;
  g += label(30, 300, ['🐃 Roof tips like buffalo horns', '   (legend of a buffalo contest)', '👩‍👧 Owned by women:', '   mother → daughter'], 470);
  g += ch('budi', 560, M.waveFront(0.35), 'happy', 'budi_casual', { scale: 1.05, y: FLOOR + 100 }) + ch('emma', 860, M.point(0.4), 'surprised', 'emma_casual', { scale: .9, y: FLOOR + 100, facing: -1 });
  return g + placeTag('West Sumatra, Indonesia') + caption('Buffalo horns! 🐃', 900);
}


/* ============================== 5. LOS ANGELES (respectful ending + campaign) */
function sitter(x, y, s, shirt, skin, pants, extra = '') {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-20,-10 h70 v-26 h-70 Z" fill="${pants}" ${S(4)}/><path d="M42,-10 v-46 h18 v46 Z" fill="${pants}" ${S(4)}/><path d="M-26,-30 L-18,-110 Q0,-120 18,-110 L24,-30 Z" fill="${shirt}" ${S(4)}/><circle cx="0" cy="-134" r="22" fill="${skin}" ${S(4)}/><path d="M-9,-136 h4 M6,-136 h4" ${S(3)}/><path d="M-6,-124 q6,4 12,0" fill="none" ${S(3)}/>${extra}</g>`;
}
function tent(x, y, w, h, c, flap) {
  return `<path d="M${x - w / 2},${y} Q${x},${y - h * 1.35} ${x + w / 2},${y} Z" fill="${c}" ${S(5)}/><path d="M${x},${y - h} L${x - w * 0.12},${y} H${x + w * 0.12} Z" fill="${flap}" ${S(3)}/><path d="M${x - w / 2 + 10},${y - 10} Q${x},${y - h * 1.2} ${x + w / 2 - 10},${y - 10}" fill="none" stroke="#fff" stroke-width="3" opacity=".35"/>`;
}
function losAngeles() {
  let g = `<rect width="${W}" height="${H}" fill="url(#skyLA)"/>`;
  for (let i = 0; i < 30; i++) g += `<circle cx="${f(rnd(i, 7) * W)}" cy="${f(rnd(i, 8) * 380)}" r="${f(1.5 + rnd(i, 9) * 2.5)}" fill="#FFF6D8" opacity=".8"/>`;
  g += `<circle cx="820" cy="700" r="120" fill="#FFC27A" opacity=".55"/>`;
  // generic downtown skyline (no real logos)
  for (let i = 0; i < 12; i++) { const x = 20 + i * 88, h = 220 + rnd(i, 3) * 360; g += `<rect x="${x}" y="${960 - h}" width="76" height="${h}" fill="#4B3F6B" stroke="#2E2650" stroke-width="3"/>`;
    for (let r = 0; r < h / 40 - 1; r++) for (let k = 0; k < 3; k++) if (rnd(i * 13 + r, k) > 0.45) g += `<rect x="${x + 10 + k * 22}" y="${985 - h + r * 40}" width="12" height="16" fill="#FFE08A" opacity=".85"/>`; }
  // hills + palms
  g += `<path d="M0,930 Q300,840 600,910 T1080,890 L1080,1000 L0,1000 Z" fill="#5A4A6E" ${S(3)}/>`;
  [[80, 960, 560], [210, 960, 470], [880, 960, 600], [1000, 960, 520]].forEach(([x, y, h]) => { g += `<path d="M${x},${y} L${x + 6},${y - h}" stroke="${OUT}" stroke-width="12"/><path d="M${x},${y} L${x + 6},${y - h}" stroke="#4A3B30" stroke-width="6"/>`;
    for (let k = 0; k < 8; k++) { const a = k * 45; g += `<path d="M${x + 6},${y - h} q${f(Math.cos(a * Math.PI / 180) * 50)},${-20} ${f(Math.cos(a * Math.PI / 180) * 80)},${f(30 + Math.abs(Math.sin(a * Math.PI / 180)) * 30)}" fill="none" stroke="#2E3A2A" stroke-width="9" stroke-linecap="round"/>`; } });
  // freeway overpass
  g += `<rect x="0" y="1000" width="${W}" height="70" fill="#9A97A6" ${S(5)}/><rect x="0" y="986" width="${W}" height="16" fill="#B8B5C4" ${S(3)}/>`;
  for (let i = 0; i < 12; i++) g += `<rect x="${i * 92 + 4}" y="972" width="10" height="16" fill="#8A8796"/>`;
  [140, 540, 940].forEach(x => g += `<rect x="${x - 34}" y="1070" width="68" height="300" fill="#8C8998" ${S(4)}/><path d="M${x - 20},1100 v240" stroke="#7A7786" stroke-width="5"/>`);
  g += `<rect x="0" y="1070" width="${W}" height="300" fill="#2E2650" opacity=".25"/>`;
  // wall murals (abstract colour shapes) + streetlights
  g += `<path d="M300,1140 q60,-50 120,0 t120,0" fill="none" stroke="#F2C230" stroke-width="12" opacity=".7"/><circle cx="740" cy="1180" r="40" fill="#4FB0E8" opacity=".55"/><path d="M640,1250 l60,-60 l60,60 Z" fill="#E86A3A" opacity=".55"/>`;
  [[30, 1380], [1040, 1380]].forEach(([x, y]) => g += `<path d="M${x},${y} V820 q0,-30 40,-30 h${x > 500 ? -80 : 30}" fill="none" ${S(10)}/><circle cx="${x > 500 ? x - 82 : x + 70}" cy="800" r="90" fill="url(#glow)"/><rect x="${x > 500 ? x - 98 : x + 52}" y="790" width="36" height="16" rx="6" fill="#FFE9A8" ${S(3)}/>`);
  // sidewalk
  g += `<rect x="0" y="1370" width="${W}" height="${H - 1370}" fill="#B9B4A8" ${S(5)}/><rect x="0" y="1370" width="${W}" height="18" fill="#D7D2C6"/>`;
  for (let i = 0; i < 10; i++) g += `<path d="M${i * 120},1388 L${i * 120 - 60},${H}" stroke="#A39E92" stroke-width="3"/>`;
  // tents, tarp, cart, belongings: one shared ground line (y 1500) so people and crew sit at the same depth
  const GY = 1500;
  g += `<path d="M470,${GY} L520,${GY - 190} H800 L850,${GY} Z" fill="#5B7FB0" ${S(5)}/><path d="M520,${GY - 190} L470,${GY} M800,${GY - 190} L850,${GY}" ${S(4)}/>`;
  g += tent(150, GY + 6, 330, 230, '#3E8C6A', '#2A6A4E') + tent(980, GY + 6, 300, 210, '#E8B53A', '#B88A20');
  g += `<g transform="translate(330,${GY}) scale(1.3)"><path d="M-60,-90 h120 l-14,70 h-92 Z" fill="none" stroke="#6A6776" stroke-width="6"/><path d="M-60,-90 l-10,-24 h-20" fill="none" stroke="#6A6776" stroke-width="6"/><circle cx="-40" cy="-8" r="9" fill="#555" ${S(3)}/><circle cx="40" cy="-8" r="9" fill="#555" ${S(3)}/><rect x="-50" y="-120" width="44" height="36" fill="#8A5A30" ${S(3)}/><ellipse cx="22" cy="-100" rx="34" ry="22" fill="#4FB0E8" ${S(3)}/></g>`;
  g += `<rect x="760" y="${GY - 50}" width="80" height="50" rx="8" fill="#6E4528" ${S(3)}/><rect x="250" y="${GY - 40}" width="60" height="40" fill="#E8DCC0" ${S(3)}/>`;
  g += sitter(560, GY, 1.45, '#7A5A9E', '#8A5A3C', '#3B3F5A', `<rect x="-6" y="-104" width="44" height="32" fill="#F6F0E2" ${S(3)}/><path d="M16,-104 v32" ${S(2)}/>`); // man reading
  g += sitter(700, GY, 1.4, '#C23B3B', '#F2C7A4', '#33476B') + `<g transform="translate(800,${GY}) scale(1.3)"><ellipse cx="0" cy="-26" rx="34" ry="18" fill="#C99A5A" ${S(3)}/><circle cx="34" cy="-44" r="14" fill="#C99A5A" ${S(3)}/><path d="M28,-56 l-6,-12 l12,6 Z" fill="#A07040" ${S(2)}/><circle cx="38" cy="-46" r="2" fill="${OUT}"/><path d="M-30,-30 q-16,-14 -6,-28" fill="none" ${S(4)}/><path d="M-20,-10 v10 M18,-10 v10" ${S(4)}/></g>`; // woman + dog
  // outreach van (generic)
  g += `<g transform="translate(-60,1390)"><rect x="0" y="-40" width="200" height="100" rx="18" fill="#F6F0E2" ${S(5)}/><rect x="120" y="-26" width="64" height="40" rx="6" fill="#8FC6E8" ${S(3)}/><rect x="10" y="12" width="104" height="26" fill="#2E9C94" ${S(3)}/><text x="62" y="32" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="20" fill="#fff">OUTREACH</text><circle cx="40" cy="62" r="18" fill="#333" ${S(4)}/><circle cx="160" cy="62" r="18" fill="#333" ${S(4)}/></g>`;
  // foreground: chalk heart drawing, pebbles
  g += ground(1560, 51, ['#A39E92', '#8C877C', '#7DBA55'], ['pebble', 'tile', 'pebble']) + `<path d="M700,1740 c-40,-40 -80,10 0,60 c80,-50 40,-100 0,-60" fill="none" stroke="#F25BA0" stroke-width="7" opacity=".8"/><text x="770" y="1786" font-family="Patrick Hand, cursive" font-size="48" fill="#F25BA0" opacity=".9">you matter</text>`;
  // crew: Kwame and Emma kneel at eye level handing water + a hygiene kit; Jake and Budi stand at the edges
  const bottle = (x, y) => `<rect x="${x - 10}" y="${y - 38}" width="20" height="38" rx="5" fill="#9FD3F5" ${S(3)}/><rect x="${x - 7}" y="${y - 46}" width="14" height="8" fill="#2F6FC0" ${S(2)}/>`;
  const ko = { x: 420, y: 1580, scale: .72, facing: 1, pose: M.kneel(0.2), outfit: 'kwame_casual', groundAll: true };
  g += R.draw('kwame', Object.assign({ expr: 'happy', t: .3 }, ko));
  const [wx, wy] = R.where('kwame', ko, 'wrist_f'); g += bottle(wx + 8, wy + 8);
  const eo = { x: 960, y: 1600, scale: .68, facing: -1, pose: M.kneel(0.25), outfit: 'emma_casual', groundAll: true };
  g += R.draw('emma', Object.assign({ expr: 'happy', t: .3 }, eo));
  const [ex, ey] = R.where('emma', eo, 'wrist_f'); g += `<rect x="${ex - 34}" y="${ey - 20}" width="60" height="44" rx="8" fill="#F2C230" ${S(3)}/><path d="M${ex - 19},${ey - 20} v-12 h30 v12" fill="none" ${S(3)}/>`;
  g += ch('jake', 150, M.idleFront(0.3), 'determined', 'jake_casual', { scale: .72, y: 1780 }) + ch('budi', 600, M.idleFront(0.5), 'happy', 'budi_casual', { scale: .7, y: 1860 });
  // campaign card (top)
  g += `<g transform="translate(60,260)"><rect x="0" y="0" width="960" height="470" rx="36" fill="#FFF7E6" ${S(7)}/>
  <text x="480" y="92" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="64" fill="#C23B3B">EVERYONE DESERVES</text><text x="480" y="160" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="64" fill="#C23B3B">A HOME 🏠</text>
  <text x="50" y="240" font-family="Patrick Hand, cursive" font-size="44" fill="${OUT}">📞 Need help in LA County? Call 2-1-1 (24/7)</text>
  <text x="50" y="300" font-family="Patrick Hand, cursive" font-size="44" fill="${OUT}">🚐 See someone who needs help? Request</text><text x="96" y="348" font-family="Patrick Hand, cursive" font-size="44" fill="${OUT}">outreach: LA-HOP at lahsa.org</text>
  <text x="50" y="408" font-family="Patrick Hand, cursive" font-size="44" fill="${OUT}">🤝 Donate or volunteer at a local shelter</text><text x="50" y="456" font-family="Patrick Hand, cursive" font-size="36" fill="#7A6A5A">🚨 Emergency: 911</text></g>`;
  return g + placeTag('Los Angeles, USA');
}

window.frame = function (t) {
  const s = Math.min(4, Math.floor(t));
  let g = [worldStreet, santorini, djenne, sumatra, losAngeles][s]();
  g += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  document.getElementById('root').innerHTML = g;
};
