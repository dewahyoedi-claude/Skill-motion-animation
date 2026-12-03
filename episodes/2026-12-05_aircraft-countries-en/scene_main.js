/* ---------------------------------------------------------------- DATA (checked Dec 2026; deliveries = calendar 2025) */
const LEVELS = [
  { n: 1, name: 'SMALL PLANES & MILITARY', col: '#2EC4F1' },
  { n: 2, name: 'JETS FOR HOME', col: '#7CE06A' },
  { n: 3, name: 'WORLD EXPORTERS', col: '#FF9F1C' },
  { n: 4, name: 'THE GIANTS', col: '#FF3D7F' }
];
const DATA = [
  { id: 'IDN', name: 'INDONESIA', maker: 'PTDI · Bandung', lv: 1, num: 466, label: 'AIRCRAFT BUILT', note: 'by 2022', cs: 1.3,
    planes: [['prop', '#E8112D', '#FFFFFF', 'CN235']], users: ['THA', 'PHL', 'NPL', 'SEN', 'VNM'], ut: 3.6 },
  { id: 'IND', name: 'INDIA', maker: 'HAL · Bengaluru', lv: 1, num: 3000, plus: true, label: 'AIRCRAFT BUILT', cs: 1.0,
    planes: [['fighter', '#9AA6B2', '#FF9933', 'TEJAS'], ['heli', '#5E7B4C', '#FF9933', 'DHRUV']], users: ['NPL', 'MUS', 'MDV', 'SYC'], ut: 3.9 },
  { id: 'JPN', name: 'JAPAN', maker: 'Mitsubishi', lv: 1, big: 'SPACEJET', label: 'PASSENGER JET', cs: 0.2,
    planes: [['jet', '#FFFFFF', '#BC002D', 'SPACEJET']] },
  { id: 'RUS', name: 'RUSSIA', maker: 'UAC · Sukhoi', lv: 2, big: 'SUPERJET 100', label: '~100 SEATS', cs: 0.6,
    planes: [['jet', '#FFFFFF', '#0039A6', 'SJ-100']] },
  { id: 'CHN', name: 'CHINA', maker: 'COMAC · Shanghai', lv: 2, num: 15, label: 'C919s DELIVERED IN 2025', cs: 0.9,
    planes: [['jet', '#FFFFFF', '#1E8C5A', 'C919']] },
  { id: 'CAN', name: 'CANADA', maker: 'Bombardier · De Havilland', lv: 3, big: 'BIZ JETS + DASH 8', label: 'SOLD WORLDWIDE', cs: 1.2,
    planes: [['bizjet', '#FFFFFF', '#D52B1E', 'GLOBAL'], ['prop', '#FFFFFF', '#D52B1E', 'DASH 8']] },
  { id: 'BRA', name: 'BRAZIL', maker: 'Embraer · São José dos Campos', lv: 3, num: 78, label: 'AIRLINERS IN 2025', cs: 1.1,
    planes: [['jet', '#FFFFFF', '#1F4E9C', 'E195-E2']] },
  { id: 'USA', name: 'USA', maker: 'Boeing · Seattle', lv: 4, num: 600, approx: true, label: 'JETS IN 2025', cs: 1.4,
    planes: [['jet', '#FFFFFF', '#1D4F91', '737']] },
  { id: 'EUR', name: 'EUROPE', maker: 'Airbus · France · Germany · Spain · UK', lv: 4, num: 793, label: 'JETS IN 2025 · #1', cs: 2.6,
    planes: [['jet', '#FFFFFF', '#00205B', 'A320']] }
];
const N = DATA.length;
DATA.forEach((d, i) => { d.i = i; d.t0 = SEG[d.id].t0 - 0.3; d.t1 = i < N - 1 ? SEG[DATA[i + 1].id].t0 - 0.3 : SEG.outro.t0 - 0.3; d.newLv = i === 0 || DATA[i - 1].lv !== d.lv; });
const HOOK_END = DATA[0].t0, OUTRO = SEG.outro.t0 - 0.3;
const fmt = v => Math.round(v).toLocaleString('en-US');

