// Bhutan video: gho outfit for bule C, Himalayan backdrops, flags, cast
const BTN_DEFS = `<pattern id="pGho" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#8b1e2d"/><rect x="0" y="22" width="60" height="8" fill="#f2b630"/><rect x="0" y="34" width="60" height="4" fill="#1d3557"/><rect x="22" y="0" width="8" height="60" fill="#f2b630" opacity=".55"/><rect x="34" y="0" width="4" height="60" fill="#1d3557" opacity=".6"/></pattern>
<pattern id="pKira" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#2a6f97"/><rect y="6" width="80" height="6" fill="#f2b630"/><rect y="18" width="80" height="3" fill="#e63946"/><path d="M0,30 l10,-6 l10,6 l10,-6 l10,6 l10,-6 l10,6 l10,-6 l10,6" stroke="#fff" stroke-width="3" fill="none"/></pattern>
<pattern id="pSock" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#2b2d42"/><path d="M0,15 L15,0 L30,15 L15,30Z" fill="#3d405b"/></pattern>`;
{
  const _torso = torsoSvg, _shorts = shortsSvg, _leg = legSvg, _foot = footSvg, _arm = armSvg;
  torsoSvg = function (p) {
    if (p.outfit !== 'gho') return _torso(p);
    const d = 'M-100,-676 Q-104,-722 -44,-728 L44,-728 Q104,-722 100,-676 L102,-560 Q112,-490 104,-470 L-104,-470 Q-112,-490 -102,-560 Z';
    let s = `<path d="${d}" fill="url(#pGho)" stroke="${C.ol}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"/><path d="${d}" fill="url(#gShade)"/>`;
    // white lagey collar wrap (right over left)
    s += `<path d="M-46,-730 L40,-560 L58,-570 L-24,-732Z" fill="#fff" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/><path d="M46,-730 L10,-650 L-4,-660 L24,-732Z" fill="#fff" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<path d="M58,-570 Q30,-520 -6,-490" stroke="${C.ol}" stroke-width="5" fill="none"/>`;
    // kera belt + pouch blouse
    s += `<path d="M-108,-500 Q0,-480 108,-500 L108,-470 Q0,-452 -108,-470Z" fill="#f2b630" stroke="${C.ol}" stroke-width="7"/><path d="M-80,-492 L80,-492" stroke="#e63946" stroke-width="4" stroke-dasharray="12 8"/>`;
    return s;
  };
  shortsSvg = function (p) {
    if (p.outfit !== 'gho') return _shorts(p);
    const sk = 'M-104,-478 L104,-478 Q118,-360 124,-250 Q0,-232 -124,-250 Q-118,-360 -104,-478Z';
    return `<path d="${sk}" fill="url(#pGho)" stroke="${C.ol}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"/><path d="${sk}" fill="url(#gShade)"/><path d="M30,-470 Q44,-340 40,-244" stroke="${C.ol}" stroke-width="6" fill="none"/><path d="M-30,-460 L-36,-250 M-70,-450 L-84,-250" stroke="#5c0f1b" stroke-width="5" opacity=".6"/>`;
  };
  legSvg = function (leg, p, dir) {
    if (p.outfit !== 'gho') return _leg(leg, p, dir);
    const sk = p.skin === 'T' ? C.skinT : C.skinP, sd = p.skin === 'T' ? C.shadeT : C.shadeP; const { H: Hp, K, A } = leg;
    let s = seg(Hp, K, 40 + 2 * LW, C.ol) + seg(K, A, 34 + 2 * LW, C.ol) + seg(Hp, K, 40, sk) + seg(K, A, 34, sk) + shadeSeg(K, A, 34, sd);
    const top = along(A, K, .96); s += seg(A, top, 42 + 2 * LW, C.ol) + seg(A, top, 42, 'url(#pSock)') + seg(along(A, K, 1.0), top, 42, '#e9e2d0');
    return s + footSvg(A, dir, p);
  };
  footSvg = function (A, dir, p) {
    if (p.outfit !== 'gho') return _foot(A, dir, p);
    const tr = `translate(${n1(A[0])},${n1(A[1] + 34)}) scale(${dir},1)`;
    return `<g transform="${tr}"><path d="M-24,-4 L-22,-40 Q-6,-48 14,-42 Q40,-30 54,-12 Q58,0 48,4 L-18,4 Q-26,4 -24,-4Z" fill="#141018" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/><path d="M6,-40 Q24,-38 36,-26" stroke="#fff" stroke-width="4" opacity=".4" fill="none"/></g>`;
  };
  armSvg = function (arm, hand, th, p) {
    if (p.outfit !== 'gho') return _arm(arm, hand, th, p);
    const { S, E: El, W: Wr } = arm; const m = along(El, Wr, .62), m2 = along(El, Wr, .8);
    const base = _arm(arm, hand, th, { ...p, outfit: 'local' });
    return seg(S, El, 62 + 2 * LW, C.ol) + seg(El, m2, 56 + 2 * LW, C.ol) + base + seg(S, El, 62, 'url(#pGho)') + seg(El, m, 56, 'url(#pGho)') + seg(m, m2, 58, '#fff');
  };
}
const BUG = (o = {}) => ({ ...BASE, outfit: 'gho', skin: 'T', hair: 'crew', stubble: 1, shades: 'up', ...o });
const bg_ = (o) => { const p = BUG(o); return charSvg(p, o._f || 0, 'body') + charSvg(p, o._f || 0, 'front', o._props || ''); };
// flags
{ const _f = flag; flag = function (code, w = 90, h = 60) {
  const box = `<rect width="${w}" height="${h}" rx="${n1(h * .06)}" fill="none" stroke="#141018" stroke-width="${n1(h * .05)}"/>`;
  if (code === 'bt') { const k = h / 60; return `<g><path d="M0,0 L${w},0 L0,${h}Z" fill="#ffd520"/><path d="M${w},0 L${w},${h} L0,${h}Z" fill="#ff4e12"/><g transform="translate(${w / 2},${h / 2}) scale(${n1(k)}) rotate(-34)"><path d="M-34,4 Q-24,-12 -10,-2 Q0,8 12,-4 Q24,-14 34,-2" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-34,4 Q-24,-12 -10,-2 Q0,8 12,-4 Q24,-14 34,-2" stroke="#e0e0e0" stroke-width="3" fill="none" stroke-dasharray="3 4"/><circle cx="36" cy="-4" r="5" fill="#fff"/>${[-24, -4, 16].map(x => `<circle cx="${x}" cy="10" r="3" fill="#fff"/>`).join('')}</g>${box}</g>`; }
  if (code === 'cn') { const st = (cx, cy, R) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .4 : R; d += (i ? 'L' : 'M') + n1(cx + Math.cos(a) * r) + ',' + n1(cy + Math.sin(a) * r); } return `<path d="${d}Z" fill="#ffde00"/>`; };
    return `<g><rect width="${w}" height="${h}" fill="#de2910"/>${st(w * .17, h * .27, h * .15)}${[[.33, .1], [.4, .2], [.4, .35], [.33, .45]].map(([x, y]) => st(w * x, h * y, h * .05)).join('')}${box}</g>`; }
  return _f(code, w, h); }; }
