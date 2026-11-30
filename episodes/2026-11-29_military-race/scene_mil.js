/* Military strength race: full 120 s video. Built as data_mil.js + data_tl.js + race.js + race_v.js + this file. */
window.DURATION = window.TL.DUR;
window.EXTRA_DEFS = window.RACE_DEFS + window.RACE_V_DEFS;
const ez = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
/* video time -> year: slower through the wars and the Soviet collapse */
const YK = [[0, 1880], [4, 1880], [26, 1913], [38, 1919], [48, 1938], [62, 1946], [82, 1989], [90, 1993], [110, 2022], [120, 2022.99]];
function yearAt(t) { for (let i = 0; i < YK.length - 1; i++) { const [a, ya] = YK[i], [b, yb] = YK[i + 1]; if (t <= b) return ya + (yb - ya) * (t - a) / (b - a); } return 2022.99; }
/* camera: glides between jets. [time, focus country or null (whole row), zoom] */
const CK = [[0, null, 1], [6, 'CHN', 1.4], [12, 'RUS', 1.4], [15, 'UKG', 1.45], [22, null, 1], [26, 'GMY', 1.5], [36, 'GMY', 1.3], [39, null, 1], [41, 'RUS', 1.45], [47, null, 1.05],
  [49, 'USA', 1.5], [59, 'USA', 1.35], [62, null, 1], [65, 'RUS', 1.35], [70, 'CHN', 1.35], [74, 'IND', 1.4], [79, 'USA', 1.35], [82, 'RUS', 1.55], [89, null, 1.05],
  [91, 'CHN', 1.45], [95, 'IND', 1.45], [99, 'PRK', 1.5], [103.5, 'RUS', 1.45], [106.5, null, 1], [120, null, 1]];
const EVENTS = [[0.3, 5.5, 'WHO HAD THE STRONGEST MILITARY?'], [15, 22, '1900: the British Empire leads'], [26, 37, 'WORLD WAR ONE'], [40, 47, '1930s: the Red Army grows'],
  [48, 61, 'WORLD WAR TWO'], [63, 80, 'THE COLD WAR'], [82, 89, '1991: the USSR collapses'], [91, 98, 'China climbs'], [99, 104, 'North Korea: huge army']];
function camAt(t, Y) {
  let i = 0; while (i < CK.length - 2 && t >= CK[i + 1][0]) i++;
  const [a, fa, za] = CK[i], [b, fb, zb] = CK[i + 1], u = ez((t - a) / Math.min(2.2, b - a));
  const pt = (f, z) => { if (!f) return { x: 555, y: null, z }; const p = window.jetFocusV(f, Y); if (!p) return { x: 555, y: null, z: 1 }; return { x: Math.max(540 / z, Math.min(1080 - 540 / z, p.x)), y: p.y, z }; };
  const A = pt(fa, za), B = pt(fb, zb);
  const rowY = window.jetFocusV('USA', Y).y;   // all jets share the same row (same year)
  return { z: lerp(A.z, B.z, u), fx: lerp(A.x, B.x, u), fy: rowY + lerp(A.y === null ? 100 : 160, B.y === null ? 100 : 160, u) };
}
function capAt(t) { return window.TL.CAPS.find(c => t >= c.t0 - .05 && t < c.t1); }
function jakeFace(t) {
  const c = capAt(t), i = Math.round(t * 30), e = window.TL.ENV[i] || 0;
  if (e > .16) return ((Math.floor(t * 9) + (e > .55 ? 1 : 0)) % 2) ? 'talkO' : 'talkA';
  return c ? c.expr : 'happy';
}
function captionBox(t) {
  const c = capAt(t); if (!c) return '';
  const words = c.txt.split(' '), lines = []; let cur = '';
  words.forEach(w => { if ((cur + ' ' + w).trim().length > 26) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) lines.push(cur.trim());
  const h = 24 + lines.length * 50, y0 = 1900 - h - 20;
  let g = `<path d="M300,${1850} L330,${y0 + h - 30} L330,${y0 + h - 70} Z" fill="#FFFFFF"/><rect x="320" y="${y0}" width="740" height="${h}" rx="26" fill="#FFFFFF" stroke="#0A0F1E" stroke-width="4"/>`;
  lines.forEach((l, k) => g += `<text x="345" y="${y0 + 56 + k * 50}" font-family="'Baloo 2', cursive" font-size="40" fill="#0A0F1E">${l.replace(/&/g, '&amp;')}</text>`);
  return g;
}
function finalPanel(t, Y) {
  const k = ez((t - 110.5) / .6); if (k <= 0) return '';
  const S = window.MIL.series, C = window.COUNTRY;
  const top = Object.keys(C).filter(s => S[s]['2022'] !== undefined).sort((a, b) => S[b]['2022'] - S[a]['2022']).slice(0, 5);
  let g = `<g opacity="${k.toFixed(2)}" transform="translate(540,1080) scale(${(0.8 + .2 * k).toFixed(3)}) translate(-540,-1080)"><rect x="90" y="700" width="900" height="${150 + top.length * 92}" rx="40" fill="#0A0F1E" fill-opacity=".92" stroke="#FFD93D" stroke-width="6"/>`;
  g += `<text x="540" y="790" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="60" fill="#FFD93D">TOP 5 IN 2022</text>`;
  top.forEach((s, i) => { const y = 850 + i * 92; g += `<text x="150" y="${y + 52}" font-family="'Baloo 2', cursive" font-size="54" fill="#fff">#${i + 1}</text><use href="#fl_${C[s].fl(2022)}" x="250" y="${y + 8}" width="84" height="56"/><text x="360" y="${y + 52}" font-family="'Baloo 2', cursive" font-size="50" fill="#fff">${C[s].nm(2022)}</text><text x="940" y="${y + 52}" text-anchor="end" font-family="'Baloo 2', cursive" font-size="48" fill="${C[s].c}">${S[s]['2022'].toFixed(1)}%</text>`; });
  return g + '</g>';
}
window.frame = function (t) {
  const Y = yearAt(t), cam = camAt(t, Y);
  const ev = EVENTS.find(e => t >= e[0] && t < e[1]);
  let i = 0; while (i < CK.length - 2 && t >= CK[i + 1][0]) i++;
  const focus = CK[i][1];
  let g = window.drawRaceV(Y, t, cam, ev ? ev[2] : null, { focus, jake: { expr: jakeFace(t) } });
  g += finalPanel(t, Y) + captionBox(t);
  if (t < .4) g += `<rect width="1080" height="1920" fill="#000" opacity="${(1 - t / .4).toFixed(2)}"/>`;
  if (t > window.DURATION - .8) g += `<rect width="1080" height="1920" fill="#000" opacity="${((t - window.DURATION + .8) / .8).toFixed(2)}"/>`;
  document.getElementById('root').innerHTML = g;
};
