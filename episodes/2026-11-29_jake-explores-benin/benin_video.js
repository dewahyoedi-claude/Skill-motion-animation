/* Jake explores Benin: full video. Built as data_benin.js + ../world-houses/preview_scene.js + benin_scenes.js + this file. 0 credits. */
const BN = window.BN;
window.DURATION = BN.DUR;
window.EXTRA_DEFS += `<linearGradient id="dusk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFCB80"/><stop offset="1" stop-color="#FFE9C2"/></linearGradient>
<linearGradient id="redearth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8482A"/><stop offset="1" stop-color="#7A2E1A"/></linearGradient>
<pattern id="kente" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#F2C230"/><rect width="20" height="20" fill="#2E8A4A"/><rect x="20" y="20" width="20" height="20" fill="#C23B3B"/><path d="M0,10 H40 M0,30 H40" stroke="#1A1210" stroke-width="2"/></pattern>`;
const f1 = n => Math.round(n * 10) / 10;
const ez = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const tx = (x, y, s, t, f = '#fff', o = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${f}" stroke="${OUT}" stroke-width="${s * .16}" paint-order="stroke" ${o}>${t}</text>`;

/* ---------------------------------------------------------------- new backgrounds */
function moto(x, y, s, shirt) { return `<g transform="translate(${x},${y}) scale(${s})"><circle cx="-50" cy="-24" r="24" fill="#333" ${S(4)}/><circle cx="50" cy="-24" r="24" fill="#333" ${S(4)}/><path d="M-50,-24 L-10,-60 H30 L50,-24 M-10,-60 L-24,-80 M30,-60 L44,-84" stroke="#C23B3B" stroke-width="10" fill="none"/>${person(0, -70, .6, shirt, '#5E3720')}</g>`; }
function cotonou() {
  let g = `<rect width="1080" height="1920" fill="url(#dusk2)"/>` + sun(860, 260, 70, '#FFF2C0') + cloud(240, 300, .7);
  [[0, 620, 180, 330, '#E8C8A0'], [190, 560, 200, 390, '#F2A86A'], [400, 640, 170, 310, '#9AC8D8'], [580, 520, 230, 430, '#E8E0D0'], [820, 600, 260, 350, '#F0C070']].forEach(([x, y, w, h, c], i) => {
    g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${S(4)}/>`;
    for (let r = 0; r < Math.floor(h / 70); r++) for (let k = 0; k < Math.floor(w / 60); k++) g += `<rect x="${x + 14 + k * 60}" y="${y + 20 + r * 70}" width="34" height="40" fill="${(r + k + i) % 3 ? '#3B5A7A' : '#FFE9A8'}" ${S(2)}/>`;
    g += `<rect x="${x + 10}" y="${y + h - 60}" width="${w - 20}" height="16" fill="${['#C23B3B', '#2F6FC0', '#2E8A4A', '#F2C230', '#E86A3A'][i]}"/>`;
  });
  g += `<path d="M120,560 V500 M120,500 H260" stroke="${OUT}" stroke-width="5"/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${130 + i * 22},500 l8,30 l8,-30" fill="${['#2E8A4A', '#F2C230', '#C23B3B'][i % 3]}" ${S(2)}/>`).join('');
  g += `<rect x="0" y="950" width="1080" height="970" fill="#8A8076"/><path d="M0,1140 H1080" stroke="#F2E6C8" stroke-width="10" stroke-dasharray="60 40"/><rect x="0" y="950" width="1080" height="40" fill="#C8B898"/>`;
  [[90, 1040, '#F2C230'], [330, 1100, '#F2C230'], [780, 1060, '#2E8A4A'], [980, 1110, '#F2C230']].forEach(([x, y, c]) => g += moto(x, y, .9, c));
  [[140, 1450], [880, 1480]].forEach(([x, y], i) => g += `<g transform="translate(${x},${y})"><rect x="-110" y="-120" width="220" height="16" fill="url(#kente)"/><path d="M-120,-110 L0,-190 L120,-110 Z" fill="${i ? '#2F6FC0' : '#E86A3A'}" ${S(4)}/><rect x="-100" y="-104" width="200" height="104" fill="#F4E6C8" ${S(3)}/>${[-60, -20, 20, 60].map((cx, k) => `<circle cx="${cx}" cy="-40" r="18" fill="${['#F2C230', '#E86A3A', '#5EB04A', '#C23B3B'][k]}" ${S(2)}/>`).join('')}</g>`);
  return g;
}
function benMap(p, hl) {
  const o = ez(p); if (o <= 0) return '';
  let g = `<g opacity="${o.toFixed(2)}" transform="translate(560,300)"><rect width="480" height="560" rx="30" fill="#E8F4FA" stroke="${OUT}" stroke-width="5"/>`;
  g += `<path d="M30,200 L120,120 L250,110 L380,150 L450,240 L440,420 L300,520 L160,500 L60,380 Z" fill="#D8C8A0" ${S(3)}/><path d="M60,380 L160,500 L300,520 L440,420 L450,540 H30 V390 Z" fill="#9FCBE0"/>`;
  g += `<path d="M190,250 L215,250 L220,470 L195,470 Z" fill="#F0D8A8" ${S(2)}/><path d="M220,240 L258,230 L262,300 L250,470 L222,470 Z" fill="${hl ? '#FF5A4A' : '#F6E0B0'}" ${S(3)}/><path d="M262,300 L360,280 L380,430 L250,470 Z" fill="#E8D0A0" ${S(2)}/>`;
  g += `<text x="200" y="230" font-family="'Patrick Hand'" font-size="24" fill="${OUT}">Togo</text><text x="300" y="380" font-family="'Patrick Hand'" font-size="26" fill="${OUT}">Nigeria</text>`;
  if (hl) g += `<text x="240" y="215" text-anchor="middle" font-family="'Baloo 2'" font-size="34" fill="#C23B3B">BENIN</text><path d="M240,222 V250" stroke="#C23B3B" stroke-width="4"/>`;
  return g + `<text x="240" y="545" text-anchor="middle" font-family="'Patrick Hand'" font-size="26" fill="#2E5A7A">Gulf of Guinea</text></g>`;
}
function pythonTemple() {
  let g = `<rect width="1080" height="1920" fill="url(#skyGreen)"/>`;
  g += `<path d="M540,900 V500" stroke="#5A3E22" stroke-width="60"/>`; for (let i = 0; i < 12; i++) g += `<circle cx="${540 + Math.cos(i) * 260}" cy="${430 + Math.sin(i * 1.7) * 120}" r="${110 + (i % 3) * 20}" fill="${i % 2 ? '#4E8A3A' : '#5E9A48'}" ${S(3)}/>`;
  g += `<rect x="120" y="760" width="840" height="260" fill="#F4E6C8" ${S(5)}/><path d="M90,770 L540,620 L990,770 Z" fill="#C86A3C" ${S(5)}/>`;
  g += `<rect x="470" y="850" width="140" height="170" fill="#3B2A1E" ${S(4)}/>`;
  [[200, 840], [700, 840]].forEach(([x, y]) => { g += `<rect x="${x}" y="${y}" width="180" height="120" fill="#FFF7E6" ${S(3)}/><path d="M${x + 20},${y + 90} q40,-60 70,-10 t70,-30" stroke="#5A7A2A" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="${x + 160}" cy="${y + 50}" r="6" fill="#5A7A2A"/>`; });
  g += `<rect x="0" y="1020" width="1080" height="900" fill="#D8C49A"/>` + ground(1060, 21, ['#B8A070', '#8A7A4A', '#C8B080'], ['stone', 'pebble', 'tuft']);
  g += `<path d="M120,1180 q80,-40 160,0 t160,0" stroke="#6E8A3A" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="440" cy="1180" r="12" fill="#6E8A3A" ${S(3)}/>`;
  return g;
}
function vodunFest(t) {
  let g = `<rect width="1080" height="1920" fill="url(#skyBlue)"/>` + cloud(300, 260, .7) + cloud(840, 360, .5);
  g += `<rect x="0" y="700" width="1080" height="160" fill="#3E8AC0"/><rect x="0" y="860" width="1080" height="1060" fill="#E8C890"/>` + palm(60, 900, 300, 20) + palm(1020, 880, 280, -20);
  for (let i = 0; i < 22; i++) g += person(30 + i * 48, 960 + (i % 2) * 20, .7, ['#E86A3A', '#2F6FC0', '#F2C230', '#2E8A4A', '#FFFFFF', '#C23B3B'][i % 6], i % 3 ? '#5E3720' : '#7A4A2C');
  [[140, 1300], [940, 1320]].forEach(([x, y], k) => { g += `<g transform="translate(${x},${y})"><path d="M-40,0 L-30,-110 H30 L40,0 Z" fill="#8A5A30" ${S(4)}/><ellipse cx="0" cy="-110" rx="32" ry="10" fill="#F4E6C8" ${S(3)}/></g>` + person(x + (k ? -70 : 70), y + 20, .9, '#FFFFFF', '#5E3720'); });
  return g;
}
function egungun(x, y, s, t, ph) {   // spinning masquerade costume of layered cloth panels
  const sp = t * 3 + ph; let g = `<g transform="translate(${x},${y}) scale(${s})">`;
  for (let k = 0; k < 9; k++) { const a = sp + k * .7, w = 26 * Math.cos(a); g += `<path d="M${f1(-90 + k * 20)},0 L${f1(-60 + k * 15 + w * .2)},-220 L${f1(-40 + k * 15 + w * .2)},-220 L${f1(-70 + k * 20 + 20)},0 Z" fill="${['#C23B3B', '#F2C230', '#2F6FC0', '#2E8A4A', '#E86A3A', '#7A1F7A'][k % 6]}" ${S(3)}/>`; }
  return g + `<ellipse cx="0" cy="-230" rx="44" ry="26" fill="url(#kente)" ${S(4)}/>${[...Array(6)].map((_, i) => `<circle cx="${-30 + i * 12}" cy="-200" r="4" fill="#FFF3B0"/>`).join('')}</g>`;
}
function abomey() {
  let g = `<rect width="1080" height="1920" fill="url(#skyHot)"/>` + sun(860, 260, 80, '#FFF0B0');
  g += `<rect x="0" y="560" width="1080" height="560" fill="url(#redearth)" ${S(5)}/><path d="M-20,560 L540,440 L1100,560 Z" fill="url(#thatch)" ${S(5)}/>`;
  const panels = [['🦁', 'lion'], ['🦈', 'shark'], ['🐃', 'buffalo'], ['🐘', 'elephant'], ['🚢', 'ship'], ['🐦', 'bird']];
  panels.forEach(([e], i) => { const x = 60 + (i % 3) * 330, y = 620 + Math.floor(i / 3) * 230; g += `<rect x="${x}" y="${y}" width="300" height="200" rx="12" fill="#5A1E10" ${S(4)}/><rect x="${x + 14}" y="${y + 14}" width="272" height="172" rx="8" fill="#C86A3C"/><text x="${x + 150}" y="${y + 135}" text-anchor="middle" font-size="110">${e}</text>`; });
  g += `<rect x="0" y="1120" width="1080" height="800" fill="#C88A5A"/>` + ground(1160, 31, ['#A8683A', '#8A4A2A', '#D49A66'], ['stone', 'pebble', 'pebble']);
  return g;
}
function agojieMural() {
  let g = `<rect width="1080" height="1920" fill="#F4E6C8"/><rect x="40" y="420" width="1000" height="760" rx="20" fill="#E8D4A8" ${S(6)}/>`;
  g += `<rect x="60" y="440" width="960" height="720" fill="#F2DCA8"/><text x="540" y="520" text-anchor="middle" font-family="'Baloo 2'" font-size="44" fill="#7A2E1A">AGOJIE · women of the Dahomey army</text>`;
  for (let i = 0; i < 5; i++) { const x = 160 + i * 190, y = 1080; g += `<g transform="translate(${x},${y})"><path d="M-40,0 L-30,-150 Q0,-170 30,-150 L40,0 Z" fill="${i % 2 ? '#2F6FC0' : '#7A1F1A'}" ${S(4)}/><path d="M-40,-60 H40" stroke="#F2C230" stroke-width="10"/><circle cx="0" cy="-190" r="34" fill="#6E3A1E" ${S(4)}/><path d="M-34,-200 Q0,-240 34,-200" fill="#F4F1EA" ${S(3)}/><path d="M48,10 V-240" stroke="#5A3E22" stroke-width="8"/><path d="M-30,-120 L48,-150" stroke="#6E3A1E" stroke-width="10" stroke-linecap="round"/></g>`; }
  g += `<rect x="0" y="1180" width="1080" height="740" fill="#C8B898"/>`;
  return g;
}
function portoNovo() {
  let g = `<rect width="1080" height="1920" fill="url(#skyBlue)"/>` + cloud(200, 240, .7) + cloud(860, 330, .6);
  g += `<rect x="260" y="560" width="560" height="460" fill="#F2B8C8" ${S(5)}/>`;
  for (let i = 0; i < 4; i++) g += `<path d="M${300 + i * 130},1020 V760 Q${345 + i * 130},700 ${390 + i * 130},760 V1020" fill="#7AC8D8" ${S(4)}/>`;
  g += `<path d="M240,560 H840 L780,500 H300 Z" fill="#F7D0DA" ${S(4)}/><rect x="180" y="420" width="80" height="600" fill="#F7D0DA" ${S(4)}/><rect x="820" y="420" width="80" height="600" fill="#F7D0DA" ${S(4)}/><path d="M170,420 L220,340 L270,420 Z M810,420 L860,340 L910,420 Z" fill="#2E8A4A" ${S(4)}/>`;
  g += `<rect x="0" y="1020" width="1080" height="900" fill="#D8C8A8"/>` + ground(1060, 41, ['#B8A888', '#9A8A6A', '#5E9A48'], ['stone', 'pebble', 'tuft']);
  return g;
}
const BGF = { cotonou, ganvie: () => ganvie(0), python: pythonTemple, vodun: () => vodunFest(0), door: () => doorNoReturn(0), abomey, agojie: agojieMural, tata: () => tataSomba(0), pendjari: () => pendjari(0), portonovo: portoNovo };
const cache = {};
const bgOf = id => { if (!cache[id]) { window.BG_ONLY = true; cache[id] = BGF[id](); window.BG_ONLY = false; } return cache[id]; };
const TAG = { cotonou: 'Cotonou, Benin', ganvie: 'Ganvié, Lake Nokoué', python: 'Ouidah: Temple of Pythons', vodun: 'Ouidah: Vodun Days', door: 'Ouidah: Door of No Return', abomey: 'Abomey: Royal Palaces', agojie: 'Abomey: the Agojie', tata: 'Atakora: Tata Somba', pendjari: 'Pendjari National Park', portonovo: 'Porto-Novo, the capital' };

/* ---------------------------------------------------------------- Jake per scene */
function talking(t) { const e = BN.ENV[Math.round(t * 30)] || 0; return e > .16 ? (((Math.floor(t * 9) + (e > .55 ? 1 : 0)) % 2) ? 'talkO' : 'talkA') : null; }
function jakeAt(id, t, lt, d) {
  const talk = talking(t), bl = ((t * .93) % 3.4) < .12;
  const J = (x, y, pose, expr, o = {}) => ({ x, y, svg: R.draw('jake', Object.assign({ x, y, scale: 1, pose, expr: talk || expr, outfit: 'jake_explorer', blink: bl, t }, o)) });
  if (id === 'cotonou') return lt < 2.2 ? J(-120 + lt * 205 * 1.2, 1640, M.walk(lt), 'happy') : J(330, 1640, M.talkFront(lt), 'happy');
  if (id === 'ganvie') { const r = J(560, 1700 + Math.sin(t * 2) * 6, M.sitGround(lt), 'surprised', { scale: .95, groundAll: true }); r.svg += `<path d="M150,${1630 + Math.sin(t * 2) * 6} L930,${1630 + Math.sin(t * 2) * 6} L880,1740 Q540,1810 200,1740 Z" fill="#6E4528" ${S(5)}/><path d="M160,1650 H920" stroke="#8A5A30" stroke-width="10"/>`; return r; }
  if (id === 'python') { const r = J(540, 1640, M.idleFront(lt), lt > 5 ? 'laugh' : 'scared'); r.svg += `<path d="M420,1310 Q480,1260 540,1300 T660,1290 Q700,1310 680,1350" stroke="#6E8A3A" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M420,1310 Q480,1260 540,1300 T660,1290" stroke="#C8D070" stroke-width="10" fill="none" stroke-dasharray="6 18"/><ellipse cx="410" cy="${1306 + Math.sin(t * 3) * 6}" rx="22" ry="14" fill="#6E8A3A" ${S(3)}/><circle cx="402" cy="${1302 + Math.sin(t * 3) * 6}" r="3" fill="${OUT}"/>`; return r; }
  if (id === 'vodun') return J(540, 1640, M.dance(lt, .9, 0), 'laugh');
  if (id === 'door') return J(540, 1600, M.idleFront(lt), 'sad', { outfit: 'jake_casual' });
  if (id === 'abomey') return lt < 2 ? J(1200 - lt * 230, 1640, M.walk(lt), 'curious', { facing: -1 }) : J(740, 1640, M.point(lt), 'curious', { facing: -1 });
  if (id === 'agojie') return J(900, 1660, M.point(lt), 'surprised', { facing: -1, scale: .95 });
  if (id === 'tata') return J(860, 1620, (lt > 7 && lt < 9.5) ? M.idleFront(lt) : M.point(lt), (lt > 7 && lt < 9.5) ? 'thinking' : 'happy', { facing: -1 });
  if (id === 'pendjari') return J(620, 1700, M.point(lt), 'surprised');
  return J(540, 1640, lt > d - 5 ? M.waveFront(lt) : M.talkFront(lt), 'happy');
}
/* speech bubble near Jake's head */
function bubble(t, j) {
  const c = BN.CAPS.find(c => t >= c.t0 - .05 && t < c.t1); if (!c) return '';
  const words = c.txt.split(' '), lines = []; let cur = '';
  words.forEach(w => { if ((cur + ' ' + w).trim().length > 24) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) lines.push(cur.trim());
  const w = 620, h = 30 + lines.length * 52, bx = Math.max(30, Math.min(1050 - w, j.x - w / 2)), by = Math.max(250, j.y - 600 - h);
  const tipX = Math.max(bx + 40, Math.min(bx + w - 40, j.x));
  let g = `<path d="M${tipX - 22},${by + h - 4} L${tipX},${by + h + 50} L${tipX + 24},${by + h - 4} Z" fill="#fff" ${S(4)}/><rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="28" fill="#fff" ${S(4)}/><path d="M${tipX - 20},${by + h - 4} H${tipX + 22}" stroke="#fff" stroke-width="8"/>`;
  lines.forEach((l, k) => g += `<text x="${bx + w / 2}" y="${by + 60 + k * 52}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="42" fill="${OUT}">${l}</text>`);
  return g;
}
function guessOverlay(t) {
  const gq = BN.GUESS.find(g => t >= g.t0 && t < g.t1); if (!gq) return '';
  const left = Math.ceil(gq.t1 - t), p = ez((t - gq.t0) / .3);
  return `<g transform="translate(540,760) scale(${(.6 + .4 * p).toFixed(3)})"><circle r="170" fill="#FFD93D" ${S(10)}/>${tx(0, -20, 70, '🤔 GUESS!', '#E8324A')}${tx(0, 100, 140, left, OUT, 'stroke-width="0"')}</g>`;
}
const FACTS = { cotonou: ['🇧🇯 Benin: West Africa,', '   between Togo and Nigeria'], ganvie: ['🛶 ~20,000 people live on', '   Lake Nokoué in stilt houses'], python: ['🐍 Pythons are sacred in', '   Ouidah\'s Temple of Pythons'], vodun: ['🥁 Vodun Day: every', '   10 January, a national holiday'],
  door: ['🕊️ Over a million enslaved people', '   were shipped from this coast'], abomey: ['🏛️ Royal Palaces of Abomey:', '   UNESCO World Heritage (1985)'], agojie: ['⚔️ The Agojie: the all-women', '   army of the Dahomey kingdom'], tata: ['🏰 Tata Somba: two-storey', '   mud tower houses'], pendjari: ['🦁 ~100 of West Africa\'s last', '   ~400 lions live here'], portonovo: ['🗳️ 1990: a national conference', '   brought peaceful democracy'] };

window.frame = function (t) {
  const s = BN.SEGS.find(s => t >= s.t0 && t < s.t1) || BN.SEGS[BN.SEGS.length - 1], lt = t - s.t0, d = s.t1 - s.t0;
  const z = s.id === 'door' ? 1 + .1 * ez(lt / d) : 1 + .05 * ez(lt / d), px = Math.sin(lt * .25) * 12;
  const j = jakeAt(s.id, t, lt, d);
  let g = `<g transform="translate(540,960) scale(${z.toFixed(4)}) translate(${f1(-540 + px)},-960)">${bgOf(s.id)}`;
  if (s.id === 'vodun') [[300, 1430, .9, 0], [780, 1450, 1, 1.4], [540, 1250, .6, 2.2]].forEach(([x, y, sc, ph]) => g += egungun(x, y, sc, t, ph));
  if (s.id === 'pendjari') g += `<path d="M${f1(760 + 140 * 1.4)},${f1(1230 - 130 * 1.4)} q${f1(30 + Math.sin(t * 2) * 10)},20 20,60" stroke="#8A8A8A" stroke-width="12" fill="none"/>`;
  if (s.id === 'tata' && lt > 9.5) g += goat(330, 1420 - Math.abs(Math.sin(t * 6)) * 30) + tx(330, 1290, 60, '⬇️ downstairs!', '#FFD93D');
  g += j.svg + '</g>';
  g += `<rect width="1080" height="1920" fill="url(#vig)"/>`;
  if (s.id === 'door') g += `<rect width="1080" height="1920" fill="#000" opacity="${(.15 * ez(lt / 2)).toFixed(2)}"/>`;
  if (lt > .5) g += placeTag(TAG[s.id]);
  if (lt > 1.4) g += `<g opacity="${ez((lt - 1.4) / .4).toFixed(2)}">${label(40, 250, FACTS[s.id], 560)}</g>`;
  if (s.id === 'cotonou') { const g0 = BN.GUESS[0]; g += benMap((t - g0.t0 + .4) / .4, t > g0.t1); }
  g += guessOverlay(t) + bubble(t, j);
  const near = Math.min(...BN.SEGS.slice(1).map(x => Math.abs(t - x.t0)));
  if (near < .15) g += `<rect width="1080" height="1920" fill="#fff" opacity="${((1 - near / .15) * .85).toFixed(2)}"/>`;
  if (t < .5) g += `<rect width="1080" height="1920" fill="#000" opacity="${(1 - t / .5).toFixed(2)}"/>`;
  if (t > BN.DUR - .8) g += `<rect width="1080" height="1920" fill="#000" opacity="${((t - BN.DUR + .8) / .8).toFixed(2)}"/>`;
  document.getElementById('root').innerHTML = g;
};