/* ---------------------------------------------------------------- EXTRA FLAGS */
const vstripes = cols => cols.map((c, k) => `<rect x="${f(k * 300 / cols.length)}" width="${f(300 / cols.length + 0.6)}" height="200" fill="${c}"/>`).join('');
FLAG.BRA = () => `<rect width="300" height="200" fill="#009C3B"/><path d="M150,20 L280,100 L150,180 L20,100 Z" fill="#FFDF00"/><circle cx="150" cy="100" r="50" fill="#002776"/><path d="M102,88 Q150,78 198,104" stroke="#fff" stroke-width="9" fill="none"/>`;
FLAG.CHN = () => `<rect width="300" height="200" fill="#EE1C25"/>${star(55, 52, 32, 5, 0.38, -90, '#FFFF00')}${star(108, 22, 10, 5, 0.38, -60, '#FFFF00')}${star(128, 44, 10, 5, 0.38, -80, '#FFFF00')}${star(128, 74, 10, 5, 0.38, -100, '#FFFF00')}${star(108, 94, 10, 5, 0.38, -120, '#FFFF00')}`;
FLAG.RUS = () => stripes(3, ['#FFFFFF', '#0039A6', '#D52B1E']);
FLAG.THA = () => `<rect width="300" height="200" fill="#A51931"/><rect y="33" width="300" height="134" fill="#F4F5F8"/><rect y="67" width="300" height="66" fill="#2D2A4A"/>`;
FLAG.PHL = () => `<rect width="300" height="100" fill="#0038A8"/><rect y="100" width="300" height="100" fill="#CE1126"/><path d="M0,0 L173,100 L0,200 Z" fill="#fff"/><circle cx="58" cy="100" r="20" fill="#FCD116"/>${star(16, 22, 10, 5, 0.4, -90, '#FCD116')}${star(16, 178, 10, 5, 0.4, -90, '#FCD116')}${star(146, 100, 10, 5, 0.4, -90, '#FCD116')}`;
FLAG.NPL = () => `<rect width="300" height="200" fill="#FFFFFF"/><path d="M96,8 L236,98 L150,98 L236,192 L96,192 Z" fill="#DC143C" stroke="#003893" stroke-width="12" stroke-linejoin="round"/><circle cx="136" cy="68" r="12" fill="#fff"/><circle cx="136" cy="150" r="16" fill="#fff"/>`;
FLAG.SEN = () => vstripes(['#00853F', '#FDEF42', '#E31B23']) + star(150, 100, 28, 5, 0.4, -90, '#00853F');
FLAG.VNM = () => `<rect width="300" height="200" fill="#DA251D"/>${star(150, 104, 62, 5, 0.38, -90, '#FFFF00')}`;
FLAG.MUS = () => stripes(4, ['#EA2839', '#1A206D', '#FFD500', '#00A551']);
FLAG.MDV = () => `<rect width="300" height="200" fill="#D21034"/><rect x="50" y="50" width="200" height="100" fill="#007E3A"/><circle cx="160" cy="100" r="30" fill="#fff"/><circle cx="172" cy="100" r="26" fill="#007E3A"/>`;
FLAG.SYC = () => `<rect width="300" height="200" fill="#007A3D"/><path d="M0,200 L0,0 L100,0 Z" fill="#003F87"/><path d="M0,200 L100,0 L200,0 Z" fill="#FCD856"/><path d="M0,200 L200,0 L300,0 L300,67 Z" fill="#D62828"/><path d="M0,200 L300,67 L300,133 Z" fill="#fff"/>`;
FLAG.FRA = () => vstripes(['#002395', '#FFFFFF', '#ED2939']);
FLAG.ESP = () => `<rect width="300" height="200" fill="#AA151B"/><rect y="50" width="300" height="100" fill="#F1BF00"/>`;
FLAG.GBR = () => unionJack(300, 200);
FLAG.EUR = () => { let g = `<rect width="300" height="200" fill="#003399"/>`; for (let k = 0; k < 12; k++) { const a = k * 30 * Math.PI / 180; g += star(f(150 + Math.cos(a) * 62), f(100 + Math.sin(a) * 62), 11, 5, 0.4, -90, '#FFCC00'); } return g; };

