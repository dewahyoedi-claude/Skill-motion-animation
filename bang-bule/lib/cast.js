// Part 2 supporting cast — generalized person drawing built on engine.js primitives (seg, handSvg, eyeSvg, mouthSvg, shadeSeg).
const HAIR = '#1f1a1a', HAIR_HI = '#4d4545';
const CAST = {
  budi: { name: 'Pak Budi', role: 'Stranger who helps · warung kopi regular', skin: ['#c8895d', '#a8693f', '#e0a578'], body: 'round', hair: 'peci', mustache: 1, lines: 1,
    top: { type: 'shirt', fill: 'url(#pKotak)' }, bottom: { type: 'sarung', fill: 'url(#pSarung)' }, sandal: '#3a3a3a', sleeve: 'url(#pKotak)', h: .96 },
  adit: { name: 'Mas Adit', role: 'Young stranger who helps', skin: ['#b97a50', '#946038', '#d49468'], body: 'slim', hair: 'capBack', cap: '#2b59c3',
    top: { type: 'tee', fill: '#e63946' }, bottom: { type: 'pants', fill: '#3b5b8c' }, sandal: '#f4f4f4', shoes: 1, sleeve: '#e63946', h: 1.0 },
  jali: { name: 'Bang Jali', role: 'Ojek driver who helps', skin: ['#a96d46', '#87522f', '#c88a60'], body: 'slim', hair: 'helmet', helmet: '#00a651',
    top: { type: 'jacket', fill: '#00a651' }, bottom: { type: 'pants', fill: '#2d2d3a' }, sandal: '#2b2d42', shoes: 1, sleeve: '#00a651', longSleeve: 1, reflect: 1, h: .98 },
  siti: { name: 'Bu Siti', role: 'The neighbor · "Ayo makan!"', skin: ['#c98d61', '#a86c42', '#e2a97c'], body: 'round', hair: 'hijab', hijab: '#f28fad', blushK: .5,
    top: { type: 'daster', fill: 'url(#pDaster)' }, sandal: '#9b5de5', sleeve: 'url(#pDaster)', h: .9 },
  darto: { name: 'Pak Darto', role: 'Night-market sate vendor', skin: ['#9e6440', '#7c4a2b', '#bd8159'], body: 'round', hair: 'headband', mustache: 0,
    top: { type: 'apron', fill: '#f2efe6', apron: '#2a9d8f' }, bottom: { type: 'pants', fill: '#5a5a66' }, sandal: '#3a3a3a', sleeve: '#f2efe6', h: .97 },
  raka: { name: 'Raka', role: 'Neighbor kid (SD uniform)', skin: ['#c08156', '#9c6139', '#dba175'], body: 'slim', hair: 'spiky', kid: 1, blushK: .4,
    top: { type: 'tee', fill: '#ffffff', collar: 1 }, bottom: { type: 'shorts', fill: '#d62828' }, sandal: '#111', shoes: 1, socks: 1, sleeve: '#ffffff', h: .62 },
  dinda: { name: 'Dinda', role: 'Neighbor kid', skin: ['#c58a5d', '#a26a40', '#e0a87c'], body: 'slim', hair: 'pigtails', kid: 1, blushK: .5,
    top: { type: 'kiddress', fill: '#ffd23f' }, sandal: '#ff5c8a', sleeve: '#ffd23f', h: .6 },

  mom: { name: 'Mom', role: 'Visiting from Europe', skin: ['#f5c4a6', '#d98f72', '#ffe3d0'], body: 'slim', hair: 'momBob', glasses: 1, blushK: .7,
    top: { type: 'cardigan', fill: '#fdfbf6', cardigan: '#b39ddb' }, bottom: { type: 'skirt', fill: '#2a9d8f' }, sandal: '#7b4fd6', shoes: 1, sleeve: '#b39ddb', longSleeve: 1, h: .92 },
  momCoat: { name: 'Mom', role: 'Arrival (winter coat)', skin: ['#f5c4a6', '#d98f72', '#ffe3d0'], body: 'slim', hair: 'momBob', glasses: 1, blushK: .4,
    top: { type: 'coat', fill: '#8d6e63' }, sandal: '#4e342e', shoes: 1, sleeve: '#8d6e63', longSleeve: 1, h: .92 },
  momBatik: { name: 'Mom', role: 'Week two (batik)', skin: ['#f2b896', '#cf8466', '#ffdcc6'], body: 'slim', hair: 'momBob', glasses: 1, blushK: .5,
    top: { type: 'daster', fill: 'url(#pBatik)' }, sandal: '#7a4a24', sleeve: 'url(#pBatik)', h: .92 },
};
const CAST_DEFS = `
 <pattern id="pKotak" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#3d7ea6"/><rect width="28" height="56" fill="#2f6690" opacity=".8"/><rect width="56" height="28" fill="#2f6690" opacity=".6"/><path d="M0,14 H56 M14,0 V56" stroke="#9cc9e6" stroke-width="3" opacity=".7"/></pattern>
 <pattern id="pSarung" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="#2f7d4f"/><rect width="35" height="70" fill="#1f5e3a"/><rect width="70" height="35" fill="#1f5e3a" opacity=".7"/><path d="M0,52 H70 M52,0 V70" stroke="#e9c46a" stroke-width="4"/></pattern>
 <pattern id="pDaster" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#7b4fd6"/>${[[22, 24], [68, 66]].map(([x, y]) => `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map(a => `<circle r="8" cx="${n1(9 * Math.cos(a * Math.PI / 180))}" cy="${n1(9 * Math.sin(a * Math.PI / 180))}" fill="#ffd6e7"/>`).join('')}<circle r="4" fill="#ffd23f"/></g>`).join('')}<circle cx="66" cy="20" r="4" fill="#c8b6ff"/><circle cx="20" cy="70" r="4" fill="#c8b6ff"/></pattern>
 ${Object.entries(CAST).map(([k, c]) => `<radialGradient id="gS_${k}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${c.skin[2]}"/><stop offset=".55" stop-color="${c.skin[0]}"/><stop offset="1" stop-color="${c.skin[1]}"/></radialGradient>`).join('')}`;

