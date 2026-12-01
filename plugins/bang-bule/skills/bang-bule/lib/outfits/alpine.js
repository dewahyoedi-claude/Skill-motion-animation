// Liechtenstein video: Alpine outfit for bule C, Alpine backdrops, extra flags.
const ALP_DEFS = `<pattern id="pGing" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#fff"/><rect width="14" height="28" fill="#e63946" opacity=".55"/><rect width="28" height="14" fill="#e63946" opacity=".55"/></pattern>`;
// --- outfit 'alpine': gingham shirt, leather lederhosen + H-braces, wool knee socks, boots, Tyrolean hat
{
  const _torso = torsoSvg, _shorts = shortsSvg, _leg = legSvg, _foot = footSvg, _arm = armSvg, _head = headSvg;
  torsoSvg = function (p) {
    if (p.outfit !== 'alpine') return _torso(p);
    const skf = p.skin === 'T' ? C.skinT : C.skinP;
    const d = 'M-98,-676 Q-102,-722 -44,-728 L44,-728 Q102,-722 98,-676 L99,-560 Q110,-470 98,-382 L-98,-382 Q-110,-470 -99,-560 Z';
    let s = `<path d="${d}" fill="url(#pGing)" stroke="${C.ol}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"/><path d="${d}" fill="url(#gShade)"/>`;
    s += `<path d="M-34,-728 L0,-684 L34,-728" fill="${skf}" stroke="${C.ol}" stroke-width="5"/><path d="M-46,-730 L-4,-680 L-30,-664 Z M46,-730 L4,-680 L30,-664 Z" fill="#fff" stroke="${C.ol}" stroke-width="5" stroke-linejoin="round"/>`;
    // braces + embroidered H-bar
    s += `<path d="M-62,-726 L-50,-470 M62,-726 L50,-470" stroke="${C.ol}" stroke-width="30" stroke-linecap="round"/><path d="M-62,-726 L-50,-470 M62,-726 L50,-470" stroke="#7a4a24" stroke-width="20" stroke-linecap="round"/>`;
    s += `<rect x="-66" y="-612" width="132" height="58" rx="10" fill="#7a4a24" stroke="${C.ol}" stroke-width="6"/><path d="M-30,-583 q15,-22 30,0 q15,22 30,0" stroke="#e9d8a6" stroke-width="5" fill="none"/><circle cx="0" cy="-583" r="8" fill="#2d9a4b" stroke="#e9d8a6" stroke-width="3"/>`;
    return s;
  };
  shortsSvg = function (p) {
    if (p.outfit !== 'alpine') return _shorts(p);
    const fill = '#7a4a24', t = .5; let o = '', fl = '', st = '';
    for (const lg of [p.legR, p.legL]) { const m = along(lg.H, lg.K, t); o += seg(lg.H, m, 84 + 2 * LW, C.ol); fl += seg(lg.H, m, 84, fill); }
    const blk = 'M-96,-480 L96,-480 L104,-378 L-104,-378Z';
    st = `<path d="M-60,-470 L-60,-400 Q0,-384 60,-400 L60,-470" stroke="#e9d8a6" stroke-width="4" fill="none" stroke-dasharray="10 8"/><circle cx="-48" cy="-462" r="6" fill="#e9d8a6"/><circle cx="48" cy="-462" r="6" fill="#e9d8a6"/>`;
    return o + `<path d="${blk}" fill="${C.ol}" stroke="${C.ol}" stroke-width="14"/>` + fl + `<path d="${blk}" fill="${fill}"/>` + st;
  };
  legSvg = function (leg, p, dir) {
    if (p.outfit !== 'alpine') return _leg(leg, p, dir);
    const sk = p.skin === 'T' ? C.skinT : C.skinP, sd = p.skin === 'T' ? C.shadeT : C.shadeP; const { H: Hp, K, A } = leg;
    let s = seg(Hp, K, 40 + 2 * LW, C.ol) + seg(K, A, 34 + 2 * LW, C.ol) + seg(Hp, K, 40, sk) + seg(K, A, 34, sk) + shadeSeg(K, A, 34, sd);
    const top = along(A, K, .82); s += seg(A, top, 42 + 2 * LW, C.ol) + seg(A, top, 42, '#ece4d2') + seg(along(A, K, .7), top, 42, '#2d9a4b');
    for (const k of [.2, .4, .6]) { const a = along(A, K, k), b2 = along(A, K, k + .06); s += seg(a, b2, 42, '#d8ccb2'); }
    return s + footSvg(A, dir, p);
  };
  footSvg = function (A, dir, p) {
    if (p.outfit !== 'alpine') return _foot(A, dir, p);
    const tr = `translate(${n1(A[0])},${n1(A[1] + 34)}) scale(${dir},1)`;
    return `<g transform="${tr}"><path d="M-26,-4 L-24,-44 Q-6,-54 14,-46 Q40,-34 54,-14 Q58,0 48,4 L-20,4 Q-28,4 -26,-4Z" fill="#5a3a1e" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/><path d="M-24,-4 L54,-4" stroke="#2b1a0e" stroke-width="9"/><path d="M0,-42 L10,-34 M8,-46 L18,-38" stroke="#e9d8a6" stroke-width="4"/></g>`;
  };
  armSvg = function (arm, hand, th, p) {
    if (p.outfit !== 'alpine') return _arm(arm, hand, th, p);
    const { S, E: El } = arm; const m = along(S, El, .85);
    const base = _arm(arm, hand, th, { ...p, outfit: 'local' });
    return seg(S, m, 58 + 2 * LW, C.ol) + base + seg(S, m, 58, 'url(#pGing)') + seg(along(S, El, .72), m, 60, '#fff');
  };
  headSvg = function (p, f) {
    if (p.outfit !== 'alpine') return _head(p, f);
    let s = _head({ ...p, shades: p.shades === 'on' ? 'on' : 0 }, f);
    // Tyrolean hat: green felt, cord band, feather; wayfarers tucked in the band
    s += `<g transform="translate(0,-948)">
      <path d="M-62,-6 Q-66,-90 -30,-106 Q0,-92 30,-106 Q66,-90 62,-6Z" fill="#3c6e47" stroke="${C.ol}" stroke-width="12" paint-order="stroke" stroke-linejoin="round"/>
      <path d="M-24,-96 Q0,-80 24,-96" stroke="#2a4f33" stroke-width="6" fill="none"/>
      <path d="M-60,-22 L60,-22 L62,-4 L-62,-4Z" fill="#2b1a0e"/><path d="M-60,-14 L60,-14" stroke="#e63946" stroke-width="4" stroke-dasharray="8 6"/>
      <ellipse cx="0" cy="0" rx="112" ry="18" fill="#3c6e47" stroke="${C.ol}" stroke-width="10" paint-order="stroke"/>
      <path d="M-104,-2 Q0,-26 104,-2" stroke="#2a4f33" stroke-width="5" fill="none"/>
      <path d="M48,-20 Q96,-96 70,-150 Q60,-96 40,-24Z" fill="#2b2d42" stroke="${C.ol}" stroke-width="5"/><path d="M50,-24 Q78,-90 70,-146" stroke="#8d99ae" stroke-width="3" fill="none"/>
      <path d="M40,-22 Q70,-70 98,-84 Q78,-50 46,-18Z" fill="#c99a2e" stroke="${C.ol}" stroke-width="4"/>
      ${p.shades === 'on' ? '' : `<g transform="translate(-22,-16) scale(.5)"><path d="M-70,-12 L-8,-12 L-12,22 Q-15,34 -28,34 L-52,34 Q-64,32 -66,20Z M70,-12 L8,-12 L12,22 Q15,34 28,34 L52,34 Q64,32 66,20Z" fill="#141018" stroke="${C.ol}" stroke-width="6"/><path d="M-72,-14 L72,-14" stroke="#141018" stroke-width="12" stroke-linecap="round"/></g>`}
    </g>`;
    return s;
  };
}
const BUL = (o = {}) => ({ ...BASE, outfit: 'alpine', skin: 'T', hair: 'crew', stubble: 1, ...o });
// --- flags
{ const _f = flag; flag = function (code, w = 90, h = 60) {
  const r = (x, y, ww, hh, c) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(ww)}" height="${n1(hh)}" fill="${c}"/>`;
  if (code === 'li') return `<g>${r(0, 0, w, h / 2, '#002b7f')}${r(0, h / 2, w, h / 2, '#ce1126')}<g transform="translate(${n1(w * .27)},${n1(h * .25)}) scale(${n1(h / 60)})"><path d="M-11,6 L-12,-5 L-6,0 L0,-9 L6,0 L12,-5 L11,6Z" fill="#ffd83d" stroke="#000" stroke-width="1"/><circle cy="-12" r="2.4" fill="#ffd83d" stroke="#000" stroke-width=".8"/></g><rect width="${w}" height="${h}" rx="${n1(h * .06)}" fill="none" stroke="#141018" stroke-width="${n1(h * .05)}"/></g>`;
  if (code === 'at') return `<g>${r(0, 0, w, h / 3, '#ed2939')}${r(0, h / 3, w, h / 3, '#fff')}${r(0, 2 * h / 3, w, h / 3, '#ed2939')}<rect width="${w}" height="${h}" rx="${n1(h * .06)}" fill="none" stroke="#141018" stroke-width="${n1(h * .05)}"/></g>`;
  return _f(code, w, h); }; }
