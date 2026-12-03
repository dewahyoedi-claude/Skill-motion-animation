/* ---------------------------------------------------------------- DATA (lengths from each road's Wikipedia page, Dec 2026) */
const DATA = [
  { id: 'JPN', name: 'JAPAN', road: 'National Route 4', km: 738, cs: 0.6 },
  { id: 'IDN', name: 'INDONESIA', road: 'Trans-Java + Trans-Sumatra', km: 3985, cs: 1.9, planned: true },
  { id: 'IND', name: 'INDIA', road: 'National Highway 44', km: 4112, cs: 0.5 },
  { id: 'BRA', name: 'BRAZIL', road: 'BR-116', km: 4542, cs: 0.5 },
  { id: 'ARG', name: 'ARGENTINA', road: 'Ruta 40', km: 5194, cs: 0.6 },
  { id: 'USA', name: 'USA', road: 'US Route 20', km: 5238, cs: 0.6 },
  { id: 'CAN', name: 'CANADA', road: 'Trans-Canada Highway', km: 7821, cs: 0.5, approx: true },
  { id: 'CHN', name: 'CHINA', road: 'G219', km: 10000, cs: 0.4, planned: true },
  { id: 'RUS', name: 'RUSSIA', road: 'Trans-Siberian Highway', km: 11000, cs: 0.4, approx: true },
  { id: 'AUS', name: 'AUSTRALIA', road: 'Highway 1', km: 14500, cs: 0.6 }
];
const N = DATA.length, MAXKM = 14500, PANKM = 30000;
DATA.forEach((d, i) => { d.i = i; d.t0 = SEG[d.id].t0 - 0.3; d.t1 = i < N - 1 ? SEG[DATA[i + 1].id].t0 - 0.3 : SEG.PAN.t0 - 0.3; });
const HOOK_END = DATA[0].t0, FIN = SEG.PAN.t0 - 0.3, GAPT = SEG.GAP.t0 - 0.3, OUTRO = SEG.outro.t0 - 0.3;
const fmtKm = v => Math.round(v).toLocaleString('en-US');
const numW = (km, ap) => [...fmtKm(km)].reduce((w, c) => w + (c === ',' ? 30 : 60), 0) + (ap ? 64 : 0);
const driveTime = km => { const h = km / 80; return h < 24 ? `${Math.round(h)} hours` : `${(h / 24).toFixed(1)} days`; };

/* extra flags */
FLAG.BRA = () => `<rect width="300" height="200" fill="#009C3B"/><path d="M150,20 L280,100 L150,180 L20,100 Z" fill="#FFDF00"/><circle cx="150" cy="100" r="50" fill="#002776"/><path d="M102,88 Q150,78 198,104" stroke="#fff" stroke-width="9" fill="none"/>`;
FLAG.ARG = () => `${stripes(3, ['#74ACDF', '#FFFFFF', '#74ACDF'])}<circle cx="150" cy="100" r="20" fill="#F6B40E" stroke="#85340A" stroke-width="2"/>`;
FLAG.CHN = () => `<rect width="300" height="200" fill="#EE1C25"/>${star(55, 52, 32, 5, 0.38, -90, '#FFFF00')}${star(108, 22, 10, 5, 0.38, -60, '#FFFF00')}${star(128, 44, 10, 5, 0.38, -80, '#FFFF00')}${star(128, 74, 10, 5, 0.38, -100, '#FFFF00')}${star(108, 94, 10, 5, 0.38, -120, '#FFFF00')}`;
FLAG.RUS = () => stripes(3, ['#FFFFFF', '#0039A6', '#D52B1E']);

/* ---------------------------------------------------------------- POLYLINE HELPERS */
function polyLen(P) { let L = 0; for (let k = 1; k < P.length; k++) L += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); return L; }
function polyAt(P, u) { // point + angle at fraction u of the length
  const L = polyLen(P) * clamp(u); let acc = 0;
  for (let k = 1; k < P.length; k++) { const s = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
    if (acc + s >= L || k === P.length - 1) { const v = s ? (L - acc) / s : 0; return [lerp(P[k - 1][0], P[k][0], clamp(v)), lerp(P[k - 1][1], P[k][1], clamp(v)), Math.atan2(P[k][1] - P[k - 1][1], P[k][0] - P[k - 1][0])]; }
    acc += s; }
  return [...P[P.length - 1], 0];
}
const dpath = P => 'M' + P.map(p => f(p[0]) + ',' + f(p[1])).join(' L');
function smooth(P, n = 6) { // Catmull-Rom densify
  const out = [];
  for (let k = 0; k < P.length - 1; k++) { const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)];
    for (let j = 0; j < n; j++) { const s = j / n, s2 = s * s, s3 = s2 * s;
      out.push([0, 1].map(c => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * s + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * s2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * s3))); } }
  out.push(P[P.length - 1]); return out;
}