// cast
Object.assign(CAST, {
  king: { skin: ['#c9905f', '#a56f43', '#e2ad80'], body: 'slim', hair: 'short', hairCol: '#1f1a1a', h: 1, top: { type: 'daster', fill: 'url(#pGho)' }, sleeve: 'url(#pGho)', longSleeve: 1, sandal: '#141018' },
  monk: { skin: ['#b8805a', '#94603c', '#d29c74'], body: 'slim', hair: 'bald', h: .95, top: { type: 'daster', fill: '#7b1e2a' }, sleeve: '#f2b630', sandal: '#5c3d1e' },
  kira: { skin: ['#c99068', '#a66f48', '#e0ab82'], body: 'slim', hair: 'momBob', hairCol: '#1f1a1a', h: .92, top: { type: 'daster', fill: 'url(#pKira)' }, sleeve: '#e63946', longSleeve: 1, sandal: '#141018' },
  cop: { skin: ['#bf8660', '#9c6640', '#d9a37b'], body: 'slim', hair: 'short', hairCol: '#1f1a1a', h: 1, top: { type: 'suit', jacket: '#1f3a68', shirt: '#cfe1ff' }, bottom: { type: 'pants', fill: '#1f3a68' }, sleeve: '#1f3a68', longSleeve: 1, sandal: '#141018', shoes: 1 },
  pilot: { skin: ['#e9bb97', '#cc9673', '#ffd6b5'], body: 'slim', hair: 'short', hairCol: '#3a2a20', h: 1, top: { type: 'suit', jacket: '#141b33', shirt: '#ffffff' }, bottom: { type: 'pants', fill: '#141b33' }, sleeve: '#141b33', longSleeve: 1, sandal: '#141018', shoes: 1 },
});
Object.assign(FACE, { king: { ...FB, lid: .1, dimple: 1 }, monk: { ...FB, lid: .25 }, kira: { ...FBW }, cop: { ...FB }, pilot: { ...FB, iris: '#3b8ed8' } });
const BTN_CAST_DEFS = ['king', 'monk', 'kira', 'cop', 'pilot'].map(k => { const [a, b, c] = CAST[k].skin; return `<radialGradient id="gS_${k}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`; }).join('');
const RAVEN = `<g transform="translate(0,-952)"><path d="M-66,0 Q-70,-70 0,-80 Q70,-70 66,0Z" fill="#1b1b2f" stroke="#141018" stroke-width="8"/><path d="M-66,0 L66,0" stroke="#f2b630" stroke-width="12"/><path d="M-30,-70 Q-10,-120 20,-112 L52,-104 L22,-94 Q10,-80 -30,-70Z" fill="#1b1b2f" stroke="#141018" stroke-width="6"/><circle cx="12" cy="-104" r="5" fill="#f2b630"/></g>`;
const KABNEY = (c = '#f2b630') => `<path d="M-80,-720 L90,-470 L60,-450 L-100,-690Z" fill="${c}" stroke="#141018" stroke-width="6"/>`;
const MONKSASH = `<path d="M-96,-700 Q-20,-640 90,-470 L60,-430 Q-40,-580 -110,-650Z" fill="#a0263a" stroke="#141018" stroke-width="6"/>`;
const COPCAP = `<g transform="translate(0,-950)"><path d="M-70,0 Q-74,-56 0,-62 Q74,-56 70,0Z" fill="#1f3a68" stroke="#141018" stroke-width="8"/><path d="M-80,2 Q0,24 80,2" stroke="#141018" stroke-width="14" fill="none"/><circle cy="-30" r="12" fill="#f2b630" stroke="#141018" stroke-width="4"/></g>`;
const PILOTCAP = `<g transform="translate(0,-950)"><path d="M-74,0 Q-80,-60 0,-66 Q80,-60 74,0Z" fill="#fff" stroke="#141018" stroke-width="8"/><rect x="-74" y="-10" width="148" height="18" fill="#141b33"/><path d="M-80,6 Q0,30 80,6" stroke="#141018" stroke-width="14" fill="none"/><path d="M-16,-34 L16,-34" stroke="#f2b630" stroke-width="10"/></g>`;
const GLOVE = (x, y) => `<circle cx="${x}" cy="${y}" r="26" fill="#fff" stroke="#141018" stroke-width="6"/>`;
// backdrops
function prayerFlags(x0, y0, x1, y1, f, sag = 60) { const cols = ['#1f6fd1', '#ffffff', '#e63946', '#2d9a4b', '#ffd520']; let s = `<path d="M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag} ${x1},${y1}" stroke="#5d4037" stroke-width="4" fill="none"/>`;
  for (let i = 1; i < 14; i++) { const t = i / 14, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag) + t * t * y1, sw = Math.sin(f * .2 + i) * 6;
    s += `<path d="M${n1(x - 14)},${n1(y)} L${n1(x + 14)},${n1(y)} L${n1(x + 14 + sw)},${n1(y + 40)} L${n1(x - 14 + sw)},${n1(y + 40)}Z" fill="${cols[i % 5]}" stroke="#2b1a0e" stroke-width="3"/>`; }
  return s; }