/* ---------------------------------------------------------------- AIRCRAFT (side view, facing right, ~560 long at s=1) */
function prop(x, y, r, t) { // spinning propeller disc seen from the side
  const w = 6 + 4 * Math.abs(Math.sin(t * 40));
  return `<ellipse cx="${x}" cy="${y}" rx="${f(w)}" ry="${r}" fill="#ffffff" opacity=".55" stroke="${OUT}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="${OUT}"/>`;
}
function windows(x0, x1, y, step = 26) { let g = ''; for (let x = x0; x <= x1; x += step) g += `<rect x="${x}" y="${y}" width="13" height="16" rx="6" fill="#2E4A66"/>`; return g; }
function aircraft(type, x, y, s, t, body, accent, rot = 0) {
  let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s * 1000) / 1000})" stroke-linejoin="round">`;
  const O = `stroke="${OUT}" stroke-width="7"`;
  if (type === 'jet') {
    g += `<path d="M-40,8 L-150,96 L-100,96 L60,14 Z" fill="#B8C2CC" ${O}/>`; // far wing
    g += `<path d="M-260,-6 Q-250,-40 -200,-44 L210,-44 Q280,-44 290,0 Q280,40 210,40 L-200,40 Q-250,40 -260,-6 Z" fill="${body}" ${O}/>`;
    g += `<path d="M-250,-16 L-290,-150 L-236,-150 L-160,-40 Z" fill="${accent}" ${O}/>`;   // tail fin
    g += `<path d="M-230,-4 L-300,-20 L-290,6 L-220,12 Z" fill="${accent}" ${O}/>`;          // stabilizer
    g += `<path d="M-200,22 L200,22 Q250,22 270,6" stroke="${accent}" stroke-width="12" fill="none"/>`;
    g += windows(-170, 180, -18);
    g += `<path d="M228,-30 Q262,-28 276,-10 L238,-10 Z" fill="#2E4A66"/>`;                  // cockpit
    g += `<path d="M-20,20 L-110,110 L-60,110 L90,24 Z" fill="#D7DEE5" ${O}/>`;              // near wing
    g += `<rect x="-40" y="56" width="110" height="44" rx="22" fill="#E9EEF3" ${O}/><ellipse cx="72" cy="78" rx="8" ry="20" fill="${OUT}"/>`;
  } else if (type === 'bizjet') {
    g += `<path d="M-230,-4 Q-226,-30 -180,-34 L200,-34 Q262,-34 280,0 Q262,30 200,30 L-180,30 Q-226,28 -230,-4 Z" fill="${body}" ${O}/>`;
    g += `<path d="M-200,-20 L-250,-140 L-210,-140 L-140,-30 Z" fill="${accent}" ${O}/><path d="M-280,-148 L-180,-148 L-186,-132 L-276,-132 Z" fill="${accent}" ${O}/>`;
    g += `<rect x="-170" y="-58" width="110" height="38" rx="19" fill="#E9EEF3" ${O}/>`;       // rear engine
    g += `<path d="M-180,12 L180,12" stroke="${accent}" stroke-width="10"/>` + windows(-40, 150, -14, 34);
    g += `<path d="M220,-22 Q250,-20 264,-6 L230,-6 Z" fill="#2E4A66"/>`;
    g += `<path d="M-10,14 L-90,90 L-50,90 L80,18 Z" fill="#D7DEE5" ${O}/><path d="M-90,90 L-104,64" stroke="${OUT}" stroke-width="7"/>`;
  } else if (type === 'prop') {
    g += `<path d="M-250,-30 Q-240,-46 -200,-46 L190,-46 Q250,-44 262,0 Q250,40 190,40 L-120,40 Q-200,36 -250,-30 Z" fill="${body}" ${O}/>`;
    g += `<path d="M-232,-30 L-262,-150 L-212,-150 L-160,-44 Z" fill="${accent}" ${O}/><path d="M-240,-140 L-310,-128 L-300,-112 L-226,-118 Z" fill="${accent}" ${O}/>`;
    g += `<path d="M-180,16 L190,16 Q230,14 250,-2" stroke="${accent}" stroke-width="12" fill="none"/>` + windows(-130, 150, -24, 34);
    g += `<path d="M206,-34 Q240,-30 252,-12 L216,-12 Z" fill="#2E4A66"/>`;
    g += `<rect x="-90" y="-66" width="220" height="26" rx="12" fill="#D7DEE5" ${O}/>`;       // high wing
    g += `<rect x="20" y="-62" width="110" height="38" rx="18" fill="#E9EEF3" ${O}/>` + prop(136, -43, 46, t);
    g += `<path d="M-30,40 L-40,70 M60,40 L66,70" stroke="${OUT}" stroke-width="8"/><circle cx="-40" cy="74" r="12" fill="${OUT}"/><circle cx="66" cy="74" r="12" fill="${OUT}"/>`;
  } else if (type === 'fighter') {
    g += `<path d="M-60,10 L-190,10 L-240,22 L-60,26 Z" fill="#7F8A96" ${O}/>`;
    g += `<path d="M-250,-14 L200,-14 Q280,-10 330,4 Q280,18 200,20 L-250,20 Z" fill="${body}" ${O}/>`;
    g += `<path d="M-30,10 L-230,90 L-200,96 L120,18 Z" fill="#B3BDC7" ${O}/>`;               // delta wing
    g += `<path d="M-200,-14 L-250,-120 L-210,-120 L-120,-14 Z" fill="${body}" ${O}/><path d="M-226,-100 L-216,-80" stroke="${accent}" stroke-width="12"/>`;
    g += `<path d="M120,-14 Q170,-62 230,-12 Z" fill="#7CC7F0" ${O}/>`;                        // canopy
    const fl = 50 + 20 * Math.sin(t * 50);
    g += `<path d="M-252,-8 L${f(-252 - fl)},3 L-252,14 Z" fill="#FFB020"/><path d="M-252,-3 L${f(-252 - fl * 0.55)},3 L-252,9 Z" fill="#FFF3B0"/>`;
    g += `<circle cx="-60" cy="50" r="16" fill="#fff" ${O}/><circle cx="-60" cy="50" r="10" fill="${accent}"/><circle cx="-60" cy="50" r="4" fill="#138808"/>`;
  } else if (type === 'heli') {
    g += `<path d="M-80,-10 L-300,-6 L-300,10 L-80,24 Z" fill="${body}" ${O}/>`;              // tail boom
    g += `<path d="M-300,-6 L-320,-60 L-292,-60 L-280,-4 Z" fill="${body}" ${O}/>` + `<g transform="translate(-300,-34) rotate(${f(t * 2000 % 360)})"><rect x="-4" y="-34" width="8" height="68" rx="4" fill="${OUT}" opacity=".6"/></g>`;
    g += `<path d="M-120,-40 Q-100,-90 40,-90 Q150,-90 170,-20 Q180,40 100,50 L-90,50 Q-130,40 -120,-40 Z" fill="${body}" ${O}/>`;
    g += `<path d="M60,-80 Q140,-76 160,-20 L70,-20 Z" fill="#7CC7F0" ${O}/><rect x="-60" y="-56" width="70" height="44" rx="10" fill="#7CC7F0" ${O}/>`;
    g += `<path d="M-110,20 L150,20" stroke="${accent}" stroke-width="12"/>`;
    g += `<path d="M-90,50 L-100,80 M100,50 L110,80" stroke="${OUT}" stroke-width="7"/><path d="M-150,82 L160,82" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/>`;
    g += `<rect x="-10" y="-120" width="20" height="32" fill="${OUT}"/>`;
    const rw = 300 * (0.55 + 0.45 * Math.abs(Math.cos(t * 30)));
    g += `<ellipse cx="0" cy="-122" rx="${f(rw)}" ry="10" fill="${OUT}" opacity=".45"/><ellipse cx="0" cy="-122" rx="300" ry="14" fill="#fff" opacity=".2"/>`;
  }
  return g + '</g>';
}
function cloud(x, y, s) { return `<g transform="translate(${f(x)},${f(y)}) scale(${s})" fill="#fff"><circle cx="0" cy="0" r="40"/><circle cx="44" cy="-14" r="50"/><circle cx="96" cy="0" r="38"/><rect x="0" y="0" width="96" height="38"/></g>`; }