/* ---------------------------------------------------------------- JEEP */
function jeep(x, y, s, facing = 1, t = 0, withJake = false, color = '#F2C230') {
  const bob = 2.5 * Math.sin(t * 22);
  let g = `<g transform="translate(${f(x)},${f(y)}) scale(${f(s * facing * 1000) / 1000},${f(s * 1000) / 1000})">`;
  g += `<ellipse cx="0" cy="4" rx="135" ry="12" fill="#000" opacity=".18"/>`;
  if (withJake) g += R.draw('jake', { x: -18, y: -40 + bob, scale: 0.62, facing: 1, pose: M.sitChair(t), expr: 'happy', outfit: 'jake_explorer', blink: (t % 3.1) < 0.12, t });
  g += `<g transform="translate(0,${f(bob)})">
    <path d="M-128,-40 L-128,-112 L-70,-112 L-62,-86 L40,-86 L58,-150 L68,-150 L60,-86 L118,-82 Q134,-80 134,-62 L134,-40 Z" fill="${color}" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="-118" y="-104" width="40" height="22" rx="6" fill="#2B2118" opacity=".25"/>
    <path d="M118,-74 L132,-74" stroke="${OUT}" stroke-width="5"/><circle cx="124" cy="-64" r="6" fill="#FFF6C8" stroke="${OUT}" stroke-width="3"/>
    <path d="M-60,-62 L30,-62" stroke="${OUT}" stroke-width="4" opacity=".5"/>
    <rect x="-150" y="-92" width="24" height="38" rx="8" fill="#5A5A5A" stroke="${OUT}" stroke-width="5"/></g>`;
  for (const wx of [-74, 80]) g += `<g transform="translate(${wx},-30) rotate(${f(t * 900 % 360)})"><circle r="32" fill="#2B2118"/><circle r="15" fill="#C9C2B4" stroke="${OUT}" stroke-width="4"/><path d="M0,-15 V15 M-15,0 H15" stroke="${OUT}" stroke-width="3"/></g>`;
  return g + '</g>';
}