function himal(y, col, snow, seed = 0) { const pk = [[-60, 420], [170, 620], [400, 500], [600, 700], [820, 540], [1040, 640], [1200, 400]].map(([x, h], i) => [x + seed * (i % 2 ? 40 : -40), h]);
  let d = `M-80,${y}`; for (const [x, h] of pk) d += ` L${x},${y - h} L${x + 110},${y - h * .6}`; d += ` L1160,${y}Z`;
  let s = `<path d="${d}" fill="${col}" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/>`;
  for (const [x, h] of pk) s += `<path d="M${x - 80},${y - h + 130} L${x},${y - h} L${x + 80},${y - h + 110} L${x + 44},${y - h + 124} L${x + 14},${y - h + 96} L${x - 26},${y - h + 132}Z" fill="${snow}" stroke="${OLc}" stroke-width="4" stroke-linejoin="round"/>`;
  return s; }
function pineB(x, y, sc, c = '#2f6b3a') { return `<g transform="translate(${x},${y}) scale(${sc})"><rect x="-8" y="-30" width="16" height="30" fill="#5d4037"/><path d="M0,-220 L-50,-140 L-30,-140 L-66,-80 L-44,-80 L-80,-30 L80,-30 L44,-80 L66,-80 L30,-140 L50,-140Z" fill="${c}" stroke="${OLc}" stroke-width="6" stroke-linejoin="round"/></g>`; }
function bhHouse(x, y, sc, w = 220, h = 170) { return `<g transform="translate(${x},${y}) scale(${sc})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#f6f1e4" stroke="${OLc}" stroke-width="7"/><rect x="${-w / 2}" y="${-h}" width="${w}" height="34" fill="#9b2226" stroke="${OLc}" stroke-width="6"/>${[-w / 4, w / 4].map(xx => `<rect x="${xx - 22}" y="${-h + 54}" width="44" height="50" fill="#5c3d1e" stroke="${OLc}" stroke-width="5"/><path d="M${xx - 26},${-h + 54} L${xx + 26},${-h + 54}" stroke="#f2b630" stroke-width="6"/>`).join('')}<path d="M${-w / 2 - 30},${-h} L0,${-h - 60} L${w / 2 + 30},${-h}Z" fill="#c9a14a" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/><path d="M${-w / 2 - 20},${-h - 6} L${w / 2 + 20},${-h - 6}" stroke="#2f6b3a" stroke-width="8"/></g>`; }
function dzong(x, y, sc) { return `<g transform="translate(${x},${y}) scale(${sc})"><path d="M-380,0 L-360,-260 L360,-260 L380,0Z" fill="#f6f1e4" stroke="${OLc}" stroke-width="8"/><rect x="-360" y="-260" width="720" height="40" fill="#9b2226" stroke="${OLc}" stroke-width="6"/>${[-280, -180, 180, 280].map(xx => `<rect x="${xx - 20}" y="-190" width="40" height="44" fill="#5c3d1e"/>`).join('')}
  <path d="M-120,-260 L-110,-460 L110,-460 L120,-260Z" fill="#f6f1e4" stroke="${OLc}" stroke-width="8"/><rect x="-110" y="-460" width="220" height="40" fill="#9b2226" stroke="${OLc}" stroke-width="6"/>
  <path d="M-180,-460 L0,-540 L180,-460Z" fill="#c9a14a" stroke="${OLc}" stroke-width="8" stroke-linejoin="round"/><path d="M-110,-530 L0,-590 L110,-530Z" fill="#e0b84a" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/><path d="M0,-590 V-640" stroke="#e0b84a" stroke-width="12"/><circle cx="0" cy="-648" r="12" fill="#e0b84a" stroke="${OLc}" stroke-width="4"/>
  <path d="M-420,-250 L-360,-290 L360,-290 L420,-250Z" fill="#c9a14a" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/><rect x="-40" y="-110" width="80" height="110" rx="40" fill="#5c3d1e" stroke="${OLc}" stroke-width="6"/></g>`; }
