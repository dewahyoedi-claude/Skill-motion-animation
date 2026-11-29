/* Military strength jet race (code-drawn, 0 credits). Needs data_mil.js (window.MIL = {series, ...}) loaded first.
 * draw(year, cam) renders one frame; scene file decides year(t) and camera. */
const W = 1080, H = 1920, O = '#0A0F1E';
const f1 = n => Math.round(n * 10) / 10;
const TXT = (x, y, s, t, fill, o = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${O}" stroke-width="${s * .16}" paint-order="stroke" stroke-linejoin="round" ${o}>${t}</text>`;
const star = (cx, cy, r, fill) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .4 : r; p += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`; } return `<path d="${p}Z" fill="${fill}"/>`; };
const tri = (a, b, c, vertical) => vertical ? `<rect width="20" height="60" fill="${a}"/><rect x="20" width="20" height="60" fill="${b}"/><rect x="40" width="20" height="60" fill="${c}"/>` : `<rect width="60" height="20" fill="${a}"/><rect y="20" width="60" height="20" fill="${b}"/><rect y="40" width="60" height="20" fill="${c}"/>`;
/* flags as 60x40-ish symbols (viewBox 0 0 60 40 for most; tricolour helpers use 60x60 then scaled) */
const FL = {
  usa: `<rect width="60" height="40" fill="#B22234"/>${[1, 3, 5, 7, 9, 11].map(i => `<rect y="${i * 40 / 13}" width="60" height="${40 / 13}" fill="#fff"/>`).join('')}<rect width="26" height="21.5" fill="#3C3B6E"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${3 + (i % 4) * 6.5}" cy="${4 + Math.floor(i / 4) * 6.5}" r="1.3" fill="#fff"/>`).join('')}`,
  rus_imp_old: `<rect width="60" height="14" fill="#111"/><rect y="13" width="60" height="14" fill="#F2C230"/><rect y="26" width="60" height="14" fill="#fff"/>`,
  rus: `<rect width="60" height="14" fill="#fff"/><rect y="13" width="60" height="14" fill="#0039A6"/><rect y="26" width="60" height="14" fill="#D52B1E"/>`,
  rsfsr: `<rect width="60" height="40" fill="#CC0000"/>`,
  ussr: `<rect width="60" height="40" fill="#CC0000"/>${star(10, 8, 3, '#F2C230')}<path d="M7,17 q4,6 9,1 M9,22 l7,-8" stroke="#F2C230" stroke-width="2" fill="none"/>`,
  qing: `<rect width="60" height="40" fill="#F2C230"/><path d="M10,26 q8,-14 16,-4 q8,10 16,-2 q6,-8 10,0" stroke="#1F4FA8" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="12" cy="10" r="4" fill="#D52B1E"/>`,
  roc5: `${['#D52B1E', '#F2C230', '#4A90D9', '#fff', '#111'].map((c, i) => `<rect y="${i * 8}" width="60" height="8.2" fill="${c}"/>`).join('')}`,
  roc: `<rect width="60" height="40" fill="#D52B1E"/><rect width="30" height="20" fill="#1F3FA8"/><circle cx="15" cy="10" r="5" fill="#fff"/>`,
  prc: `<rect width="60" height="40" fill="#DE2910"/>${star(10, 10, 6, '#FFDE00')}${[[20, 4], [24, 8], [24, 14], [20, 18]].map(([x, y]) => star(x, y, 2, '#FFDE00')).join('')}`,
  ukg: `<rect width="60" height="40" fill="#012169"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#fff" stroke-width="8"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" stroke-width="3"/><path d="M30,0 V40 M0,20 H60" stroke="#fff" stroke-width="12"/><path d="M30,0 V40 M0,20 H60" stroke="#C8102E" stroke-width="7"/>`,
  frn: `<rect width="20" height="40" fill="#0055A4"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#EF4135"/>`,
  gmy_imp: `<rect width="60" height="14" fill="#111"/><rect y="13" width="60" height="14" fill="#fff"/><rect y="26" width="60" height="14" fill="#DD0000"/>`,
  gmy: `<rect width="60" height="14" fill="#111"/><rect y="13" width="60" height="14" fill="#DD0000"/><rect y="26" width="60" height="14" fill="#FFCE00"/>`,
  jpn: `<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#BC002D"/>`,
  ita_k: `<rect width="20" height="40" fill="#009246"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#CE2B37"/><rect x="25" y="13" width="10" height="13" fill="#1F4FA8"/><rect x="26.5" y="14.5" width="7" height="10" fill="#CE2B37"/><path d="M30,15 V24 M27,19 H33" stroke="#fff" stroke-width="1.6"/>`,
  ita: `<rect width="20" height="40" fill="#009246"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#CE2B37"/>`,
  auh: `<rect width="60" height="10" fill="#111"/><rect y="10" width="60" height="10" fill="#F2C230"/><rect y="20" width="60" height="7" fill="#C8102E"/><rect y="27" width="60" height="6" fill="#fff"/><rect y="33" width="60" height="7" fill="#C8102E"/>`,
  ind: `<rect width="60" height="14" fill="#FF9933"/><rect y="13" width="60" height="14" fill="#fff"/><rect y="26" width="60" height="14" fill="#138808"/><circle cx="30" cy="20" r="5" fill="none" stroke="#000080" stroke-width="1.4"/>`,
  tur: `<rect width="60" height="40" fill="#E30A17"/><circle cx="22" cy="20" r="10" fill="#fff"/><circle cx="25" cy="20" r="8" fill="#E30A17"/>${star(36, 20, 5, '#fff')}`,
  spn: `<rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/>`,
  spn_rep: `<rect width="60" height="14" fill="#C8102E"/><rect y="13" width="60" height="14" fill="#F1BF00"/><rect y="26" width="60" height="14" fill="#6A2B82"/>`,
  rok: `<rect width="60" height="40" fill="#fff"/><path d="M22,20 a8,8 0 0 1 16,0 Z" fill="#CD2E3A"/><path d="M22,20 a8,8 0 0 0 16,0 Z" fill="#0047A0"/>${[[9, 8], [51, 8], [9, 32], [51, 32]].map(([x, y]) => `<path d="M${x - 5},${y - 3} h10 M${x - 5},${y} h10 M${x - 5},${y + 3} h10" stroke="#000" stroke-width="1.6"/>`).join('')}`,
  pol: `<rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#DC143C"/>`,
  eth: `<rect width="60" height="14" fill="#078930"/><rect y="13" width="60" height="14" fill="#FCDD09"/><rect y="26" width="60" height="14" fill="#DA121A"/>`,
  eth96: `<rect width="60" height="14" fill="#078930"/><rect y="13" width="60" height="14" fill="#FCDD09"/><rect y="26" width="60" height="14" fill="#DA121A"/><circle cx="30" cy="20" r="9" fill="#0F47AF"/>${star(30, 20, 6, '#FCDD09')}`,
  irn_old: `<rect width="60" height="14" fill="#239F40"/><rect y="13" width="60" height="14" fill="#fff"/><rect y="26" width="60" height="14" fill="#DA0000"/><circle cx="30" cy="20" r="4.5" fill="#F2C230"/>`,
  irn: `<rect width="60" height="14" fill="#239F40"/><rect y="13" width="60" height="14" fill="#fff"/><rect y="26" width="60" height="14" fill="#DA0000"/><path d="M27,15 q3,5 0,10 M33,15 q-3,5 0,10 M30,14 v12" stroke="#DA0000" stroke-width="1.8" fill="none"/>`,
  sau: `<rect width="60" height="40" fill="#006C35"/><path d="M14,15 q4,-4 8,0 t8,0 t8,0 t8,0 M16,19 h28" stroke="#fff" stroke-width="2" fill="none"/><path d="M14,27 h30 l4,-2" stroke="#fff" stroke-width="2" fill="none"/>`,
  vnm: `<rect width="60" height="40" fill="#DA251D"/>${star(30, 21, 11, '#FFCD00')}`,
  prk: `<rect width="60" height="40" fill="#024FA2"/><rect y="7" width="60" height="26" fill="#fff"/><rect y="9" width="60" height="22" fill="#ED1C27"/><circle cx="21" cy="20" r="8" fill="#fff"/>${star(21, 20, 7, '#ED1C27')}`
};
/* country: colour, label/flag by year */
const C = {
  USA: { c: '#3C8DFF', nm: y => 'USA', fl: y => 'usa' },
  RUS: { c: '#FF4A5A', nm: y => y < 1918 ? 'Russian Empire' : y < 1923 ? 'Soviet Russia' : y < 1992 ? 'USSR' : 'Russia', fl: y => y < 1896 ? 'rus_imp_old' : y < 1918 ? 'rus' : y < 1923 ? 'rsfsr' : y < 1992 ? 'ussr' : 'rus' },
  CHN: { c: '#FFD23A', nm: y => y < 1912 ? 'Qing China' : y < 1949 ? 'China (ROC)' : 'China', fl: y => y < 1912 ? 'qing' : y < 1928 ? 'roc5' : y < 1949 ? 'roc' : 'prc' },
  UKG: { c: '#B07CFF', nm: y => 'United Kingdom', fl: y => 'ukg' },
  FRN: { c: '#3ED8F0', nm: y => 'France', fl: y => 'frn' },
  GMY: { c: '#C8C8C8', nm: y => y < 1919 ? 'German Empire' : y < 1946 ? 'Germany' : y < 1991 ? 'West Germany' : 'Germany', fl: y => y < 1919 ? 'gmy_imp' : y < 1933 ? 'gmy' : y < 1946 ? 'gmy_imp' : 'gmy' },
  JPN: { c: '#FF8FC0', nm: y => 'Japan', fl: y => 'jpn' },
  ITA: { c: '#4ED07A', nm: y => 'Italy', fl: y => y < 1946 ? 'ita_k' : 'ita' },
  AUH: { c: '#D9B070', nm: y => 'Austria-Hungary', fl: y => 'auh' },
  IND: { c: '#FF9F40', nm: y => 'India', fl: y => 'ind' },
  PRK: { c: '#B482F0', nm: y => 'North Korea', fl: y => 'prk' },
  TUR: { c: '#FF7A6B', nm: y => y < 1923 ? 'Ottoman Empire' : 'Turkey', fl: y => 'tur' },
  SPN: { c: '#FFB000', nm: y => 'Spain', fl: y => y >= 1931 && y < 1939 ? 'spn_rep' : 'spn' },
  ROK: { c: '#6EC6FF', nm: y => 'South Korea', fl: y => 'rok' },
  POL: { c: '#F0F0F0', nm: y => 'Poland', fl: y => 'pol' },
  ETH: { c: '#8BD45A', nm: y => 'Ethiopia', fl: y => y < 1996 ? 'eth' : 'eth96' },
  TAW: { c: '#7AA2FF', nm: y => 'Taiwan', fl: y => 'roc' },
  IRN: { c: '#2FBF8F', nm: y => y < 1935 ? 'Persia' : 'Iran', fl: y => y < 1980 ? 'irn_old' : 'irn' },
  SAU: { c: '#22B860', nm: y => 'Saudi Arabia', fl: y => 'sau' },
  DRV: { c: '#FF5C7A', nm: y => y < 1976 ? 'North Vietnam' : 'Vietnam', fl: y => 'vnm' }
};
window.RACE_DEFS = Object.entries(FL).map(([k, v]) => `<symbol id="fl_${k}" viewBox="0 0 60 40" preserveAspectRatio="none">${v}</symbol>`).join('') + `
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1430"/><stop offset=".55" stop-color="#16244E"/><stop offset="1" stop-color="#2A3A6E"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".9"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
<linearGradient id="flame" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".5" stop-color="#FF9A2A"/><stop offset="1" stop-color="#FF3A1A" stop-opacity="0"/></linearGradient>
<filter id="blur4"><feGaussianBlur stdDeviation="4"/></filter><filter id="neon"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

const S = window.MIL.series;
const has = (s, y) => S[s] && S[s][y] !== undefined && !S[s]['gap' + y];
function val(s, Y) {           // fractional-year value (linear between years); null if country absent
  const a = Math.floor(Y), b = a + 1, u = Y - a;
  if (!has(s, a)) return null;
  return has(s, b) ? S[s][a] + (S[s][b] - S[s][a]) * u : S[s][a];
}
/* world coordinates: x by year, y by sqrt(value) */
const PX = 64, X0 = 0, YB = 1480, YT = 470, VMAX = 40;
const wx = Y => X0 + (Y - 1880) * PX;
const wy = v => YB - Math.sqrt(Math.max(0, v) / VMAX) * (YB - YT);

function jet(c, flag, scale, ang) {
  return `<g transform="scale(${scale.toFixed(3)}) rotate(${f1(-90 + ang * .35)})">
    <path d="M-92,0 l-40,-9 l-8,9 l8,9 Z" fill="url(#flame)" opacity=".95"/>
    <path d="M-70,-6 L-30,-34 L-12,-34 L-28,-6 Z" fill="${c}" stroke="${O}" stroke-width="3"/>
    <path d="M-62,-4 L-74,-30 L-60,-30 L-46,-6 Z" fill="${c}" stroke="${O}" stroke-width="3"/>
    <path d="M-88,-8 Q-40,-16 30,-12 Q74,-8 92,0 Q74,8 30,12 Q-40,16 -88,8 Z" fill="${c}" stroke="${O}" stroke-width="3.5"/>
    <path d="M-80,2 Q0,8 80,2" fill="none" stroke="${O}" stroke-opacity=".35" stroke-width="4"/>
    <path d="M18,-10 Q40,-24 62,-6 Q40,-6 18,-10 Z" fill="#9FE3FF" stroke="${O}" stroke-width="3"/><path d="M28,-12 Q38,-18 48,-10" stroke="#fff" stroke-width="2.5" fill="none"/>
    <path d="M-40,4 L-8,38 L12,38 L0,4 Z" fill="${c}" stroke="${O}" stroke-width="3"/>
    <use href="#fl_${flag}" x="-72" y="-30" width="30" height="20"/><rect x="-72" y="-30" width="30" height="20" fill="none" stroke="${O}" stroke-width="2"/>
  </g>`;
}
/* draw a frame at fractional year Y. cam = {z, fx, fy} where (fx,fy) is the world point at screen (540,960)·z focus; ev = event banner */
window.drawRace = function (Y, t, cam, ev, opts = {}) {
  const lead = 290;                         // current year sits 230 px right of screen centre (world units)
  const cx = wx(Y) - lead + 0, cyc = 1030;   // default camera centre
  const z = cam.z, fx = cam.fx ?? cx, fy = cam.fy ?? cyc;
  let g = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  for (let i = 0; i < 60; i++) { const sx = ((i * 197 - (wx(Y) * .08)) % 1300 + 1300) % 1300 - 100, sy = (i * 431) % 1500 + 120; g += `<circle cx="${f1(sx)}" cy="${sy}" r="${1 + (i % 3)}" fill="#fff" opacity=".35"/>`; }
  let w = `<g transform="translate(540,1000) scale(${z.toFixed(3)}) translate(${f1(-fx)},${f1(-fy)})">`;
  // value grid
  [1, 2.5, 5, 10, 20, 30, 40].forEach(v => { const y = wy(v); w += `<path d="M${f1(wx(Y) - 1400)},${f1(y)} H${f1(wx(Y) + 900)}" stroke="#fff" stroke-opacity=".08" stroke-width="2"/>`; });
  // year ticks
  for (let yr = Math.floor(Y / 10) * 10 - 30; yr <= Y + 10; yr += 10) w += `<path d="M${f1(wx(yr))},${YT - 60} V${YB + 30}" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>${TXT(wx(yr), YB + 80, 34, yr, '#8FA3D8', 'stroke-width="0"')}`;
  // smoke trails
  const ids = Object.keys(C), jets = [];
  ids.forEach(s => {
    const col = C[s].c; let path = '', segs = [];
    for (let yr = Math.max(1880, Math.floor(Y) - 30); yr <= Math.floor(Y); yr++) {
      if (!has(s, yr)) { if (path) segs.push(path); path = ''; continue; }
      path += `${path ? 'L' : 'M'}${f1(wx(yr))},${f1(wy(S[s][yr]))}`;
    }
    const v = val(s, Y);
    if (v !== null && path) path += `L${f1(wx(Y))},${f1(wy(v))}`;
    if (path) segs.push(path);
    segs.forEach(p => { w += `<path d="${p}" fill="none" stroke="${col}" stroke-width="22" stroke-opacity=".18" stroke-linecap="round" stroke-linejoin="round" filter="url(#blur4)"/><path d="${p}" fill="none" stroke="${col}" stroke-width="8" stroke-opacity=".85" stroke-linecap="round" stroke-linejoin="round"/>`; });
    if (v !== null) {
      for (let k = 1; k <= 7; k++) { const yy = Y - k * .18, vv = val(s, yy); if (vv === null) break; w += `<circle cx="${f1(wx(yy))}" cy="${f1(wy(vv) + Math.sin(t * 9 + k + s.length) * 3)}" r="${f1(6 + k * 3.2)}" fill="#fff" opacity="${f1((1 - k / 8) * .5 * 10) / 10}"/>`; }
      const v2 = val(s, Y - .4) ?? v, ang = Math.atan2(-(wy(v) - wy(v2)), .4 * PX) * -180 / Math.PI;
      jets.push({ s, x: wx(Y), y: wy(v), v, ang: Math.max(-35, Math.min(35, ang)) });
    }
  });
  // rank + labels (push apart vertically)
  jets.sort((a, b) => b.v - a.v); jets.forEach((j, i) => j.rank = i + 1);
  jets.filter(j => j.rank > 10 && j.s !== opts.focus).forEach(j => { w += `<use href="#fl_${C[j.s].fl(Math.floor(Y))}" x="${f1(j.x - 62)}" y="${f1(j.y - 10)}" width="27" height="18"/>`; });
  const lab = jets.filter(j => j.rank <= 10 || j.s === opts.focus).map(j => ({ j, ly: j.y })).sort((a, b) => a.ly - b.ly);
  for (let it = 0; it < 40; it++) for (let i = 1; i < lab.length; i++) { const d = lab[i].ly - lab[i - 1].ly; if (d < 50) { lab[i].ly += (50 - d) / 2; lab[i - 1].ly -= (50 - d) / 2; } }
  lab.forEach(({ j, ly }) => {
    const nm = C[j.s].nm(Math.floor(Y)), fl = C[j.s].fl(Math.floor(Y)), wd = 96 + nm.length * 16.5; let lx = Math.max(j.x - 110 - wd - 60, fx - 525 / z);
    if (1000 + (ly + 22 - fy) * z > 1570) return;   // keep the bottom band clear (Jake cam, Shorts UI)
    w += `<path d="M${f1(j.x - 80)},${f1(j.y)} L${f1(lx + wd + 60)},${f1(ly)}" stroke="${C[j.s].c}" stroke-width="2" stroke-opacity=".6"/>`;
    w += `<g transform="translate(${f1(lx)},${f1(ly - 22)})"><rect width="${wd + 60}" height="44" rx="22" fill="#0A0F1E" fill-opacity=".82" stroke="${C[j.s].c}" stroke-width="3"/>${TXT(22, 32, 28, '#' + j.rank, '#fff', 'stroke-width="0"')}<use href="#fl_${fl}" x="44" y="9" width="39" height="26"/><text x="92" y="31" font-family="'Baloo 2', cursive" font-size="27" fill="#fff">${nm}</text>${TXT(wd + 30, 31, 24, j.v.toFixed(1) + '%', C[j.s].c, 'stroke-width="0"')}</g>`;
  });
  jets.slice().reverse().forEach(j => {
    const fl = C[j.s].fl(Math.floor(Y)), bob = Math.sin(t * 5 + j.s.charCodeAt(0)) * 3;
    if (j.rank === 1) w += `<circle cx="${f1(j.x)}" cy="${f1(j.y)}" r="110" fill="url(#glow)" opacity=".55"/>`;
    w += `<g transform="translate(${f1(j.x)},${f1(j.y + bob)})">${jet(C[j.s].c, fl, j.rank === 1 ? .72 : j.rank <= 10 ? .58 : .46, j.ang)}</g>`;
  });
  w += '</g>';
  g += w;
  if (opts.jake) g += window.jakeCam(t, opts.jake.expr, opts.jake.pose);
  // HUD: title, year counter, y-axis note, event banner
  g += TXT(540, 110, 46, opts.title || 'MILITARY STRENGTH RACE', '#FFD93D') + TXT(540, 290, 190, Math.floor(Y), '#FFFFFF', 'letter-spacing="6"');
  g += `<text x="540" y="340" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="24" fill="#8FA3D8">Strength = avg. share of world military spending &amp; troops · Data: Correlates of War NMC v7</text>`;
  if (ev) g += `<g transform="translate(540,410)"><rect x="-470" y="-50" width="940" height="100" rx="26" fill="#E8324A" fill-opacity=".92" stroke="#fff" stroke-width="5"/>${TXT(0, 18, 50, ev, '#fff')}</g>`;
  return g;
};
window.jakeCam = function (t, expr, pose) {
  const R = window.ToonRig, x0 = 30, y0 = 1590, s = 290;
  let g = `<defs><clipPath id="camclip"><rect x="${x0}" y="${y0}" width="${s}" height="${s}" rx="36"/></clipPath></defs>`;
  g += `<rect x="${x0 - 6}" y="${y0 - 6}" width="${s + 12}" height="${s + 12}" rx="40" fill="#FF3A4A"/>`;
  g += `<g clip-path="url(#camclip)"><rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="#FFE9C8"/><rect x="${x0}" y="${y0 + s * .62}" width="${s}" height="${s}" fill="#C9B79C"/>`;
  g += R.draw('jake', { x: x0 + s / 2, y: y0 + s + 330, scale: 1.25, pose: pose || R.MOVES.talkFront(t), expr, outfit: 'jake_casual', blink: (t % 3.3) < .12, t }) + '</g>';
  g += `<g transform="translate(${x0 + 18},${y0 + 16})"><rect width="118" height="40" rx="12" fill="#FF3A4A"/><circle cx="20" cy="20" r="7" fill="#fff" opacity="${(Math.sin(t * 6) > 0 ? 1 : .35)}"/>${TXT(70, 30, 26, 'LIVE', '#fff', 'stroke-width="0"')}</g>`;
  return g;
};
window.jetFocus = (s, Y) => { const v = val(s, Y); return v === null ? null : { x: wx(Y), y: wy(v) }; };
window.COUNTRY = C;