// --- Alpine backdrops
function alps(y, col, snow, seed = 0) { const pk = [[-80, 300], [140, 470], [330, 380], [520, 520], [720, 400], [900, 480], [1160, 330]].map(([x, h], i) => [x + seed * ((i % 2) ? 30 : -30), h]);
  let d = `M-80,${y}`; for (const [x, h] of pk) d += ` L${x},${y - h} L${x + 100},${y - h * .55}`; d += ` L1160,${y}Z`;
  let s = `<path d="${d}" fill="${col}" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/>`;
  for (const [x, h] of pk) s += `<path d="M${x - 62},${y - h + 90} L${x},${y - h} L${x + 56},${y - h + 70} L${x + 30},${y - h + 82} L${x + 8},${y - h + 62} L${x - 22},${y - h + 92}Z" fill="${snow}" stroke="${OLc}" stroke-width="4" stroke-linejoin="round"/>`;
  return s; }
function pine(x, y, sc, c = '#2f6b3a') { return `<g transform="translate(${x},${y}) scale(${sc})"><rect x="-8" y="-30" width="16" height="30" fill="#5d4037"/><path d="M0,-200 L-60,-90 L-34,-90 L-74,-30 L74,-30 L34,-90 L60,-90Z" fill="${c}" stroke="${OLc}" stroke-width="6" stroke-linejoin="round"/></g>`; }
function chalet(x, y, sc, wall = '#f6efe0') { return `<g transform="translate(${x},${y}) scale(${sc})"><rect x="-70" y="-110" width="140" height="110" fill="${wall}" stroke="${OLc}" stroke-width="6"/><rect x="-70" y="-60" width="140" height="60" fill="#a0683a" stroke="${OLc}" stroke-width="6"/><path d="M-96,-100 L0,-176 L96,-100Z" fill="#7a3b1e" stroke="${OLc}" stroke-width="6" stroke-linejoin="round"/><rect x="-44" y="-96" width="26" height="26" fill="#9fd3ff" stroke="${OLc}" stroke-width="4"/><rect x="18" y="-96" width="26" height="26" fill="#9fd3ff" stroke="${OLc}" stroke-width="4"/><rect x="-14" y="-44" width="28" height="44" fill="#5d4037"/>${['#e63946', '#ffca3a', '#e63946', '#ff8fab'].map((c, i) => `<circle cx="${-40 + i * 9}" cy="-66" r="5" fill="${c}"/><circle cx="${22 + i * 9}" cy="-66" r="5" fill="${c}"/>`).join('')}</g>`; }
function vaduzCastle(x, y, sc) { const w = '#f4efe6', rf = '#a33b20';
  return `<g transform="translate(${x},${y}) scale(${sc})">
   <path d="M-230,0 L-230,-120 L230,-120 L230,0Z" fill="${w}" stroke="${OLc}" stroke-width="7"/>
   ${[...Array(10)].map((_, i) => `<rect x="${-230 + i * 46}" y="-140" width="26" height="22" fill="${w}" stroke="${OLc}" stroke-width="5"/>`).join('')}
   <rect x="-90" y="-330" width="150" height="230" fill="${w}" stroke="${OLc}" stroke-width="7"/>
   <path d="M-106,-326 L-15,-420 L76,-326Z" fill="${rf}" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/>
   <rect x="110" y="-230" width="110" height="120" fill="${w}" stroke="${OLc}" stroke-width="7"/><path d="M98,-226 L165,-290 L232,-226Z" fill="${rf}" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/>
   <rect x="-210" y="-210" width="100" height="100" fill="${w}" stroke="${OLc}" stroke-width="7"/><path d="M-222,-206 L-160,-262 L-98,-206Z" fill="${rf}" stroke="${OLc}" stroke-width="7" stroke-linejoin="round"/>
   ${[[-40, -280], [10, -280], [-40, -210], [10, -210], [140, -190], [-180, -170], [150, -60], [-150, -60], [0, -60]].map(([a, b]) => `<rect x="${a}" y="${b}" width="22" height="34" rx="11" fill="#5c4033"/>`).join('')}
   <path d="M-15,-420 L-15,-470" stroke="${OLc}" stroke-width="5"/><g transform="translate(-15,-470)">${flag('li', 60, 40)}</g></g>`; }