function trafficBooth(x, y, sc) { return `<g transform="translate(${x},${y}) scale(${sc})"><ellipse cx="0" cy="0" rx="190" ry="44" fill="#e9e2d0" stroke="${OLc}" stroke-width="7"/><rect x="-80" y="-30" width="160" height="30" fill="#f6f1e4" stroke="${OLc}" stroke-width="6"/>${[-70, 70].map(xx => `<rect x="${xx - 10}" y="-260" width="20" height="230" fill="#9b2226" stroke="${OLc}" stroke-width="5"/>`).join('')}<path d="M-130,-250 L0,-340 L130,-250Z" fill="#2d9a4b" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/><path d="M-130,-250 L130,-250" stroke="#f2b630" stroke-width="10"/><path d="M0,-340 V-370" stroke="#e0b84a" stroke-width="8"/></g>`; }
function bgTiger(f) { let s = sky('gBt', [[0, '#7cc4f2'], [.6, '#e6f5ff']]);
  s += himal(900, '#9aa8d6', '#fff', 0);
  s += `<path d="M560,1500 L600,620 Q680,520 820,540 Q960,560 1120,600 L1120,1500Z" fill="#7d6c5c" stroke="${OLc}" stroke-width="8"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${640 + i * 90},${700 + (i % 2) * 120} l20,200" stroke="#5e5044" stroke-width="6"/>`).join('')}`;
  s += bhHouse(700, 800, .85) + bhHouse(880, 720, .75, 180, 150) + bhHouse(1010, 850, .8, 200, 160) + bhHouse(820, 930, .6, 160, 120);
  s += `<ellipse cx="780" cy="1000" rx="320" ry="34" fill="#fff" opacity=".3"/>`;
  s += `<path d="M-40,1180 Q300,1100 620,1160 L620,1960 L-40,1960Z" fill="#3f7d3a" stroke="${OLc}" stroke-width="8"/>`;
  for (let i = 0; i < 6; i++) s += pineB(40 + i * 110, 1240 + (i % 2) * 30, .7 + (i % 3) * .1, i % 2 ? '#2f6b3a' : '#3d8146');
  s += prayerFlags(-20, 1060, 600, 1120, f, 80);
  return s + groundBand(1560, '#4f8a34'); }
function bgHimal(f) { let s = sky('gBh', [[0, '#5aa9e6'], [.6, '#dff1ff']]) + sunDisc(830, 420, 70, '#fff6c2');
  s += himal(1050, '#a7b4e0', '#fff', 1) + himal(1180, '#7d8fc9', '#f4f8ff', 0);
  s += `<path d="M-40,1180 Q540,1110 1120,1180 L1120,1960 L-40,1960Z" fill="#6aa84f" stroke="${OLc}" stroke-width="8"/>`;
  s += `<g transform="translate(200,1330)"><path d="M-80,0 L-70,-80 L70,-80 L80,0Z" fill="#fff" stroke="${OLc}" stroke-width="7"/><path d="M-60,-80 Q0,-190 60,-80Z" fill="#fff" stroke="${OLc}" stroke-width="7"/><path d="M-20,-150 L20,-150 L10,-240 L-10,-240Z" fill="#e0b84a" stroke="${OLc}" stroke-width="5"/></g>`;
  s += prayerFlags(-20, 1000, 1100, 1080, f, 90) + prayerFlags(300, 1180, 1100, 1120, f + 5, 60);
  return s + groundBand(1560, '#5f9e3f'); }
function bgThimphu(f) { let s = sky('gBc', [[0, '#7cc4f2'], [.6, '#e6f5ff']]) + himal(900, '#a7b4e0', '#fff', 0);
  s += `<path d="M-40,960 Q540,900 1120,960 L1120,1960 L-40,1960Z" fill="#5f9e3f" stroke="${OLc}" stroke-width="8"/>`;
  for (let i = 0; i < 9; i++) s += pineB(40 + i * 125, 1000 + (i % 2) * 14, .45, '#3d8146');
  s += dzong(540, 1260, .9);
  s += `<path d="M-40,1360 Q540,1320 1120,1360 L1120,1960 L-40,1960Z" fill="#8d8d96" stroke="${OLc}" stroke-width="8"/><path d="M-40,1600 L1120,1600" stroke="#fff" stroke-width="10" stroke-dasharray="60 40"/>`;
  return s; }
function bgParo(f) { let s = sky('gBp', [[0, '#69b7f0'], [.6, '#e6f5ff']]);
  s += `<path d="M-60,1300 L-60,500 L120,560 L260,900 L380,1300Z" fill="#6f8f5a" stroke="${OLc}" stroke-width="8"/><path d="M1140,1300 L1140,460 L960,540 L820,900 L700,1300Z" fill="#6a8a54" stroke="${OLc}" stroke-width="8"/>`;
  s += himal(1000, '#a7b4e0', '#fff', 1).replace(/fill="#a7b4e0"/, 'fill="#a7b4e0" opacity=".7"');
  s += `<path d="M-40,1250 Q540,1210 1120,1250 L1120,1960 L-40,1960Z" fill="#8fbf5a" stroke="${OLc}" stroke-width="8"/>`;
  s += `<path d="M200,1340 L880,1340 L1000,1460 L80,1460Z" fill="#6b6b75" stroke="${OLc}" stroke-width="7"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${200 + i * 110}" y="1394" width="60" height="10" fill="#fff"/>`).join('')}`;
  s += bhHouse(140, 1300, .45) + bhHouse(960, 1290, .4);
  return s + groundBand(1580, '#5f9e3f'); }