/* ---------------------------------------------------------------- CARD */
const CX = 60, CY = 232, CW = 960, CH = 800;
function lvColor(lv) { return LEVELS[lv - 1].col; }
function card(d, t) {
  const lt = t - d.t0, seg = SEG[d.id], L = LEVELS[d.lv - 1];
  const cStart = seg.t0 - d.t0 + d.cs, cDur = 0.9;
  const cu = eOut((lt - cStart) / cDur), done = lt >= cStart + cDur;
  const pop = done ? 1 + 0.2 * Math.exp(-(lt - cStart - cDur) * 7) * Math.cos((lt - cStart - cDur) * 22) : 1;
  let g = `<rect x="${CX + 10}" y="${CY + 16}" width="${CW}" height="${CH}" rx="48" fill="#000" opacity=".18"/>
  <rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="48" fill="#FFF8EC" stroke="${OUT}" stroke-width="8"/>`;
  g += pill(CX + 36, CY + 34, 250, 74, L.col, `LEVEL ${d.lv}`, 48, '#fff');
  g += `<text x="${CX + CW - 40}" y="${CY + 86}" text-anchor="end" ${FD} font-size="40" fill="${L.col}" stroke="${OUT}" stroke-width="2">${L.name}</text>`;
  // flag + name
  const fa = eBack(lt / 0.45);
  if (d.id === 'EUR') {
    ['FRA', 'DEU', 'ESP', 'GBR'].forEach((id, k) => { const a = eBack((lt - 0.1 - k * 0.15) / 0.4); if (a > 0) g += flag(id, CX + 50 + (k % 2) * 140, CY + 128 + Math.floor(k / 2) * 92, 128 * a, -4 + 3 * Math.sin(t * 3 + k)); });
  } else g += flag(d.id, CX + 50 + (1 - fa) * -60, CY + 130, 270 * fa, -4 + 3 * Math.sin(t * 3), 2 * Math.sin(t * 4));
  g += outlined(CX + 360, CY + 210, d.name, Math.min(92, Math.floor(560 / (d.name.length * 0.58))), '#FFFFFF');
  g += `<text x="${CX + 362}" y="${CY + 268}" ${FB} font-size="${d.maker.length > 28 ? 26 : 34}" fill="#6b5a40">${d.maker}</text>`;
  // sky panel with the aircraft
  const px = CX + 36, py = CY + 316, pw = 888, ph = 290;
  g += `<g clip-path="url(#skyclip)"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#8FD3F5"/>`;
  for (let i = 0; i < 4; i++) { const cx = px + ((rnd(i, 1) * pw - t * 140 * (0.6 + rnd(i, 2))) % (pw + 300) + pw + 300) % (pw + 300) - 150; g += cloud(cx, py + 50 + rnd(i, 3) * 190, 0.6 + rnd(i, 4) * 0.5); }
  const P = d.planes, per = Math.max(1.2, (d.t1 - d.t0) / P.length);
  P.forEach(([type, body, accent, model], k) => {
    const pl = lt - k * per; if (pl < -0.1 || (k < P.length - 1 && pl > per + 0.6)) return;
    const inU = eOut(pl / 0.7), outU = k < P.length - 1 ? eIn((pl - per + 0.2) / 0.6) : 0;
    const ax = lerp(-500, px + pw / 2 + 10, inU) + outU * 1100, ay = py + ph / 2 + 18 + 10 * Math.sin(t * 2.4 + k);
    const rot = (1 - inU) * -8 + outU * -10 + 2 * Math.sin(t * 1.7);
    // contrail
    if (inU > 0.05) g += `<rect x="${px}" y="${f(ay - 4)}" width="${f(Math.max(0, ax - 230 - px))}" height="12" rx="6" fill="#fff" opacity=".55"/>`;
    g += aircraft(type, ax, ay, type === 'heli' ? 0.62 : 0.7, t, body, accent, rot);
    g += `<g opacity="${f(clamp(inU * 2 - 1) * (1 - outU) * 100) / 100}">${pill(px + pw - 250, py + 18, 230, 56, OUT, model, 34, '#FFE14D')}</g>`;
  });
  if (d.id === 'JPN' && lt > 1.6) { const a = eBack((lt - 1.6) / 0.3);
    g += `<g transform="translate(${px + pw / 2},${py + ph / 2}) rotate(-12) scale(${f(a * 100) / 100})"><rect x="-260" y="-58" width="520" height="116" rx="18" fill="none" stroke="#E8273C" stroke-width="14"/><text y="30" text-anchor="middle" ${FD} font-size="86" fill="#E8273C">CANCELLED</text></g>`; }
  g += `</g><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="30" fill="none" stroke="${OUT}" stroke-width="6"/>`;
  // counter / headline row
  const ry = CY + 694;
  if (d.num != null) {
    const val = d.num * cu, txt = (d.approx && done ? '≈' : '') + fmt(val) + (d.plus && done ? '+' : '');
    g += `<g transform="translate(${CX + 60},${ry}) scale(${f(pop * 100) / 100})">${outlined(0, 0, txt, 112, L.col)}</g>`;
    g += `<text x="${CX + 64}" y="${ry + 52}" ${FD} font-size="36" fill="${OUT}">${d.label}${d.note ? ` <tspan ${FB} font-size="26" fill="#8a7a62">${d.note}</tspan>` : ''}</text>`;
  } else {
    const a = eBack((lt - cStart) / 0.4);
    if (a > 0) g += `<g transform="translate(${CX + 60},${ry}) scale(${f(a * 100) / 100})">${outlined(0, 0, d.big, d.big.length > 12 ? 78 : 96, L.col)}</g>`;
    if (a > 0) g += `<text x="${CX + 64}" y="${ry + 52}" ${FD} font-size="36" fill="${OUT}">${d.label}</text>`;
  }
  // customers
  return g;
}
function usersPanel(d, t) {
  const lt = t - d.t0, ua = eOut((lt - d.ut + 0.6) / 0.3); if (ua <= 0) return '';
  let g = `<g opacity="${f(ua * 100) / 100}"><rect x="430" y="1150" width="628" height="350" rx="34" fill="#2B2118" opacity=".84"/>
    <text x="744" y="1204" text-anchor="middle" ${FD} font-size="40" fill="#FFE14D">FLOWN BY</text></g>`;
  const UT = { IDN: [3.9, 4.6, 5.6, 6.1, 6.6], IND: [5.6, 6.2, 6.9, 7.3] }[d.id];
  d.users.forEach((u, k) => { const a = eBack((lt - UT[k]) / 0.35); if (a <= 0) return;
    const row = k < 3 ? 0 : 1, inRow = row ? d.users.length - 3 : 3, col = row ? k - 3 : k;
    const fx = 744 - inRow * 95 + col * 190 + 10, fy = 1250 + row * 124;
    g += flag(u, fx + 80 * (1 - a), fy + 54 * (1 - a), 160 * a, -5 + 10 * rnd(k, 3)); });
  return g;
}
function cardExtras(d, t, g = '') {
  const lt = t - d.t0, cStart = SEG[d.id].t0 - d.t0 + d.cs, done = lt >= cStart + 0.9;
  // stickers
  const st = { IDN: [7.1, ['5 COUNTRIES', 'FLY IT!'], '#FFE14D', -7], IND: [8.0, ['NEXT:', 'PASSENGER JET!'], '#FF3D7F', 6, '#fff'],
    JPN: [2.0, ['ENDED', 'IN 2023'], '#FFE14D', 7], RUS: [1.4, ['MOSTLY', 'AT HOME'], '#7CE06A', -6], CHN: [2.6, ['ALL', 'AT HOME!'], '#FFE14D', 6],
    BRA: [2.6, ['SOLD', 'WORLDWIDE!'], '#7CE06A', -7], USA: [2.2, ['#2 IN', 'THE WORLD'], '#2EC4F1', 6, '#fff'], EUR: [3.6, ['#1 IN', 'THE WORLD!'], '#FFE14D', -6] }[d.id];
  if (st && lt > st[0]) g += sticker(CX + 770, CY + 710, lt - st[0], st[1], st[2], st[3], st[4] || OUT);
  if (d.id === 'EUR' && done) g += crown(CX + 360, CY + 620, lt - cStart - 0.9, 0.6);
  return g;
}
function sticker(x, y, lt, lines, fill, rot, col = OUT) {
  const a = eBack(lt / 0.35); const w = Math.max(250, 40 + Math.max(...lines.map(l => l.length)) * 24), h = 40 + lines.length * 52;
  let g = `<g transform="translate(${x},${y}) rotate(${f(rot + 3 * Math.sin(lt * 5))}) scale(${f(a * 82) / 100})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="24" fill="${fill}" stroke="${OUT}" stroke-width="7"/>`;
  lines.forEach((l, k) => { g += `<text x="0" y="${f(-h / 2 + 68 + k * 52)}" text-anchor="middle" ${FD} font-size="${l.length > 9 ? 42 : 48}" fill="${col}">${l}</text>`; });
  return g + '</g>';
}
function crown(x, y, lt, s = 1) {
  const a = eBack((lt - 0.2) / 0.4); if (a <= 0) return '';
  return `<g transform="translate(${x},${f(y + 6 * Math.sin(lt * 6))}) rotate(14) scale(${f(a * s * 100) / 100})"><path d="M-70,30 L-80,-40 L-40,-6 L0,-56 L40,-6 L80,-40 L70,30 Z" fill="#FFD23F" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><circle cx="0" cy="6" r="11" fill="#FF3D7F" stroke="${OUT}" stroke-width="4"/><circle cx="-80" cy="-40" r="9" fill="#FFD23F" stroke="${OUT}" stroke-width="4"/><circle cx="80" cy="-40" r="9" fill="#FFD23F" stroke="${OUT}" stroke-width="4"/><circle cx="0" cy="-56" r="9" fill="#FFD23F" stroke="${OUT}" stroke-width="4"/></g>`;
}

