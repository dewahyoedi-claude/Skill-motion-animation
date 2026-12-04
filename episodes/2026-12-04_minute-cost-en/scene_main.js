/* ---------------------------------------------------------------- DATA (user-supplied estimates, USD per minute; 1 month ≈ 43,800 min) */
const MIN_PER_MONTH = 43800;
const GROUPS = [
  { sc: 3, name: 'THE AFFORDABLE GROUP', col: '#2EC4F1', slots: [1.6, 0.55, 0.55, 0.55] },
  { sc: 4, name: 'SOUTHEAST & EAST ASIA', col: '#7CE06A', slots: [0.5, 0.5, 0.5, 0.5, 0.55, 1.6] },
  { sc: 5, name: 'EUROPE · N. AMERICA · AUSTRALIA', col: '#FF9F1C', slots: [1.3, 1.3, 1.3, 1.3, 1.3] },
  { sc: 6, name: 'THE MOST EXPENSIVE', col: '#FF3D7F', slots: [2.0] }
];
const DATA = [
  ['NPL', 'NEPAL', 0.0084, 'everest', 3, 84, 28], ['EGY', 'EGYPT', 0.0090, 'pyramid', 3, 30, 27], ['IND', 'INDIA', 0.0095, 'taj', 3, 78, 22],
  ['BGD', 'BANGLADESH', 0.0099, 'river', 3, 90, 24], ['IDN', 'INDONESIA', 0.0126, 'monas', 3, 113, -3],
  ['PHL', 'PHILIPPINES', 0.0141, 'beach', 4, 122, 12], ['VNM', 'VIETNAM', 0.0147, 'halong', 4, 106, 16], ['CHN', 'CHINA', 0.0153, 'pagoda', 4, 104, 35],
  ['MYS', 'MALAYSIA', 0.0189, 'twin', 4, 102, 4], ['THA', 'THAILAND', 0.0204, 'stupa', 4, 101, 15], ['KOR', 'SOUTH KOREA', 0.0249, 'seoul', 4, 128, 36], ['JPN', 'JAPAN', 0.0257, 'fuji', 4, 138, 37],
  ['FRA', 'FRANCE', 0.0402, 'eiffel', 5, 2, 47], ['DEU', 'GERMANY', 0.0408, 'gate', 5, 10, 51], ['CAN', 'CANADA', 0.0464, 'cntower', 5, -100, 58],
  ['GBR', 'UNITED KINGDOM', 0.0555, 'bigben', 5, -2, 54], ['AUS', 'AUSTRALIA', 0.0569, 'opera', 5, 134, -25], ['USA', 'UNITED STATES', 0.0584, 'nyc', 5, -98, 39],
  ['SGP', 'SINGAPORE', 0.0717, 'mbs', 6, 104, 1.3], ['CHE', 'SWITZERLAND', 0.0757, 'alps', 6, 8, 47]
].map(([id, name, v, lm, sc, lon, lat], i) => ({ id, name, v, lm, sc, lon, lat, i }));
const N = DATA.length, VMAX = 0.0757;
const SC = {}; TIMING.segs.forEach(s => { if (SC[s.sc] == null) SC[s.sc] = s.t0 - 0.3; });
SC[8] = window.DURATION;
GROUPS.forEach(G => { const list = DATA.filter(d => d.sc === G.sc); let t = SC[G.sc]; list.forEach((d, k) => { d.t0 = t; d.g = G; d.k = k; t += k < G.slots.length ? G.slots[k] : 0; d.t1 = k < list.length - 1 ? t : SC[G.sc + 1]; }); });
const money = v => '$' + v.toFixed(4);
const ENDCARD = SEG.s7j.t0 + SEG.s7j.dur + 0.15;

/* ---------------------------------------------------------------- EXTRA FLAGS */
const vstripes = cols => cols.map((c, k) => `<rect x="${f(k * 300 / cols.length)}" width="${f(300 / cols.length + 0.6)}" height="200" fill="${c}"/>`).join('');
Object.assign(FLAG, {
  NPL: () => `<rect width="300" height="200" fill="#FFFFFF"/><path d="M96,8 L236,98 L150,98 L236,192 L96,192 Z" fill="#DC143C" stroke="#003893" stroke-width="12" stroke-linejoin="round"/><circle cx="136" cy="68" r="12" fill="#fff"/><circle cx="136" cy="150" r="16" fill="#fff"/>`,
  EGY: () => stripes(3, ['#CE1126', '#FFFFFF', '#000000']) + `<path d="M150,78 L164,96 L160,122 L140,122 L136,96 Z" fill="#C09300"/>`,
  BGD: () => `<rect width="300" height="200" fill="#006A4E"/><circle cx="135" cy="100" r="60" fill="#F42A41"/>`,
  PHL: () => `<rect width="300" height="100" fill="#0038A8"/><rect y="100" width="300" height="100" fill="#CE1126"/><path d="M0,0 L173,100 L0,200 Z" fill="#fff"/><circle cx="58" cy="100" r="20" fill="#FCD116"/>${star(16, 22, 10, 5, 0.4, -90, '#FCD116')}${star(16, 178, 10, 5, 0.4, -90, '#FCD116')}${star(146, 100, 10, 5, 0.4, -90, '#FCD116')}`,
  VNM: () => `<rect width="300" height="200" fill="#DA251D"/>${star(150, 104, 62, 5, 0.38, -90, '#FFFF00')}`,
  CHN: () => `<rect width="300" height="200" fill="#EE1C25"/>${star(55, 52, 32, 5, 0.38, -90, '#FFFF00')}${star(108, 22, 10, 5, 0.38, -60, '#FFFF00')}${star(128, 44, 10, 5, 0.38, -80, '#FFFF00')}${star(128, 74, 10, 5, 0.38, -100, '#FFFF00')}${star(108, 94, 10, 5, 0.38, -120, '#FFFF00')}`,
  THA: () => `<rect width="300" height="200" fill="#A51931"/><rect y="33" width="300" height="134" fill="#F4F5F8"/><rect y="67" width="300" height="66" fill="#2D2A4A"/>`,
  FRA: () => vstripes(['#002395', '#FFFFFF', '#ED2939']),
  GBR: () => unionJack(300, 200),
  CHE: () => `<rect width="300" height="200" fill="#DA291C"/><rect x="132" y="40" width="36" height="120" fill="#fff"/><rect x="90" y="82" width="120" height="36" fill="#fff"/>`
});