function bgForest(f) { let s = sky('gBf', [[0, '#8fd0f5'], [.6, '#eaf7ff']]) + himal(850, '#b3bfe6', '#fff', 0);
  for (let r = 0; r < 4; r++) s += `<path d="M-40,${980 + r * 120} Q540,${940 + r * 120} 1120,${980 + r * 120} L1120,${1100 + r * 120} Q540,${1060 + r * 120} -40,${1100 + r * 120}Z" fill="${['#7cb85a', '#8cc864', '#72ad52', '#86c25e'][r]}" stroke="${OLc}" stroke-width="5"/>`;
  for (let i = 0; i < 14; i++) s += pineB(-20 + i * 85, 980 + (i % 3) * 20, .55 + (i % 2) * .15, i % 2 ? '#2f6b3a' : '#246030');
  return s + groundBand(1560, '#4f8a34'); }
const BTN_BG = { tiger: bgTiger, himal: bgHimal, thimphu: bgThimphu, paro: bgParo, forest: bgForest };
const BTN_INFO = { tiger: ['🇧🇹', "Tiger's Nest, Paro"], himal: ['🇧🇹', 'Himalayas'], thimphu: ['🇧🇹', 'Thimphu'], paro: ['🇧🇹', 'Paro Airport'], forest: ['🇧🇹', 'Bhutan forests'] };
function btnTag(key) { const [fl, nm] = BTN_INFO[key]; return `<g transform="translate(540,1880)"><rect x="-300" y="-36" width="600" height="72" rx="36" fill="#141018" opacity=".72"/><text y="13" text-anchor="middle" font-family="Inter" font-weight="900" font-size="36" fill="#fff">📍 ${fl} ${nm}</text></g>`; }
// ======== v2 backdrops: distinct Bhutan look — warm saffron skies, soft layered misty ridges, Tibetan swirl clouds,
// cypress trees (national tree), rhododendrons, red chillies drying on rooftops, terraced golden fields, ochre paths.
function ridges(baseY, cols, amp = 70, seed = 0, step = 120) { let s = '';
  cols.forEach((c, j) => { const y0 = baseY + j * step; let d = `M-40,1960 L-40,${y0}`;
    for (let x = -40; x <= 1120; x += 40) d += ` L${x},${n1(y0 - amp * (Math.sin(x * .006 + j * 1.7 + seed) * .6 + Math.sin(x * .017 + j + seed * 2) * .4) - (j === 0 ? 40 : 0))}`;
    s += `<path d="${d} L1120,1960Z" fill="${c}"/><rect x="-40" y="${y0 + 30}" width="1160" height="70" fill="#fff" opacity=".12"/>`; });
  return s; }