/* ---------------------------------------------------------------- LEVEL LADDER (bottom right) */
function ladder(t, idx) {
  const x0 = 452, yb = 1470, sw = 146, sh = 74;
  let g = `<rect x="${x0 - 22}" y="1150" width="${4 * sw + 44}" height="350" rx="34" fill="#2B2118" opacity=".78"/>
    <text x="${x0 + 2 * sw}" y="1200" text-anchor="middle" ${FD} font-size="38" fill="#FFE14D">LEVEL UP!</text>`;
  const cur = DATA[idx].lv;
  LEVELS.forEach((L, k) => {
    const top = yb - (k + 1) * sh, on = L.n <= cur, glow = L.n === cur ? 1 + 0.04 * Math.sin(t * 8) : 1;
    g += `<g transform="translate(${x0 + k * sw + sw / 2},${yb}) scale(1,${f(glow * 100) / 100}) translate(${-(x0 + k * sw + sw / 2)},${-yb})"><rect x="${x0 + k * sw + 4}" y="${top}" width="${sw - 8}" height="${yb - top}" rx="12" fill="${on ? L.col : '#5a4c3c'}" stroke="${OUT}" stroke-width="4" opacity="${on ? 1 : 0.6}"/></g>
      <text x="${x0 + k * sw + sw / 2}" y="${yb - 18}" text-anchor="middle" ${FD} font-size="34" fill="#fff" opacity="${on ? 1 : 0.5}">${L.n}</text>`;
    const here = DATA.slice(0, idx + 1).filter(d => d.lv === L.n);
    here.forEach((d, j) => { const a = eBack((t - d.t0 - 0.4) / 0.35); if (a <= 0) return;
      const fw = 56 * a, fx = x0 + k * sw + 12 + (j % 2) * 64, fy = top - 46 - Math.floor(j / 2) * 44;
      g += flag(d.id, fx, fy, fw); });
  });
  return g;
}

