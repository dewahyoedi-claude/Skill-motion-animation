// Como video: jersey outfit for bule C, photo-head cast, lake/stadium/ladder/UCL-night backdrops.
const COMO_DEFS = `<pattern id="pScarf" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#1e5aa8"/><rect width="20" height="40" fill="#fff"/></pattern>`;
const CB = '#1e5aa8', CB2 = '#164a8c';
{ const _torso = torsoSvg, _shorts = shortsSvg, _leg = legSvg, _foot = footSvg, _arm = armSvg;
  torsoSvg = function (p) { if (p.outfit !== 'jersey') return _torso(p);
    const d = 'M-98,-676 Q-102,-722 -44,-728 L44,-728 Q102,-722 98,-676 L99,-560 Q108,-470 98,-382 L-98,-382 Q-108,-470 -99,-560 Z';
    let s = `<path d="${d}" fill="${CB}" stroke="${C.ol}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"/><path d="${d}" fill="url(#gShade)"/>`;
    s += `<path d="M-40,-728 L0,-680 L40,-728" fill="#fff" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/><path d="M-26,-728 L0,-696 L26,-728" fill="${p.skin === 'T' ? C.skinT : C.skinP}"/>`;
    s += `<path d="M-98,-600 L98,-600" stroke="#fff" stroke-width="8" opacity=".85"/><text x="0" y="-520" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="#fff">COMO</text>`;
    // scarf
    s += `<path d="M-70,-730 Q0,-690 70,-730 L72,-700 Q0,-660 -72,-700Z" fill="url(#pScarf)" stroke="${C.ol}" stroke-width="6"/><path d="M40,-700 L58,-560 L20,-560 L14,-690Z" fill="url(#pScarf)" stroke="${C.ol}" stroke-width="6"/><path d="M22,-560 v20 M32,-560 v20 M42,-560 v20 M52,-560 v20" stroke="#fff" stroke-width="4"/>`;
    return s; };
  shortsSvg = function (p) { if (p.outfit !== 'jersey') return _shorts(p);
    const fill = '#ffffff', t = .5; let o = '', fl = ''; for (const lg of [p.legR, p.legL]) { const m = along(lg.H, lg.K, t); o += seg(lg.H, m, 82 + 2 * LW, C.ol); fl += seg(lg.H, m, 82, fill); }
    const blk = 'M-96,-480 L96,-480 L104,-378 L-104,-378Z';
    return o + `<path d="${blk}" fill="${C.ol}" stroke="${C.ol}" stroke-width="14"/>` + fl + `<path d="${blk}" fill="${fill}"/><path d="M-96,-474 L96,-474" stroke="${CB}" stroke-width="8"/>`; };
  legSvg = function (leg, p, dir) { if (p.outfit !== 'jersey') return _leg(leg, p, dir);
    const sk = p.skin === 'T' ? C.skinT : C.skinP, sd = p.skin === 'T' ? C.shadeT : C.shadeP; const { H: Hp, K, A } = leg;
    let s = seg(Hp, K, 40 + 2 * LW, C.ol) + seg(K, A, 34 + 2 * LW, C.ol) + seg(Hp, K, 40, sk) + seg(K, A, 34, sk) + shadeSeg(K, A, 34, sd);
    const top = along(A, K, .8); s += seg(A, top, 42 + 2 * LW, C.ol) + seg(A, top, 42, CB) + seg(along(A, K, .7), top, 42, '#fff');
    return s + footSvg(A, dir, p); };
  footSvg = function (A, dir, p) { if (p.outfit !== 'jersey') return _foot(A, dir, p);
    const tr = `translate(${n1(A[0])},${n1(A[1] + 34)}) scale(${dir},1)`;
    return `<g transform="${tr}"><path d="M-24,-4 L-22,-40 Q-6,-48 14,-42 Q40,-30 54,-12 Q58,0 48,4 L-18,4 Q-26,4 -24,-4Z" fill="#fff" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/><path d="M-22,-6 L52,-6" stroke="${CB}" stroke-width="8"/><path d="M4,-40 L14,-30 M12,-44 L22,-34" stroke="${CB}" stroke-width="4"/></g>`; };
  armSvg = function (arm, hand, th, p) { if (p.outfit !== 'jersey') return _arm(arm, hand, th, p);
    const { S, E: El } = arm; const m = along(S, El, .55); const base = _arm(arm, hand, th, { ...p, outfit: 'local' });
    return seg(S, m, 60 + 2 * LW, C.ol) + base + seg(S, m, 60, CB) + seg(along(S, El, .45), m, 62, '#fff'); };
}
const BUJ = (o = {}) => ({ ...BASE, outfit: 'jersey', skin: 'T', hair: 'crew', stubble: 1, shades: 'up', ...o });
const bj_ = (o) => { const p = BUJ(o); return charSvg(p, o._f || 0, 'body') + charSvg(p, o._f || 0, 'front', o._props || ''); };
Object.assign(CAST, {
  fab: { skin: ['#bb826b', '#9c6750', '#d39c84'], body: 'slim', hair: 'bald', h: 1, top: { type: 'suit', jacket: '#1b2a4a', shirt: '#ffffff' }, bottom: { type: 'pants', fill: '#1b2a4a' }, sleeve: '#1b2a4a', longSleeve: 1, sandal: '#141018', shoes: 1 },
  henry: { skin: ['#8a4e30', '#6c3a22', '#a5683f'], body: 'slim', hair: 'bald', h: 1.04, top: { type: 'suit', jacket: '#1a1a1a', shirt: '#2b2b2b' }, bottom: { type: 'pants', fill: '#1a1a1a' }, sleeve: '#1a1a1a', longSleeve: 1, sandal: '#141018', shoes: 1 },
  player: { skin: ['#e0ac84', '#c08a62', '#f3c7a0'], body: 'slim', hair: 'short', hairCol: '#2b1a12', h: 1, top: { type: 'tee', fill: CB }, bottom: { type: 'shorts', fill: '#fff' }, sleeve: CB, sandal: '#fff', shoes: 1 },
  player2: { skin: ['#8a5a3a', '#6a4028', '#a87452'], body: 'slim', hair: 'curly', hairCol: '#1a1a1a', h: 1.02, top: { type: 'tee', fill: CB }, bottom: { type: 'shorts', fill: '#fff' }, sleeve: CB, sandal: '#fff', shoes: 1 },
  fan: { skin: ['#f0c6a2', '#d4a07c', '#ffdfc4'], body: 'round', hair: 'momBob', hairCol: '#8a5a2b', h: .92, top: { type: 'tee', fill: CB }, bottom: { type: 'pants', fill: '#2b2d42' }, sleeve: CB, sandal: '#fff', shoes: 1 },
});
Object.assign(FACE, { fab: { ...FB }, henry: { ...FB }, player: { ...FB }, player2: { ...FB, nose: 'broad' }, fan: { ...FBW } });
const COMO_CAST_DEFS = ['fab', 'henry', 'player', 'player2', 'fan'].map(k => { const [a, b, c] = CAST[k].skin; return `<radialGradient id="gS_${k}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`; }).join('');
// photo head (sticker style) drawn over the cartoon head, in person-local coords
function photoHead(k, bob = 0) { const I = k === 'fab' ? {"w": 281, "h": 370, "chin": 367.0, "cx": 140.0, "skin": "#bb826b"} : {"w": 305, "h": 397, "chin": 393.5, "cx": 153.0, "skin": "#8a4e30"}, src = k === 'fab' ? window.FACE_FAB : window.FACE_HENRY, sc = (k === 'fab' ? 300 : 312) / I.chin;
  return `<rect x="-38" y="-800" width="76" height="76" rx="10" fill="${CAST[k].skin[0]}"/><g transform="translate(0,${n1(-748 + bob)}) scale(${sc.toFixed(4)})"><image href="${src}" x="${-I.cx}" y="${-I.chin}" width="${I.w}" height="${I.h}"/></g>`; }