/* ---------------------------------------------------------------- SMALL PIECES */
function coin(x, y, r = 22, rot = 0) {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})"><ellipse rx="${r}" ry="${r}" fill="#F5B82E" stroke="${OUT}" stroke-width="${f(r * 0.22)}"/><ellipse rx="${f(r * 0.68)}" ry="${f(r * 0.68)}" fill="none" stroke="#C98A12" stroke-width="${f(r * 0.12)}"/><text y="${f(r * 0.4)}" text-anchor="middle" ${FD} font-size="${f(r * 1.1)}" fill="#8A5A00">$</text></g>`;
}
function clock(cx, cy, r, t, stopAt = 1e9) {
  const tt = Math.min(t, stopAt), tick = Math.floor(tt * 2), fr = tt * 2 - tick;
  const ang = (tick + (fr < 0.15 ? eBack(fr / 0.15) : 1)) * 6 - 90;
  let g = `<circle cx="${cx}" cy="${cy + 14}" r="${r}" fill="#000" opacity=".2"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFF8EC" stroke="${OUT}" stroke-width="${f(r * 0.07)}"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.86)}" fill="none" stroke="#FF6B1A" stroke-width="${f(r * 0.03)}"/>`;
  for (let k = 0; k < 12; k++) { const a = k * 30 * Math.PI / 180; g += `<path d="M${f(cx + Math.cos(a) * r * 0.72)},${f(cy + Math.sin(a) * r * 0.72)} L${f(cx + Math.cos(a) * r * 0.82)},${f(cy + Math.sin(a) * r * 0.82)}" stroke="${OUT}" stroke-width="${f(r * 0.04)}" stroke-linecap="round"/>`; }
  const ha = (-90 + tt * 3) * Math.PI / 180, ma = (-90 + tt * 30) * Math.PI / 180, sa = ang * Math.PI / 180;
  g += `<path d="M${cx},${cy} L${f(cx + Math.cos(ha) * r * 0.42)},${f(cy + Math.sin(ha) * r * 0.42)}" stroke="${OUT}" stroke-width="${f(r * 0.07)}" stroke-linecap="round"/>`;
  g += `<path d="M${cx},${cy} L${f(cx + Math.cos(ma) * r * 0.62)},${f(cy + Math.sin(ma) * r * 0.62)}" stroke="${OUT}" stroke-width="${f(r * 0.05)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(cx - Math.cos(sa) * r * 0.15)},${f(cy - Math.sin(sa) * r * 0.15)} L${f(cx + Math.cos(sa) * r * 0.78)},${f(cy + Math.sin(sa) * r * 0.78)}" stroke="#E8273C" stroke-width="${f(r * 0.025)}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.06)}" fill="#E8273C" stroke="${OUT}" stroke-width="3"/>`;
  // bells
  g += `<circle cx="${f(cx - r * 0.62)}" cy="${f(cy - r * 0.92)}" r="${f(r * 0.2)}" fill="#FFD23F" stroke="${OUT}" stroke-width="${f(r * 0.04)}"/><circle cx="${f(cx + r * 0.62)}" cy="${f(cy - r * 0.92)}" r="${f(r * 0.2)}" fill="#FFD23F" stroke="${OUT}" stroke-width="${f(r * 0.04)}"/>`;
  return g;
}