/* ---------------------------------------------------------------- TOP BAR */
function topBar(t, idx) {
  let g = pill(110, 60, 860, 96, '#FFFFFF', 'WHO CAN BUILD AIRPLANES?', 52, OUT);
  for (let k = 0; k < N; k++) { const done = k <= idx; const cx = 540 - (N - 1) * 22 + k * 44; g += `<circle cx="${cx}" cy="186" r="${done ? 13 : 9}" fill="${done ? lvColor(DATA[k].lv) : '#ffffff'}" opacity="${done ? 1 : 0.55}" stroke="${OUT}" stroke-width="${done ? 4 : 0}"/>`; }
  return g;
}

/* ---------------------------------------------------------------- JAKE */
function envAt(t) { return TIMING.env[Math.max(0, Math.min(TIMING.env.length - 1, Math.round(t * 30)))] || 0; }
function jake(t, x = 222, scale = 0.76) {
  const e = envAt(t), talking = e > 0.1;
  let base = 'happy', move = talking ? M.talkFront(t) : M.idleFront(t);
  const seg = TIMING.segs.find(s => t >= s.t0 - 0.3 && t < s.t0 + s.dur + 0.4) || null, id = seg ? seg.id : null, lt = seg ? t - seg.t0 : 0;
  if (id === 'hook' && lt > 2.6) { move = M.point(t); base = 'curious'; }
  if (id === 'IDN' && lt > 6.6) { move = M.cheer(lt - 6.6); base = 'laugh'; }
  if (id === 'IND' && lt > 8.0) { move = M.cheer(lt - 8.0); base = 'laugh'; }
  if (id === 'JPN') { base = lt > 1.2 ? 'sad' : 'curious'; if (lt > 1.4) move = M.shrug(lt - 1.4); }
  if (id === 'CHN' || id === 'USA') base = 'surprised';
  if (id === 'EUR' && lt > 2.6) { move = M.jumpFront(lt - 2.6); base = 'laugh'; }
  if (t > OUTRO + 0.2) { move = M.waveFront(t); base = 'happy'; }
  const E = Object.assign({}, R.EXPR[base]);
  if (talking && E.eyes !== 'happy') E.mouth = e > 0.42 ? 'talkA' : 'talkO'; else if (talking) E.mouth = e > 0.42 ? 'laugh' : 'talkO';
  return R.draw('jake', { x, y: FLOOR, scale, facing: 1, pose: move, expr: E, outfit: 'jake_explorer', blink: (t % 3.3) < 0.12, t });
}

