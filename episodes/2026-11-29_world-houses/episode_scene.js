/* World Houses: full episode (≈114 s, 9:16). Built as: data.js + preview_scene.js + this file (see make.sh).
 * Backgrounds are cached per scene; characters, camera, ambient motion, captions and transitions are per frame.
 */
window.BG_ONLY = false;
window.DURATION = window.TL.DUR;
window.EXTRA_DEFS += `
<linearGradient id="skySnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9CCE0"/><stop offset=".7" stop-color="#E6EEF5"/><stop offset="1" stop-color="#F7FAFC"/></linearGradient>
<linearGradient id="skyNL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8EC3EA"/><stop offset="1" stop-color="#E8F3FA"/></linearGradient>
<linearGradient id="skySteppe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FA8E6"/><stop offset=".7" stop-color="#BFE2F7"/><stop offset="1" stop-color="#F4F0D8"/></linearGradient>
<linearGradient id="skyDesert" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F28C3A"/><stop offset=".6" stop-color="#F9C46B"/><stop offset="1" stop-color="#FCE3A8"/></linearGradient>
<linearGradient id="canal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E6E7E"/><stop offset="1" stop-color="#244A58"/></linearGradient>
<linearGradient id="rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9906A"/><stop offset="1" stop-color="#B8704E"/></linearGradient>
<pattern id="cobble" width="50" height="30" patternUnits="userSpaceOnUse"><rect width="50" height="30" fill="#A79C8E"/><rect x="2" y="2" width="21" height="11" rx="4" fill="#BDB3A5"/><rect x="27" y="2" width="21" height="11" rx="4" fill="#B4A999"/><rect x="14" y="17" width="21" height="11" rx="4" fill="#BDB3A5"/><rect x="-11" y="17" width="21" height="11" rx="4" fill="#B4A999"/><rect x="39" y="17" width="21" height="11" rx="4" fill="#B4A999"/></pattern>
<pattern id="brick" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#9A3E2C"/><path d="M0,10 H40 M20,0 V10 M0,10 V20 M40,10 V20" stroke="#7A2E20" stroke-width="2"/></pattern>
<pattern id="lattice" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0,0 L24,24 M24,0 L0,24" stroke="#B5651D" stroke-width="4"/></pattern>
<pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0,9 H18" stroke="#8B7B66" stroke-width="2.5"/></pattern>
<pattern id="streak" width="160" height="24" patternUnits="userSpaceOnUse"><rect width="160" height="24" fill="#FFFFFF"/><path d="M0,6 H120 M30,16 H160" stroke="#BFD9F0" stroke-width="5"/></pattern>`;