/* ---------------------------------------------------------------- WORLD MAP (equirectangular, 1000×520) */
const proj = (lon, lat) => [(lon + 180) / 360 * 1000, (90 - lat) / 180 * 520];
const CONT = [
  [[-165, 65], [-140, 70], [-100, 72], [-75, 65], [-60, 50], [-80, 30], [-97, 18], [-85, 10], [-105, 22], [-118, 33], [-125, 48], [-150, 60]],
  [[-80, 10], [-60, 10], [-35, -6], [-40, -22], [-58, -38], [-70, -55], [-75, -40], [-72, -15], [-80, -2]],
  [[-10, 36], [-9, 44], [-5, 48], [5, 52], [10, 58], [20, 70], [40, 68], [45, 55], [40, 45], [28, 41], [15, 38]],
  [[-17, 15], [-10, 32], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [32, -28], [19, -35], [12, -18], [9, 4], [-8, 5]],
  [[40, 45], [45, 55], [40, 68], [70, 73], [110, 76], [140, 72], [170, 66], [160, 58], [140, 50], [130, 42], [122, 30], [110, 20], [105, 10], [100, 2], [95, 15], [90, 22], [80, 8], [72, 20], [60, 25], [50, 28], [45, 15], [35, 30]],
  [[114, -22], [130, -12], [142, -11], [153, -25], [147, -38], [135, -34], [115, -34]]
].map(P => smooth(P.map(p => proj(...p)), 4));
const ISLES = [[-2, 54, 14, 22], [138, 37, 10, 26], [113, -7, 30, 7], [102, 0, 9, 20], [122, 12, 8, 16], [117, 0, 14, 14]];
function smooth(P, n = 6) {
  const out = [], L = P.length;
  for (let k = 0; k < L; k++) { const p0 = P[(k - 1 + L) % L], p1 = P[k], p2 = P[(k + 1) % L], p3 = P[(k + 2) % L];
    for (let j = 0; j < n; j++) { const s = j / n, s2 = s * s, s3 = s2 * s;
      out.push([0, 1].map(c => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * s + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * s2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * s3))); } }
  return out;
}
const dpath = P => 'M' + P.map(p => f(p[0]) + ',' + f(p[1])).join(' L') + 'Z';
function worldMap(land = '#7CCB63', sw = 5) {
  let g = CONT.map(P => `<path d="${dpath(P)}" fill="${land}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"/>`).join('');
  ISLES.forEach(([lon, lat, rx, ry]) => { const [x, y] = proj(lon, lat); g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="${land}" stroke="${OUT}" stroke-width="${sw * 0.8}"/>`; });
  return g;
}

/* ---------------------------------------------------------------- LANDMARKS (panel 888×290, ground at 290) */
const SKY = { everest: ['#8FD3F5', '#DDF3FF'], pyramid: ['#FFB65C', '#FFE3A8'], taj: ['#FFC2A8', '#FFE9D6'], river: ['#9FE0F0', '#E2F7FF'], monas: ['#7FC8F8', '#D8F0FF'],
  beach: ['#5CC8F0', '#C8F0FF'], halong: ['#A8D8E8', '#E8F6F2'], pagoda: ['#FFB08A', '#FFE0C8'], twin: ['#7A6FD8', '#F2A2C8'], stupa: ['#FFB65C', '#FFE6A8'], seoul: ['#8FB8F5', '#E0ECFF'],
  fuji: ['#FFA8B8', '#FFE2E8'], eiffel: ['#8FC8F5', '#E2F1FF'], gate: ['#9FB8D8', '#E6EEF8'], cntower: ['#6FB4F0', '#DCEEFF'], bigben: ['#9AA8C8', '#E2E6F2'],
  opera: ['#4FB8F0', '#D0F0FF'], nyc: ['#F07A8A', '#FFD0A8'], mbs: ['#2B2E6E', '#E06AA8'], alps: ['#5FA8F0', '#E0F0FF'] };
function skyline(seed, col, h0 = 80, h1 = 170) {
  let g = '', x = 0, k = 0;
  while (x < 888) { const w = 50 + rnd(seed, k) * 60, h = h0 + rnd(seed, k + 50) * (h1 - h0); g += `<rect x="${f(x)}" y="${f(290 - h)}" width="${f(w - 6)}" height="${f(h)}" fill="${col}"/>`; x += w; k++; }
  return g;
}
function landmark(type, t) {
  const O = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round"`;
  let g = '';
  const grass = c => `<path d="M0,250 Q444,232 888,250 V290 H0 Z" fill="${c}"/>`;
  switch (type) {
    case 'everest': g += `<path d="M-20,290 L180,110 L300,200 L470,40 L640,190 L760,120 L910,290 Z" fill="#7A8AA8" ${O}/><path d="M470,40 L520,90 L495,84 L470,104 L448,84 L425,82 Z M180,110 L210,138 L180,132 L158,140 Z M760,120 L790,146 L760,142 L740,150 Z" fill="#fff"/>`;
      g += `<path d="M120,230 Q300,190 520,225" stroke="${OUT}" stroke-width="3" fill="none"/>`; ['#2E7FD8', '#fff', '#E8273C', '#3FBF5A', '#FFD23F'].forEach((c, k) => { for (let j = 0; j < 3; j++) g += `<rect x="${150 + (k + j * 5) * 24}" y="${f(214 - (k + j * 5) * 0.4 + 2 * Math.sin(t * 6 + k))}" width="16" height="20" fill="${c}"/>`; });
      g += grass('#5BA35A'); break;
    case 'pyramid': g += `<circle cx="720" cy="80" r="44" fill="#FFF3B0"/><path d="M180,290 L390,60 L600,290 Z" fill="#E8B964" ${O}/><path d="M390,60 L470,290 L600,290 Z" fill="#C9944A"/><path d="M520,290 L660,140 L800,290 Z" fill="#E8B964" ${O}/><path d="M40,290 L130,190 L220,290 Z" fill="#E8B964" ${O}/>`;
      g += `<path d="M0,265 Q444,248 888,265 V290 H0 Z" fill="#F2D08A"/>`; break;
    case 'taj': g += `<rect x="290" y="150" width="310" height="140" fill="#fff" ${O}/><path d="M340,150 Q340,40 445,30 Q550,40 550,150 Z" fill="#fff" ${O}/><path d="M445,30 V4" stroke="${OUT}" stroke-width="5"/><path d="M405,290 V210 Q445,170 485,210 V290 Z" fill="#C9D6E8" ${O}/>`;
      for (const x of [230, 660]) g += `<rect x="${x - 14}" y="70" width="28" height="220" fill="#fff" ${O}/><path d="M${x - 20},70 Q${x},40 ${x + 20},70 Z" fill="#fff" ${O}/>`;
      g += `<rect x="0" y="272" width="888" height="18" fill="#7CC0E8"/>`; break;
    case 'river': g += grass('#5BA35A') + `<path d="M0,250 Q444,232 888,250 V290 H0 Z" fill="#4FA8D8"/>`;
      for (let k = 0; k < 6; k++) { const x = 60 + k * 150; g += `<path d="M${x},250 Q${x + 10},170 ${x + 4},120" stroke="#8A5A2B" stroke-width="10" fill="none"/><path d="M${x + 4},120 q-50,-10 -70,20 M${x + 4},120 q50,-14 70,14 M${x + 4},120 q-10,-40 -40,-50 M${x + 4},120 q20,-40 50,-44" stroke="#2F8A3A" stroke-width="14" fill="none" stroke-linecap="round"/>`; }
      { const bx = 300 + 60 * Math.sin(t * 0.8); g += `<path d="M${f(bx)},262 L${f(bx + 240)},262 L${f(bx + 200)},284 L${f(bx + 40)},284 Z" fill="#B5652E" ${O}/><path d="M${f(bx + 120)},262 V180 L${f(bx + 190)},250 Z" fill="#FFF3D6" ${O}/>`; } break;
    case 'monas': g += skyline(4, '#A9C8E2', 70, 150) + `<rect x="300" y="240" width="290" height="50" fill="#fff" ${O}/><path d="M425,240 L435,70 L455,70 L465,240 Z" fill="#fff" ${O}/><rect x="418" y="60" width="54" height="16" fill="#fff" ${O}/>`;
      g += `<path d="M445,60 Q418,30 440,0 Q446,24 456,14 Q474,34 445,60 Z" fill="#FFC21A" ${O}/>` + grass('#5BA35A'); break;
    case 'beach': g += `<circle cx="160" cy="80" r="42" fill="#FFF3B0"/><path d="M0,200 Q444,186 888,200 V290 H0 Z" fill="#2EA8D8"/><path d="M0,250 Q444,232 888,250 V290 H0 Z" fill="#F2D08A"/>`;
      for (const [x, s] of [[620, 1], [760, 0.8]]) g += `<g transform="translate(${x},260) scale(${s})"><path d="M0,0 Q20,-90 60,-170" stroke="#8A5A2B" stroke-width="14" fill="none"/><g transform="translate(60,-170) rotate(${f(4 * Math.sin(t * 2))})"><path d="M0,0 q-70,-10 -100,40 M0,0 q70,-20 100,30 M0,0 q-30,-50 -80,-50 M0,0 q30,-50 80,-46" stroke="#2F8A3A" stroke-width="18" fill="none" stroke-linecap="round"/></g></g>`;
      break;
    case 'halong': g += `<path d="M0,230 H888 V290 H0 Z" fill="#3FA8A8"/>`;
      [[80, 120, 90], [230, 60, 110], [400, 140, 70], [560, 50, 120], [740, 110, 90]].forEach(([x, top, w]) => g += `<path d="M${x - w / 2},236 Q${x - w / 2 + 6},${top + 40} ${x - 10},${top} Q${x + 20},${top + 10} ${x + w / 2},236 Z" fill="#4E8A5A" ${O}/>`);
      { const bx = 420 + 80 * Math.sin(t * 0.7); g += `<path d="M${f(bx)},250 L${f(bx + 140)},250 L${f(bx + 120)},270 L${f(bx + 20)},270 Z" fill="#8A4A2B" ${O}/><path d="M${f(bx + 50)},250 L${f(bx + 30)},170 Q${f(bx + 80)},190 ${f(bx + 110)},180 L${f(bx + 100)},250 Z" fill="#E8573C" ${O}/>`; } break;
    case 'pagoda': g += skyline(7, '#E8B49A', 60, 130);
      for (let k = 0; k < 5; k++) { const y = 260 - k * 46, w = 230 - k * 34; g += `<rect x="${444 - w / 2 + 20}" y="${y - 30}" width="${w - 40}" height="34" fill="#E8573C" ${O}/><path d="M${444 - w / 2 - 20},${y - 26} Q444,${y - 52} ${444 + w / 2 + 20},${y - 26} L${444 + w / 2 - 10},${y - 34} L${444 - w / 2 + 10},${y - 34} Z" fill="#3A3A4A" ${O}/>`; }
      g += `<path d="M444,44 V14" stroke="${OUT}" stroke-width="6"/>` + grass('#5BA35A'); break;
    case 'twin': g += skyline(9, '#5E54A8', 60, 140);
      for (const x of [370, 520]) { g += `<path d="M${x - 40},290 V90 L${x - 28},60 L${x - 14},40 V20 L${x},0 L${x + 14},20 V40 L${x + 28},60 L${x + 40},90 V290 Z" fill="#D8DEEA" ${O}/>`; for (let y = 100; y < 280; y += 22) g += `<path d="M${x - 30},${y} H${x + 30}" stroke="#9AA6C8" stroke-width="3"/>`; }
      g += `<rect x="400" y="150" width="90" height="14" fill="#D8DEEA" ${O}/>`; break;
    case 'stupa': g += `<circle cx="720" cy="80" r="44" fill="#FFF3B0"/>`;
      for (const [x, s] of [[444, 1], [250, 0.65], [640, 0.65]]) g += `<g transform="translate(${x},290) scale(${s})"><path d="M-110,0 V-50 H110 V0 Z" fill="#E8B964" ${O}/><path d="M-80,-50 Q-80,-130 0,-150 Q80,-130 80,-50 Z" fill="#F2C230" ${O}/><path d="M-14,-150 L0,-260 L14,-150 Z" fill="#F2C230" ${O}/></g>`;
      g += `<rect x="0" y="282" width="888" height="8" fill="#E8B964"/>`; break;
    case 'seoul': g += `<path d="M0,290 L0,190 Q200,110 420,170 Q620,90 888,180 V290 Z" fill="#5E9A5A" ${O}/>` + skyline(11, '#8AA0C8', 40, 90) + `<rect x="560" y="60" width="16" height="120" fill="#fff" ${O}/><path d="M540,100 H596 L586,124 H550 Z" fill="#fff" ${O}/><path d="M568,60 V16" stroke="${OUT}" stroke-width="5"/>`; break;
    case 'fuji': g += `<circle cx="160" cy="80" r="40" fill="#FF6F6F"/><path d="M120,290 L380,70 Q444,52 508,70 L768,290 Z" fill="#6A7FB0" ${O}/><path d="M380,70 Q444,52 508,70 L560,116 L520,108 L490,126 L456,108 L420,126 L392,106 L330,116 Z" fill="#fff"/>`;
      g += `<g transform="translate(700,290)"><rect x="-80" y="-150" width="16" height="150" fill="#E8273C" ${O}/><rect x="64" y="-150" width="16" height="150" fill="#E8273C" ${O}/><path d="M-110,-170 Q0,-186 110,-170 L104,-152 Q0,-164 -104,-152 Z" fill="#E8273C" ${O}/><rect x="-90" y="-136" width="180" height="12" fill="#E8273C" ${O}/></g>` + grass('#7CB86A'); break;
    case 'eiffel': g += skyline(13, '#B8CCE2', 40, 90) + `<path d="M330,290 Q400,190 430,70 L444,20 L458,70 Q488,190 558,290 L512,290 Q470,220 444,210 Q418,220 376,290 Z" fill="#8A6A4A" ${O}/><path d="M396,200 H492 M414,130 H474" stroke="${OUT}" stroke-width="6"/>` + grass('#7CB86A'); break;
    case 'gate': g += `<rect x="250" y="110" width="388" height="40" fill="#E2D2A8" ${O}/><rect x="270" y="90" width="348" height="24" fill="#E2D2A8" ${O}/>`;
      for (let k = 0; k < 6; k++) g += `<rect x="${268 + k * 66}" y="150" width="22" height="140" fill="#E2D2A8" ${O}/>`;
      g += `<path d="M420,90 L444,50 L468,90 Z" fill="#4E8A5A" ${O}/>` + `<rect x="0" y="280" width="888" height="10" fill="#B8B0A0"/>`; break;
    case 'cntower': g += skyline(15, '#7A98C8', 60, 140) + `<path d="M432,290 L438,40 L450,40 L456,290 Z" fill="#E2E6EE" ${O}/><ellipse cx="444" cy="100" rx="40" ry="20" fill="#E2E6EE" ${O}/><path d="M444,40 V0" stroke="${OUT}" stroke-width="5"/>`; break;
    case 'bigben': g += `<rect x="560" y="200" width="328" height="90" fill="#C9A86A" ${O}/><rect x="400" y="60" width="80" height="230" fill="#C9A86A" ${O}/><path d="M392,60 L440,0 L488,60 Z" fill="#4E5A6A" ${O}/><circle cx="440" cy="100" r="26" fill="#FFF8E0" ${O}/><path d="M440,100 V82 M440,100 L452,108" stroke="${OUT}" stroke-width="4"/>`;
      { const bx = 120 + 40 * Math.sin(t); g += `<rect x="${f(bx)}" y="200" width="150" height="70" rx="14" fill="#E8273C" ${O}/><rect x="${f(bx + 12)}" y="212" width="126" height="22" fill="#CDE6F5"/><circle cx="${f(bx + 30)}" cy="276" r="13" fill="${OUT}"/><circle cx="${f(bx + 120)}" cy="276" r="13" fill="${OUT}"/>`; }
      g += `<rect x="0" y="282" width="888" height="8" fill="#8A8A8A"/>`; break;
    case 'opera': g += `<path d="M0,230 H888 V290 H0 Z" fill="#2E8ACC"/><rect x="250" y="210" width="440" height="30" fill="#E2D2A8" ${O}/>`;
      [[300, 110], [380, 70], [460, 100], [540, 80], [620, 120]].forEach(([x, top]) => g += `<path d="M${x - 50},210 Q${x - 40},${top} ${x + 50},${top - 10} Q${x + 10},${top + 50} ${x + 40},210 Z" fill="#fff" ${O}/>`); break;
    case 'nyc': g += skyline(17, '#7A4A6A', 80, 190) + `<path d="M424,290 V90 L436,90 V60 L444,30 L452,60 V90 L464,90 V290 Z" fill="#C8C2D2" ${O}/><path d="M444,30 V0" stroke="${OUT}" stroke-width="5"/>`;
      for (let k = 0; k < 18; k++) g += `<rect x="${f(40 + rnd(k, 33) * 800)}" y="${f(140 + rnd(k, 34) * 130)}" width="10" height="12" fill="#FFE68A" opacity="${(Math.sin(t * 3 + k) > 0) ? 0.9 : 0.4}"/>`; break;
    case 'mbs': g += skyline(19, '#3A3A7A', 60, 150) + `<path d="M0,250 H888 V290 H0 Z" fill="#1E2A5A"/>`;
      for (const x of [330, 440, 550]) g += `<path d="M${x - 30},250 L${x - 24},90 L${x + 24},90 L${x + 30},250 Z" fill="#D8DEEA" ${O}/>`;
      g += `<path d="M280,92 Q440,70 610,92 L600,74 Q440,56 286,74 Z" fill="#D8DEEA" ${O}/>`;
      for (let k = 0; k < 4; k++) g += `<path d="M440,60 L${f(440 + Math.cos(t * 0.8 + k) * 500)},-40" stroke="#7CE6FF" stroke-width="6" opacity=".35"/>`;
      g += `<path d="M150,250 Q150,190 190,190 Q230,190 230,250" fill="none" stroke="#9AD8F0" stroke-width="8"/>`; break;
    case 'alps': g += `<path d="M-20,290 L160,140 L260,210 L420,30 L470,70 L520,110 L640,150 L760,90 L910,290 Z" fill="#7A8AA8" ${O}/><path d="M420,30 L470,70 L452,74 L430,96 L412,72 L392,76 Z M760,90 L800,124 L776,120 L756,136 L738,122 Z M160,140 L196,170 L170,166 L150,176 Z" fill="#fff"/>`;
      g += `<path d="M0,240 Q444,220 888,240 V290 H0 Z" fill="#6AB85A"/><path d="M620,250 h70 v-30 l-35,-24 l-35,24 Z" fill="#C8734A" ${O}/><path d="M612,224 L655,190 L698,224" fill="none" stroke="${OUT}" stroke-width="5"/>`;
      g += `<path d="M120,248 m-18,0 a18,12 0 1,0 36,0 a18,12 0 1,0 -36,0" fill="#fff" stroke="${OUT}" stroke-width="3"/><circle cx="104" cy="242" r="7" fill="#fff" stroke="${OUT}" stroke-width="3"/>`; break;
  }
  return g;
}

/* ---------------------------------------------------------------- COUNTRY CARD */
const CX = 60, CY = 232, CW = 960, CH = 800, PX = CX + 36, PY = CY + 300, PW = 888, PHT = 290;
function card(d, t) {
  const lt = t - d.t0, big = d.sc === 6;
  const cu = eOut((lt - 0.15) / (big ? 1.1 : 0.55)), done = lt >= (big ? 1.25 : 0.7);
  const pop = done ? 1 + 0.18 * Math.exp(-(lt - (big ? 1.25 : 0.7)) * 7) * Math.cos((lt - (big ? 1.25 : 0.7)) * 22) : 1;
  const col = heatColor(d.v / VMAX);
  let g = `<rect x="${CX + 10}" y="${CY + 16}" width="${CW}" height="${CH}" rx="48" fill="#000" opacity=".2"/>
  <rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="48" fill="${big ? '#2B2118' : '#FFF8EC'}" stroke="${OUT}" stroke-width="8"/>`;
  g += pill(CX + 36, CY + 34, 190, 70, d.g.col, `#${d.i + 1}/${N}`, 42, '#fff');
  g += `<text x="${CX + CW - 40}" y="${CY + 82}" text-anchor="end" ${FD} font-size="${d.g.name.length > 24 ? 30 : 36}" fill="${d.g.col}" stroke="${OUT}" stroke-width="2">${d.g.name}</text>`;
  const fa = eBack(lt / 0.35);
  g += flag(d.id, CX + 50 + (1 - fa) * -60, CY + 126, 250 * fa, -4 + 3 * Math.sin(t * 3), 2 * Math.sin(t * 4));
  g += outlined(CX + 330, CY + 200, d.name, Math.min(88, Math.floor(600 / (d.name.length * 0.58))), '#FFFFFF');
  const mo = Math.round(d.v * MIN_PER_MONTH * clamp(cu));
  g += `<text x="${CX + 332}" y="${CY + 256}" ${FB} font-size="32" fill="${big ? '#cdbfa6' : '#6b5a40'}">≈ $${mo.toLocaleString('en-US')} per month</text>`;
  // landmark panel: slow cinematic push-in
  const S = SKY[d.lm], z = 1 + 0.06 * clamp(lt / 3);
  g += `<g clip-path="url(#panelclip)"><rect x="${PX}" y="${PY}" width="${PW}" height="${PHT}" fill="url(#sky_${d.lm})"/>
    <g transform="translate(${PX + PW / 2},${PY + PHT}) scale(${f(z * 1000) / 1000}) translate(${-PW / 2},${-PHT})">${landmark(d.lm, t)}</g>`;
  // coins raining into the panel, more coins for pricier countries
  const nc = Math.round(2 + 10 * d.v / VMAX);
  for (let k = 0; k < nc; k++) { const ph = ((lt * (0.7 + rnd(k, 8) * 0.5) + rnd(k, 9)) % 1.2) / 1.2; g += coin(PX + 40 + rnd(k, 7) * (PW - 80), PY - 30 + ph * (PHT + 60), 16, ph * 400); }
  g += `</g><rect x="${PX}" y="${PY}" width="${PW}" height="${PHT}" rx="30" fill="none" stroke="${OUT}" stroke-width="6"/>`;
  // counter
  const ry = CY + 720, txt = money(d.v * cu);
  g += `<g transform="translate(${CX + 60},${ry}) scale(${f(pop * 100) / 100})">${outlined(0, 0, txt, big ? 136 : 124, col)}</g>`;
  g += `<text x="${CX + (big ? 570 : 540)}" y="${ry}" ${FD} font-size="56" fill="${big ? '#fff' : OUT}">/ MIN</text>`;
  // coin stack meter on the right
  const stack = Math.round(1 + 11 * d.v / VMAX * clamp(cu));
  for (let k = 0; k < stack; k++) g += `<g transform="translate(${CX + 860},${CY + 740 - k * 16})"><ellipse rx="46" ry="14" fill="#F5B82E" stroke="${OUT}" stroke-width="4"/></g>`;
  if (d.id === 'CHE' && done) g += crown(CX + 860, CY + 520 - stack * 16 + 200, lt - 1.25, 0.6);
  return g;
}
function crown(x, y, lt, s = 1) {
  const a = eBack((lt - 0.1) / 0.4); if (a <= 0) return '';
  return `<g transform="translate(${x},${f(y + 6 * Math.sin(lt * 6))}) rotate(10) scale(${f(a * s * 100) / 100})"><path d="M-70,30 L-80,-40 L-40,-6 L0,-56 L40,-6 L80,-40 L70,30 Z" fill="#FFD23F" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><circle cx="0" cy="6" r="11" fill="#FF3D7F" stroke="${OUT}" stroke-width="4"/></g>`;
}
function sticker(x, y, lt, lines, fill, rot, col = OUT) {
  const a = eBack(lt / 0.35); const w = Math.max(250, 40 + Math.max(...lines.map(l => l.length)) * 24), h = 40 + lines.length * 52;
  let g = `<g transform="translate(${x},${y}) rotate(${f(rot + 3 * Math.sin(lt * 5))}) scale(${f(a * 82) / 100})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="24" fill="${fill}" stroke="${OUT}" stroke-width="7"/>`;
  lines.forEach((l, k) => { g += `<text x="0" y="${f(-h / 2 + 68 + k * 52)}" text-anchor="middle" ${FD} font-size="${l.length > 9 ? 42 : 48}" fill="${col}">${l}</text>`; });
  return g + '</g>';
}

/* ---------------------------------------------------------------- RANKING PANEL (bottom right) */
function ranking(t, idx) {
  const x = 430, y = 1080, w = 628;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="410" rx="34" fill="#2B2118" opacity=".84"/>
  <text x="${x + w / 2}" y="${y + 50}" text-anchor="middle" ${FD} font-size="36" fill="#FFE14D">COST PER MINUTE</text>
  <text x="${x + w / 2}" y="${y + 396}" text-anchor="middle" ${FB} font-size="21" fill="#cdbfa6">Estimated living costs incl. housing</text>`;
  const shown = DATA.slice(0, idx + 1).slice(-6).reverse();
  shown.forEach((d, k) => {
    const lt = t - d.t0, a = eOut((lt - 0.1) / 0.3), slide = k === 0 ? (1 - a) * 300 : 0;
    const ry = y + 78 + k * 50 + (k > 0 ? (1 - eOut((t - shown[0].t0 - 0.1) / 0.3)) * -50 : 0);
    if (k === 0 && a <= 0) return;
    const bw = (20 + 190 * d.v / VMAX) * (k === 0 ? a : 1);
    g += `<g transform="translate(${f(slide)},0)" opacity="${f((k === 0 ? a : 1 - k * 0.11) * 100) / 100}">${flag(d.id, x + 20, ry - 2, 54)}
      <text x="${x + 86}" y="${f(ry + 28)}" ${FB} font-size="${d.name.length > 11 ? 20 : 24}" fill="#fff">${d.name}</text>
      <rect x="${x + 280}" y="${f(ry + 6)}" width="${f(bw)}" height="26" rx="13" fill="${heatColor(d.v / VMAX)}" stroke="#fff" stroke-width="3"/>
      <text x="${f(x + 290 + bw)}" y="${f(ry + 29)}" ${FD} font-size="24" fill="#fff">${money(d.v)}</text></g>`;
  });
  return g;
}

/* ---------------------------------------------------------------- JAKE */
function envAt(t) { return TIMING.env[Math.max(0, Math.min(TIMING.env.length - 1, Math.round(t * 30)))] || 0; }
function segAt(t) { return TIMING.segs.find(s => t >= s.t0 - 0.2 && t < s.t0 + s.dur + 0.5) || null; }
function jake(t, x = 222, y = FLOOR, scale = 0.76, facing = 1) {
  const e = envAt(t), talking = e > 0.08, sg = segAt(t), id = sg ? sg.id : '', lt = sg ? t - sg.t0 : 0;
  let base = 'happy', move = talking ? M.talkFront(t) : M.idleFront(t);
  if (t < SC[2]) { base = t > SEG.s1j.t0 - 0.4 ? 'surprised' : 'curious'; }
  if (id === 's2j') { move = M.point(t); base = 'happy'; }
  if (id === 's3j') { move = M.cheer(lt); base = 'laugh'; }
  if (id === 's4j') { move = M.shrug(lt); base = 'curious'; }
  if (id === 's5j') { base = 'surprised'; }
  if (id === 's6n' && lt > 3.2) { base = 'surprised'; }
  if (id === 's6j') { move = M.jumpFront(lt); base = 'scared'; }
  if (t > SEG.s7j.t0 - 0.2) { move = talking ? M.waveFront(t) : M.cheer(t - SEG.s7j.t0); base = 'happy'; }
  const E = Object.assign({}, R.EXPR[base]);
  if (talking) E.mouth = E.eyes === 'happy' ? (e > 0.4 ? 'laugh' : 'talkO') : (e > 0.4 ? 'talkA' : 'talkO');
  return R.draw('jake', { x, y, scale, facing, pose: move, expr: E, outfit: 'jake_explorer', blink: (t % 3.3) < 0.12, t });
}
function bubbleAlpha(t, sid) { const s = SEG[sid]; if (!s) return 0; const lt = t - s.t0 + 0.15; return lt < 0 ? 0 : clamp(eBack(lt / 0.25)) * (1 - clamp((t - s.t0 - s.dur - 0.1) / 0.2)); }
function bubbleTag(x, y, t, sid, side = 'down') { // little "JAKE" speech tag while he talks
  const s = SEG[sid]; if (!s) return ''; const lt = t - s.t0 + 0.15, a = eBack(lt / 0.25) * (1 - clamp((t - s.t0 - s.dur - 0.1) / 0.2));
  if (a <= 0 || lt < 0) return '';
  const txt = s.text.toUpperCase().replace('...', '…'), words = txt.split(' '), lines = []; let cur = '';
  words.forEach(w => { if ((cur + ' ' + w).trim().length > 18) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }); lines.push(cur.trim());
  const w = 40 + Math.max(...lines.map(l => l.length)) * 25, h = 30 + lines.length * 50;
  let g = `<g transform="translate(${x},${y}) scale(${f(a * 100) / 100})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="28" fill="#fff" stroke="${OUT}" stroke-width="7"/>${side === 'left' ? `<path d="M${-w / 2 + 4},${-h / 2 - 30} L${-w / 2 - 70},${-h / 2 + 40} L${-w / 2 + 4},${-h / 2 + 20} Z" fill="#fff" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><rect x="${-w / 2 - 2}" y="${-h / 2 - 38}" width="14" height="66" fill="#fff"/>` : `<path d="M-50,-4 L-80,44 L-10,-4 Z" fill="#fff" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><rect x="-60" y="-12" width="56" height="14" fill="#fff"/>`}`;
  lines.forEach((l, k) => g += `<text x="0" y="${f(-h + 58 + k * 50)}" text-anchor="middle" ${FD} font-size="40" fill="${OUT}">${l}</text>`);
  return g + '</g>';
}

/* ---------------------------------------------------------------- SCENE 1: the ticking clock */
function scene1(t) {
  let g = `<rect width="${W}" height="${H}" fill="#3C3F8F"/><rect width="${W}" height="${H}" fill="url(#vign)"/>`;
  g += `<g transform="translate(540,760) rotate(${f(t * 6)})" opacity=".12">`;
  for (let k = 0; k < 16; k++) { const a1 = k * 22.5 * Math.PI / 180, a2 = (k * 22.5 + 9) * Math.PI / 180; g += `<path d="M0,0 L${f(Math.cos(a1) * 1700)},${f(Math.sin(a1) * 1700)} L${f(Math.cos(a2) * 1700)},${f(Math.sin(a2) * 1700)} Z" fill="#fff"/>`; }
  g += `</g>`;
  // camera: slow push, then zoom toward Jake's face when he speaks
  const zu = eOut((t - SEG.s1j.t0 + 0.6) / 0.9), Z = 1 + 0.04 * t / 6 + 0.75 * zu, fx = lerp(540, 330, zu), fy = lerp(960, 1150, zu);
  g += `<g transform="translate(540,960) scale(${f(Z * 1000) / 1000}) translate(${f(-fx)},${f(-fy)})">`;
  g += `<path d="M0,${FLOOR - 10} Q540,${FLOOR - 40} 1080,${FLOOR - 10} V${H} H0 Z" fill="#2B2118" opacity=".35"/>`;
  // coin pile grows
  const nt = Math.floor(t * 2);
  for (let k = 0; k < Math.min(nt * 3, 60); k++) g += `<ellipse cx="${f(560 + (rnd(k, 1) - 0.5) * (180 + k * 6))}" cy="${f(FLOOR - 6 - rnd(k, 2) * Math.min(60, k * 1.5))}" rx="30" ry="10" fill="#F5B82E" stroke="${OUT}" stroke-width="4"/>`;
  g += `<rect x="530" y="${760 + 300}" width="40" height="${FLOOR - 1060}" fill="#8A6A4A" stroke="${OUT}" stroke-width="6"/>`;
  g += `<g transform="translate(560,760) rotate(${f(2 * Math.sin(t * 12) * Math.exp(-((t * 2) % 1) * 6))}) translate(-560,-760)">${clock(560, 760, 320, t + 3.5)}</g>`;
  // falling coins: 3 per tick
  for (let k = 0; k < nt * 3 + 3; k++) { const born = Math.floor(k / 3) / 2, lt = t - born; if (lt < 0 || lt > 1.2) continue;
    const x = 560 + (rnd(k, 3) - 0.5) * 420 + (rnd(k, 4) - 0.5) * 200 * lt, y = 1060 + 900 * lt * lt - 260 * lt; if (y > FLOOR) continue; g += coin(x, y, 26, lt * 500 * (rnd(k, 5) - 0.5)); }
  g += jake(t, 250, FLOOR, 0.82);
  g += `</g>`;
  // title words
  const words = [['HOW MUCH DOES', 0.3, 78, 190, '#FFFFFF'], ['1 MINUTE OF LIFE', 0.9, 92, 300, '#FFE14D'], ['COST?', 1.5, 120, 430, '#FF6B6B']];
  for (const [w, t0, size, y, c] of words) { const a = eBack((t - t0) / 0.35) * (1 - clamp((t - SEG.s1j.t0 + 0.6) / 0.4)); if (a <= 0) continue; g += `<g transform="translate(540,${y}) scale(${f(a * 100) / 100}) rotate(${f(-3 + 2 * Math.sin(t * 3))})">${outlined(0, 0, w, size, c, 'text-anchor="middle"')}</g>`; }
  g += bubbleTag(620, 640, t, 's1j');
  return g;
}

/* ---------------------------------------------------------------- SCENE 2: calculator + world map */
function scene2(t) {
  const lt = t - SC[2];
  let g = background(t, 0.3);
  const ma = eOut(lt / 0.6);
  g += `<g transform="translate(40,${f(300 + (1 - ma) * -80)}) scale(1)" opacity="${f(ma * 100) / 100}"><rect x="-10" y="-10" width="1020" height="540" rx="40" fill="#3BA7E8" stroke="${OUT}" stroke-width="7"/>
    <g clip-path="url(#mapclip)">${worldMap()}</g>`;
  DATA.forEach((d, k) => { const a = eBack((lt - 2.0 - k * 0.12) / 0.35); if (a <= 0) return; const [x, y] = proj(d.lon, d.lat);
    g += `<g transform="translate(${f(x)},${f(y)}) scale(${f(a * 100) / 100})"><path d="M0,0 L-14,-26 A16,16 0 1,1 14,-26 Z" fill="${heatColor(d.v / VMAX)}" stroke="${OUT}" stroke-width="4"/><circle cy="-34" r="6" fill="#fff"/></g>`; });
  g += `</g>`;
  const pa = eOut((lt - 2.0) / 0.4);
  if (pa > 0) g += `<g transform="translate(540,300) scale(${f(eBack((lt - 2.0) / 0.4) * 100) / 100})">${pill(-170, -46, 340, 92, '#FF3D7F', '20 COUNTRIES', 50)}</g>`;
  // calculator
  const ca = eBack((lt - 0.5) / 0.5);
  if (ca > 0) {
    g += `<g transform="translate(700,1240) rotate(${f(4 + 2 * Math.sin(t * 2))}) scale(${f(ca * 100) / 100})"><rect x="-230" y="-330" width="460" height="640" rx="44" fill="#4A4E6A" stroke="${OUT}" stroke-width="9"/>
      <rect x="-190" y="-290" width="380" height="150" rx="18" fill="#BDE8B0" stroke="${OUT}" stroke-width="6"/>`;
    const steps = [[1.0, '$ PER MONTH', '#2B2118'], [3.2, '÷ 43,800 MIN', '#2B2118'], [5.0, '= $ PER MIN', '#C8102E']];
    let shown = steps.filter(s => lt > s[0]).slice(-2);
    shown.forEach((s, k) => { const a = eOut((lt - s[0]) / 0.25); g += `<text x="170" y="${-235 + k * 64 + (shown.length === 1 ? 32 : 0)}" text-anchor="end" font-family="'Courier New', monospace" font-weight="900" font-size="46" fill="${s[2]}" opacity="${f(a * 100) / 100}">${s[1]}</text>`; });
    const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
    keys.forEach((kname, k) => { const r = Math.floor(k / 4), c = k % 4, kx = -180 + c * 96, ky = -110 + r * 100;
      const press = [3.2, 3.5, 5.0].some(tp => lt > tp && lt < tp + 0.15) && (kname === '÷' && lt < 3.4 || kname === '=' && lt > 4.9) ? 6 : 0;
      g += `<rect x="${kx}" y="${ky + press}" width="80" height="80" rx="18" fill="${'÷×−+='.includes(kname) ? '#FF9F1C' : '#F4EFE6'}" stroke="${OUT}" stroke-width="5"/><text x="${kx + 40}" y="${ky + 56 + press}" text-anchor="middle" ${FD} font-size="44" fill="${OUT}">${kname}</text>`; });
    g += `</g>`;
  }
  g += pill(110, 60, 860, 96, '#FFFFFF', 'COST OF 1 MINUTE OF LIFE', 52, OUT);
  g += jake(t, 210, FLOOR, 0.76);
  g += bubbleTag(330, 1000, t, 's2j');
  return g;
}

/* ---------------------------------------------------------------- SCENE 7: globe + flags + end card */
function scene7(t) {
  const lt = t - SC[7];
  let g = background(t, 0.5);
  const gx = 540, gy = 760, gr = 270, ga = eBack(lt / 0.5);
  g += `<g transform="translate(${gx},${gy}) scale(${f(ga * 100) / 100})"><circle r="${gr + 14}" fill="#000" opacity=".2" cy="16"/><circle r="${gr}" fill="#3BA7E8" stroke="${OUT}" stroke-width="9"/>
    <g clip-path="url(#globeclip)">`;
  const off = (t * 60) % 1000;
  for (const dx of [-off, 1000 - off]) g += `<g transform="translate(${f(dx - 500)},${-gr}) scale(1,${f(2 * gr / 520 * 100) / 100})">${worldMap('#7CCB63', 4)}</g>`;
  g += `<circle r="${gr}" fill="url(#globeshade)"/></g></g>`;
  // 20 flags orbiting
  DATA.forEach((d, k) => { const a = eBack((lt - 0.2 - k * 0.04) / 0.4); if (a <= 0) return; const an = (k / N) * Math.PI * 2 + t * 0.6, depth = Math.sin(an);
    const x = gx + Math.cos(an) * 420, y = gy + depth * 130 + 40, s = (0.75 + 0.25 * depth) * a;
    g += flag(d.id, x - 50 * s, y - 34 * s, 100 * s, 6 * Math.sin(t * 3 + k)); });
  // the clock stops
  const stopT = SEG.s7n.t0 + SEG.s7n.dur - 0.3;
  g += `<g transform="translate(900,330) scale(0.42)">${clock(0, 0, 200, t, stopT)}</g>`;
  if (t > stopT) g += `<g transform="translate(900,470) scale(${f(eBack((t - stopT) / 0.3) * 100) / 100})">${pill(-90, -30, 180, 60, '#E8273C', 'STOP!', 36)}</g>`;
  g += jake(t, 540, FLOOR + 60, 0.86);
  g += bubbleTag(560, 1080, t, 's7j');
  const ka = eBack((t - SEG.s7j.t0 - 1.0) / 0.35);
  if (ka > 0 && t < ENDCARD) g += `<g transform="translate(540,1740) scale(${f(ka * (1 + 0.04 * Math.sin(t * 10)) * 100) / 100})">${pill(-300, -48, 600, 96, '#FF3D3D', 'COMMENT YOUR COUNTRY!', 46)}</g>`;
  g += pill(110, 60, 860, 96, '#FFFFFF', 'NEPAL → SWITZERLAND', 54, OUT);
  // end card
  const ea = eOut((t - ENDCARD) / 0.45);
  if (ea > 0) {
    g += `<rect width="${W}" height="${H}" fill="#2B2118" opacity="${f(ea * 0.9 * 100) / 100}"/>`;
    const a = eBack((t - ENDCARD - 0.15) / 0.45);
    if (a > 0) g += `<g transform="translate(540,880) scale(${f(a * 100) / 100})">${outlined(0, -40, 'LIFE TOON DAILY', 124, '#FFE14D', 'text-anchor="middle"')}${outlined(0, 80, 'THE WORLD, ANIMATED!', 76, '#FFFFFF', 'text-anchor="middle"')}</g>`;
    g += confetti(t, ENDCARD, 60);
  }
  return g;
}

/* ---------------------------------------------------------------- FRAME */
const SKYDEFS = Object.entries(SKY).map(([k, [a, b]]) => `<linearGradient id="sky_${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('');
window.frame = function (t) {
  let g;
  if (t < SC[2]) g = scene1(t);
  else if (t < SC[3]) g = scene2(t);
  else if (t >= SC[7]) g = scene7(t);
  else {
    let idx = DATA.findIndex(d => t >= d.t0 && t < d.t1); if (idx < 0) idx = N - 1;
    const d = DATA[idx], lt = t - d.t0, big = d.sc === 6;
    const prev = idx ? DATA[idx - 1].v : 0.006;
    const heat = lerp(prev / VMAX, d.v / VMAX, eOut((lt - 0.1) / 0.8));
    const countEnd = big ? 1.25 : 0.7, flash = lt > countEnd ? Math.max(0, (big ? 0.45 : 0.2) - (lt - countEnd) * 1.5) : 0;
    g = big ? `<rect width="${W}" height="${H}" fill="#3A1030"/><g transform="translate(540,700)" opacity=".18">${[...Array(8)].map((_, k) => `<path d="M0,0 L${f(Math.cos(k * 0.8 + t * 0.7) * 1600)},${f(Math.sin(k * 0.8 + t * 0.7) * 1600)} L${f(Math.cos(k * 0.8 + t * 0.7 + 0.18) * 1600)},${f(Math.sin(k * 0.8 + t * 0.7 + 0.18) * 1600)} Z" fill="#FFE14D"/>`).join('')}</g><rect width="${W}" height="${H}" fill="url(#vign)"/>` + (flash > 0 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(flash * 100) / 100}"/>` : '') : background(t, heat, flash);
    const fast = (d.t1 - d.t0) < 0.8, enter = lt / (fast ? 0.18 : 0.3), exit = (t - (d.t1 - (fast ? 0.12 : 0.2))) / (fast ? 0.12 : 0.2), dir = idx % 2 ? -1 : 1;
    const dx = (1 - eBack(enter)) * 1100 * dir + (exit > 0 ? -eIn(exit) * 1100 * dir : 0);
    const shake = big && lt > countEnd && lt < countEnd + 0.5 ? (1 - (lt - countEnd) / 0.5) * (d.id === 'CHE' ? 22 : 10) : 0;
    const z = 1 + 0.05 * Math.exp(-lt * 3) + (big ? 0.03 * clamp(lt / 2) : 0) + 0.012 * Math.sin(t * 1.7), rot = 0.8 * Math.sin(t * 1.1 + idx);
    g += `<g transform="translate(${f(540 + dx + shake * Math.sin(t * 90))},${f(631 + shake * Math.cos(t * 77))}) scale(${f(z * 1000) / 1000}) rotate(${f(rot)}) translate(-540,-631)">${card(d, t)}</g>`;
    g += speedLines(t, Math.max(1 - enter * 1.6, exit > 0 ? exit : 0), dir);
    g += topBar(t, idx);
    const jid = { 3: 's3j', 4: 's4j', 5: 's5j', 6: 's6j' }[d.sc], ba = bubbleAlpha(t, jid);
    g += `<g opacity="${f((1 - clamp(ba)) * 100) / 100}">${ranking(t, idx)}</g>`;
    g += jake(t);
    g += bubbleTag(750, 1340, t, jid, 'left');
    // group stickers
    const st = { NPL: [0.5, ['LESS THAN', '1 CENT!'], '#7CE06A', -7], IDN: [0.6, ['≈ 1.3', 'CENTS'], '#FFE14D', 6], JPN: [0.5, ['ABOVE', '2 CENTS!'], '#FF9F1C', -6],
      USA: [0.6, ['4–6 CENTS', 'ZONE'], '#FF3D7F', 6, '#fff'], CHE: [1.6, ['#1 MOST', 'EXPENSIVE'], '#FFE14D', -6] }[d.id];
    if (st && lt > st[0]) g += sticker(830, 600, lt - st[0], st[1], st[2], st[3], st[4] || OUT);
  }
  if (t < 0.3) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f(1 - t / 0.3)}"/>`;
  if (t > window.DURATION - 0.4) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f((t - window.DURATION + 0.4) / 0.4)}"/>`;
  document.getElementById('root').innerHTML = g;
};
function topBar(t, idx) {
  let g = pill(110, 60, 860, 96, '#FFFFFF', 'COST OF 1 MINUTE OF LIFE', 52, OUT);
  for (let k = 0; k < N; k++) { const done = k <= idx; const cx = 540 - (N - 1) * 21 + k * 42; g += `<circle cx="${cx}" cy="186" r="${done ? 11 : 8}" fill="${done ? DATA[k].g.col : '#ffffff'}" opacity="${done ? 1 : 0.55}" stroke="${OUT}" stroke-width="${done ? 3 : 0}"/>`; }
  return g;
}
window.EXTRA_DEFS = `<clipPath id="flagclip"><rect width="300" height="200" rx="20"/></clipPath>
<clipPath id="panelclip"><rect x="${PX}" y="${PY}" width="${PW}" height="${PHT}" rx="30"/></clipPath>
<clipPath id="mapclip"><rect x="-10" y="-10" width="1020" height="540" rx="40"/></clipPath>
<clipPath id="globeclip"><circle r="270"/></clipPath>
<radialGradient id="globeshade" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<radialGradient id="vign" cx="50%" cy="40%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".35"/></radialGradient>${SKYDEFS}`;