/* ---------------------------------------------------------------- HOOK: a jet roars past, flags of the few */
function hook(t) {
  let g = `<rect width="${W}" height="${H}" fill="#57B8EC"/><rect width="${W}" height="${H}" fill="url(#vign)"/>`;
  for (let i = 0; i < 7; i++) g += cloud(((rnd(i, 1) * 1400 - t * 160 * (0.5 + rnd(i, 2))) % 1400 + 1400) % 1400 - 200, 260 + rnd(i, 3) * 1100, 0.8 + rnd(i, 4) * 0.9);
  // big jet swoops across, banking
  const u = (t - 0.1) / 2.6, ax = lerp(-500, 1500, eIn(clamp(u)) * 0.3 + clamp(u) * 0.7), ay = 860 - 120 * Math.sin(clamp(u) * Math.PI);
  if (u > 0 && u < 1.05) { g += `<rect x="-20" y="${f(ay - 6)}" width="${f(Math.max(0, ax - 300))}" height="16" rx="8" fill="#fff" opacity=".6"/>`; g += aircraft('jet', ax, ay, 1.25, t, '#FFFFFF', '#FF3D7F', -6 + 10 * clamp(u)); }
  // after the flyby: 9 flags pop in a circle around a "?"
  const ids = ['IDN', 'IND', 'JPN', 'RUS', 'CHN', 'CAN', 'BRA', 'USA', 'EUR'];
  ids.forEach((id, k) => { const a = eBack((t - 2.4 - k * 0.07) / 0.4); if (a <= 0) return; const an = (-90 + k * 40 + t * 12) * Math.PI / 180;
    g += flag(id, 540 + Math.cos(an) * 330 - 55 * a, 900 + Math.sin(an) * 250 - 37 * a, 110 * a, 6 * Math.sin(t * 3 + k)); });
  const qa = eBack((t - 2.7) / 0.4);
  if (qa > 0) g += `<g transform="translate(540,900) rotate(${f(8 * Math.sin(t * 5))}) scale(${f(qa * 100) / 100})"><circle r="120" fill="#FFE14D" stroke="${OUT}" stroke-width="9"/>${outlined(0, 56, 'YOU?', 76, '#FF3D7F', 'text-anchor="middle"')}</g>`;
  const words = [['ONLY A FEW', 0.4, 108, 300, '#FFFFFF'], ['COUNTRIES CAN', 1.0, 96, 420, '#FFFFFF'], ['BUILD A PLANE!', 1.6, 112, 550, '#FFE14D']];
  for (const [w, t0, size, y, col] of words) { const a = eBack((t - t0) / 0.35); if (a <= 0) continue; g += `<g transform="translate(540,${y}) scale(${f(a * 100) / 100}) rotate(${f(-3 + 2 * Math.sin(t * 3))})">${outlined(0, 0, w, size, col, 'text-anchor="middle"')}</g>`; }
  const ba = eBack((t - 3.5) / 0.4);
  if (ba > 0) g += `<g transform="translate(540,1540) scale(${f(ba * 100) / 100})"><rect x="-400" y="-58" width="800" height="116" rx="58" fill="#2B2118"/>
    ${LEVELS.map((L, k) => `<circle cx="${-300 + k * 120}" cy="0" r="38" fill="${L.col}" stroke="#fff" stroke-width="4"/><text x="${-300 + k * 120}" y="16" text-anchor="middle" ${FD} font-size="44" fill="#fff">${L.n}</text>`).join('')}
    <path d="M150,0 H250 M222,-24 L256,0 L222,24" stroke="#FFE14D" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${f(8 * Math.sin(t * 8))},0)"/>
    ${crown(330, -4, 1, 0.42)}</g>`;
  g += jake(t, 210, 0.62);
  return g;
}