function bgVaduz(f) { let s = sky('gLv', [[0, '#69b7ff'], [.55, '#d7efff']]) + sunDisc(860, 380, 70, '#fff6c2');
  s += alps(1060, '#8d99c8', '#ffffff', 0) + alps(1160, '#6c7fb8', '#f2f6ff', 1);
  s += `<path d="M-40,1180 Q300,1100 540,1120 Q800,1080 1120,1150 L1120,1960 L-40,1960Z" fill="#5f9e3f" stroke="${OLc}" stroke-width="8"/>`;
  // wooded cliff with castle
  s += `<path d="M90,1150 L150,880 Q300,820 470,860 L530,1150Z" fill="#7b6a58" stroke="${OLc}" stroke-width="7"/><path d="M150,880 Q300,820 470,860 L460,905 Q320,880 160,925Z" fill="#3f7d3a"/>${[0,1,2,3].map(i=>`<path d="M${180+i*80},${960+i%2*60} l30,70" stroke="#5d4c3c" stroke-width="5"/>`).join('')}`;
  s += vaduzCastle(310, 880, .78);
  for (let i = 0; i < 9; i++) s += pine(40 + i * 120 + (i % 2) * 30, 1240 + (i % 3) * 18, .55 + (i % 3) * .08);
  s += chalet(640, 1320, .7) + chalet(900, 1300, .6, '#fff7e0');
  for (let i = 0; i < 3; i++) { const x = ((f * 1.2 + i * 380) % 1300) - 120; s += `<g transform="translate(${n1(x)},${520 + i * 90})"><ellipse rx="80" ry="26" fill="#fff" opacity=".9"/><ellipse cx="40" cy="-14" rx="50" ry="24" fill="#fff" opacity=".9"/></g>`; }
  return s + groundBand(1560, '#4f8a34'); }