function personArm(arm, hand, th, c, k) {
  const sk = c.skin[0], sd = c.skin[1], { S, E: El, W: Wr } = arm, w1 = c.kid ? 30 : 34, w2 = c.kid ? 26 : 29;
  let s = seg(S, El, w1 + 2 * LW, C.ol) + seg(El, Wr, w2 + 2 * LW, C.ol);
  const m = along(S, El, .5);
  if (c.longSleeve) s += seg(S, El, 50 + 2 * LW, C.ol) + seg(El, along(El, Wr, .85), 44 + 2 * LW, C.ol);
  else if (c.sleeve) s += seg(S, m, 58 + 2 * LW, C.ol);
  s += seg(S, El, w1, sk) + seg(El, Wr, w2, sk) + shadeSeg(S, El, w1, sd) + shadeSeg(El, Wr, w2, sd);
  s += handSvg(Wr, El, hand, th, sk, sd);
  if (c.longSleeve) { const w = along(El, Wr, .85); s += seg(S, El, 50, c.sleeve) + seg(El, w, 44, c.sleeve) + (c.reflect ? seg(along(El, w, .55), along(El, w, .75), 44, '#e8e8e8') : ''); }
  else if (c.sleeve) s += seg(S, m, 58, c.sleeve);
  return s;
}
function personFoot(A, dir, c) {
  const tr = `translate(${n1(A[0])},${n1(A[1] + 34)}) scale(${dir},1)`;
  if (c.shoes) return `<g transform="${tr}"><path d="M-22,-6 L-22,-38 Q-8,-50 12,-42 Q36,-30 50,-14 Q54,-2 46,0 L-16,0 Q-24,0 -22,-6Z" fill="${c.sandal}" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/><path d="M-20,-9 L50,-9" stroke="${c.sandal === '#f4f4f4' ? '#c9ced6' : '#555'}" stroke-width="6"/></g>`;
  return `<g transform="${tr}"><ellipse cx="14" cy="-4" rx="38" ry="9" fill="#2b2d42" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/><path d="M-18,-8 Q-20,-36 0,-38 Q24,-32 42,-12 Q46,-6 40,-7 Z" fill="${c.skin[0]}" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/><path d="M-12,-26 Q6,-16 24,-16" stroke="${C.ol}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-12,-26 Q6,-16 24,-16" stroke="${c.sandal}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}
function personLeg(leg, c, dir) {
  const { H: Hp, K, A } = leg, sk = c.skin[0], sd = c.skin[1]; let s = '';
  const b = c.bottom || {};
  if (b.type === 'pants') s += seg(Hp, K, 60 + 2 * LW, C.ol) + seg(K, A, 54 + 2 * LW, C.ol) + seg(Hp, K, 60, b.fill) + seg(K, A, 54, b.fill) + shadeSeg(K, A, 54, '#000');
  else {
    const w1 = c.kid ? 36 : 40, w2 = c.kid ? 31 : 34;
    s += seg(Hp, K, w1 + 2 * LW, C.ol) + seg(K, A, w2 + 2 * LW, C.ol) + seg(Hp, K, w1, sk) + seg(K, A, w2, sk) + shadeSeg(K, A, w2, sd);
    if (c.socks) { const m = along(A, K, .3); s += seg(A, m, 36 + 2 * LW, C.ol) + seg(A, m, 36, '#fff'); }
    if (b.type === 'shorts') { const m = along(Hp, K, .62); s += seg(Hp, m, 74 + 2 * LW, C.ol) + seg(Hp, m, 74, b.fill); }
  }
  return s + personFoot(A, dir, c);
}
const TORSO = {
  slim: 'M-90,-676 Q-94,-718 -42,-722 L42,-722 Q94,-718 90,-676 L91,-560 Q98,-470 88,-396 L-88,-396 Q-98,-470 -91,-560 Z',
  round: 'M-94,-676 Q-98,-720 -44,-724 L44,-724 Q98,-720 94,-676 L98,-560 Q132,-470 106,-388 L-106,-388 Q-132,-470 -98,-560 Z',
};
function personBody(c) {
  const ol = `stroke="${C.ol}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"`, t = c.top, sk = c.skin[0];
  let s = '';
  if (c.bottom && c.bottom.type === 'sarung') s += `<path d="M-104,-470 L104,-470 Q118,-250 112,-60 L-112,-60 Q-118,-250 -104,-470Z" fill="${c.bottom.fill}" ${ol}/><path d="M-104,-470 L104,-470 Q118,-250 112,-60 L-112,-60 Q-118,-250 -104,-470Z" fill="url(#gShade)"/><path d="M-20,-460 Q-30,-300 -24,-70" stroke="#14452a" stroke-width="5" fill="none"/>`;
  if (c.bottom && (c.bottom.type === 'pants' || c.bottom.type === 'shorts')) s += `<path d="M-96,-472 L96,-472 L104,-376 L-104,-376Z" fill="${c.bottom.fill}" stroke="${C.ol}" stroke-width="14" paint-order="stroke"/>`;
  if (t.type === 'daster') {
    const d = 'M-92,-680 Q-96,-722 -42,-726 L42,-726 Q96,-722 92,-680 L106,-500 Q134,-260 146,-70 L-146,-70 Q-134,-260 -106,-500 Z';
    return s + `<path d="${d}" fill="${t.fill}" ${ol}/><path d="${d}" fill="url(#gShade)"/><path d="M-110,-430 Q0,-410 110,-430" stroke="#5a36a8" stroke-width="6" fill="none"/><path d="M-140,-90 Q0,-70 140,-90" stroke="#ffd6e7" stroke-width="8" fill="none"/>`;
  }
  if (t.type === 'coat') {
    const d = 'M-92,-680 Q-96,-724 -42,-728 L42,-728 Q96,-724 92,-680 L100,-520 Q114,-380 120,-250 L-120,-250 Q-114,-380 -100,-520 Z';
    return s + `<path d="${d}" fill="${t.fill}" ${ol}/><path d="${d}" fill="url(#gShade)"/><path d="M-40,-728 L0,-660 L40,-728 L60,-700 L0,-610 L-60,-700Z" fill="#6d4c41" stroke="${C.ol}" stroke-width="5" stroke-linejoin="round"/><path d="M0,-620 L0,-250" stroke="${C.ol}" stroke-width="5"/><path d="M-108,-450 L108,-450" stroke="#5d4037" stroke-width="18"/><rect x="-16" y="-462" width="32" height="24" fill="none" stroke="#e9c46a" stroke-width="5"/>${[-580, -520, -380, -320].map(y => `<circle cx="-24" cy="${y}" r="6" fill="#3e2723"/>`).join('')}`;
  }
  if (c.bottom && c.bottom.type === 'skirt') s += `<path d="M-92,-472 L92,-472 Q120,-320 132,-170 L-132,-170 Q-120,-320 -92,-472Z" fill="${c.bottom.fill}" ${ol}/><path d="M-92,-472 L92,-472 Q120,-320 132,-170 L-132,-170 Q-120,-320 -92,-472Z" fill="url(#gShade)"/><path d="M-40,-460 Q-50,-320 -60,-176 M40,-460 Q50,-320 60,-176" stroke="#1f7a70" stroke-width="5" fill="none"/>`;
  if (t.type === 'suit') {
    const d = TORSO[c.body];
    return s + `<path d="${d}" fill="${t.shirt || '#fdfbf6'}" ${ol}/><path d="M-90,-676 Q-94,-718 -42,-722 L-30,-722 L-6,-560 L-20,-396 L-88,-396 Q-98,-470 -91,-560Z M90,-676 Q94,-718 42,-722 L30,-722 L6,-560 L20,-396 L88,-396 Q98,-470 91,-560Z" fill="${t.jacket}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/><path d="${d}" fill="url(#gShade)"/>` + (t.bow ? `<path d="M-24,-712 L0,-700 L-24,-688Z M24,-712 L0,-700 L24,-688Z" fill="${t.tie}" stroke="${C.ol}" stroke-width="4"/>` : t.tie ? `<path d="M-10,-718 L10,-718 L14,-600 L0,-584 L-14,-600Z" fill="${t.tie}" stroke="${C.ol}" stroke-width="4" stroke-linejoin="round"/>` : '') + `<path d="M-30,-724 L0,-700 L30,-724" fill="none" stroke="${C.ol}" stroke-width="4"/>`;
  }
  if (t.type === 'cardigan') {
    const d = TORSO.slim;
    return s + `<path d="${d}" fill="${t.fill}" ${ol}/><path d="M-30,-724 Q0,-694 30,-724" fill="${c.skin[0]}" stroke="${C.ol}" stroke-width="5"/><path d="M-90,-676 Q-94,-718 -42,-722 L-28,-722 L-26,-396 L-88,-396 Q-98,-470 -91,-560Z M90,-676 Q94,-718 42,-722 L28,-722 L26,-396 L88,-396 Q98,-470 91,-560Z" fill="${t.cardigan}" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/><path d="${d}" fill="url(#gShade)"/>${[-640, -560, -480].map(y => `<circle cx="34" cy="${y}" r="6" fill="#fff" stroke="${C.ol}" stroke-width="2"/>`).join('')}<path d="M-14,-700 Q0,-660 14,-700" stroke="#e9c46a" stroke-width="4" fill="none"/><circle cx="0" cy="-664" r="7" fill="#e9c46a" stroke="${C.ol}" stroke-width="2"/>`;
  }
  if (t.type === 'kiddress') {
    const d = 'M-86,-680 Q-90,-720 -40,-724 L40,-724 Q90,-720 86,-680 L92,-520 Q130,-360 140,-250 L-140,-250 Q-130,-360 -92,-520 Z';
    return s + `<path d="${d}" fill="${t.fill}" ${ol}/><path d="${d}" fill="url(#gShade)"/><path d="M-30,-724 Q0,-690 30,-724" fill="#fff" stroke="${C.ol}" stroke-width="5"/>${[-200, -120, -40, 40, 120].map(x => `<circle cx="${x}" cy="-280" r="0"/>`).join('')}<path d="M-136,-268 Q0,-248 136,-268" stroke="#fff" stroke-width="10" fill="none"/><path d="M-96,-520 L96,-520" stroke="#ff9f1c" stroke-width="10"/>`;
  }
  const d = TORSO[c.body];
  if (t.type === 'apron') {
    s += `<path d="${d}" fill="${t.fill}" ${ol}/><path d="${d}" fill="url(#gShade)"/>`;
    s += `<path d="M-60,-690 L-60,-640 Q-90,-500 -96,-392 L96,-392 Q90,-500 60,-640 L60,-690 Z" fill="${t.apron}" stroke="${C.ol}" stroke-width="5" stroke-linejoin="round"/><path d="M-60,-690 Q-40,-730 -30,-724 M60,-690 Q40,-730 30,-724" stroke="${t.apron}" stroke-width="10" fill="none"/><rect x="-40" y="-560" width="80" height="50" rx="8" fill="#21867a" stroke="${C.ol}" stroke-width="4"/>`;
    s += `<path d="M-96,-704 Q-60,-740 -20,-722 L-30,-640 Q-70,-650 -100,-640Z" fill="#fff" stroke="${C.ol}" stroke-width="5"/><path d="M-90,-690 L-40,-690 M-92,-672 L-36,-672" stroke="#e63946" stroke-width="5"/>`;
    return s;
  }
  s += `<path d="${d}" fill="${t.fill}" ${ol}/><path d="${d}" fill="url(#gShade)"/>`;
  if (t.type === 'tee') s += `<path d="M-32,-722 Q0,-690 32,-722" fill="${sk}" stroke="${C.ol}" stroke-width="5"/>` + (t.collar ? `<path d="M-40,-724 L-4,-690 L-30,-676Z M40,-724 L4,-690 L30,-676Z" fill="#fff" stroke="${C.ol}" stroke-width="5" stroke-linejoin="round"/><path d="M0,-690 L0,-400" stroke="#d0d4da" stroke-width="4"/><path d="M-70,-640 L-40,-640" stroke="#d62828" stroke-width="10"/>` : `<path d="M-50,-600 L50,-600" stroke="#fff" stroke-width="10" opacity=".85"/>`);
  if (t.type === 'shirt') s += `<path d="M-34,-726 L0,-680 L34,-726" fill="${sk}" stroke="${C.ol}" stroke-width="5"/><path d="M-46,-728 L-2,-676 L-30,-662 Z M46,-728 L2,-676 L30,-662 Z" fill="#2f6690" stroke="${C.ol}" stroke-width="5" stroke-linejoin="round"/><path d="M0,-674 L0,-392" stroke="#1d4766" stroke-width="5"/><rect x="-72" y="-630" width="40" height="34" rx="4" fill="none" stroke="#1d4766" stroke-width="4"/>`;
  if (t.type === 'jacket') s += `<path d="M-40,-728 L-10,-700 L0,-724 L10,-700 L40,-728 L40,-748 L-40,-748Z" fill="#008a43" stroke="${C.ol}" stroke-width="5"/><path d="M0,-700 L0,-392" stroke="${C.ol}" stroke-width="6"/><path d="M-90,-520 L90,-520" stroke="#e8e8e8" stroke-width="16"/><path d="M-90,-520 L90,-520" stroke="#bfc3c9" stroke-width="4"/><g transform="translate(-52,-628)"><rect x="-34" y="-20" width="68" height="40" rx="10" fill="#fff" stroke="${C.ol}" stroke-width="4"/><text y="8" text-anchor="middle" font-family="Inter" font-weight="900" font-size="22" fill="#00a651">OJEK</text></g><path d="M-90,-430 L90,-430" stroke="#006b33" stroke-width="10"/>`;
  return s;
}
const FACE = {
  mom: { hw: 68, d: 'M-68,-880 Q-70,-962 0,-964 Q70,-962 68,-880 L65,-816 Q56,-762 0,-756 Q-56,-762 -65,-816 Z', eye: 1.0, gap: 29, ey: -858, lid: .05, nose: 'small', brow: 'arched', bw: .85, mdy: 0, lashes: 1, iris: '#3b8ed8', blondeBrow: 1, wrinkles2: 1 },
  // hw: half-width of the head; shape path; eye scale/gap/height; nose; brow; extras
  budi:  { hw: 64, d: 'M-64,-884 Q-66,-970 0,-972 Q66,-970 64,-884 L62,-808 Q54,-746 0,-740 Q-54,-746 -62,-808 Z', eye: .88, gap: 27, ey: -862, lid: .32, nose: 'long', brow: 'bushy', bw: 1.1, mdy: 4, wrinkles: 1 },
  adit:  { hw: 66, d: 'M-66,-880 Q-68,-964 0,-966 Q68,-964 66,-880 L62,-818 Q50,-760 0,-748 Q-50,-760 -62,-818 Z', eye: 1.1, gap: 28, ey: -858, lid: 0, nose: 'small', brow: 'arched', bw: .95, mdy: 0, dimple: 1 },
  jali:  { hw: 75, d: 'M-75,-880 Q-77,-964 0,-966 Q77,-964 75,-880 L75,-806 Q73,-764 42,-756 L-42,-756 Q-73,-764 -75,-806 Z', eye: .82, gap: 31, ey: -858, lid: .22, nose: 'broad', brow: 'thick', bw: 1.15, mdy: 2, stubble: 1 },
  siti:  { hw: 70, d: 'M-70,-876 Q-72,-952 0,-954 Q72,-952 70,-876 L69,-826 Q64,-766 0,-760 Q-64,-766 -69,-826 Z', eye: 1.0, gap: 28, ey: -856, lid: .08, nose: 'button', brow: 'thin', bw: .9, mdy: 0, lashes: 1, cheeks: 1 },
  darto: { hw: 80, d: 'M-80,-874 Q-82,-958 0,-960 Q82,-958 80,-874 L80,-822 Q76,-760 0,-754 Q-76,-760 -80,-822 Z', eye: .9, gap: 32, ey: -860, lid: .12, nose: 'broad', brow: 'bushy', bw: 1.2, mdy: 3, chin2: 1 },
  raka:  { hw: 76, d: 'M-76,-876 Q-78,-960 0,-962 Q78,-960 76,-876 L74,-834 Q68,-770 0,-764 Q-68,-770 -74,-834 Z', eye: 1.22, gap: 29, ey: -852, lid: 0, nose: 'button', brow: 'thin', bw: .9, mdy: -2, cheeks: 1, freckle: 0 },
  dinda: { hw: 74, d: 'M-74,-876 Q-76,-960 0,-962 Q76,-960 74,-876 L72,-832 Q66,-772 0,-766 Q-66,-772 -72,-832 Z', eye: 1.26, gap: 28, ey: -852, lid: 0, nose: 'button', brow: 'thin', bw: .85, mdy: -2, lashes: 1, cheeks: 1 },
};
FACE.momCoat = FACE.mom; FACE.momBatik = FACE.mom;
const NOSE = {
  small: 'M-2,-850 Q6,-834 13,-826 Q14,-814 0,-814 Q-10,-814 -13,-820',
  long: 'M-3,-868 Q4,-842 14,-826 Q16,-812 0,-811 Q-11,-811 -14,-818',
  broad: 'M-6,-848 Q-4,-834 -17,-826 Q-18,-812 -4,-813 Q0,-810 4,-813 Q18,-812 17,-826 Q4,-834 6,-848',
  button: 'M-3,-838 Q9,-834 10,-824 Q8,-815 -2,-816',
};
const BROW = {
  thin: 'M-18,3 Q0,-9 18,1 Q0,-4 -18,3Z',
  arched: 'M-19,5 Q-6,-14 19,1 Q-6,-6 -19,5Z',
  thick: 'M-20,6 Q0,-12 20,4 L20,-2 Q0,-18 -20,0Z',
  bushy: 'M-22,7 Q-12,-14 0,-11 Q12,-14 22,5 Q10,-4 0,-3 Q-10,-4 -22,7Z',
};
function personHead(c, k, e) {
  const F = FACE[k], sk = `url(#gS_${k})`, skf = c.skin[0], sd = c.skin[1], wk = F.hw / 70;
  let s = '';
  const hijab = c.hair === 'hijab';
  if (hijab) { const hp = 'M-110,-860 Q-114,-1004 0,-1008 Q114,-1004 110,-860 Q116,-740 152,-650 Q0,-610 -152,-650 Q-116,-740 -110,-860Z'; s += `<path d="${hp}" fill="${c.hijab}" stroke="${C.ol}" stroke-width="14" paint-order="stroke"/><path d="${hp}" fill="url(#gShade)"/>`; }
  if (c.hair === 'momBob') s += `<path d="M-90,-880 Q-100,-996 0,-1000 Q100,-996 90,-880 Q98,-800 84,-750 Q60,-744 64,-800 L-64,-800 Q-60,-744 -84,-750 Q-98,-800 -90,-880Z" fill="${c.hairCol || 'url(#gHair)'}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/>`;
  if (c.hair === 'pigtails') for (const d of [-1, 1]) s += `<circle cx="${n1(d * (F.hw + 24))}" cy="-884" r="36" fill="${HAIR}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><circle cx="${n1(d * (F.hw + 2))}" cy="-900" r="10" fill="#ff5c8a" stroke="${C.ol}" stroke-width="4"/>`;
  if (!hijab) for (const d of [-1, 1]) s += `<ellipse cx="${n1(d * (F.hw + 1))}" cy="-848" rx="13" ry="${k === 'budi' ? 24 : 21}" fill="${skf}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M${n1(d * (F.hw - 1))},-858 Q${n1(d * (F.hw + 6))},-848 ${n1(d * (F.hw - 1))},-836" stroke="${sd}" stroke-width="4" fill="none"/>`;
  s += `<path d="${F.d}" fill="${sk}" stroke="${C.ol}" stroke-width="${hijab ? 8 : 14}" paint-order="stroke"/><path d="${F.d}" fill="url(#gShade)"/>`;
  if (F.stubble) s += `<path d="M-74,-830 Q-72,-766 -42,-760 L42,-760 Q72,-766 74,-830 Q52,-800 28,-798 Q0,-810 -28,-798 Q-52,-800 -74,-830Z" fill="#3a2414" opacity=".28"/>`;
  if (F.chin2) s += `<path d="M-30,-764 Q0,-748 30,-764" stroke="${sd}" stroke-width="4" fill="none"/>`;
  if (hijab) s += `<g transform="scale(${wk},1)"><path d="M-72,-874 Q-68,-918 0,-922 Q68,-918 72,-874 L84,-874 Q86,-990 0,-996 Q-86,-990 -84,-874Z" fill="${c.hijab}"/><path d="M-70,-880 Q-66,-918 0,-922 Q66,-918 70,-880" stroke="#d9668a" stroke-width="5" fill="none"/><path d="M-69,-826 Q-64,-766 0,-760 Q64,-766 69,-826" stroke="${c.hijab}" stroke-width="12" fill="none"/></g>`;
  // hair & headwear, scaled to the head width
  const cap = `M-75,-868 Q-86,-952 -18,-972 Q46,-986 76,-940 Q86,-908 75,-866 Q68,-902 44,-916 Q4,-930 -36,-912 Q-60,-900 -75,-868Z`;
  let h = '';
  if (['peci', 'capBack', 'headband', 'spiky', 'pigtails'].includes(c.hair)) h += `<path d="${cap}" fill="${HAIR}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-30,-950 Q10,-962 50,-938" stroke="${HAIR_HI}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (c.hair === 'peci' && F.wrinkles) h += `<path d="M-75,-868 Q-70,-900 -56,-912 L-60,-880 Z M75,-866 Q70,-900 56,-912 L60,-880 Z" fill="#8f8a88"/>`;
  if (c.hair === 'momBob') h += `<path d="M-74,-868 Q-84,-962 -6,-976 Q70,-974 80,-890 Q74,-850 70,-836 Q64,-900 30,-924 Q20,-896 -10,-900 Q-40,-920 -60,-900 Q-70,-884 -74,-868Z" fill="${c.hairCol || 'url(#gHair)'}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-36,-948 Q4,-962 46,-944" stroke="#fff2b0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M30,-920 Q50,-890 52,-860" stroke="#d6a43c" stroke-width="5" fill="none"/>`;
  if (c.hair === 'short') h += `<path d="${cap}" fill="${c.hairCol || HAIR}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-30,-950 Q10,-962 50,-938" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (c.hair === 'bald') h += `<path d="M-75,-860 Q-80,-900 -66,-918 Q-58,-890 -60,-860Z M75,-860 Q80,-900 66,-918 Q58,-890 60,-860Z" fill="${c.hairCol || HAIR}" stroke="${C.ol}" stroke-width="8" paint-order="stroke"/><path d="M-30,-946 Q0,-958 30,-946" stroke="#fff" stroke-opacity=".5" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (c.hair === 'topknot') h += `<path d="${cap}" fill="${HAIR}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><rect x="-26" y="-1030" width="52" height="64" rx="10" fill="#141018" stroke="${C.ol}" stroke-width="8"/><path d="M-50,-990 L50,-990" stroke="#141018" stroke-width="10"/>`;
  if (c.hair === 'curly') { h += `<path d="${cap}" fill="${c.hairCol || HAIR}"/>`; for (const [x, y, r] of [[-64, -900, 20], [-58, -936, 24], [-34, -962, 26], [0, -972, 27], [34, -962, 26], [58, -936, 24], [64, -900, 20], [-20, -944, 22], [20, -944, 22]]) h += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.hairCol || HAIR}" stroke="${C.ol}" stroke-width="6" paint-order="stroke"/>`; h += `<path d="M-40,-960 q8,-8 16,0 M10,-966 q8,-8 16,0" stroke="#fff" stroke-opacity=".25" stroke-width="4" fill="none"/>`; }
  if (c.hair === 'turban') h += `<path d="M-82,-892 Q-94,-1016 0,-1024 Q94,-1016 82,-892 Q40,-924 0,-920 Q-40,-924 -82,-892Z" fill="${c.turbanCol || '#fbf7ee'}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-80,-910 Q0,-960 80,-910 M-74,-950 Q0,-990 74,-950 M-50,-992 Q0,-1010 50,-992" stroke="${c.turbanLine || '#c9b88f'}" stroke-width="7" fill="none"/>${c.turbanTail ? `<path d="M70,-920 Q110,-880 96,-800 Q80,-840 66,-880Z" fill="${c.turbanCol}" stroke="${C.ol}" stroke-width="6"/>` : ''}`;
  if (c.hair === 'spiky') h += `<path d="M-60,-940 L-50,-992 L-26,-958 L-10,-1004 L10,-962 L34,-1000 L42,-956 L66,-986 L70,-930" fill="${HAIR}" stroke="${C.ol}" stroke-width="7" stroke-linejoin="round"/>`;
  if (c.hair === 'pigtails') h += `<path d="M-70,-896 Q-50,-940 -10,-930 Q-20,-900 -4,-890 Q10,-930 50,-926 Q70,-916 72,-890 Q74,-950 0,-972 Q-74,-950 -70,-896Z" fill="${HAIR}" stroke="${C.ol}" stroke-width="6"/>`;
  if (c.hair === 'peci') h += `<path d="M-70,-930 L-64,-1006 Q0,-1020 64,-1006 L70,-930 Q0,-944 -70,-930Z" fill="#1b1b1b" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-56,-996 Q0,-1006 56,-996" stroke="#3a3a3a" stroke-width="6" fill="none"/>`;
  if (c.hair === 'capBack') h += `<path d="M-78,-900 Q-82,-1000 0,-1004 Q82,-1000 78,-900 Q0,-920 -78,-900Z" fill="${c.cap}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-22,-906 Q0,-946 22,-906Z" fill="${HAIR}" stroke="${C.ol}" stroke-width="5"/><path d="M-26,-904 L26,-904" stroke="#1d3f8f" stroke-width="7"/><circle cx="0" cy="-998" r="7" fill="#1d3f8f"/>`;
  if (c.hair === 'helmet') h += `<path d="M-90,-880 Q-96,-1018 0,-1022 Q96,-1018 90,-880 Q0,-902 -90,-880Z" fill="${c.helmet}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-90,-880 Q-96,-1018 0,-1022 Q96,-1018 90,-880 Q0,-902 -90,-880Z" fill="url(#gShade)"/><path d="M-84,-900 Q0,-924 84,-900 L80,-930 Q0,-950 -80,-930Z" fill="#2b2d42" opacity=".85"/><path d="M-50,-990 Q0,-1006 50,-990" stroke="#fff" stroke-width="7" opacity=".6" fill="none" stroke-linecap="round"/><path d="M-76,-880 L-66,-790 M76,-880 L66,-790" stroke="#222" stroke-width="5"/>`;
  if (c.hair === 'headband') h += `<path d="M-76,-912 Q0,-940 76,-912 L76,-884 Q0,-912 -76,-884Z" fill="#fafafa" stroke="${C.ol}" stroke-width="5"/><path d="M70,-900 Q100,-880 96,-850 M70,-896 Q92,-900 104,-878" stroke="#fafafa" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  s += `<g transform="scale(${wk.toFixed(3)},1)">${h}</g>`;
  // brows
  for (const [i, d] of [[0, -1], [1, 1]]) { const [lift, ang] = e.brow[i]; s += `<g transform="translate(${d * F.gap},${n1(F.ey - 30 - lift)}) rotate(${n1(-d * ang)}) scale(${d < 0 ? 1 : -1},1) scale(${F.bw})"><path d="${BROW[F.brow]}" fill="${k === 'budi' ? '#5a5250' : F.blondeBrow ? C.brow : HAIR}" stroke="${C.ol}" stroke-width="3" stroke-linejoin="round" transform="scale(-1,1)"/></g>`; }
  // eyes (scaled per character)
  const irisSave = C.iris; C.iris = F.iris || '#5b3418';
  const lid = [Math.max(e.lid[0], F.lid), Math.max(e.lid[1], F.lid)];
  for (const [d, L] of [[-1, lid[0]], [1, lid[1]]]) {
    const cx = d * F.gap;
    s += `<g transform="translate(${cx},${F.ey}) scale(${F.eye}) translate(${-cx},${-F.ey})">${eyeSvg(cx, F.ey, e.eyes === 'normal' ? L : 0, e.look, e.eyes, d, skf)}`;
    if (F.lashes && e.eyes === 'normal') s += `<path d="M${cx + d * 11},${F.ey - 11} l${d * 9},-7 M${cx + d * 13},${F.ey - 5} l${d * 10},-3" stroke="${C.ol}" stroke-width="4" stroke-linecap="round"/>`;
    s += `</g>`;
  }
  C.iris = irisSave;
  if (F.wrinkles) s += `<path d="M-50,-856 l-11,-6 M-51,-864 l-12,1 M50,-856 l11,-6 M51,-864 l12,1" stroke="${sd}" stroke-width="3"/><path d="M-30,-822 Q-40,-800 -34,-780 M30,-822 Q40,-800 34,-780" stroke="${sd}" stroke-width="4" fill="none"/><path d="M-24,-918 Q0,-924 24,-918" stroke="${sd}" stroke-width="3" fill="none"/>`;
  s += `<path d="${NOSE[F.nose]}" fill="${skf}" stroke="${C.ol}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (c.glasses) { const g = (e.fog || 0); s += `<g>${[-1, 1].map(d => `<circle cx="${d * F.gap}" cy="${F.ey}" r="24" fill="#fff" fill-opacity="${(.15 + g * .8).toFixed(2)}" stroke="${c.glassCol || '#7b4fd6'}" stroke-width="6"/>`).join('')}<path d="M-6,${F.ey - 2} Q0,${F.ey - 8} 6,${F.ey - 2}" stroke="${c.glassCol || '#7b4fd6'}" stroke-width="5" fill="none"/><path d="M${-F.gap - 24},${F.ey - 4} L${-F.hw},${F.ey - 10} M${F.gap + 24},${F.ey - 4} L${F.hw},${F.ey - 10}" stroke="${c.glassCol || '#7b4fd6'}" stroke-width="5"/><path d="M${-F.gap - 12},${F.ey - 12} l10,-6 M${F.gap - 12},${F.ey - 12} l10,-6" stroke="#fff" stroke-width="4" opacity=".8"/></g>`; }
  if (F.nose === 'broad') s += `<circle cx="-7" cy="-818" r="2.5" fill="${C.ol}"/><circle cx="7" cy="-818" r="2.5" fill="${C.ol}"/>`;
  const bk = (c.blushK || 0) + (F.cheeks ? .25 : 0);
  if (bk) s += `<g opacity="${(bk * .5).toFixed(2)}"><ellipse cx="${-F.gap - 18}" cy="-820" rx="16" ry="9" fill="${C.blush}"/><ellipse cx="${F.gap + 18}" cy="-820" rx="16" ry="9" fill="${C.blush}"/></g>`;
  s += `<g transform="translate(0,${F.mdy})">${mouthSvg(e.mouth, 0)}`;
  if (F.dimple && (e.mouth === 'grin' || e.mouth === 'smile')) s += `<path d="M-36,-800 q-4,6 0,10 M36,-800 q4,6 0,10" stroke="${sd}" stroke-width="3.5" fill="none"/>`;
  if (c.beard) s += `<path d="M-62,-830 Q-60,-740 0,-720 Q60,-740 62,-830 Q48,-790 26,-786 Q0,-800 -26,-786 Q-48,-790 -62,-830Z" fill="${c.beardCol || '#3a3333'}" stroke="${C.ol}" stroke-width="4"/>`;
  if (c.mustache) s += `<path d="M-32,-803 Q-14,-822 0,-810 Q14,-822 32,-803 Q14,-798 0,-804 Q-14,-798 -32,-803Z" fill="${c.beardCol || '#3a3333'}" stroke="${C.ol}" stroke-width="3"/>`;
  s += `</g>`;
  return s;
}