/* ---------------------------------------------------------------- COUNTRY CARD */
const CX = 60, CY = 232, CW = 960, CH = 770;
const ROADBOX = smooth([[20, 40], [320, 40], [320, 120], [20, 120], [20, 200], [320, 200], [320, 280], [20, 280]], 8); // serpentine, box coords
function roadBox(x, y, frac, lt, col) {
  let g = `<rect x="${x - 18}" y="${y - 18}" width="376" height="356" rx="26" fill="#EAF5DA" stroke="${OUT}" stroke-width="6"/>`;
  g += `<g transform="translate(${x},${y})">`;
  for (let i = 0; i < 7; i++) g += `<circle cx="${f(rnd(i, 3) * 340)}" cy="${f(rnd(i, 4) * 320)}" r="${f(8 + rnd(i, 5) * 10)}" fill="#BFE09A"/>`;
  const dp = dpath(ROADBOX);
  g += `<path d="${dp}" stroke="#B9B2A4" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const L = 1000, on = clamp(frac) * L;
  if (on > 0.5) {
    g += `<path d="${dp}" pathLength="1000" stroke="${OUT}" stroke-width="34" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${f(on)} 2000"/>`;
    g += `<path d="${dp}" pathLength="1000" stroke="#4A4A50" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${f(on)} 2000"/>`;
    g += `<path d="${dp}" pathLength="1000" stroke="#FFE14D" stroke-width="4" fill="none" stroke-dasharray="${f(on)} 2000" opacity=".9"/>`;
    const [px, py, a] = polyAt(ROADBOX, clamp(frac));
    g += `<g transform="translate(${f(px)},${f(py)}) rotate(${f(a * 180 / Math.PI)})">${jeep(0, 14, 0.2, 1, lt, false, col)}</g>`;
  }
  g += `</g><text x="${x + 170}" y="${y + 362}" text-anchor="middle" ${FB} font-size="22" fill="#8a7a62">full box = ${fmtKm(MAXKM)} km</text>`;
  return g;
}
function card(d, t) {
  const lt = t - d.t0, seg = SEG[d.id];
  const cStart = seg.t0 - d.t0 + d.cs, cDur = 0.9;
  const cu = eOut((lt - cStart) / cDur), val = d.km * cu, done = lt >= cStart + cDur;
  const pop = done ? 1 + 0.2 * Math.exp(-(lt - cStart - cDur) * 7) * Math.cos((lt - cStart - cDur) * 22) : 1;
  let g = `<rect x="${CX + 10}" y="${CY + 16}" width="${CW}" height="${CH}" rx="48" fill="#000" opacity=".18"/>
  <rect x="${CX}" y="${CY}" width="${CW}" height="${CH}" rx="48" fill="#FFF8EC" stroke="${OUT}" stroke-width="8"/>`;
  g += pill(CX + 36, CY + 34, 210, 74, '#2B2118', `#${d.i + 1} / ${N}`, 46, '#FFE14D');
  g += `<text x="${CX + CW - 40}" y="${CY + 86}" text-anchor="end" ${FB} font-size="34" fill="#8a7a62">${d.i === 0 ? 'SHORTEST' : d.i === N - 1 ? 'LONGEST IN ONE COUNTRY!' : 'shortest → longest'}</text>`;
  const fa = eBack(lt / 0.45);
  g += flag(d.id, CX + 50 + (1 - fa) * -60, CY + 130, 290 * fa, -4 + 3 * Math.sin(t * 3), 2 * Math.sin(t * 4));
  g += outlined(CX + 390, CY + 205, d.name, Math.min(84, Math.floor(540 / (d.name.length * 0.56))), '#FFFFFF');
  g += `<text x="${CX + 392}" y="${CY + 262}" ${FB} font-size="${d.road.length > 20 ? 30 : 36}" fill="#6b5a40">${d.road}</text>`;
  const pcol = heatColor(d.km / MAXKM);
  g += `<g transform="translate(${CX + 390},${CY + 375}) scale(${f(pop * 100) / 100})">${outlined(0, 0, (d.approx && done ? '≈' : '') + fmtKm(val), 112, pcol)}<text x="${f(numW(val, d.approx && done) + 14)}" y="0" ${FD} font-size="56" fill="${OUT}">km</text></g>`;
  if (d.planned && lt > cStart) g += `<g transform="translate(${CX + 830},${CY + 150}) rotate(-6) scale(${f(eBack((lt - cStart) / 0.3) * 100) / 100})">${pill(-110, -26, 220, 52, '#2EC4F1', 'WHEN FINISHED', 26)}</g>`;
  const gx = CX + 70, gy = CY + 405;
  g += roadBox(gx, gy, val / MAXKM, lt, d.id === 'IDN' ? '#E8112D' : '#F2C230');
  const tx = CX + 470, ty = CY + 470, ea = eOut((lt - cStart - cDur + 0.1) / 0.35);
  if (ea > 0) g += `<g opacity="${f(ea * 100) / 100}" transform="translate(${f((1 - ea) * 40)},0)"><text x="${tx}" y="${ty}" ${FB} font-size="32" fill="#6b5a40">Non-stop at 80 km/h:</text>
    <text x="${tx}" y="${ty + 72}" ${FD} font-size="66" fill="#FF6B1A">≈ ${driveTime(d.km)}</text><text x="${tx}" y="${ty + 126}" ${FD} font-size="44" fill="${OUT}">of driving</text></g>`;
  const st = { IDN: [3.0, ['ALMOST', '4,000 KM!'], '#FF3D7F', -8, '#fff'], IND: [1.6, ['ONLY 127 KM', 'MORE!'], '#FFE14D', 7], USA: [1.3, ['ALMOST', 'A TIE!'], '#7CE06A', -7],
    CHN: [1.2, ['PLANNED', 'ROUTE'], '#2EC4F1', 6, '#fff'], AUS: [1.9, ['LOOPS THE', 'COUNTRY!'], '#FFE14D', -7] }[d.id];
  if (st && lt > st[0]) g += sticker(CX + 760, CY + 680, lt - st[0], st[1], st[2], st[3], st[4] || OUT);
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

/* ---------------------------------------------------------------- LEADERBOARD */
function leaderboard(t, idx) {
  const x = 440, y = 1060, w = 610;
  let g = `<rect x="${x}" y="${y}" width="${w}" height="400" rx="34" fill="#2B2118" opacity=".82"/>
  <text x="${x + w / 2}" y="${y + 52}" text-anchor="middle" ${FD} font-size="38" fill="#FFE14D">LEADERBOARD</text>
  <text x="${x + w / 2}" y="${y + 388}" text-anchor="middle" ${FB} font-size="22" fill="#cdbfa6">Lengths: Wikipedia road pages · Dec 2026</text>`;
  const shown = DATA.slice(0, idx + 1).slice(-5).reverse();
  shown.forEach((d, k) => {
    const lt = t - d.t0, a = eOut((lt - 0.2) / 0.35), slide = k === 0 ? (1 - a) * 300 : 0;
    const ry = y + 86 + k * 57 + (k > 0 ? (1 - eOut((t - shown[0].t0 - 0.2) / 0.35)) * -57 : 0);
    if (k === 0 && a <= 0) return;
    const bw = (30 + 170 * Math.sqrt(d.km / MAXKM)) * (k === 0 ? a : 1);
    g += `<g transform="translate(${f(slide)},0)" opacity="${f((k === 0 ? a : 1 - k * 0.12) * 100) / 100}">${flag(d.id, x + 22, ry - 4, 60)}<text x="${x + 96}" y="${f(ry + 32)}" ${FB} font-size="27" fill="#fff">${d.name}</text>
      <rect x="${x + 262}" y="${f(ry + 8)}" width="${f(bw)}" height="30" rx="15" fill="${heatColor(d.km / MAXKM)}" stroke="#fff" stroke-width="3"/>
      <text x="${f(x + 274 + bw)}" y="${f(ry + 33)}" ${FD} font-size="26" fill="#fff">${fmtKm(d.km)} km</text></g>`;
  });
  return g;
}

/* ---------------------------------------------------------------- JAKE */
function envAt(t) { return TIMING.env[Math.max(0, Math.min(TIMING.env.length - 1, Math.round(t * 30)))] || 0; }
function jake(t, x = 222, scale = 0.76) {
  const e = envAt(t), talking = e > 0.1;
  let base = 'happy', move = talking ? M.talkFront(t) : M.idleFront(t);
  const seg = TIMING.segs.find(s => t >= s.t0 - 0.3 && t < s.t0 + s.dur + 0.4) || null, id = seg ? seg.id : null, lt = seg ? t - seg.t0 : 0;
  if (id === 'JPN') base = 'curious';
  if (id === 'IDN' && lt > 2.6) { move = M.cheer(lt - 2.6); base = 'laugh'; }
  if (id === 'IND' && lt > 1.6) { move = M.shrug(lt - 1.6); base = 'laugh'; }
  if (id === 'USA' && lt > 1.0) base = 'surprised';
  if (id === 'CHN' || id === 'RUS') base = 'surprised';
  if (id === 'AUS' && lt < 1.2) { move = M.jumpFront(lt); base = 'surprised'; }
  if (id === 'PAN' && lt > 2.2) { move = M.cheer(lt - 2.2); base = 'laugh'; }
  if (id === 'GAP') { base = lt > 0.6 && lt < 2.6 ? 'scared' : 'surprised'; if (lt > 2.6) move = M.shrug(lt - 2.6); }
  if (t > OUTRO + 0.2) { move = M.waveFront(t); base = 'happy'; }
  const E = Object.assign({}, R.EXPR[base]);
  if (talking && E.eyes !== 'happy') E.mouth = e > 0.42 ? 'talkA' : 'talkO'; else if (talking) E.mouth = e > 0.42 ? 'laugh' : 'talkO';
  return R.draw('jake', { x, y: FLOOR, scale, facing: 1, pose: move, expr: E, outfit: 'jake_explorer', blink: (t % 3.3) < 0.12, t });
}

/* ---------------------------------------------------------------- HOOK: Jake drives a never-ending road */
const HOOKROAD = smooth([[-160, 760], [300, 720], [820, 800], [900, 960], [600, 1060], [200, 1080], [120, 1230], [420, 1350], [1240, 1330]], 10);
function hook(t) {
  let g = background(t, 0.5 + 0.08 * Math.sin(t));
  const dp = dpath(HOOKROAD);
  g += `<path d="${dp}" stroke="${OUT}" stroke-width="128" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${dp}" stroke="#4A4A50" stroke-width="116" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${dp}" stroke="#FFE14D" stroke-width="8" fill="none" stroke-dasharray="40 36" stroke-dashoffset="${f(-t * 160)}"/>`;
  // roadside flags popping
  const fl = ['USA', 'CAN', 'IDN', 'JPN', 'AUS', 'BRA', 'ARG', 'CHN', 'RUS', 'IND'];
  fl.forEach((id, k) => { const a = eBack((t - 0.3 - k * 0.12) / 0.4); if (a <= 0) return; const [px, py] = polyAt(HOOKROAD, 0.06 + k * 0.095); g += flag(id, px - 40, py - (k % 2 ? 150 : -80), 80 * a, (k % 2 ? -8 : 8)); });
  const u = clamp((t - 0.2) / 6.4), [jx, jy, ja] = polyAt(HOOKROAD, 0.04 + u * 0.92);
  const fc = Math.cos(ja) >= 0 ? 1 : -1;
  g += `<g transform="translate(${f(jx)},${f(jy + 20)}) rotate(${f(fc > 0 ? ja * 180 / Math.PI : ja * 180 / Math.PI - 180)})">${jeep(0, 0, 0.78, fc, t, true)}</g>`;
  const words = [['THIS ROAD', 0.5, 110, 250, '#FFFFFF'], ['NEEDS 14', 1.1, 120, 380, '#FFE14D'], ['COUNTRIES?!', 1.6, 120, 510, '#FFE14D']];
  for (const [w, t0, size, y, col] of words) { const a = eBack((t - t0) / 0.35); if (a <= 0) continue; g += `<g transform="translate(540,${y}) scale(${f(a * 100) / 100}) rotate(${f(-3 + 2 * Math.sin(t * 3))})">${outlined(0, 0, w, size, col, 'text-anchor="middle"')}</g>`; }
  const ha = eBack((t - 2.9) / 0.3);
  if (ha > 0) g += `<g transform="translate(800,630) rotate(${f(9 + 4 * Math.sin(t * 12))}) scale(${f(ha * 100) / 100})">${pill(-190, -48, 380, 96, '#FF3D7F', '+ A HOLE?!', 58)}</g>`;
  const ba = eBack((t - 4.7) / 0.4);
  if (ba > 0) g += `<g transform="translate(540,1520) scale(${f(ba * 100) / 100})"><rect x="-380" y="-58" width="760" height="116" rx="58" fill="#2B2118"/>
      <text x="-205" y="19" text-anchor="middle" ${FD} font-size="52" fill="#7CE6FF">SHORTEST</text>
      <path d="M-60,0 H60 M32,-24 L66,0 L32,24" stroke="#FFE14D" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${f(8 * Math.sin(t * 8))},0)"/>
      <text x="215" y="19" text-anchor="middle" ${FD} font-size="52" fill="#FF7A7A">LONGEST</text></g>`;
  return g;
}

/* ---------------------------------------------------------------- FINALE: Pan-American map + Darién Gap */
const NA = smooth([[120, 300], [230, 220], [400, 235], [560, 200], [760, 230], [900, 300], [880, 420], [820, 470], [760, 560], [700, 640], [690, 700], [720, 760], [650, 720], [600, 760], [560, 820], [600, 840], [560, 880], [600, 915], [640, 930], [600, 940], [520, 900], [430, 800], [380, 700], [300, 560], [250, 440], [180, 380], [120, 300]], 4);
const SA = smooth([[630, 955], [720, 960], [820, 1020], [900, 1080], [930, 1140], [880, 1220], [800, 1290], [720, 1360], [660, 1440], [622, 1505], [600, 1470], [600, 1380], [580, 1250], [560, 1120], [560, 1020], [590, 970], [630, 955]], 4);
const RN = smooth([[300, 250], [330, 330], [300, 420], [360, 520], [400, 620], [450, 720], [490, 800], [540, 870], [596, 922]], 8); // Prudhoe Bay -> Yaviza
const RS = smooth([[640, 968], [612, 1040], [592, 1140], [600, 1250], [612, 1350], [620, 1470]], 8); // Colombia -> Ushuaia
const LN = polyLen(RN), LS = polyLen(RS), LT = LN + LS;
function finale(t) {
  const lt = t - FIN, gl = t - GAPT;
  const drawU = eOut((lt - 0.6) / 4.2);                 // road drawing progress over the whole length
  const kmShown = PANKM * drawU;
  const zU = gl > 0 ? eOut(gl / 0.7) : 0;               // zoom into Panama for the gap
  const Z = lerp(0.98, 3.0, zU), fx = lerp(530, 618, zU), fy = lerp(860, 945, zU);
  let g = `<rect width="${W}" height="${H}" fill="#3BA7E8"/>`;
  for (let i = 0; i < 18; i++) g += `<path d="M${f(rnd(i, 1) * W)},${f(rnd(i, 2) * H)} q20,-10 40,0 t40,0" stroke="#fff" stroke-width="5" fill="none" opacity=".35"/>`;
  g += `<g transform="translate(540,880) scale(${f(Z * 1000) / 1000}) translate(${-fx},${-fy})">`;
  g += `<path d="${dpath(NA)}Z" fill="#7CCB63" stroke="${OUT}" stroke-width="${f(7 / Z)}" stroke-linejoin="round"/><path d="${dpath(SA)}Z" fill="#7CCB63" stroke="${OUT}" stroke-width="${f(7 / Z)}" stroke-linejoin="round"/>`;
  g += `<path d="M150,300 Q300,250 520,240 L560,214 Q400,226 230,226 Z" fill="#fff" opacity=".85"/>`; // arctic snow
  g += `<path d="M640,1180 Q700,1200 720,1260 L660,1300 Z" fill="#E9D27A" opacity=".9"/>`;          // desert hint
  const rw = 10 / Math.sqrt(Z);
  for (const P of [RN, RS]) g += `<path d="${dpath(P)}" stroke="#ffffff" stroke-width="${f(rw * 1.2)}" fill="none" stroke-linecap="round" opacity=".35"/>`;
  const onN = clamp(drawU * LT / LN), onS = clamp((drawU * LT - LN) / LS);
  if (onN > 0) g += `<path d="${dpath(RN)}" pathLength="1000" stroke="#E8273C" stroke-width="${f(rw)}" fill="none" stroke-linecap="round" stroke-dasharray="${f(onN * 1000)} 2000"/>`;
  if (onS > 0) g += `<path d="${dpath(RS)}" pathLength="1000" stroke="#E8273C" stroke-width="${f(rw)}" fill="none" stroke-linecap="round" stroke-dasharray="${f(onS * 1000)} 2000"/>`;
  // end points
  g += `<circle cx="300" cy="250" r="${f(12 / Math.sqrt(Z))}" fill="#fff" stroke="${OUT}" stroke-width="4"/><circle cx="620" cy="1470" r="${f(12 / Math.sqrt(Z))}" fill="#fff" stroke="${OUT}" stroke-width="4"/>`;
  if (gl < 0) {
    g += `<text x="330" y="236" ${FD} font-size="30" fill="${OUT}">ALASKA</text>`;
    if (onS >= 1) g += `<text x="640" y="1495" ${FD} font-size="30" fill="${OUT}">USHUAIA</text>`;
    if (drawU > 0 && drawU < 1) { const head = drawU * LT <= LN ? polyAt(RN, onN) : polyAt(RS, onS); g += `<g transform="translate(${f(head[0])},${f(head[1])})">${jeep(0, 6, 0.22, 1, t)}</g>`; }
  } else {
    // the gap: jungle, road-end sign, boat ferrying the jeep
    for (let i = 0; i < 16; i++) { const x = 596 + rnd(i, 1) * 50, y = 918 + rnd(i, 2) * 50, s = 0.6 + rnd(i, 3) * 0.5;
      g += `<g transform="translate(${f(x)},${f(y)}) scale(${f(s * 100) / 100})"><rect x="-1.5" y="0" width="3" height="10" fill="#6E4528"/><circle cx="0" cy="-2" r="8" fill="#2F8A3A" stroke="${OUT}" stroke-width="1.5"/></g>`; }
    const sa = eBack((gl - 0.35) / 0.3);
    if (sa > 0) g += `<g transform="translate(594,912) scale(${f(sa * 0.32 * 100) / 100})"><rect x="-3" y="-60" width="6" height="60" fill="#6E4528"/><rect x="-46" y="-92" width="92" height="40" rx="6" fill="#E8273C" stroke="${OUT}" stroke-width="4"/><text y="-64" text-anchor="middle" ${FD} font-size="20" fill="#fff">ROAD ENDS</text></g>`;
    const bu = eOut((gl - 2.4) / 1.8), bx = lerp(588, 650, bu), by = 930 + 28 * Math.sin(bu * Math.PI);
    if (gl > 2.2) g += `<g transform="translate(${f(bx)},${f(by)}) scale(0.11)"><path d="M-150,0 L150,0 L120,50 L-120,50 Z" fill="#fff" stroke="${OUT}" stroke-width="10"/>${jeep(0, 0, 0.8, 1, t)}</g>`;
    else g += `<g transform="translate(588,922) rotate(-20)">${jeep(0, 0, 0.09, 1, gl < 0.6 ? t : 0)}</g>`;
  }
  g += `</g>`;
  // UI overlays
  const ca = eBack((lt - 0.3) / 0.4);
  g += `<g transform="translate(250,1000) scale(${f(ca * 100) / 100})"><rect x="-220" y="-90" width="440" height="180" rx="34" fill="#2B2118" opacity=".9"/>
    <text x="0" y="-38" text-anchor="middle" ${FD} font-size="36" fill="#FFE14D">PAN-AMERICAN HWY</text>
    <text x="0" y="40" text-anchor="middle" ${FD} font-size="72" fill="#fff">${drawU >= 1 ? '≈' : ''}${fmtKm(kmShown)} km</text>
    <text x="0" y="78" text-anchor="middle" ${FB} font-size="26" fill="#cdbfa6">14 countries · 2 continents</text></g>`;
  if (gl < 0 && drawU >= 1) g += crown(250, 870, lt - 4.8, 0.9) + confetti(t, FIN + 4.8, 70);
  if (gl > 0) {
    const fa = Math.max(0, 0.6 - (gl - 0.3) * 2) * (gl > 0.3 ? 1 : 0);
    g += sticker(780, 380, gl - 0.6, ['NO ROAD!', '~100 KM', 'OF JUNGLE'], '#E8273C', -6, '#fff');
    if (gl > 2.3) g += sticker(800, 1360, gl - 2.3, ['TAKE', 'A BOAT!'], '#FFE14D', 7);
    if (fa > 0) g += `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(fa * 100) / 100}"/>`;
  }
  g += pill(170, 60, 740, 96, '#FFFFFF', 'THE LONGEST OF ALL 👑'.replace(' 👑', ''), 52, OUT);
  g += jake(t, 210, 0.6);
  return g;
}

/* ---------------------------------------------------------------- OUTRO */
function outro(t) {
  const lt = t - OUTRO;
  let g = background(t, 0.65);
  const ALL = DATA.concat([{ id: 'PAN', name: 'PAN-AMERICAN', km: PANKM }]);
  g += `<rect x="50" y="200" width="980" height="880" rx="48" fill="#FFF8EC" stroke="${OUT}" stroke-width="8"/>`;
  g += `<text x="540" y="282" text-anchor="middle" ${FD} font-size="58" fill="${OUT}">FULL RANKING</text>`;
  ALL.forEach((d, k) => {
    const a = eOut((lt - k * 0.05) / 0.35), y = 318 + k * 64;
    const bw = (30 + 420 * Math.sqrt(d.km / PANKM)) * a;
    g += `<g opacity="${f(a * 100) / 100}">${d.id === 'PAN' ? `<circle cx="113" cy="${y + 22}" r="24" fill="#3BA7E8" stroke="${OUT}" stroke-width="4"/><path d="M100,${y + 10} q10,-6 14,4 q4,10 -4,16 M116,${y + 30} q6,4 4,12" stroke="#7CCB63" stroke-width="7" fill="none"/>` : flag(d.id, 80, y, 66)}
      <text x="160" y="${y + 36}" ${FB} font-size="30" fill="${OUT}">${d.name}</text>
      <rect x="400" y="${y + 6}" width="${f(bw)}" height="40" rx="20" fill="${d.id === 'PAN' ? '#E8273C' : heatColor(d.km / MAXKM)}" stroke="${OUT}" stroke-width="4"/>
      <text x="${f(412 + bw)}" y="${y + 38}" ${FD} font-size="30" fill="${OUT}">${fmtKm(d.km)}</text></g>`;
  });
  g += crown(990, 318 + 10 * 64 + 12, lt - 0.6, 0.45);
  const pa = eBack((lt - 0.4) / 0.4);
  if (pa > 0) g += `<g transform="translate(410,1220) rotate(${f(-3 + 2 * Math.sin(t * 4))}) scale(${f(pa * 100) / 100})"><rect x="-330" y="-90" width="660" height="180" rx="40" fill="#FFE14D" stroke="${OUT}" stroke-width="8"/><path d="M160,86 L260,150 L100,88 Z" fill="#FFE14D" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><rect x="104" y="80" width="54" height="12" fill="#FFE14D"/>
    <text x="0" y="-14" text-anchor="middle" ${FD} font-size="56" fill="${OUT}">WHICH ONE WOULD</text><text x="0" y="52" text-anchor="middle" ${FD} font-size="56" fill="#FF3D7F">YOU DRIVE?</text></g>`;
  const ka = eBack((lt - 1.2) / 0.35);
  if (ka > 0) g += `<g transform="translate(410,1410) scale(${f(ka * (1 + 0.05 * Math.sin(t * 10)) * 100) / 100})">${pill(-230, -44, 460, 88, '#FF3D3D', 'COMMENT BELOW!', 46)}</g>`;
  g += jake(t, 870, 0.74);
  g += confetti(t, OUTRO + 1.2, 50);
  return g;
}

/* ---------------------------------------------------------------- FRAME */
window.frame = function (t) {
  let g;
  if (t < HOOK_END) g = hook(t);
  else if (t >= OUTRO) g = outro(t);
  else if (t >= FIN) g = finale(t);
  else {
    let idx = DATA.findIndex(d => t >= d.t0 && t < d.t1); if (idx < 0) idx = N - 1;
    const d = DATA[idx], lt = t - d.t0;
    const countEnd = SEG[d.id].t0 - d.t0 + d.cs + 0.9;
    const prevHeat = idx ? DATA[idx - 1].km / MAXKM : 0.1;
    const heat = lerp(prevHeat, d.km / MAXKM, eOut((lt - 0.4) / 1.4));
    const flash = Math.max(0, 0.25 - (lt - countEnd) * 1.5) * (lt > countEnd ? 1 : 0);
    g = background(t, heat, flash);
    const enter = lt / 0.35, exit = (t - (d.t1 - 0.22)) / 0.22, dir = idx % 2 ? -1 : 1;
    const dx = (1 - eBack(enter)) * 1100 * dir + (exit > 0 ? -eIn(exit) * 1100 * dir : 0);
    const shakeAmt = d.km > 9000 && lt > countEnd && lt < countEnd + 0.5 ? (1 - (lt - countEnd) / 0.5) * (d.id === 'AUS' ? 20 : 10) : 0;
    const sx = shakeAmt * Math.sin(t * 90), sy = shakeAmt * Math.cos(t * 77);
    const z = 1 + 0.05 * Math.exp(-lt * 3) + 0.015 * Math.sin(t * 1.7), rot = 0.8 * Math.sin(t * 1.1 + idx);
    g += `<g transform="translate(${f(540 + dx + sx)},${f(631 + sy)}) scale(${f(z * 1000) / 1000}) rotate(${f(rot)}) translate(-540,-631)">${card(d, t)}</g>`;
    g += speedLines(t, Math.max(1 - enter * 1.6, exit > 0 ? exit : 0), dir);
    g += topBar(t, idx);
    g += leaderboard(t, idx);
    g += jake(t);
  }
  if (t < 0.3) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f(1 - t / 0.3)}"/>`;
  if (t > window.DURATION - 0.5) g += `<rect width="${W}" height="${H}" fill="#000" opacity="${f((t - window.DURATION + 0.5) / 0.5)}"/>`;
  document.getElementById('root').innerHTML = g;
};
window.EXTRA_DEFS = `<clipPath id="flagclip"><rect width="300" height="200" rx="20"/></clipPath>
<radialGradient id="vign" cx="50%" cy="40%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".35"/></radialGradient>`;
