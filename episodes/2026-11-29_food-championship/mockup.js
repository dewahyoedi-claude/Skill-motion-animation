/* Mock-up stills for the World Food Championship (code-drawn, 0 credits).
 * t in [0,1) VS screen · [1,2) clash + TKO · [2,3) champion
 * The food here is a code-drawn stand-in; the final would use semi-real cartoon food images.
 */
window.DURATION = 3;
const W = 1080, H = 1920, O = '#1A1210';
const F = "'Baloo 2', cursive";
const T = (x, y, s, txt, fill, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${F}" font-size="${s}" fill="${fill}" stroke="${O}" stroke-width="${s * 0.16}" paint-order="stroke" stroke-linejoin="round" ${o}>${txt}</text>`;
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
window.EXTRA_DEFS = `
<radialGradient id="red" cx=".3" cy=".3" r="1"><stop offset="0" stop-color="#FF5A4A"/><stop offset="1" stop-color="#7A0F12"/></radialGradient>
<radialGradient id="blue" cx=".7" cy=".3" r="1"><stop offset="0" stop-color="#4AA8FF"/><stop offset="1" stop-color="#0B2A6E"/></radialGradient>
<radialGradient id="spot" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6D0" stop-opacity=".55"/><stop offset="1" stop-color="#FFF6D0" stop-opacity="0"/></radialGradient>
<radialGradient id="crust" cx=".5" cy=".5" r=".5"><stop offset=".78" stop-color="#E9B66A"/><stop offset=".9" stop-color="#C77A2E"/><stop offset="1" stop-color="#8A4A1A"/></radialGradient>
<radialGradient id="sauce" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#E8432E"/><stop offset="1" stop-color="#A81E14"/></radialGradient>
<radialGradient id="broth" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#F6D27A"/><stop offset="1" stop-color="#C98A2E"/></radialGradient>
<linearGradient id="bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F1EA"/><stop offset="1" stop-color="#B8B2A6"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0A0"/><stop offset=".5" stop-color="#F2C230"/><stop offset="1" stop-color="#A87A10"/></linearGradient>
<filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="drop" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#000" flood-opacity=".55"/></filter>`;

function pizza(cx, cy, r) {
  let g = `<g filter="url(#drop)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#crust)" stroke="${O}" stroke-width="7"/>`;
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; g += `<ellipse cx="${cx + Math.cos(a) * r * .93}" cy="${cy + Math.sin(a) * r * .93}" rx="${r * .07}" ry="${r * .05}" fill="#5A2E12" opacity=".55" transform="rotate(${a * 57},${cx + Math.cos(a) * r * .93},${cy + Math.sin(a) * r * .93})"/>`; }
  g += `<circle cx="${cx}" cy="${cy}" r="${r * .8}" fill="url(#sauce)"/>`;
  [[-.35, -.25, .2], [.25, -.35, .18], [.3, .2, .22], [-.2, .3, .19], [0, 0, .16], [-.5, .1, .12], [.5, -.05, .12]].forEach(([dx, dy, s], i) => {
    g += `<path d="M${cx + dx * r},${cy + dy * r - s * r} q${s * r * .9},${s * r * .1} ${s * r},${s * r} q-${s * r * .2},${s * r * .9} -${s * r},${s * r} q-${s * r * .9},-${s * r * .2} -${s * r},-${s * r} q${s * r * .1},-${s * r * .8} ${s * r},-${s * r} Z" fill="#FBF6E6" opacity=".97"/><ellipse cx="${cx + dx * r - s * r * .3}" cy="${cy + dy * r - s * r * .3}" rx="${s * r * .35}" ry="${s * r * .2}" fill="#fff"/>`; });
  [[-.1, -.45], [.45, .4], [-.45, -.05], [.1, .45], [.38, -.45]].forEach(([dx, dy], i) => g += `<path d="M${cx + dx * r},${cy + dy * r} q${r * .12},-${r * .1} ${r * .2},0 q-${r * .08},${r * .1} -${r * .2},0 Z" fill="#2E8A2E" stroke="#1A5A1A" stroke-width="2" transform="rotate(${i * 50},${cx + dx * r},${cy + dy * r})"/>`);
  for (let i = 0; i < 18; i++) g += `<circle cx="${cx + (rnd(i, 1) - .5) * r * 1.3}" cy="${cy + (rnd(i, 2) - .5) * r * 1.3}" r="${2 + rnd(i, 3) * 3}" fill="#F7D37A" opacity=".8"/>`;
  return g + `<ellipse cx="${cx - r * .35}" cy="${cy - r * .45}" rx="${r * .35}" ry="${r * .12}" fill="#fff" opacity=".25" transform="rotate(-25,${cx - r * .35},${cy - r * .45})"/></g>`;
}
function voriVori(cx, cy, r) {
  let g = `<g filter="url(#drop)"><path d="M${cx - r},${cy} Q${cx - r * .95},${cy + r * .95} ${cx},${cy + r} Q${cx + r * .95},${cy + r * .95} ${cx + r},${cy} Z" fill="url(#bowl)" stroke="${O}" stroke-width="7"/>`;
  g += `<path d="M${cx - r * .7},${cy + r * .45} q${r * .7},${r * .25} ${r * 1.4},0" fill="none" stroke="#2F6FC0" stroke-width="10" opacity=".7"/>`;
  g += `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .32}" fill="#F4F1EA" stroke="${O}" stroke-width="7"/><ellipse cx="${cx}" cy="${cy + 4}" rx="${r * .9}" ry="${r * .26}" fill="url(#broth)"/>`;
  for (let i = 0; i < 16; i++) { const x = cx + (rnd(i, 5) - .5) * r * 1.5, y = cy + (rnd(i, 6) - .5) * r * .35, s = r * (.07 + rnd(i, 7) * .04); g += `<circle cx="${x}" cy="${y}" r="${s}" fill="#F2D06A" stroke="#B8862A" stroke-width="3"/><circle cx="${x - s * .3}" cy="${y - s * .35}" r="${s * .3}" fill="#FFF3C0"/>`; }
  for (let i = 0; i < 6; i++) g += `<path d="M${cx + (rnd(i, 8) - .5) * r},${cy + (rnd(i, 9) - .5) * r * .3} l10,-6 l6,10 Z" fill="#3E9A3E"/>`;
  for (let i = 0; i < 3; i++) g += `<path d="M${cx - r * .3 + i * r * .3},${cy - r * .35} q-24,-50 0,-100 q24,-50 0,-100" fill="none" stroke="#fff" stroke-width="10" opacity=".45" stroke-linecap="round"/>`;
  return g + '</g>';
}
function arena(tint = 0) {
  let g = `<rect width="${W}" height="${H}" fill="#120C1E"/>`;
  for (let i = 0; i < 260; i++) { const x = rnd(i, 1) * W, y = 980 + rnd(i, 2) * 300; g += `<circle cx="${x}" cy="${y}" r="${18 + rnd(i, 3) * 14}" fill="#22183A"/><rect x="${x - 22}" y="${y + 10}" width="44" height="60" rx="14" fill="#22183A"/>`; }
  for (let i = 0; i < 40; i++) if (rnd(i, 4) > .6) g += `<circle cx="${rnd(i, 5) * W}" cy="${1000 + rnd(i, 6) * 260}" r="${10 + rnd(i, 7) * 18}" fill="#FFFFFF" opacity=".85" filter="url(#soft)"/>`;
  g += `<path d="M120,0 L380,1500 L-80,1500 Z" fill="url(#spot)"/><path d="M960,0 L1160,1500 L700,1500 Z" fill="url(#spot)"/>`;
  g += `<path d="M-40,1400 L1120,1400 L1220,1920 L-140,1920 Z" fill="#2A4E8A" stroke="${O}" stroke-width="6"/><path d="M-40,1400 L1120,1400" stroke="#E9E4D8" stroke-width="10"/>`;
  [1300, 1240, 1180].forEach((y, k) => g += `<path d="M-20,${y} Q540,${y + 30} 1100,${y}" fill="none" stroke="${['#E8324A', '#F4F1EA', '#2F6FC0'][k]}" stroke-width="12"/>`);
  g += `<rect x="20" y="1150" width="44" height="300" fill="#C23B3B" stroke="${O}" stroke-width="5"/><rect x="1016" y="1150" width="44" height="300" fill="#2F6FC0" stroke="${O}" stroke-width="5"/>`;
  return g;
}
function bar(x, y, w, p, c, right) { return `<rect x="${x}" y="${y}" width="${w}" height="40" rx="12" fill="#2A2030" stroke="${O}" stroke-width="5"/><rect x="${right ? x + w * (1 - p) : x}" y="${y + 5}" width="${w * p - 2}" height="30" rx="9" fill="${c}"/>`; }
function belt(cx, cy, s) { return `<g transform="translate(${cx},${cy}) scale(${s})"><rect x="-260" y="-50" width="520" height="100" rx="40" fill="#1A1A1A" stroke="${O}" stroke-width="6"/><ellipse cx="0" cy="0" rx="130" ry="110" fill="url(#gold)" stroke="${O}" stroke-width="7"/><ellipse cx="0" cy="0" rx="92" ry="76" fill="none" stroke="#A87A10" stroke-width="8"/>${T(0, 18, 50, '🍽️', '#fff', 'stroke-width="0"')}<circle cx="-190" cy="0" r="24" fill="url(#gold)" stroke="${O}" stroke-width="4"/><circle cx="190" cy="0" r="24" fill="url(#gold)" stroke="${O}" stroke-width="4"/></g>`; }