const EXPR = {
  warm: { brow: [[4, 0], [4, 0]], lid: [.15, .15], look: [0, 0], eyes: 'normal', mouth: 'smile' },
  laugh: { brow: [[12, 0], [12, 0]], lid: [0, 0], look: [0, 0], eyes: 'happy', mouth: 'grin' },
  wow: { brow: [[22, 6], [22, 6]], lid: [0, 0], look: [0, -.4], eyes: 'normal', mouth: 'o' },
  invite: { brow: [[14, 8], [14, 8]], lid: [0, 0], look: [.5, 0], eyes: 'normal', mouth: 'grin' },
  proud: { brow: [[6, -6], [6, -6]], lid: [.3, .3], look: [0, 0], eyes: 'normal', mouth: 'smirk' },
};
function personSvg(k, pose, x, y, s, e = EXPR.warm, props = '') {
  const c = CAST[k], P0 = { ...BASE, ...pose };
  const kidHead = c.kid ? 1.32 : 1;
  let b = '';
  if (P0.frontR < .5) b += personArm(P0.armR, P0.handR, P0.thR, c, k);
  if (P0.frontL < .5) b += personArm(P0.armL, P0.handL, P0.thL, c, k);
  b += personLeg(P0.legR, c, -1) + personLeg(P0.legL, c, 1);
  b += seg([0, -700], [0, -772], 48 + 2 * LW, C.ol) + seg([0, -700], [0, -772], 48, c.skin[0]);
  b += personBody(c);
  b += `<g transform="translate(0,-765) scale(${kidHead}) translate(0,765)">${personHead(c, k, e)}</g>`;
  b += props;
  if (P0.frontR >= .5) b += personArm(P0.armR, P0.handR, P0.thR, c, k);
  if (P0.frontL >= .5) b += personArm(P0.armL, P0.handL, P0.thL, c, k);
  return `<g transform="translate(${x},${y}) scale(${s * c.h})">${b}</g>`;
}
function headOnly(k, x, y, s, e) {
  const c = CAST[k];
  return `<g transform="translate(${x},${y + 150}) scale(${s}) translate(0,875)"><g transform="translate(0,-765) scale(${c.kid ? 1.05 : 1}) translate(0,765)">${seg([0, -700], [0, -772], 48 + 2 * LW, C.ol) + seg([0, -700], [0, -772], 48, c.skin[0])}${personHead(c, k, e)}</g></g>`;
}
// ---- sheet
const POSES = {
  budi: [{ armR: { S: [-88, -690], E: [-150, -560], W: [-60, -490] }, armL: { S: [88, -690], E: [150, -560], W: [60, -490] }, handR: 'open', handL: 'open', thR: -1, thL: 1, frontR: 1, frontL: 1 }, EXPR.laugh],
  adit: [{ armL: { S: [88, -690], E: [196, -760], W: [190, -900] }, handL: 'fist', thL: 1, armR: { S: [-88, -690], E: [-178, -572], W: [-100, -462] }, thR: -1 }, EXPR.invite],
  jali: [{ armL: { S: [88, -690], E: [200, -760], W: [214, -900] }, handL: 'open', thL: 1 }, EXPR.warm],
  siti: [{ armR: { S: [-88, -690], E: [-140, -560], W: [-60, -560] }, armL: { S: [88, -690], E: [140, -560], W: [60, -560] }, handR: 'fist', handL: 'fist', thR: 1, thL: -1, frontR: 1, frontL: 1 }, EXPR.invite],
  darto: [{ armL: { S: [88, -690], E: [170, -600], W: [150, -740] }, handL: 'fist', thL: 1, armR: { S: [-88, -690], E: [-178, -572], W: [-100, -462] }, thR: -1 }, EXPR.proud],
  raka: [{ armR: { S: [-88, -690], E: [-190, -780], W: [-170, -920] }, armL: { S: [88, -690], E: [190, -780], W: [170, -920] }, handR: 'open', handL: 'open', thR: 1, thL: -1 }, EXPR.laugh],
  dinda: [{ armL: { S: [88, -690], E: [170, -620], W: [120, -760] }, handL: 'open', thL: 1 }, EXPR.warm],
};
function gorengan(x, y) { return `<g transform="translate(${x},${y})"><ellipse rx="110" ry="30" fill="#fff" stroke="${C.ol}" stroke-width="8"/>${[[-50, -24], [0, -34], [46, -22], [-20, -50], [26, -56]].map(([a, b], i) => `<ellipse cx="${a}" cy="${b}" rx="34" ry="20" fill="${i % 2 ? '#d98b2b' : '#c2701b'}" stroke="${C.ol}" stroke-width="6"/><path d="M${a - 18},${b - 4} q8,-6 16,0 M${a + 2},${b + 4} q8,-6 16,0" stroke="#f2b45a" stroke-width="4" fill="none"/>`).join('')}<path d="M70,-60 L92,-26" stroke="#2fbf71" stroke-width="10" stroke-linecap="round"/><path d="M86,-62 L104,-30" stroke="#2fbf71" stroke-width="10" stroke-linecap="round"/></g>`; }
function kipas(x, y) { return `<g transform="translate(${x},${y}) rotate(-20)"><path d="M0,0 L0,70" stroke="#7a4a1d" stroke-width="12" stroke-linecap="round"/><path d="M-60,-110 L60,-110 L52,0 L-52,0Z" fill="#e9c46a" stroke="${C.ol}" stroke-width="7"/><path d="M-50,-90 L50,-20 M-50,-20 L50,-90 M-56,-55 L56,-55" stroke="#b5892e" stroke-width="5"/></g>`; }
function renderSheet() {
  UID = 0;
  const Wd = 2400, Hd = 2860;
  let s = `<rect width="${Wd}" height="${Hd}" fill="#fff8ec"/>`;
  s += `<text x="80" y="110" font-family="Inter" font-weight="900" font-size="72" fill="#141018">Part 2 cast — design sheet v2 (varied faces)</text><text x="80" y="170" font-family="Inter" font-weight="600" font-size="34" fill="#6b5e55">Same line weight, shading and proportions as Part 1. Main character shown for scale.</text>`;
  s += `<rect x="40" y="220" width="${Wd - 80}" height="1210" rx="40" fill="#ffe9c7"/><path d="M40,1260 H${Wd - 40}" stroke="#141018" stroke-width="8"/>`;
  s += `<text x="80" y="290" font-family="Inter" font-weight="900" font-size="40" fill="#c0392b">1 · LINE-UP (true relative height)</text>`;
  const order = ['bule', 'budi', 'adit', 'jali', 'siti', 'darto', 'raka', 'dinda'], xs = [190, 470, 750, 1030, 1310, 1600, 1880, 2150];
  order.forEach((k, i) => {
    const x = xs[i], y = 1260, sc = .9;
    if (k === 'bule') s += charSvg({ ...BASE, ...{ x, y, s: sc, outfit: 'local', blinkOff: 40, armL: { S: [88, -690], E: [178, -572], W: [100, -462] }, thL: 1, armR: { S: [-88, -690], E: [-178, -572], W: [-100, -462] }, thR: -1, mouth: 'grin', brow: [[10, 0], [10, 0]] } }, 0, 'body') + charSvg({ ...BASE, x, y, s: sc, outfit: 'local' }, 0, 'front');
    else {
      const [pose, e] = POSES[k]; let props = '';
      if (k === 'siti') props = gorengan(0, -560);
      if (k === 'darto') props = kipas(150, -770);
      s += personSvg(k, pose, x, y, sc, e, props);
    }
    const nm = k === 'bule' ? 'The Bule (main)' : CAST[k].name, rl = k === 'bule' ? 'Narrator · 8 years in Indonesia' : CAST[k].role;
    s += `<text x="${x}" y="1320" text-anchor="middle" font-family="Inter" font-weight="900" font-size="34" fill="#141018">${nm}</text>`;
    const words = rl.split(' '), lines = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > 22) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; } lines.push(cur.trim());
    lines.forEach((l, j) => s += `<text x="${x}" y="${1362 + j * 32}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="25" fill="#6b5e55">${l}</text>`);
  });
  // expressions
  s += `<text x="80" y="1530" font-family="Inter" font-weight="900" font-size="40" fill="#c0392b">2 · EXPRESSIONS (warm · laughing · surprised)</text>`;
  const ek = ['budi', 'adit', 'jali', 'siti', 'darto', 'raka', 'dinda'];
  ek.forEach((k, i) => {
    const x = 240 + i * 320;
    [EXPR.warm, EXPR.laugh, EXPR.wow].forEach((e, j) => {
      const y = 1590 + j * 300;
      s += `<rect x="${x - 140}" y="${y - 10}" width="280" height="280" rx="30" fill="${j % 2 ? '#fff1dc' : '#ffffff'}" stroke="#eadcc8" stroke-width="4"/>`;
      s += `<g clip-path="url(#clipE${i}${j})"><clipPath id="clipE${i}${j}"><rect x="${x - 140}" y="${y - 10}" width="280" height="280" rx="30"/></clipPath>${headOnly(k, x, y - 10, .9, e)}</g>`;
    });
    s += `<text x="${x}" y="2520" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#141018">${CAST[k].name}</text>`;
  });
  // silhouettes at phone size
  s += `<text x="80" y="2620" font-family="Inter" font-weight="900" font-size="40" fill="#c0392b">3 · SILHOUETTES at phone size</text>`;
  let sil = '';
  order.forEach((k, i) => {
    const x = 900 + i * 150, y = 2820, sc = .2;
    if (k === 'bule') sil += charSvg({ ...BASE, x, y, s: sc, outfit: 'local', armL: { S: [88, -690], E: [178, -572], W: [100, -462] }, thL: 1, armR: { S: [-88, -690], E: [-178, -572], W: [-100, -462] }, thR: -1 }, 0, 'body');
    else { const [pose, e] = POSES[k]; sil += personSvg(k, pose, x, y, sc, e, k === 'siti' ? gorengan(0, -560) : k === 'darto' ? kipas(150, -770) : ''); }
  });
  s += `<filter id="fBlack"><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .06  0 0 0 0 .09  0 0 0 1 0"/></filter><g filter="url(#fBlack)">${sil}</g>`;
  s += `<text x="80" y="2700" font-family="Inter" font-weight="600" font-size="28" fill="#6b5e55">Each one should read from shape alone:</text><text x="80" y="2740" font-family="Inter" font-weight="600" font-size="28" fill="#6b5e55">peci, cap, helmet, hijab, headband, kids.</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} ${Hd}" width="${Wd}" height="${Hd}">${DEFS.replace('</defs>', CAST_DEFS + '</defs>')}${s}</svg>`;
}
window.renderSheet = renderSheet;