function swirl(x, y, sc, f = 0, col = '#fff', op = .95) { const dx = Math.sin(f * .02 + x) * 14;
  return `<g transform="translate(${n1(x + dx)},${y}) scale(${sc})" opacity="${op}"><path d="M-160,30 Q-170,-30 -110,-40 Q-100,-90 -40,-80 Q0,-120 50,-80 Q110,-90 120,-40 Q170,-30 160,30Z" fill="${col}" stroke="#7a5c4a" stroke-width="6" stroke-linejoin="round"/>
   <path d="M-110,-10 q0,-26 26,-26 q22,0 22,20 q0,16 -16,16 q-12,0 -12,-10" stroke="#7a5c4a" stroke-width="5" fill="none"/><path d="M-10,-30 q0,-30 30,-30 q26,0 26,24 q0,18 -18,18 q-14,0 -14,-12" stroke="#7a5c4a" stroke-width="5" fill="none"/><path d="M80,0 q0,-22 22,-22 q18,0 18,16 q0,12 -12,12" stroke="#7a5c4a" stroke-width="5" fill="none"/></g>`; }
function cypress(x, y, sc, c = '#1f4d45') { return `<g transform="translate(${x},${y}) scale(${sc})"><rect x="-7" y="-30" width="14" height="30" fill="#5d4037"/><path d="M0,-300 Q34,-230 40,-130 Q44,-60 30,-30 L-30,-30 Q-44,-60 -40,-130 Q-34,-230 0,-300Z" fill="${c}" stroke="#14302b" stroke-width="6"/><path d="M-6,-260 Q-20,-180 -18,-80" stroke="#2f6b5e" stroke-width="6" fill="none"/></g>`; }
function rhodo(x, y, sc) { return `<g transform="translate(${x},${y}) scale(${sc})"><path d="M-110,0 Q-120,-80 -50,-100 Q0,-140 60,-100 Q130,-80 110,0Z" fill="#2e6b3c" stroke="#16331d" stroke-width="6"/>${[[-60, -70], [-10, -100], [50, -80], [80, -30], [-80, -20], [10, -40]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="20" fill="${i % 2 ? '#e63962' : '#ff6f91'}" stroke="#7a1830" stroke-width="4"/>`).join('')}</g>`; }
function chiliHouse(x, y, sc, w = 230, h = 170) { let s = bhHouse(0, 0, 1, w, h);
  for (let i = 0; i < 14; i++) { const t = i / 13, xx = -w / 2 - 10 + t * (w + 20), yy = -h - 6 - (1 - Math.abs(t - .5) * 2) * 46; s += `<path d="M${n1(xx - 8)},${n1(yy + 4)} q8,-14 16,0" stroke="#d62828" stroke-width="9" fill="none" stroke-linecap="round"/>`; }
  return `<g transform="translate(${x},${y}) scale(${sc})">${s}</g>`; }
function terraces(y0, n, cols) { let s = ''; for (let r = 0; r < n; r++) { const y = y0 + r * 70; s += `<path d="M-40,${y} Q300,${y - 30} 560,${y - 8} Q820,${y + 14} 1120,${y - 16} L1120,${y + 74} Q820,${y + 90} 560,${y + 66} Q300,${y + 44} -40,${y + 74}Z" fill="${cols[r % cols.length]}" stroke="#7a5c2a" stroke-width="5"/>`; } return s; }
function ochrePath(col = '#d9a05b') { return `<path d="M-40,1600 Q540,1540 1120,1600 L1120,1960 L-40,1960Z" fill="${col}" stroke="#7a4a24" stroke-width="8"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="${80 + i * 150}" cy="${1700 + (i % 2) * 60}" rx="34" ry="10" fill="#b9803f" opacity=".6"/>`).join('')}`; }
function bigPeak(x, y, w, h, lit = '#ffe3d6', shade = '#c7b2d6') { return `<path d="M${x - w / 2},${y} L${x},${y - h} L${x + w / 2},${y}Z" fill="${shade}" stroke="#6b5a7a" stroke-width="6" stroke-linejoin="round"/><path d="M${x},${y - h} L${x - w / 2},${y} L${x - w * .08},${y} L${x + w * .04},${y - h * .5}Z" fill="${lit}"/><path d="M${x},${y - h} L${x - w * .16},${y - h * .62} L${x - w * .05},${y - h * .66} L${x + w * .03},${y - h * .55} L${x + w * .14},${y - h * .64}Z" fill="#fff"/>`; }
function bgTiger(f) { let s = sky('gBt2', [[0, '#ff9e7a'], [.35, '#ffc79a'], [.6, '#fff0d8']]) + sunDisc(240, 560, 80, '#fff4c8');
  s += bigPeak(760, 860, 760, 420, '#ffe0d0', '#d6b7c9');
  s += ridges(900, ['#7d93b8', '#5f7aa3'], 60, 1, 110);
  s += swirl(240, 760, .9, f) + swirl(860, 640, .7, f + 30, '#fff3ea');
  s += `<path d="M560,1560 L590,700 Q640,610 760,600 Q930,600 1120,640 L1120,1560Z" fill="#5b5466" stroke="#2b2433" stroke-width="8"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${620 + i * 100},${760 + (i % 2) * 150} l18,220" stroke="#433d4d" stroke-width="7"/>`).join('')}`;
  s += bhHouse(700, 790, .85) + bhHouse(880, 710, .75, 180, 150) + bhHouse(1010, 840, .8, 200, 160) + bhHouse(820, 930, .6, 160, 120);
  s += `<rect x="540" y="980" width="600" height="60" fill="#fff" opacity=".35"/>` + swirl(780, 1020, .8, f + 60, '#fff', .9);
  s += ridges(1220, ['#3f6e5e', '#2f5a4c'], 50, 3, 120);
  s += cypress(80, 1420, .8) + cypress(200, 1460, .65, '#24564c') + cypress(470, 1450, .7) + rhodo(330, 1520, .9);
  s += prayerFlags(-20, 1120, 560, 1200, f, 70);
  return s + ochrePath(); }
function bgHimal(f) { let s = sky('gBh2', [[0, '#173b63'], [.35, '#3f6fa0'], [.62, '#f6c58a'], [.8, '#ffe6c2']]);
  for (let i = 0; i < 18; i++) s += `<circle cx="${(i * 197) % 1080}" cy="${80 + (i * 83) % 360}" r="${2 + i % 3}" fill="#fff" opacity=".7"/>`;
  s += bigPeak(380, 1000, 900, 640, '#ffd2b8', '#9a8fbf') + bigPeak(860, 1000, 620, 460, '#ffd9c4', '#a79bc8');
  s += swirl(820, 560, .8, f, '#fff7ee') + swirl(180, 700, .6, f + 40, '#fff7ee');
  s += ridges(1080, ['#6e7fae', '#4f6797', '#3d5a6e'], 55, 2, 110);
  s += `<g transform="translate(220,1420)"><path d="M-90,0 L-80,-90 L80,-90 L90,0Z" fill="#fff" stroke="${OLc}" stroke-width="7"/><path d="M-66,-90 Q0,-210 66,-90Z" fill="#fff" stroke="${OLc}" stroke-width="7"/><rect x="-24" y="-64" width="48" height="40" fill="#e63946" stroke="${OLc}" stroke-width="5"/><path d="M-20,-170 L20,-170 L10,-270 L-10,-270Z" fill="#e0b84a" stroke="${OLc}" stroke-width="5"/></g>`;
  s += prayerFlags(-20, 1150, 1100, 1220, f, 90) + prayerFlags(360, 1330, 1100, 1290, f + 5, 50);
  for (let i = 0; i < 5; i++) s += `<path d="M${780 + i * 60},1460 V1240" stroke="#5d4037" stroke-width="6"/><path d="M${780 + i * 60},1250 l-26,0 l0,190 l26,0" fill="${['#1f6fd1', '#fff', '#e63946', '#2d9a4b', '#ffd520'][i]}" stroke="${OLc}" stroke-width="3"/>`;
  return s + ochrePath('#caa063'); }
function bgThimphu(f) { let s = sky('gBc2', [[0, '#ffb347'], [.4, '#ffd98a'], [.65, '#fff4d6']]) + sunDisc(880, 520, 80, '#fff8dc');
  s += ridges(860, ['#9cb59a', '#7fa07f', '#5f8a68'], 70, 4, 110);
  s += swirl(260, 640, .7, f, '#fff8ee') + swirl(760, 760, .55, f + 50, '#fff8ee');
  s += dzong(540, 1270, .9);
  s += chiliHouse(110, 1300, .6) + chiliHouse(960, 1290, .55) + cypress(260, 1300, .55) + cypress(820, 1300, .5, '#24564c');
  s += `<path d="M-40,1360 Q540,1320 1120,1360 L1120,1960 L-40,1960Z" fill="#c48a52" stroke="#7a4a24" stroke-width="8"/><path d="M-40,1610 Q540,1580 1120,1610" stroke="#f6e6c8" stroke-width="10" stroke-dasharray="60 40" fill="none"/>`;
  return s; }
function bgParo(f) { let s = sky('gBp2', [[0, '#7fd3d0'], [.5, '#d8f3e6'], [.7, '#fff7e0']]);
  s += bigPeak(540, 900, 700, 380, '#fff', '#b9c9dd');
  s += `<path d="M-60,1340 L-60,560 Q60,520 160,640 Q260,800 380,1340Z" fill="#4f7d63" stroke="#244334" stroke-width="8"/><path d="M1140,1340 L1140,520 Q1020,500 920,620 Q820,800 700,1340Z" fill="#46735a" stroke="#244334" stroke-width="8"/>`;
  s += swirl(540, 760, .7, f, '#fff');
  s += terraces(1140, 4, ['#e9c46a', '#d4b04f', '#c9a640', '#e0bb5c']);
  s += `<path d="M180,1330 L900,1330 L1020,1450 L60,1450Z" fill="#5d5e68" stroke="${OLc}" stroke-width="7"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${200 + i * 115}" y="1386" width="62" height="10" fill="#fff"/>`).join('')}`;
  s += chiliHouse(110, 1310, .45) + chiliHouse(980, 1300, .42);
  return s + ochrePath('#d6a865'); }
function bgForest(f) { let s = sky('gBf2', [[0, '#b7e4c7'], [.5, '#e9f7ec'], [.7, '#fffbe8']]);
  s += ridges(720, ['#a8cdb4', '#86b89a', '#679f80', '#4a8566', '#336b50'], 65, 5, 150);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) s += cypress(-30 + i * 135 + (r % 2) * 60, 900 + r * 150 + (i % 2) * 14, .35 + r * .12, ['#5f9a7c', '#3f7f62', '#2a6650', '#1f4d45'][r]);
  s += `<rect x="-40" y="1000" width="1160" height="90" fill="#fff" opacity=".35"/><rect x="-40" y="1280" width="1160" height="70" fill="#fff" opacity=".25"/>`;
  s += rhodo(160, 1580, 1) + rhodo(940, 1590, .9);
  return s + ochrePath('#c9955a'); }
Object.assign(BTN_BG, { tiger: bgTiger, himal: bgHimal, thimphu: bgThimphu, paro: bgParo, forest: bgForest });