const nameTag = (x, y, t, col = '#141018') => `<g transform="translate(${x},${y})"><rect x="${-t.length * 13 - 22}" y="-30" width="${t.length * 26 + 44}" height="60" rx="30" fill="${col}" stroke="#fff" stroke-width="5"/><text y="12" text-anchor="middle" font-family="Inter" font-weight="900" font-size="38" fill="#fff">${t}</text></g>`;
function star(cx, cy, R, c) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .42 : R; d += (i ? 'L' : 'M') + n1(cx + Math.cos(a) * r) + ',' + n1(cy + Math.sin(a) * r); } return `<path d="${d}Z" fill="${c}"/>`; }
// ---- backdrops
function lakeMtns(y) { return `<path d="M200,${y} Q330,${y - 330} 470,${y - 420} Q540,${y - 450} 610,${y - 420} Q750,${y - 330} 880,${y}Z" fill="#a9c4d4" stroke="${OLc}" stroke-width="6"/><path d="M430,${y - 400} Q540,${y - 455} 650,${y - 400} Q600,${y - 380} 560,${y - 395} Q520,${y - 375} 430,${y - 400}Z" fill="#fff"/><path d="M-40,${y} L-40,${y - 520} Q80,${y - 600} 200,${y - 440} Q300,${y - 300} 420,${y - 120} L460,${y}Z" fill="#3f7d4f" stroke="${OLc}" stroke-width="7"/><path d="M1120,${y} L1120,${y - 560} Q1000,${y - 620} 880,${y - 460} Q780,${y - 300} 640,${y - 110} L600,${y}Z" fill="#356f46" stroke="${OLc}" stroke-width="7"/>`; }
function villa(x, y, sc, wall, roof = '#c4572e') { return `<g transform="translate(${x},${y}) scale(${sc})"><rect x="-70" y="-120" width="140" height="120" fill="${wall}" stroke="${OLc}" stroke-width="6"/><path d="M-82,-118 L0,-160 L82,-118Z" fill="${roof}" stroke="${OLc}" stroke-width="6" stroke-linejoin="round"/>${[-40, 0, 40].map(a => `<rect x="${a - 11}" y="-100" width="22" height="30" fill="#2f5d73"/><rect x="${a - 11}" y="-56" width="22" height="30" fill="#2f5d73"/>`).join('')}</g>`; }
function boat(x, y, sc, col = '#fff') { return `<g transform="translate(${n1(x)},${y}) scale(${sc})"><path d="M-80,0 L80,0 L60,26 L-64,26Z" fill="${col}" stroke="${OLc}" stroke-width="6"/><rect x="-30" y="-30" width="60" height="30" fill="#c8a36a" stroke="${OLc}" stroke-width="5"/><path d="M-110,30 Q-90,20 -70,30 M90,30 Q110,20 130,30" stroke="#fff" stroke-width="5" fill="none"/></g>`; }
function cypressC(x, y, sc) { return `<g transform="translate(${x},${y}) scale(${sc})"><path d="M0,-260 Q30,-180 34,-90 Q36,-30 24,0 L-24,0 Q-36,-30 -34,-90 Q-30,-180 0,-260Z" fill="#245c3a" stroke="#123020" stroke-width="6"/></g>`; }
function bgLake(f) { let s = sky('gCl', [[0, '#8fd3ff'], [.55, '#e6f7ff']]) + sunDisc(820, 420, 70, '#fff6c8');
  s += `<path d="M-40,880 Q300,820 540,860 Q800,820 1120,880 L1120,1000 L-40,1000Z" fill="#9fb9c9"/>` + lakeMtns(1130);
  s += `<rect x="-40" y="1120" width="1160" height="380" fill="#2aa1b3"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${(i * 190 + f * 2) % 1200 - 60},${1180 + (i % 3) * 90} q30,-12 60,0" stroke="#bff0f5" stroke-width="5" fill="none"/>`).join('')}`;
  s += villa(90, 1140, .7, '#f6d77a') + villa(220, 1150, .6, '#f4a6a0') + villa(870, 1145, .65, '#f7e7c6') + villa(990, 1140, .7, '#f6b26b') + cypressC(320, 1150, .5) + cypressC(760, 1150, .45);
  s += boat(200 + (f * 2) % 800, 1300, .9) + boat(900 - (f * 1.5) % 700, 1420, .7, '#ffe6a0');
  return s + `<path d="M-40,1500 Q540,1470 1120,1500 L1120,1960 L-40,1960Z" fill="#d9c4a0" stroke="${OLc}" stroke-width="8"/><path d="M-40,1530 L1120,1530" stroke="#b49a72" stroke-width="6"/>`; }
function bgStadium(f) { let s = sky('gCs', [[0, '#79c7ff'], [.6, '#e8f6ff']]) + lakeMtns(1000);
  s += `<rect x="-40" y="990" width="1160" height="120" fill="#2aa1b3"/>` + boat(250 + (f * 2) % 600, 1050, .6);
  s += `<path d="M-40,1110 L1120,1110 L1120,1300 L-40,1300Z" fill="${CB}" stroke="${OLc}" stroke-width="7"/>${[0, 1, 2, 3].map(r => `<path d="M-40,${1140 + r * 40} L1120,${1140 + r * 40}" stroke="#2f6fc2" stroke-width="10"/>`).join('')}`;
  for (let i = 0; i < 40; i++) s += `<circle cx="${i * 28 + 10}" cy="${1150 + (i % 4) * 38}" r="9" fill="${['#fff', '#ffd166', '#ff6f91', '#9fd3ff'][i % 4]}"/>`;
  s += [60, 1020].map(x => `<path d="M${x},1110 V760" stroke="#6b7280" stroke-width="16"/><rect x="${x - 60}" y="700" width="120" height="70" fill="#e5e7eb" stroke="${OLc}" stroke-width="6"/>${[0, 1, 2].map(i => `<circle cx="${x - 36 + i * 36}" cy="735" r="12" fill="#fff8c4"/>`).join('')}`).join('');
  s += `<path d="M-40,1300 L1120,1300 L1120,1960 L-40,1960Z" fill="#3fa34d"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="-40" y="${1300 + i * 110}" width="1160" height="55" fill="#49b357"/>`).join('')}<path d="M-40,1600 L1120,1600 M540,1300 V1960" stroke="#fff" stroke-width="8" opacity=".85"/><ellipse cx="540" cy="1600" rx="160" ry="70" fill="none" stroke="#fff" stroke-width="8" opacity=".85"/>`;
  return s; }