const T = window.TL, Z = 30;
const D2 = Math.PI / 180, clamp01 = v => Math.max(0, Math.min(1, v)), ez = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const lerp2 = (a, b, u) => a + (b - a) * u;
const kfs = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t <= b) return lerp2(va, vb, ez((t - a) / (b - a))); } return keys[keys.length - 1][1]; };
const SC = {}; T.SCENES.forEach(([id, s, e]) => SC[id] = { s, e });
const ans = f => T.ANS[f] ?? 1e9;
const TXT = (x, y, s, txt, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-family="${o.font || "'Baloo 2', cursive"}" font-size="${s}" fill="${o.fill || '#fff'}" ${o.stroke !== false ? `stroke="${o.stroke || OUT}" stroke-width="${o.sw || s * 0.2}" paint-order="stroke"` : ''} ${o.extra || ''}>${txt}</text>`;

/* --------------------------------------------------------------- talking mouths from the voice envelope */
function talking(who, t) { const e = T.ENV[who]; const i = Math.round(t * Z); return e && i < e.length ? e[i] : 0; }
function face(who, t, base) {
  const v = talking(who, t);
  if (v > 0.16) return ((Math.floor(t * 9) + (v > 0.55 ? 1 : 0)) % 2) ? 'talkO' : 'talkA';
  return base;
}
const blinkAt = (t, s) => ((t * 0.93 + s) % 3.4) < 0.12;
const SEED = { jake: 0.3, emma: 1.4, kwame: 2.2, budi: 2.9 };
function who(id, t, x, y, scale, pose, base, outfit, o = {}) {
  return R.draw(id, Object.assign({ x, y, scale, facing: 1, pose, expr: face(id, t, base), outfit, blink: blinkAt(t, SEED[id]), t }, o));
}

/* --------------------------------------------------------------- new backgrounds */
function gassho(x, y, s, snowy = true) {
  const w = 220 * s, h = 120 * s, rh = 260 * s;
  let g = `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#7A5230" ${S(4)}/>`;
  for (let i = 0; i < 4; i++) g += `<rect x="${x - w / 2 + 12 * s + i * 52 * s}" y="${y - h + 20 * s}" width="${38 * s}" height="${50 * s}" fill="#F3E9D2" ${S(2.5)}/><path d="M${x - w / 2 + 31 * s + i * 52 * s},${y - h + 20 * s} v${50 * s}" stroke="#7A5230" stroke-width="2"/>`;
  g += `<path d="M${x - w / 2 - 22 * s},${y - h + 6} L${x},${y - h - rh} L${x + w / 2 + 22 * s},${y - h + 6} Z" fill="url(#thatch)" ${S(4)}/>`;
  g += `<path d="M${x - w * 0.28},${y - h - rh * 0.25} L${x},${y - h - rh * 0.9} L${x + w * 0.28},${y - h - rh * 0.25} Z" fill="#5C4632" ${S(3)}/>`;
  for (let r = 0; r < 3; r++) g += `<rect x="${x - 26 * s}" y="${y - h - rh * (0.36 + r * 0.17)}" width="${52 * s}" height="${18 * s}" fill="#F3E9D2" ${S(2)}/>`;
  if (snowy) g += `<path d="M${x - w / 2 - 26 * s},${y - h + 2} L${x},${y - h - rh - 8} L${x + w / 2 + 26 * s},${y - h + 2} L${x + w / 2 + 10 * s},${y - h + 12 * s} L${x},${y - h - rh + 26 * s} L${x - w / 2 - 10 * s},${y - h + 12 * s} Z" fill="#FFFFFF" ${S(3)}/>`;
  return g;
}
function bgJapan() {
  let g = `<rect width="${W}" height="${H}" fill="url(#skySnow)"/>`;
  g += `<path d="M-50,760 L180,420 L330,600 L520,360 L760,640 L900,470 L1130,760 Z" fill="#8FA3BC" ${S(4)}/><path d="M140,480 L180,420 L220,480 Q180,470 140,480 Z M480,420 L520,360 L560,420 Q520,405 480,420 Z M860,530 L900,470 L940,530 Q900,520 860,530 Z" fill="#fff" ${S(3)}/>`;
  for (let i = 0; i < 34; i++) { const x = -20 + i * 34, h = 120 + rnd(i, 4) * 90, y = 860 + rnd(i, 5) * 30; g += `<path d="M${x},${y} L${x + 22},${y - h} L${x + 44},${y} Z" fill="${i % 2 ? '#2F5A3E' : '#3C6B4A'}" ${S(3)}/><path d="M${x + 14},${y - h * 0.62} L${x + 22},${y - h} L${x + 30},${y - h * 0.62} Z" fill="#fff"/>`; }
  g += `<rect x="0" y="880" width="${W}" height="${H - 880}" fill="#F7FAFC"/>`;
  for (let k = 0; k < 5; k++) g += `<path d="M0,${960 + k * 70} Q540,${930 + k * 70} 1080,${965 + k * 70}" fill="none" stroke="#C9D6E3" stroke-width="4"/>`;
  [[90, 990, .45], [260, 985, .5], [420, 995, .42], [600, 990, .48], [980, 1000, .46]].forEach(([x, y, s]) => g += gassho(x, y, s));
  // river + footbridge
  g += `<path d="M0,1080 Q300,1060 520,1100 T1080,1090 L1080,1140 Q700,1160 520,1140 T0,1130 Z" fill="#7FA9C4" ${S(3)}/><path d="M140,1110 Q220,1040 300,1110" fill="none" ${S(8)}/><path d="M140,1110 Q220,1040 300,1110" fill="none" stroke="#9A6B3F" stroke-width="4"/>`;
  [[150, 1290, .8], [340, 1300, .75]].forEach(([x, y, s]) => g += gassho(x, y, s));
  g += gassho(770, 1440, 1.45);
  // hearth smoke wisps (static), fences, snowbanks, stone lantern, footprints
  for (let i = 0; i < 14; i++) g += `<path d="M${i * 80},1470 v-50" ${S(5)}/>`; g += `<path d="M0,1440 H1080" ${S(4)}/>`;
  g += `<rect x="0" y="1470" width="${W}" height="${H - 1470}" fill="#FDFEFF"/><path d="M0,1470 Q200,1440 400,1475 T800,1465 T1080,1470" fill="none" stroke="#D6E2EC" stroke-width="8"/>`;
  g += `<g transform="translate(980,1600)"><rect x="-14" y="-60" width="28" height="60" fill="#9AA0A6" ${S(3)}/><rect x="-36" y="-100" width="72" height="40" fill="#B3B8BD" ${S(3)}/><path d="M-50,-100 L0,-140 L50,-100 Z" fill="#9AA0A6" ${S(3)}/><path d="M-50,-100 L0,-142 L50,-100" fill="none" stroke="#fff" stroke-width="8"/><rect x="-12" y="-92" width="24" height="24" fill="#FFE08A"/></g>`;
  for (let i = 0; i < 10; i++) g += `<ellipse cx="${200 + i * 70}" cy="${1720 + (i % 2) * 26}" rx="12" ry="7" fill="#D6E2EC"/>`;
  for (let i = 0; i < 40; i++) g += `<ellipse cx="${f(rnd(i, 61) * W)}" cy="${f(1500 + rnd(i, 62) * 400)}" rx="${f(20 + rnd(i, 63) * 40)}" ry="8" fill="#EAF1F7"/>`;
  return g;
}
function canalHouse(x, w, h, color, gable, lean, seed) {
  const base = 1240, top = base - h;
  let g = `<g transform="translate(${x},${base}) skewX(${lean}) translate(${-x},${-base})">`;
  g += `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${h}" fill="${color}" ${S(4)}/>`;
  if (gable === 'step') { for (let k = 0; k < 3; k++) g += `<rect x="${x - w / 2 + k * w / 6}" y="${top - (k + 1) * 34}" width="${w - k * w / 3}" height="36" fill="${color}" ${S(4)}/>`; }
  if (gable === 'neck') g += `<path d="M${x - w / 2},${top} q${w * 0.1},-30 ${w * 0.25},-30 v-70 h${w * 0.5} v70 q${w * 0.15},0 ${w * 0.25},30 Z" fill="${color}" ${S(4)}/>`;
  if (gable === 'bell') g += `<path d="M${x - w / 2},${top} q${w * 0.05},-60 ${w * 0.25},-70 q${w * 0.05},-50 ${w * 0.25},-50 q${w * 0.2},0 ${w * 0.25},50 q${w * 0.2},10 ${w * 0.25},70 Z" fill="${color}" ${S(4)}/>`;
  if (gable === 'spout') g += `<path d="M${x - w / 2},${top} L${x},${top - 110} L${x + w / 2},${top} Z" fill="${color}" ${S(4)}/>`;
  // hoist beam + hook
  g += `<path d="M${x},${top - 20} v-26 h${w * 0.32}" fill="none" ${S(6)}/><path d="M${x + w * 0.32},${top - 46} v24 q0,10 -8,10" fill="none" ${S(3)}/>`;
  const rows = Math.floor(h / 120), cols = w > 150 ? 3 : 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x - w / 2 + (c + 0.5) * w / cols - 20, wy = top + 30 + r * 120;
    g += `<rect x="${wx}" y="${wy}" width="40" height="70" fill="${rnd(seed + r, c) > 0.7 ? '#FFE9A8' : '#CFE3EE'}" stroke="#FFFFFF" stroke-width="5"/><rect x="${wx}" y="${wy}" width="40" height="70" fill="none" ${S(2)}/><path d="M${wx + 20},${wy} v70 M${wx},${wy + 35} h40" stroke="#fff" stroke-width="3"/>`;
  }
  g += `<rect x="${x - 26}" y="${base - 96}" width="52" height="96" fill="#2E4A3A" ${S(3)}/><path d="M${x - 40},${base - 100} h80" stroke="#fff" stroke-width="5"/>`;
  return g + '</g>';
}
function bike(x, y, c) { return `<g transform="translate(${x},${y})"><circle cx="-34" cy="-26" r="26" fill="none" ${S(4)}/><circle cx="34" cy="-26" r="26" fill="none" ${S(4)}/><path d="M-34,-26 L-6,-70 L28,-70 L34,-26 M-6,-70 L0,-26 L-34,-26 M28,-70 L22,-86 h14 M-6,-70 l-8,-12 h-16" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round"/></g>`; }
function bgAmsterdam() {
  let g = `<rect width="${W}" height="${H}" fill="url(#skyNL)"/>` + cloud(200, 180, .8) + cloud(820, 300, .7);
  const HS = [[60, 150, 760, '#5A2E24', 'step', -2], [210, 140, 860, '#2B2B30', 'neck', 1.5], [355, 150, 800, '#A04A2E', 'bell', -1], [520, 180, 920, '#6E3B2A', 'neck', 2.5], [690, 150, 780, '#E8E0CF', 'spout', -1.5], [840, 150, 850, '#3D4E3A', 'step', 1], [1000, 160, 760, '#8E3B2E', 'bell', -2.5]];
  HS.forEach(([x, w, h, c, gb, l], i) => g += canalHouse(x, w, h, c, gb, l, i * 7));
  // elm trees
  [[140, 1240], [600, 1240], [960, 1240]].forEach(([x, y]) => { g += `<path d="M${x},${y} v-160" stroke="${OUT}" stroke-width="18"/><path d="M${x},${y} v-160" stroke="#6E4528" stroke-width="10"/>`; for (let k = 0; k < 9; k++) g += `<circle cx="${x + Math.cos(k) * 70}" cy="${y - 230 + Math.sin(k * 1.7) * 50}" r="${50 + rnd(k, x) * 20}" fill="${k % 2 ? '#5E9C48' : '#4E8A3A'}" ${S(3)}/>`; });
  // quay street + railing + bikes
  g += `<rect x="0" y="1240" width="${W}" height="110" fill="url(#cobble)" ${S(4)}/>`;
  g += bike(260, 1330, '#C23B3B') + bike(380, 1330, '#2F6FC0') + bike(760, 1330, '#2B2B30') + bike(860, 1330, '#3E8C6A');
  g += `<path d="M0,1350 H1080" ${S(6)}/>`; for (let i = 0; i < 28; i++) g += `<path d="M${i * 40},1350 v-36" ${S(3)}/>`; g += `<path d="M0,1312 H1080" ${S(4)}/>`;
  // canal with reflections + arched bridge
  g += `<rect x="0" y="1350" width="${W}" height="200" fill="url(#canal)" ${S(4)}/>`;
  HS.forEach(([x, w, , c]) => g += `<rect x="${x - w / 2 + 10}" y="1360" width="${w - 20}" height="120" fill="${c}" opacity=".25"/>`);
  for (let i = 0; i < 14; i++) g += `<path d="M${rnd(i, 81) * W},${1380 + rnd(i, 82) * 150} h${30 + rnd(i, 83) * 50}" stroke="#9FD3E5" stroke-width="4" opacity=".7"/>`;
  g += `<path d="M-40,1350 Q60,1250 160,1350" fill="#A79C8E" ${S(5)}/><path d="M-20,1350 Q60,1290 140,1350 Z" fill="url(#canal)" ${S(3)}/>`;
  // near quay: cobbles, tulip pots, bollards
  g += `<rect x="0" y="1550" width="${W}" height="${H - 1550}" fill="url(#cobble)" ${S(4)}/><path d="M0,1550 H1080" stroke="#7A6E60" stroke-width="10"/>`;
  [[60, '#E8324A'], [130, '#F2C230'], [1000, '#F25BA0']].forEach(([x, c]) => { g += `<path d="M${x - 30},1640 l8,-50 h44 l8,50 Z" fill="#8A5A30" ${S(3)}/>`; for (let k = 0; k < 4; k++) g += `<path d="M${x - 18 + k * 12},1590 v-30" stroke="#3E7D33" stroke-width="4"/><path d="M${x - 26 + k * 12},1560 q8,-26 16,0 q-8,8 -16,0" fill="${c}" ${S(2)}/>`; });
  [300, 700].forEach(x => g += `<rect x="${x - 12}" y="1530" width="24" height="44" rx="6" fill="#7A1F1A" ${S(3)}/>`);
  return g;
}
function horse(x, y, c, fl = 1) { return `<g transform="translate(${x},${y}) scale(${fl},1)"><ellipse cx="0" cy="-60" rx="54" ry="26" fill="${c}" ${S(4)}/><path d="M40,-72 L70,-118 L92,-108 L66,-60 Z" fill="${c}" ${S(4)}/><path d="M-40,-40 v40 M-24,-40 v40 M28,-40 v40 M42,-40 v40" ${S(7)}/><path d="M-52,-66 q-24,10 -20,40" fill="none" ${S(6)}/><path d="M60,-112 q-6,-10 2,-16" fill="none" ${S(3)}/></g>`; }
function sheep(x, y, s = 1) { return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-30" rx="34" ry="22" fill="#FBF8F0" ${S(3)}/><circle cx="34" cy="-36" r="11" fill="#3B2A1E" ${S(3)}/><path d="M-18,-10 v10 M16,-10 v10" ${S(4)}/></g>`; }
function ger(x, y, s, stage = 4) {
  let g = `<g transform="translate(${x},${y}) scale(${s})">`;
  if (stage === 0) return g + `<path d="M-120,0 l20,-40 h80 l20,40 Z" fill="#B5651D" ${S(4)}/><rect x="10" y="-36" width="110" height="36" fill="#F6F0E2" ${S(4)}/><circle cx="-40" cy="-56" r="26" fill="none" stroke="#B5651D" stroke-width="8"/></g>`;
  if (stage >= 1) g += `<rect x="-150" y="-110" width="300" height="110" fill="url(#lattice)" ${S(4)}/>`;
  if (stage >= 2) { for (let k = 0; k <= 10; k++) g += `<path d="M${-150 + k * 30},-110 L0,-200" stroke="#B5651D" stroke-width="5"/>`; g += `<circle cx="0" cy="-205" r="22" fill="#E8A030" ${S(4)}/><path d="M-12,-205 v110 M12,-205 v110" stroke="#C23B3B" stroke-width="8"/>`; }
  if (stage >= 3) g += `<path d="M-155,0 V-110 Q-80,-200 0,-212 Q80,-200 155,-110 V0 Z" fill="#F6F0E2" ${S(5)}/><path d="M-155,-110 Q-80,-200 0,-212 Q80,-200 155,-110" fill="none" stroke="#C9BFA8" stroke-width="6"/><path d="M-155,-70 H155 M-155,-30 H155" stroke="#7A5A3A" stroke-width="5"/><rect x="-32" y="-96" width="64" height="96" fill="#E8A030" ${S(4)}/><path d="M-32,-60 h64 M0,-96 v96" stroke="#C23B3B" stroke-width="4"/><circle cx="0" cy="-214" r="16" fill="#E8A030" ${S(3)}/>`;
  return g + '</g>';
}
function bgMongolia() {
  let g = `<rect width="${W}" height="${H}" fill="url(#skySteppe)"/>` + cloud(240, 220, 1) + cloud(820, 380, .8) + cloud(540, 600, .5);
  g += `<path d="M-50,960 L120,780 L260,880 L430,720 L600,860 L780,700 L960,860 L1130,800 L1130,1000 L-50,1000 Z" fill="#7C96B8" ${S(4)}/>`;
  g += `<path d="M0,1000 Q270,900 540,990 T1080,960 V1200 H0 Z" fill="#A8C46A" ${S(4)}/><path d="M0,1120 Q300,1040 600,1110 T1080,1090 V1400 H0 Z" fill="#B9CF72" ${S(4)}/>`;
  g += ger(880, 1110, .45) + `<path d="M880,1010 q-10,-30 10,-50 q20,-20 0,-50" fill="none" stroke="#fff" stroke-width="8" opacity=".7"/>`;
  g += horse(200, 1110, '#8A5A30') + horse(330, 1130, '#3B2A1E', -1) + horse(640, 1100, '#E8DCC0');
  for (let i = 0; i < 14; i++) g += sheep(420 + rnd(i, 91) * 380, 1180 + rnd(i, 92) * 80, .7 + rnd(i, 93) * .3);
  g += `<g transform="translate(130,1300)"><rect x="-70" y="-60" width="140" height="50" fill="#9A6B3F" ${S(4)}/><circle cx="-40" cy="-10" r="22" fill="#6E4528" ${S(4)}/><circle cx="40" cy="-10" r="22" fill="#6E4528" ${S(4)}/><path d="M70,-40 l60,20" ${S(6)}/></g>`;
  g += `<rect x="0" y="1360" width="${W}" height="${H - 1360}" fill="#C6D67E"/><path d="M0,1360 H1080" ${S(4)}/>`;
  g += ground(1380, 71, ['#6E9A3A', '#8AB44A', '#F2C230', '#E86A3A', '#9A80C8'], ['tuft', 'tuft', 'petal', 'petal', 'petal']);
  return g;
}
const AUS_FLOOR = 1480, UND_FLOOR = 2650;
function bgAustralia() {
  let g = `<rect width="${W}" height="1500" fill="url(#skyDesert)"/>` + sun(820, 260, 110, '#FFF2B0');
  g += `<path d="M0,1100 Q300,1040 600,1090 T1080,1060 V1500 H0 Z" fill="#D9824E" ${S(4)}/>`;
  for (let i = 0; i < 16; i++) { const x = rnd(i, 101) * W, y = 1100 + rnd(i, 102) * 300, s = .5 + (y - 1100) / 300 * .8; g += `<path d="M${x - 70 * s},${y} Q${x},${y - 120 * s} ${x + 70 * s},${y} Z" fill="${i % 2 ? '#EBD7B4' : '#F2E4C6'}" ${S(3)}/>`; }
  [[150, 1260], [930, 1300], [700, 1210]].forEach(([x, y]) => g += `<rect x="${x - 7}" y="${y - 110}" width="14" height="110" fill="#E8E4DA" ${S(3)}/><rect x="${x - 14}" y="${y - 124}" width="28" height="16" rx="5" fill="#9AA0A6" ${S(3)}/>`);
  g += `<g transform="translate(330,1250)"><rect x="-60" y="-70" width="120" height="70" fill="#F2C230" ${S(4)}/><rect x="40" y="-120" width="18" height="60" fill="#888" ${S(3)}/><rect x="-80" y="-40" width="60" height="40" fill="#F2C230" ${S(3)}/><circle cx="-50" cy="0" r="16" fill="#333" ${S(3)}/><circle cx="40" cy="0" r="16" fill="#333" ${S(3)}/></g>`;
  g += `<g transform="translate(860,1420)"><rect x="-6" y="-120" width="12" height="120" fill="#6E4528" ${S(3)}/><rect x="-100" y="-190" width="200" height="80" rx="10" fill="#FFF7E6" ${S(4)}/>${TXT(0, -160, 26, 'CAUTION', { fill: '#C23B3B', stroke: false })}${TXT(0, -128, 24, 'hidden shafts', { fill: OUT, stroke: false, font: 'Patrick Hand, cursive' })}</g>`;
  for (let i = 0; i < 9; i++) g += `<circle cx="${f(60 + i * 120 + rnd(i, 7) * 40)}" cy="${f(1400 + rnd(i, 8) * 60)}" r="${f(16 + rnd(i, 9) * 14)}" fill="#7C8A4A" ${S(3)}/>`;
  g += `<rect x="0" y="1480" width="${W}" height="30" fill="#C46A3E" ${S(4)}/>`;
  // underground sandstone + carved home
  g += `<rect x="0" y="1510" width="${W}" height="1500" fill="url(#rock)"/>`;
  for (let k = 0; k < 14; k++) g += `<path d="M0,${1560 + k * 95} Q270,${1540 + k * 95} 540,${1570 + k * 95} T1080,${1550 + k * 95}" fill="none" stroke="${k % 2 ? '#C98060' : '#E6A47E'}" stroke-width="${10 + (k % 3) * 6}" opacity=".7"/>`;
  g += `<rect x="500" y="1510" width="80" height="560" fill="#B8704E"/>`; for (let k = 0; k < 13; k++) g += `<path d="M505,${1530 + k * 42} h70" ${S(5)}/>`; g += `<path d="M505,1510 v560 M575,1510 v560" ${S(5)}/>`;
  g += `<path d="M60,${UND_FLOOR} V2140 Q540,1960 1020,2140 V${UND_FLOOR} Z" fill="#F2D9BE" ${S(6)}/>`;
  g += `<path d="M60,${UND_FLOOR} H1020 V${UND_FLOOR + 30} H60 Z" fill="#B88A6A" ${S(4)}/>`;
  g += `<rect x="120" y="2320" width="160" height="230" fill="#8A5A30" ${S(4)}/>`; for (let r = 0; r < 4; r++) { g += `<path d="M120,${2370 + r * 56} h160" ${S(4)}/>`; for (let k = 0; k < 5; k++) g += `<rect x="${130 + k * 28}" y="${2328 + r * 56}" width="20" height="40" fill="${['#C23B3B', '#2F6FC0', '#F2C230', '#3E8C6A', '#E86A3A'][(k + r) % 5]}" ${S(2)}/>`; }
  g += `<ellipse cx="560" cy="${UND_FLOOR - 4}" rx="300" ry="34" fill="#C23B3B" ${S(4)}/><ellipse cx="560" cy="${UND_FLOOR - 4}" rx="230" ry="22" fill="none" stroke="#F2C230" stroke-width="6"/>`;
  g += `<path d="M820,2560 v-150 h20 v150 M800,2410 h60 l-14,-60 h-32 Z" fill="#F2C230" ${S(4)}/><circle cx="830" cy="2380" r="60" fill="url(#glow)"/>`;
  g += `<path d="M930,${UND_FLOOR} l-14,-70 h56 l-14,70 Z" fill="#C86A3C" ${S(3)}/><path d="M944,2580 q-30,-60 0,-120 q30,60 0,120 M944,2580 q-60,-30 -50,-100 M944,2580 q60,-30 50,-100" fill="#4E9A3A" ${S(3)}/>`;
  g += `<g transform="translate(700,2220)"><rect x="0" y="0" width="120" height="90" fill="#8FC6E8" ${S(4)}/><path d="M0,45 h120 M60,0 v90" ${S(3)}/><path d="M-10,-10 h140 v110 h-140 Z" fill="none" stroke="#8A5A30" stroke-width="10"/></g>`;
  return g;
}
function bgWorldNight() { return worldStreet() + `<rect width="${W}" height="${H}" fill="#1E2450" opacity=".38"/>`; }

const BG = { world: worldStreet, intro: worldStreet, rule: worldStreet, santorini, japan: bgJapan, djenne, amsterdam: bgAmsterdam,
  mongolia: bgMongolia, australia: bgAustralia, sumatra, la: losAngeles, outro: bgWorldNight };
const bgCache = {};
const bgOf = id => { if (!bgCache[id]) { window.BG_ONLY = true; bgCache[id] = BG[id](); window.BG_ONLY = false; } return bgCache[id]; };

/* --------------------------------------------------------------- per-scene: camera + cast + ambient motion + labels */
const cam = (z, cx, cy, hmax = H) => ({ z, cx: Math.max(540 / z, Math.min(1080 - 540 / z, cx)), cy: Math.max(960 / z, Math.min(hmax - 960 / z, cy)) });
function snow(t, n = 70, spd = 90) { let g = ''; for (let i = 0; i < n; i++) { const x = (rnd(i, 1) * W + Math.sin(t * 0.8 + i) * 30), y = (rnd(i, 2) * H + t * spd * (0.6 + rnd(i, 3))) % H; g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + rnd(i, 4) * 5)}" fill="#fff" opacity=".9"/>`; } return g; }
function birds(t, y0, n = 3) { let g = ''; for (let i = 0; i < n; i++) { const x = ((t * 60 + i * 300) % 1400) - 160, y = y0 + i * 40 + Math.sin(t * 2 + i) * 10, fl = Math.sin(t * 8 + i) * 8; g += `<path d="M${f(x - 18)},${f(y)} q9,${f(-10 - fl)} 18,0 q9,${f(-10 - fl)} 18,0" fill="none" ${S(4)}/>`; } return g; }
function sparkle(x, y, t, c = '#fff') { const s = 0.6 + 0.4 * Math.sin(t * 6); return `<path d="M${x},${y - 20 * s} L${x + 5},${y - 5} L${x + 20 * s},${y} L${x + 5},${y + 5} L${x},${y + 20 * s} L${x - 5},${y + 5} L${x - 20 * s},${y} L${x - 5},${y - 5} Z" fill="${c}" ${S(2)}/>`; }
const popIn = (t, t0) => ez((t - t0) / 0.35);
function withPop(t, t0, inner, cx = 540, cy = 400) { const p = popIn(t, t0); if (p <= 0) return ''; const s = 0.6 + 0.4 * p; return `<g opacity="${f(p)}" transform="translate(${cx},${cy}) scale(${f(s)}) translate(${-cx},${-cy})">${inner}</g>`; }

const SCN = {
  world(t, lt) {
    const c = cam(kfs(lt, [[0, 1.55], [3.2, 1.0]]), kfs(lt, [[0, 420], [3.2, 540]]), kfs(lt, [[0, 1150], [3.2, 960]]));
    const x = kfs(lt, [[0, -160], [1.6, 440]]);
    const pose = lt < 1.6 ? M.run(lt) : lt < 2.8 ? M.jumpFront(lt - 1.6) : M.talkFront(lt);
    const g = who('jake', t, x, FLOOR + 40, .95, pose, lt < 2.8 ? 'determined' : 'happy', 'jake_explorer');
    return { c, g, fx: birds(t, 360), over: lt > 0.3 ? withPop(t, SC.world.s + 0.3, TXT(540, 150, 66, 'WHY IS EVERY HOUSE', { fill: '#FFD93D', sw: 14 }) + TXT(540, 230, 66, 'DIFFERENT?! 🌍', { fill: '#FFD93D', sw: 14 }), 540, 190) : '' };
  },
  intro(t, lt) {
    const c = cam(1.08, kfs(lt, [[0, 470], [6.8, 610]]), 1010);
    const J = (n, at) => (lt > at && lt < at + 1.2) ? M.jumpFront(lt - at) : (lt > 3.6 ? M.cheer(lt) : M.waveFront(lt + n));
    let g = who('emma', t, 170, FLOOR + 40, .85, J(1, 1.1), 'laugh', 'emma_casual') + who('kwame', t, 935, FLOOR + 40, .85, J(2, 1.8), 'laugh', 'kwame_casual')
      + who('budi', t, 690, FLOOR + 40, .85, J(3, 2.7), 'happy', 'budi_casual') + who('jake', t, 420, FLOOR + 40, .95, J(0, 0.3), 'laugh', 'jake_explorer');
    const names = [['JAKE', 420, 0.3], ['EMMA', 170, 1.1], ['BUDI', 690, 2.7], ['KWAME', 935, 1.8]];
    let over = ''; names.forEach(([n, x, at]) => { if (lt > at) over += withPop(t, SC.intro.s + at, TXT(x < 200 ? 200 : x > 880 ? 880 : x, 640, 54, n, { fill: '#FFD93D', sw: 11 }), x, 620); });
    return { c, g, fx: birds(t, 330, 2), over };
  },
  rule(t, lt) {
    const c = cam(kfs(lt, [[0, 1.05], [3.5, 1.45]]), 430, kfs(lt, [[0, 1100], [3.5, 1180]]));
    const go = lt > 2.6;
    let g = who('emma', t, 170, FLOOR + 40, .85, go ? M.cheer(lt) : M.idleFront(lt), 'happy', 'emma_casual') + who('kwame', t, 935, FLOOR + 40, .85, go ? M.cheer(lt) : M.idleFront(lt + 1), 'happy', 'kwame_casual')
      + who('budi', t, 690, FLOOR + 40, .85, go ? M.cheer(lt) : M.idleFront(lt + 2), 'happy', 'budi_casual') + who('jake', t, 420, FLOOR + 40, .95, go ? M.jumpFront(lt - 2.6) : M.talkFront(lt), 'determined', 'jake_explorer');
    let fx = '';
    if (go) { const p = ez((lt - 2.6) / 1.1); const x = lerp2(420, 1200, p), y = lerp2(1100, 500, p); fx = `<g transform="translate(${f(x)},${f(y)}) rotate(-25)"><path d="M-40,10 L40,0 L-40,-14 L-24,0 Z" fill="#fff" ${S(4)}/></g><path d="M420,1100 Q${f((420 + x) / 2)},${f(y + 120)} ${f(x - 30)},${f(y + 6)}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 12"/>`; }
    return { c, g, fx };
  },
  santorini(t, lt) {
    const A = ans('04_emma_santorini.mp3') - SC.santorini.s;
    const c = cam(1.12, kfs(lt, [[0, 640], [10, 470]]), 1100);
    const ex = kfs(lt, [[0, 980], [2.0, 560]]);
    const ep = lt < 2.0 ? M.walk(lt) : lt < A ? M.point(lt) : M.talkFront(lt);
    const jp = (lt > A && lt < A + 1.2) ? M.jumpFront(lt - A) : M.idleFront(lt);
    let g = who('jake', t, 250, FLOOR + 120, .9, jp, lt > A ? 'surprised' : 'curious', 'jake_casual') + who('emma', t, ex, FLOOR + 120, 1.05, ep, 'happy', 'emma_dress', { facing: lt < A ? -1 : 1 });
    let fx = birds(t, 210, 3);
    for (let i = 0; i < 6; i++) fx += `<path d="M${f(((t * 40 + i * 190) % 1200) - 60)},${640 + (i % 3) * 30} q15,-6 30,0" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>`;
    const over = withPop(t, SC.santorini.s + A + 0.3, label(560, 300, ['☀️ White lime bounces', 'the heat away', '⛰️ Yposkafa: homes dug', 'into volcanic rock'], 470) + `<path d="M720,520 l70,70" stroke="#FF6B4A" stroke-width="9" stroke-linecap="round"/><path d="M790,590 l70,-70" stroke="#FFB03A" stroke-width="9" stroke-dasharray="14 10" stroke-linecap="round"/>`, 790, 420);
    return { c, g, fx, over, tag: 'Santorini, Greece' };
  },
  japan(t, lt) {
    const SL = ans('05_jake_japan.mp3') - SC.japan.s; // "Whoa, it slides off!"
    const c = lt < 4.5 ? cam(kfs(lt, [[0, 1.3], [4.5, 1.05]]), kfs(lt, [[0, 520], [4.5, 660]]), kfs(lt, [[0, 1350], [4.5, 1020]])) : cam(kfs(lt, [[4.5, 1.05], [6.0, 1.1]]), kfs(lt, [[4.5, 660], [6, 560]]), kfs(lt, [[4.5, 1020], [6, 1180]]));
    const jx = kfs(lt, [[0, -120], [2.4, 400]]);
    const slipT = SL - 0.2;
    const jp = lt < 2.4 ? M.walk(lt) : (lt > slipT && lt < slipT + 3.6) ? M.slipFall(lt - slipT) : M.talkFront(lt);
    const outfit = Object.assign({}, R.OUTFITS.jake_rain, { extras: ['scarf'], scarf: '#C23B3B' });
    let g = who('jake', t, jx, FLOOR + 110, 1.0, jp, (lt > slipT + 0.6 && lt < slipT + 2.2) ? 'dizzy' : 'happy', outfit);
    // sliding snow slab off the hero roof (770,1440 scale 1.45): eave at ~ (610,1270)
    const p = clamp01((lt - (slipT - 0.9)) / 0.9);
    let fx = '';
    if (p > 0 && lt < slipT + 3) { const sx = lerp2(700, 440, p), sy = lerp2(1000, 1560, p * p); fx += `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(70 + 30 * p)}" ry="${f(26 + 10 * p)}" fill="#fff" ${S(4)}/>`; if (p >= 1) for (let i = 0; i < 8; i++) fx += `<circle cx="${f(440 + Math.cos(i) * 90 * clamp01(lt - slipT))}" cy="${f(1560 - Math.abs(Math.sin(i)) * 60 * clamp01(lt - slipT))}" r="9" fill="#fff" ${S(2)}/>`; }
    fx += `<path d="M${770 + Math.sin(t) * 8},780 q-14,-40 6,-70 q20,-30 -2,-70" fill="none" stroke="#fff" stroke-width="10" opacity=".6"/>` + snow(t);
    let over = withPop(t, SC.japan.s + 2.6, `<g><rect x="40" y="300" width="120" height="330" rx="16" fill="#FFF7E6" ${S(4)}/><rect x="80" y="330" width="40" height="270" fill="#CFE3EE" ${S(3)}/><rect x="80" y="${330 + 270 * (1 - Math.min(1, (lt - 2.6) / 1.5))}" width="40" height="${270 * Math.min(1, (lt - 2.6) / 1.5)}" fill="#fff" ${S(3)}/>${TXT(100, 662, 44, '2 m', { fill: OUT, stroke: false })}</g>`, 100, 460);
    const ST = SC.japan.s + 9.0;
    if (t > ST) over += withPop(t, ST, `<g transform="translate(560,300)"><rect x="0" y="0" width="460" height="300" rx="24" fill="#FFF7E6" ${S(5)}/><path d="M30,270 L230,40 L430,270 Z" fill="#E9D9B8" ${S(4)}/>${[0, 1, 2].map(r => `<rect x="${150 - r * 30}" y="${130 + r * 46}" width="${160 + r * 60}" height="14" fill="#9A6B3F" ${S(2)}/>` + [0, 1, 2, 3].map(k => `<ellipse cx="${170 - r * 30 + k * (40 + r * 15)}" cy="${124 + r * 46}" rx="13" ry="6" fill="#fff" ${S(2)}/>`).join('')).join('')}${TXT(230, 292, 30, 'silkworms in the attic 🐛', { fill: OUT, stroke: false, font: 'Patrick Hand, cursive' })}</g>`, 790, 450);
    return { c, g, fx, over, tag: 'Shirakawa-go, Japan' };
  },
  djenne(t, lt) {
    const A = ans('06_kwame_djenne.mp3') - SC.djenne.s;
    const c = lt < 5.2 ? cam(1.18, kfs(lt, [[0, 380], [2.8, 520]]), 1240) : cam(kfs(lt, [[5.2, 1.18], [7.5, 1.0]]), 540, kfs(lt, [[5.2, 1240], [7.5, 1000]]));
    const kx = kfs(lt, [[0, -120], [2.7, 500]]);
    const kp = lt < 2.7 ? M.walk(lt) : (lt > A && lt < A + 2.4) ? M.kneel(lt) : lt > A + 3.2 ? M.cheer(lt) : M.talkFront(lt);
    let g = who('kwame', t, kx, FLOOR + 80, 1.05, kp, lt > A ? 'happy' : 'curious', 'kwame_print', { groundAll: lt > A && lt < A + 2.4 });
    const tr = Math.sin(t * 5) * 18;
    let fx = `<g transform="translate(990,1060) rotate(${f(tr)})"><path d="M0,0 l40,-20" ${S(6)}/><rect x="30" y="-30" width="34" height="16" fill="#8A5A30" ${S(3)}/></g>` + birds(t, 230, 2);
    for (let i = 0; i < 6; i++) { const y = 1480 - ((t * 30 + i * 40) % 120); fx += `<path d="M${200 + i * 140},${f(y)} q8,-10 0,-20" fill="none" stroke="#F6E3C0" stroke-width="4" opacity=".5"/>`; }
    const over = withPop(t, SC.djenne.s + A + 0.3, `<g transform="translate(620,300)"><rect x="0" y="0" width="420" height="230" rx="20" fill="#FFF7E6" ${S(5)}/>${[0, 1, 2].map(r => [0, 1, 2, 3].map(k => `<rect x="${24 + k * 64 + (r % 2) * 30}" y="${30 + r * 46}" width="60" height="40" fill="#A86E3C" ${S(3)}/>`).join('')).join('')}<rect x="300" y="26" width="34" height="140" fill="#C99760" ${S(3)}/>${TXT(210, 210, 30, 'earth bricks + river mud, yearly', { fill: OUT, stroke: false, font: 'Patrick Hand, cursive' })}</g>`, 830, 410);
    return { c, g, fx, over, tag: 'Djenné, Mali' };
  },
  amsterdam(t, lt) {
    const JS = 54.9 - SC.amsterdam.s;
    const c = cam(kfs(lt, [[0, 1.35], [3.5, 1.35], [6.0, 1.04]]), kfs(lt, [[0, 600], [6, 540]]), kfs(lt, [[0, 560], [3.5, 640], [6.0, 1150]]));
    let g = who('emma', t, 700, FLOOR + 140, 1.0, lt < JS ? M.point(lt) : M.idleFront(lt), 'happy', 'emma_winter', { facing: -1 })
      + who('jake', t, 330, FLOOR + 140, 1.0, (lt > JS + 3.4 && lt < JS + 4.6) ? M.jumpFront(lt - JS - 3.4) : M.talkFront(lt), lt > JS ? 'happy' : 'curious', 'jake_casual');
    // sofa hoisted from the street up to the top window of the 4th house (x 520)
    const hp = ez((lt - 3.0) / 5.0), sy = lerp2(1220, 420, hp), sw = Math.sin(t * 2.2) * 6 * (1 - hp * 0.6);
    let fx = `<path d="M688,${360 - 20} V${f(sy - 60)}" ${S(3)}/><g transform="translate(688,${f(sy)}) rotate(${f(sw)})"><rect x="-80" y="-50" width="160" height="56" rx="14" fill="#2F6FC0" ${S(4)}/><rect x="-80" y="-80" width="160" height="40" rx="14" fill="#3C8FD8" ${S(4)}/><path d="M-60,-80 L0,-120 L60,-80" fill="none" ${S(3)}/></g>`;
    const bx = ((t * 50) % 1500) - 300;
    fx += `<g transform="translate(${f(bx)},1470)"><path d="M-120,0 h240 l-24,40 h-192 Z" fill="#8A5A30" ${S(4)}/><rect x="-60" y="-40" width="90" height="40" rx="8" fill="#F6F0E2" ${S(3)}/></g>` + birds(t, 160, 3);
    let over = withPop(t, SC.amsterdam.s + JS + 1.5, label(40, 300, ['📜 Legend: narrow because of', '   a tax on width?', '   Historians still argue!'], 470), 280, 380);
    return { c, g, fx, over, tag: 'Amsterdam, Netherlands' };
  },
  mongolia(t, lt) {
    const A = ans('08_budi_mongolia.mp3') - SC.mongolia.s;
    const c = cam(1.08, kfs(lt, [[0, 470], [8.4, 610]]), kfs(lt, [[0, 1080], [8.4, 1020]]));
    const stage = lt < 0.6 ? 0 : lt < 2.0 ? 1 : lt < 3.4 ? 2 : 3;
    let g = ger(620, 1480, 1.25, stage);
    g += who('kwame', t, 880, FLOOR + 60, .95, (lt > 0.4 && lt < 2.8) ? M.pickup(lt - 0.4) : M.waveSide(lt), 'happy', 'kwame_explorer', { facing: -1 })
      + who('budi', t, 220, FLOOR + 60, .95, lt > A && lt < A + 1.2 ? M.jumpFront(lt - A) : M.talkFront(lt), lt > A ? 'laugh' : 'curious', 'budi_explorer');
    const ea = t * 0.6; let fx = `<path d="M${f(540 + Math.cos(ea) * 260 - 30)},${f(420 + Math.sin(ea) * 60)} q15,-18 30,-4 q15,-14 30,4" fill="none" ${S(5)}/>` + birds(t, 300, 2);
    [2.0, 3.4].forEach(p0 => { if (lt > p0 && lt < p0 + 0.4) { const r = (lt - p0) * 400; fx += `<circle cx="620" cy="1360" r="${f(r)}" fill="none" stroke="#fff" stroke-width="10" opacity="${f(1 - (lt - p0) / 0.4)}"/>`; } });
    const over = withPop(t, SC.mongolia.s + A + 0.4, label(560, 300, ['🪵 Wooden lattice walls', '🐑 Thick felt for warmth', '🐎 Folds up: rebuilt', '   in a few hours'], 460), 790, 400);
    return { c, g, fx, over, tag: 'Mongolia' };
  },
  australia(t, lt) {
    const A = ans('09_kwame_australia.mp3') - SC.australia.s;
    const dn = ez((lt - (A - 0.2)) / 1.2);
    const c = cam(1.0, 540, lerp2(1000, 2180, dn), 3010);
    let g = '';
    if (lt < A + 0.3) g += who('kwame', t, 430, AUS_FLOOR, 1.0, M.idleFront(lt), { brow: [2, -10, 2, -10], eyes: 'closed', mouth: 'wavy' }, 'kwame_explorer');
    else g += who('kwame', t, 470, UND_FLOOR, 1.0, M.sitChair(lt), 'happy', 'kwame_casual');
    if (lt > A + 0.3) g += `<rect x="360" y="${UND_FLOOR - 120}" width="230" height="22" rx="8" fill="#8A5A30" ${S(4)}/>`;
    let fx = '';
    if (lt < A + 0.3) for (let i = 0; i < 3; i++) { const y = 1000 + ((t * 120 + i * 40) % 90); fx += `<path d="M${470 + i * 30},${f(y)} q-8,12 0,18 q8,-6 0,-18" fill="#8FC6E8" ${S(2)}/>`; }
    for (let i = 0; i < 5; i++) fx += `<path d="M${100 + i * 200},${f(1040 + Math.sin(t * 3 + i) * 8)} q20,-10 40,0 t40,0" fill="none" stroke="#FFF6D8" stroke-width="5" opacity=".6"/>`;
    fx += sparkle(300, 2200, t, '#9FE8F0') + sparkle(980, 2020, t + 1, '#F5A3E0');
    let over = '';
    if (lt < A + 0.6) over += `<g transform="translate(940,330)"><rect x="-22" y="0" width="44" height="260" rx="22" fill="#fff" ${S(5)}/><rect x="-10" y="40" width="20" height="200" fill="#E8324A"/><circle cx="0" cy="270" r="40" fill="#E8324A" ${S(5)}/>${TXT(0, -20, 50, '45°C+', { fill: '#E8324A', sw: 9 })}</g>`;
    else over += withPop(t, SC.australia.s + A + 1.2, `<g transform="translate(940,330)"><rect x="-22" y="0" width="44" height="260" rx="22" fill="#fff" ${S(5)}/><rect x="-10" y="150" width="20" height="90" fill="#3C8FD8"/><circle cx="0" cy="270" r="40" fill="#3C8FD8" ${S(5)}/>${TXT(0, -20, 50, '≈23°C', { fill: '#3C8FD8', sw: 9 })}</g>` + label(40, 330, ['💎 Many homes started', '   as old opal mines'], 420), 540, 420);
    return { c, g, fx, over, tag: 'Coober Pedy, Australia' };
  },
  sumatra(t, lt) {
    const A = ans('10_budi_sumatra.mp3') - SC.sumatra.s;
    const c = cam(kfs(lt, [[0, 1.0], [9.6, 1.16]]), 600, kfs(lt, [[0, 1000], [9.6, 920]]));
    const bx = kfs(lt, [[0, 980], [2.0, 560]]);
    let g = who('emma', t, 860, FLOOR + 100, .9, lt > A ? M.point(lt) : M.idleFront(lt), lt > A ? 'surprised' : 'happy', 'emma_casual', { facing: -1 })
      + who('budi', t, bx, FLOOR + 100, 1.05, lt < 2.0 ? M.walk(lt) : (lt > A ? M.waveFront(lt) : M.talkFront(lt)), 'happy', 'budi_casual', { facing: lt < 2.0 ? -1 : 1 });
    let fx = birds(t, 240, 3) + chicken(f(300 + Math.sin(t * 0.7) * 60), 1480, '#2B2118', Math.cos(t * 0.7) > 0 ? 1 : -1);
    const over = withPop(t, SC.sumatra.s + A + 0.3, label(30, 300, ['🐃 Roof tips like buffalo horns', '   (legend of a buffalo contest)', '👩‍👧 Owned by women:', '   mother → daughter'], 470), 260, 400);
    return { c, g, fx, over, tag: 'West Sumatra, Indonesia' };
  },
  la(t, lt) {
    const H8 = ans('11_jake_la.mp3') - SC.la.s;
    const c = cam(kfs(lt, [[0, 1.0], [14, 1.12]]), 540, kfs(lt, [[0, 1100], [14, 1250]]));
    let g = '';
    const ko = { x: 420, y: 1580, scale: .72, facing: 1, pose: M.kneel(lt), outfit: 'kwame_casual', groundAll: true };
    g += R.draw('kwame', Object.assign({ expr: 'happy', blink: blinkAt(t, 2.2), t }, ko));
    const [wx, wy] = R.where('kwame', ko, 'wrist_f'); g += `<rect x="${f(wx - 2)}" y="${f(wy - 30)}" width="20" height="38" rx="5" fill="#9FD3F5" ${S(3)}/><rect x="${f(wx + 1)}" y="${f(wy - 38)}" width="14" height="8" fill="#2F6FC0" ${S(2)}/>`;
    const eo = { x: 960, y: 1600, scale: .68, facing: -1, pose: M.kneel(lt + 1), outfit: 'emma_casual', groundAll: true };
    g += R.draw('emma', Object.assign({ expr: 'happy', blink: blinkAt(t, 1.4), t }, eo));
    const [ex, ey] = R.where('emma', eo, 'wrist_f'); g += `<rect x="${f(ex - 34)}" y="${f(ey - 20)}" width="60" height="44" rx="8" fill="#F2C230" ${S(3)}/><path d="M${f(ex - 19)},${f(ey - 20)} v-12 h30 v12" fill="none" ${S(3)}/>`;
    g += who('jake', t, 150, 1780, .72, M.talkFront(lt), lt < H8 ? 'sad' : 'determined', 'jake_casual') + who('budi', t, 600, 1860, .7, M.idleFront(lt), 'happy', 'budi_casual');
    // page turn + dog tail for life in the scene
    let fx = `<path d="M${f(560 + 16 + Math.sin(t * 1.3) * 6)},${1500 - 150} v44" stroke="#C9BFA8" stroke-width="3"/>`;
    fx += `<path d="M${800 - 39},${1500 - 39} q${f(-21 + Math.sin(t * 9) * 8)},-18 -8,-36" fill="none" ${S(5)}/>`;
    for (let i = 0; i < 4; i++) fx += `<circle cx="${f(80 + i * 300 + Math.sin(t + i) * 20)}" cy="${f(260 + Math.cos(t * 0.7 + i) * 30)}" r="3" fill="#FFF6D8"/>`;
    const card = `<g transform="translate(60,300)"><rect x="0" y="0" width="960" height="300" rx="36" fill="#FFF7E6" ${S(7)}/>${TXT(480, 100, 68, 'EVERYONE DESERVES', { fill: '#C23B3B', stroke: false })}${TXT(480, 172, 68, 'A HOME 🏠', { fill: '#C23B3B', stroke: false })}${TXT(480, 252, 54, "They are human too. Let's care. 💛", { fill: OUT, stroke: false, font: 'Patrick Hand, cursive' })}</g>`;
    return { c, g, fx, over: withPop(t, SC.la.s + H8, card, 540, 450), tag: 'Los Angeles, USA' };
  },
  outro(t, lt) {
    const c = cam(kfs(lt, [[0, 1.3], [4, 1.0]]), 540, kfs(lt, [[0, 1150], [4, 960]]));
    let g = who('emma', t, 170, FLOOR + 40, .85, M.dance(lt, 0.8, 0), 'laugh', 'emma_casual') + who('kwame', t, 935, FLOOR + 40, .85, M.dance(lt + .3, 0.8, 1), 'laugh', 'kwame_casual')
      + who('budi', t, 690, FLOOR + 40, .85, M.waveFront(lt), 'happy', 'budi_casual') + who('jake', t, 420, FLOOR + 40, .95, lt < 5.5 ? M.talkFront(lt) : M.waveFront(lt), 'happy', 'jake_explorer');
    let fx = '';
    for (let i = 0; i < 18; i++) { const x = 30 + i * 60, y = 880 + Math.sin(i / 17 * Math.PI) * 70; fx += `<circle cx="${x}" cy="${f(y)}" r="${f(9 + 3 * Math.sin(t * 4 + i))}" fill="${['#FFE08A', '#FFB0C8', '#BDE6FF'][i % 3]}" opacity=".95"/>`; }
    fx += `<path d="M0,870 Q540,950 1080,870" fill="none" ${S(3)}/>`;
    const over = withPop(t, SC.outro.s + 5.4, `<g transform="translate(540,330)"><rect x="-430" y="-110" width="860" height="230" rx="40" fill="#FFF7E6" ${S(7)}/>${TXT(0, -10, 78, 'Which house next? 👇', { fill: '#C23B3B', stroke: false })}${TXT(0, 80, 46, '#LifeToonDaily', { fill: OUT, stroke: false })}</g>`, 540, 330);
    return { c, g, fx, over };
  }
};

/* --------------------------------------------------------------- overlays: tag, captions, transitions */
function capAt(t) { for (const c of T.CAPS) if (t >= c.t0 - 0.05 && t < c.t1 + 0.15) return c; return null; }
const CAPCOL = { jake: '#FFFFFF', emma: '#FFE3A3', kwame: '#B8F0C0', budi: '#BDE6FF' };
function captionOver(t) {
  const c = capAt(t); if (!c) return '';
  const p = ez((t - c.t0 + 0.05) / 0.12), s = 0.85 + 0.15 * p;
  return `<g transform="translate(540,1300) scale(${f(s)})">${TXT(0, 0, 84, c.txt.replace(/&/g, '&amp;'), { fill: CAPCOL[c.who] || '#fff', sw: 16 })}</g>`;
}
const WIPES = ['sketch', 'whip', 'iris', 'whip', 'sketch', 'iris', 'whip', 'sketch', 'whip', 'iris', 'sketch'];
function transition(t) {
  for (let i = 1; i < T.SCENES.length; i++) {
    const tb = T.SCENES[i][1], d = t - tb; if (Math.abs(d) > 0.34) continue;
    const p = (d + 0.34) / 0.68, kind = WIPES[i - 1];
    if (kind === 'iris') { const r = d < 0 ? lerp2(1200, 0, ez(p * 2)) : lerp2(0, 1200, ez(p * 2 - 1)); return `<path d="M0,0 H${W} V${H} H0 Z M540,${960 - r} a${r},${r} 0 1 0 0.1,0 Z" fill="#2B2118" fill-rule="evenodd"/>`; }
    const x = lerp2(-1500, 1500, p);
    if (kind === 'whip') return `<g transform="translate(${f(x)},0) skewX(-12)"><rect x="-300" y="-100" width="1700" height="2200" fill="url(#streak)"/></g>`;
    return `<g transform="translate(${f(x)},0)"><rect x="-240" y="0" width="1560" height="${H}" fill="#FBF4E4"/><rect x="-240" y="0" width="1560" height="${H}" fill="url(#hatch)" opacity=".7"/><path d="M-240,0 V${H} M1320,0 V${H}" stroke="${OUT}" stroke-width="10"/></g>`;
  }
  return '';
}

window.frame = function (t) {
  let i = T.SCENES.findIndex(([, s, e]) => t >= s && t < e); if (i < 0) i = T.SCENES.length - 1;
  const [id, s] = T.SCENES[i], lt = t - s;
  const r = SCN[id](t, lt);
  const { z, cx, cy } = r.c;
  let g = `<g transform="translate(540,960) scale(${f(z * 100) / 100}) translate(${f(-cx)},${f(-cy)})">${bgOf(id)}${r.g}${r.fx || ''}</g>`;
  g += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  if (r.tag && lt > 0.4) g += withPop(t, s + 0.4, placeTag(r.tag), 200, 190);
  g += (r.over || '') + captionOver(t) + transition(t);
  if (t < 0.25) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f(1 - t / 0.25)}"/>`;
  if (t > window.DURATION - 0.6) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f((t - window.DURATION + 0.6) / 0.6)}"/>`;
  document.getElementById('root').innerHTML = g;
};