function bgVienna(f) { let s = sky('gLw', [[0, '#9ad1ff'], [.6, '#fff1d6']]);
  s += `<path d="M-40,1200 L1120,1200 L1120,1960 L-40,1960Z" fill="#cbb98f"/>`;
  s += `<rect x="60" y="800" width="960" height="400" fill="#f3d47a" stroke="${OLc}" stroke-width="8"/><path d="M40,800 L1040,800 L1000,740 L80,740Z" fill="#6f8f88" stroke="${OLc}" stroke-width="8"/>`;
  s += `<path d="M400,740 L400,640 Q540,540 680,640 L680,740Z" fill="#6f8f88" stroke="${OLc}" stroke-width="8"/><rect x="420" y="740" width="240" height="460" fill="#f6dd92" stroke="${OLc}" stroke-width="7"/>`;
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) if (i < 5 || i > 6) s += `<rect x="${96 + i * 76}" y="${860 + r * 160}" width="40" height="90" rx="20" fill="#fff" stroke="${OLc}" stroke-width="5"/>`;
  s += `<rect x="500" y="1030" width="80" height="170" rx="40" fill="#5d4037" stroke="${OLc}" stroke-width="6"/><g transform="translate(510,600)">${flag('at', 60, 40)}</g><path d="M510,600 V640" stroke="${OLc}" stroke-width="5"/>`;
  s += [130, 950].map(x => `<g transform="translate(${x},1380)"><path d="M0,0 V-120" stroke="#5d4037" stroke-width="14"/><circle cy="-170" r="80" fill="#3f7d3a" stroke="${OLc}" stroke-width="7"/></g>`).join('');
  return s + groundBand(1560, '#b9a57a'); }