function vsScreen() {
  let g = `<path d="M0,0 H${W} V${H * .5} L0,${H * .58} Z" fill="url(#red)"/><path d="M0,${H * .58} L${W},${H * .5} V${H} H0 Z" fill="url(#blue)"/>`;
  for (let i = 0; i < 30; i++) g += `<path d="M${-200 + i * 60},${H * .54 + (i % 2 ? -1 : 1) * 4} l1400,-${130}" stroke="#fff" stroke-width="2" opacity=".07"/>`;
  g += T(540, 150, 64, 'FINAL FIGHT · 14 OF 14', '#FFD93D');
  g += `<g transform="translate(70,240)"><rect width="340" height="72" rx="18" fill="#7A0F12" stroke="${O}" stroke-width="5"/>${T(170, 52, 40, '🏆 CHAMPION', '#fff')}</g>` + T(760, 290, 44, 'Win streak: 8 🔥', '#fff');
  g += pizza(330, 660, 250) + T(330, 1010, 92, 'PIZZA', '#fff') + T(330, 1085, 56, 'NAPOLETANA 🇮🇹', '#FFE3A3');
  g += `<g transform="translate(800,700) rotate(-8)"><circle r="150" fill="#FFD93D" stroke="${O}" stroke-width="10"/>${T(0, 50, 150, 'VS', '#E8324A', 'stroke-width="18"')}</g>`;
  g += voriVori(750, 1290, 260) + T(750, 1640, 92, 'VORI-VORI', '#fff') + T(750, 1715, 56, 'PARAGUAY 🇵🇾', '#BDE6FF');
  g += `<g transform="translate(610,1420)"><rect width="400" height="72" rx="18" fill="#0B2A6E" stroke="${O}" stroke-width="5"/>${T(200, 52, 40, '🥊 CHALLENGER', '#fff')}</g>`;
  g += `<rect x="40" y="1780" width="1000" height="90" rx="24" fill="#000" opacity=".55"/>` + T(540, 1838, 40, '“One… last… challenger…”', '#fff', 'stroke-width="0" font-style="italic"');
  return g;
}
function clashScreen() {
  let g = arena();
  g += bar(40, 170, 470, .08, '#E8324A', false) + bar(570, 170, 470, .62, '#3C9BFF', true);
  g += T(275, 150, 44, 'PIZZA 🇮🇹', '#fff') + T(805, 150, 44, 'VORI-VORI 🇵🇾', '#fff');
  g += `<g transform="rotate(-18,330,1060)">${pizza(330, 1060, 210)}</g>` + voriVori(760, 1040, 230);
  const star = (x, y, r, c) => { let p = ''; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, rr = i % 2 ? r * .45 : r; p += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`; } return `<path d="${p}Z" fill="${c}" stroke="${O}" stroke-width="6"/>`; };
  g += star(560, 1000, 150, '#FFD93D') + star(520, 900, 50, '#FFFFFF') + star(620, 1130, 40, '#FFFFFF');
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; g += `<path d="M${560 + Math.cos(a) * 180},${1000 + Math.sin(a) * 180} L${560 + Math.cos(a) * 300},${1000 + Math.sin(a) * 300}" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`; }
  g += `<g transform="translate(540,560) rotate(-10)"><rect x="-340" y="-150" width="680" height="300" rx="40" fill="#E8324A" stroke="#fff" stroke-width="16"/><rect x="-340" y="-150" width="680" height="300" rx="40" fill="none" stroke="${O}" stroke-width="6"/>${T(0, 90, 250, 'TKO!', '#FFFFFF', 'stroke-width="22"')}</g>`;
  g += `<rect x="40" y="1780" width="1000" height="90" rx="24" fill="#000" opacity=".55"/>` + T(540, 1838, 40, '“The soup takes down the pizza!”', '#fff', 'stroke-width="0" font-style="italic"');
  return g;
}
function champScreen() {
  let g = arena();
  for (let i = 0; i < 160; i++) { const x = rnd(i, 11) * W, y = rnd(i, 12) * 1500; g += `<rect x="${x}" y="${y}" width="${14 + rnd(i, 13) * 12}" height="${8 + rnd(i, 14) * 8}" fill="${['#FFD93D', '#E8324A', '#3C9BFF', '#7DD87D', '#F25BA0'][i % 5]}" transform="rotate(${rnd(i, 15) * 180},${x},${y})"/>`; }
  g += `<circle cx="540" cy="1000" r="420" fill="url(#spot)"/>` + voriVori(540, 980, 300) + belt(540, 1330, .95);
  g += T(540, 230, 74, 'UNDISPUTED', '#FFD93D') + T(540, 330, 74, 'WORLD FOOD CHAMPION', '#FFFFFF');
  g += T(540, 560, 150, 'VORI-VORI', '#FFFFFF') + T(540, 650, 64, 'from PARAGUAY 🇵🇾', '#BDE6FF');
  g += `<rect x="90" y="1530" width="900" height="120" rx="30" fill="#FFF7E6" stroke="${O}" stroke-width="6"/>` + T(540, 1610, 54, 'Disagree? Fight in the comments 👇', '#C23B3B', 'stroke-width="0"');
  g += T(540, 1720, 30, 'Judged by TasteAtlas Awards 2025/26 ratings', '#CCCCCC', 'stroke-width="0"');
  return g;
}
window.frame = function (t) {
  const s = Math.floor(t);
  document.getElementById('root').innerHTML = [vsScreen, clashScreen, champScreen][Math.min(2, s)]();
};