function bgLadder(f) { let s = sky('gCd', [[0, '#3b2a7a'], [.45, '#5b8fe0'], [.75, '#c9ecff']]);
  for (let i = 0; i < 25; i++) s += `<circle cx="${(i * 233) % 1080}" cy="${60 + (i * 97) % 500}" r="${2 + i % 3}" fill="#fff" opacity=".8"/>`;
  const steps = [['SERIE D', '#9aa5b1'], ['SERIE C', '#8fb0d6'], ['SERIE B', '#5f93d8'], ['SERIE A', CB]];
  steps.forEach(([t, c], i) => { const x = 60 + i * 230, y = 1560 - i * 190; s += `<rect x="${x}" y="${y}" width="${1080 - x + 40}" height="${1960 - y}" fill="${c}" stroke="${OLc}" stroke-width="8"/><text x="${x + 20}" y="${y + 60}" font-family="Inter" font-weight="900" font-size="46" fill="#fff">${t}</text>`; });
  s += `<g transform="translate(930,820)">${star(0, 0, 110, '#ffd400')}<circle r="150" fill="#ffd400" opacity=".18"/></g>`;
  return s; }
function bgUCL(f) { let s = sky('gCu', [[0, '#0b1240'], [.6, '#26307a'], [1, '#3a2a7a']]);
  for (let i = 0; i < 40; i++) s += star((i * 197) % 1080, 60 + (i * 89) % 700, 4 + (i % 4) * 2 + Math.sin(f * .2 + i) * 1.5, '#fff');
  s += `<path d="M-40,1200 Q540,980 1120,1200 L1120,1500 L-40,1500Z" fill="#141a3d" stroke="#000" stroke-width="6"/>`;
  for (let i = 0; i < 60; i++) s += `<circle cx="${i * 19}" cy="${1150 + Math.abs(i - 30) * 3 + (i % 3) * 20}" r="5" fill="${['#fff', '#7fb7ff', '#ffd166'][i % 3]}" opacity="${n1(.5 + .5 * Math.sin(f * .3 + i))}"/>`;
  s += [120, 960].map(x => `<path d="M${x},1200 V820" stroke="#4b5563" stroke-width="14"/><rect x="${x - 60}" y="770" width="120" height="60" fill="#e5e7eb"/><path d="M${x - 60},830 L${x - 260},1500 L${x + 260},1500 L${x + 60},830Z" fill="#fff" opacity=".06"/>`).join('');
  for (const [x, y, c, t0] of [[230, 520, '#ffd166', 0], [850, 440, '#ff6f91', 20], [560, 360, '#7fd1ff', 40]]) { const t = ((f + t0) % 60) / 60; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; s += `<circle cx="${n1(x + Math.cos(a) * 140 * t)}" cy="${n1(y + Math.sin(a) * 140 * t + 40 * t * t)}" r="${n1(8 * (1 - t) + 2)}" fill="${c}" opacity="${n1(1 - t)}"/>`; } }
  return s + `<path d="M-40,1500 L1120,1500 L1120,1960 L-40,1960Z" fill="#2f8a3d"/>${[0, 1, 2, 3].map(i => `<rect x="-40" y="${1500 + i * 120}" width="1160" height="60" fill="#37994a"/>`).join('')}`; }
const COMO_BG = { lake: bgLake, stadium: bgStadium, ladder: bgLadder, ucl: bgUCL };
const COMO_INFO = { lake: ['🇮🇹', 'Lake Como'], stadium: ['🇮🇹', 'Stadio Sinigaglia, Como'], ladder: ['🇮🇹', 'Italian football pyramid'], ucl: ['⭐', 'Champions League night'] };
function comoTag(key) { const [fl, nm] = COMO_INFO[key]; return `<g transform="translate(540,1880)"><rect x="-320" y="-36" width="640" height="72" rx="36" fill="#141018" opacity=".72"/><text y="13" text-anchor="middle" font-family="Inter" font-weight="900" font-size="36" fill="#fff">📍 ${fl} ${nm}</text></g>`; }