/* ---------------------------------------------------------------- OUTRO */
function outro(t) {
  const lt = t - OUTRO;
  let g = background(t, 0.65);
  g += `<rect x="50" y="200" width="980" height="900" rx="48" fill="#FFF8EC" stroke="${OUT}" stroke-width="8"/>`;
  g += `<text x="540" y="282" text-anchor="middle" ${FD} font-size="58" fill="${OUT}">THE PLANE MAKERS</text>`;
  LEVELS.slice().reverse().forEach((L, k) => {
    const y = 320 + k * 190, a = eOut((lt - k * 0.08) / 0.35);
    g += `<g opacity="${f(a * 100) / 100}" transform="translate(${f((1 - a) * 80)},0)"><rect x="90" y="${y}" width="900" height="166" rx="28" fill="${L.col}" stroke="${OUT}" stroke-width="5"/>
      <circle cx="160" cy="${y + 83}" r="48" fill="#fff" stroke="${OUT}" stroke-width="5"/><text x="160" y="${y + 102}" text-anchor="middle" ${FD} font-size="56" fill="${OUT}">${L.n}</text>
      <text x="234" y="${y + 52}" ${FD} font-size="34" fill="#fff" stroke="${OUT}" stroke-width="2">${L.name}</text>`;
    DATA.filter(d => d.lv === L.n).forEach((d, j) => { g += flag(d.id, 236 + j * 150, y + 70, 126); });
    g += `</g>`;
  });
  g += crown(940, 330, lt - 0.5, 0.45);
  const pa = eBack((lt - 0.4) / 0.4);
  if (pa > 0) g += `<g transform="translate(410,1230) rotate(${f(-3 + 2 * Math.sin(t * 4))}) scale(${f(pa * 100) / 100})"><rect x="-340" y="-90" width="680" height="180" rx="40" fill="#FFE14D" stroke="${OUT}" stroke-width="8"/><path d="M160,86 L260,150 L100,88 Z" fill="#FFE14D" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><rect x="104" y="80" width="54" height="12" fill="#FFE14D"/>
    <text x="0" y="-14" text-anchor="middle" ${FD} font-size="52" fill="${OUT}">WHOSE PLANE HAVE</text><text x="0" y="50" text-anchor="middle" ${FD} font-size="56" fill="#FF3D7F">YOU FLOWN ON?</text></g>`;
  const ka = eBack((lt - 1.2) / 0.35);
  if (ka > 0) g += `<g transform="translate(410,1420) scale(${f(ka * (1 + 0.05 * Math.sin(t * 10)) * 100) / 100})">${pill(-230, -44, 460, 88, '#FF3D3D', 'COMMENT BELOW!', 46)}</g>`;
  g += jake(t, 870, 0.74);
  g += confetti(t, OUTRO + 1.2, 50);
  return g;
}

/* ---------------------------------------------------------------- LEVEL-UP BURST */
function levelBurst(d, t) {
  const lt = t - d.t0; if (!d.newLv || lt > 1.1) return '';
  const a = eBack((lt - 0.05) / 0.3), o = 1 - clamp((lt - 0.75) / 0.35), L = LEVELS[d.lv - 1];
  return `<g opacity="${f(o * 100) / 100}" transform="translate(540,1080) rotate(-6) scale(${f(a * 100) / 100})"><rect x="-330" y="-70" width="660" height="140" rx="70" fill="${L.col}" stroke="${OUT}" stroke-width="9"/>
    ${outlined(0, 30, `LEVEL ${d.lv}!`, 92, '#FFFFFF', 'text-anchor="middle"')}</g>`;
}

/* ---------------------------------------------------------------- FRAME */
const LVHEAT = [0.05, 0.3, 0.6, 0.95];
window.frame = function (t) {
  let g;
  if (t < HOOK_END) g = hook(t);
  else if (t >= OUTRO) g = outro(t);
  else {
    let idx = DATA.findIndex(d => t >= d.t0 && t < d.t1); if (idx < 0) idx = N - 1;
    const d = DATA[idx], lt = t - d.t0;
    const countEnd = SEG[d.id].t0 - d.t0 + d.cs + 0.9;
    const prevHeat = idx ? LVHEAT[DATA[idx - 1].lv - 1] : 0.05;
    const heat = lerp(prevHeat, LVHEAT[d.lv - 1], eOut((lt - 0.2) / 1.0));
    const flash = Math.max(0, 0.25 - (lt - countEnd) * 1.5) * (lt > countEnd ? 1 : 0);
    g = background(t, heat, flash);
    const enter = lt / 0.35, exit = (t - (d.t1 - 0.22)) / 0.22, dir = idx % 2 ? -1 : 1;
    const dx = (1 - eBack(enter)) * 1100 * dir + (exit > 0 ? -eIn(exit) * 1100 * dir : 0);
    const shakeAmt = d.lv === 4 && lt > countEnd && lt < countEnd + 0.5 ? (1 - (lt - countEnd) / 0.5) * (d.id === 'EUR' ? 20 : 10) : 0;
    const sx = shakeAmt * Math.sin(t * 90), sy = shakeAmt * Math.cos(t * 77);
    const z = 1 + 0.05 * Math.exp(-lt * 3) + 0.015 * Math.sin(t * 1.7), rot = 0.8 * Math.sin(t * 1.1 + idx);
    g += `<g transform="translate(${f(540 + dx + sx)},${f(631 + sy)}) scale(${f(z * 1000) / 1000}) rotate(${f(rot)}) translate(-540,-631)">${card(d, t)}${cardExtras(d, t)}</g>`;
    g += speedLines(t, Math.max(1 - enter * 1.6, exit > 0 ? exit : 0), dir);
    g += topBar(t, idx);
    g += d.users ? usersPanel(d, t) : ladder(t, idx);
    g += jake(t);
    g += levelBurst(d, t);
    if (d.id === 'EUR' && lt > countEnd) g += confetti(t, d.t0 + countEnd, 80);
  }
  if (t < 0.3) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f(1 - t / 0.3)}"/>`;
  if (t > window.DURATION - 0.5) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f((t - window.DURATION + 0.5) / 0.5)}"/>`;
  document.getElementById('root').innerHTML = g;
};
window.EXTRA_DEFS = `<clipPath id="flagclip"><rect width="300" height="200" rx="20"/></clipPath>
<clipPath id="skyclip"><rect x="${CX + 36}" y="${CY + 316}" width="888" height="290" rx="30"/></clipPath>
<radialGradient id="vign" cx="50%" cy="40%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".35"/></radialGradient>`;