function bgRhine(f) { let s = sky('gLr', [[0, '#7cc2ff'], [.55, '#e2f4ff']]);
  s += alps(1080, '#8d99c8', '#fff', 1);
  s += `<path d="M-40,1120 Q540,1060 1120,1120 L1120,1960 L-40,1960Z" fill="#6aa84f" stroke="${OLc}" stroke-width="8"/>`;
  s += `<path d="M480,1110 Q560,1300 470,1500 Q430,1620 520,1960 L640,1960 Q560,1640 600,1500 Q680,1300 560,1110Z" fill="#5fb3e8" stroke="${OLc}" stroke-width="6"/>`;
  for (let i = 0; i < 6; i++) { const y = 1200 + ((f * 4 + i * 130) % 760); s += `<path d="M${540 + Math.sin(y * .01) * 40},${y} q20,-8 40,0" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>`; }
  s += `<g transform="translate(160,1160)">${flag('ch', 90, 90)}</g><g transform="translate(830,1160)">${flag('li', 120, 80)}</g><path d="M205,1160 V1250 M890,1160 V1250" stroke="${OLc}" stroke-width="6"/>`;
  s += pine(80, 1360, .7) + pine(980, 1360, .7) + chalet(300, 1380, .6) + chalet(820, 1400, .6);
  return s; }
function bgModern(f) { let s = sky('gLm', [[0, '#6ec3ff'], [.6, '#e8f7ff']]) + alps(1000, '#97a3d1', '#fff', 0);
  s += `<path d="M-40,1060 Q540,1010 1120,1060 L1120,1960 L-40,1960Z" fill="#78b35a" stroke="${OLc}" stroke-width="8"/>`;
  const bl = [[150, 200, 300, '#dfe7ee'], [380, 180, 380, '#c9d6e3'], [620, 220, 280, '#e8e2d6'], [880, 200, 340, '#d4dde6']];
  for (const [x, w, h, c] of bl) { s += `<rect x="${x - w / 2}" y="${1240 - h}" width="${w}" height="${h}" fill="${c}" stroke="${OLc}" stroke-width="6"/>`; for (let r = 0; r < Math.floor(h / 56); r++) s += `<rect x="${x - w / 2 + 14}" y="${1240 - h + 20 + r * 56}" width="${w - 28}" height="24" fill="#9fd3ff" opacity=".85"/>`; }
  s += `<g transform="translate(380,${1240 - 380 - 46})"><rect x="-70" y="-30" width="140" height="56" rx="10" fill="#141018"/><text y="12" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#ffd166">BANK</text></g>`;
  s += vaduzCastle(900, 760, .32);
  return s + groundBand(1400, '#5f9e3f') + groundBand(1580, '#b9a57a'); }
const LIE_BG = { vaduz: bgVaduz, vienna: bgVienna, rhine: bgRhine, modern: bgModern };
const LIE_INFO = { vaduz: ['🇱🇮', 'Vaduz Castle'], vienna: ['🇦🇹', 'Vienna'], rhine: ['🇨🇭🇱🇮', 'Rhine Valley border'], modern: ['🇱🇮', 'Vaduz today'] };
function lieTag(key) { const [fl, nm] = LIE_INFO[key]; return `<g transform="translate(540,1880)"><rect x="-300" y="-36" width="600" height="72" rx="36" fill="#141018" opacity=".72"/><text y="13" text-anchor="middle" font-family="Inter" font-weight="900" font-size="36" fill="#fff">📍 ${fl} ${nm}</text></g>`; }
function miniSoldier(x, y, sc, f, ph = 0) { const st = Math.sin(f * .3 + ph) * 10;
  return `<g transform="translate(${x},${y}) scale(${sc})"><path d="M-14,-60 L${-14 + st},0 M14,-60 L${14 - st},0" stroke="${OLc}" stroke-width="16" stroke-linecap="round"/><path d="M-14,-60 L${-14 + st},0 M14,-60 L${14 - st},0" stroke="#e8e8e8" stroke-width="9" stroke-linecap="round"/>
   <rect x="-26" y="-150" width="52" height="96" rx="14" fill="#1d3f8f" stroke="${OLc}" stroke-width="6"/><path d="M-22,-146 L22,-62 M22,-146 L-22,-62" stroke="#fff" stroke-width="7"/>
   <path d="M30,-200 L34,-40" stroke="#5d4037" stroke-width="8"/><path d="M32,-210 L32,-196" stroke="#bbb" stroke-width="4"/>
   <circle cy="-178" r="26" fill="${C.skinP}" stroke="${OLc}" stroke-width="6"/><circle cx="-9" cy="-180" r="3.5" fill="${OLc}"/><circle cx="9" cy="-180" r="3.5" fill="${OLc}"/><path d="M-8,-168 Q0,-162 8,-168" stroke="${OLc}" stroke-width="3" fill="none"/>
   <path d="M-22,-196 L-18,-240 L18,-240 L22,-196Z" fill="#141018" stroke="${OLc}" stroke-width="4"/><circle cy="-244" r="7" fill="#ce1126"/></g>`; }
