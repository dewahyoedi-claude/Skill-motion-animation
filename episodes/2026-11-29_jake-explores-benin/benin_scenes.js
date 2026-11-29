/* Jake explores Benin: code-drawn scenes (0 credits). Appended after ../2026-11-29_world-houses/preview_scene.js (helpers). */
window.EXTRA_DEFS += `
<linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA8B8"/><stop offset="1" stop-color="#3E7488"/></linearGradient>
<linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2F6B"/><stop offset=".45" stop-color="#C8607A"/><stop offset=".8" stop-color="#F6A55A"/><stop offset="1" stop-color="#FCD38A"/></linearGradient>
<linearGradient id="savanna" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CC8EE"/><stop offset=".7" stop-color="#E6EFD8"/><stop offset="1" stop-color="#F4E2B0"/></linearGradient>
<linearGradient id="mud" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B8784A"/><stop offset=".5" stop-color="#D49A66"/><stop offset="1" stop-color="#A8683A"/></linearGradient>`;
const BJ = { TT: (x, y, s, t, f) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${f}" stroke="${OUT}" stroke-width="${s * .16}" paint-order="stroke">${t}</text>` };
function stilt(x, y, s, wall, roof, seed) {
  let g = `<g transform="translate(${x},${y}) scale(${s})">`;
  for (let i = 0; i < 5; i++) g += `<path d="M${-80 + i * 40},0 V110" stroke="#5A3E22" stroke-width="7"/>`;
  g += `<rect x="-95" y="-6" width="190" height="14" fill="#7A5634" ${S(3)}/><rect x="-80" y="-120" width="160" height="114" fill="${wall}" ${S(4)}/>`;
  for (let i = 0; i < 9; i++) g += `<path d="M${-74 + i * 18},-118 V-8" stroke="#00000022" stroke-width="3"/>`;
  g += `<rect x="-18" y="-80" width="36" height="74" fill="#3B2A1E" ${S(3)}/><rect x="40" y="-90" width="26" height="24" fill="#3B2A1E" ${S(2)}/>`;
  g += roof === 'tin' ? `<path d="M-100,-114 L0,-178 L100,-114 Z" fill="#9AA0A6" ${S(4)}/><path d="M-60,-140 h120 M-30,-158 h60" stroke="#7A8088" stroke-width="3"/>` : `<path d="M-104,-110 L0,-190 L104,-110 Z" fill="url(#thatch)" ${S(4)}/>`;
  return g + `<rect x="-95" y="110" width="190" height="40" fill="#2E5A6A" opacity=".35"/></g>`;
}
function pirogue(x, y, s, cargo, flip = 1) {
  let g = `<g transform="translate(${x},${y}) scale(${s * flip},${s})"><path d="M-120,0 Q0,40 120,0 L104,-12 Q0,14 -104,-12 Z" fill="#6E4528" ${S(4)}/>`;
  if (cargo) [-60, -20, 20].forEach((cx, i) => g += `<ellipse cx="${cx}" cy="-16" rx="20" ry="14" fill="${['#F2C230', '#E86A3A', '#5EB04A'][i]}" ${S(3)}/>`);
  return g + '</g>';
}
function elephant(x, y, s, fl = 1) { return `<g transform="translate(${x},${y}) scale(${s * fl},${s})"><ellipse cx="0" cy="-90" rx="90" ry="62" fill="#8A8A8A" ${S(4)}/><path d="M-60,-40 v40 h26 v-40 M30,-40 v40 h26 v-40" fill="#7A7A7A" ${S(4)}/><path d="M70,-130 q50,-10 56,40 q4,40 -10,70 q-10,6 -14,-6 q8,-30 0,-60 q-10,-14 -32,-14 Z" fill="#8A8A8A" ${S(4)}/><path d="M60,-140 q-40,-6 -40,40 q20,16 40,-6 Z" fill="#9A9A9A" ${S(3)}/><circle cx="96" cy="-118" r="4" fill="${OUT}"/><path d="M110,-96 q14,6 20,-2" stroke="#F4F1EA" stroke-width="6" fill="none"/><path d="M-88,-96 q-14,10 -10,30" fill="none" ${S(4)}/></g>`; }
function lion(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-30" rx="70" ry="30" fill="#D8A050" ${S(4)}/><circle cx="62" cy="-54" r="40" fill="#8A5A2A" ${S(4)}/><circle cx="66" cy="-52" r="26" fill="#E0AC5A" ${S(3)}/><circle cx="74" cy="-58" r="3" fill="${OUT}"/><circle cx="58" cy="-58" r="3" fill="${OUT}"/><path d="M62,-44 q4,4 8,0" fill="none" ${S(2)}/><path d="M-70,-30 q-30,-10 -26,-40" fill="none" ${S(5)}/><path d="M-50,-4 h40 M10,-4 h40" ${S(6)}/></g>`; }
function acacia(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 V-120 M0,-80 L-40,-140 M0,-90 L40,-150" stroke="#5A3E22" stroke-width="12" fill="none"/><ellipse cx="0" cy="-160" rx="130" ry="30" fill="#5E8A3A" ${S(4)}/></g>`; }
function baobab(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-36,0 Q-46,-120 -30,-200 H30 Q46,-120 36,0 Z" fill="#9A7A5A" ${S(4)}/><path d="M-30,-200 l-50,-40 M-10,-200 l-10,-60 M10,-200 l20,-60 M30,-200 l50,-40" stroke="#8A6A4A" stroke-width="12" stroke-linecap="round"/>${[-80, -20, 30, 80].map(cx => `<circle cx="${cx}" cy="-250" r="26" fill="#6E9A3A" ${S(3)}/>`).join('')}</g>`; }
function tata(x, y, s) {
  let g = `<g transform="translate(${x},${y}) scale(${s})"><rect x="-150" y="-110" width="300" height="110" fill="url(#mud)" ${S(4)}/>`;
  [-130, -40, 50, 130].forEach((cx, i) => {
    const h = i % 2 ? 200 : 170;
    g += `<rect x="${cx - 36}" y="${-h}" width="72" height="${h}" fill="url(#mud)" ${S(4)}/>`;
    g += i % 2 ? `<ellipse cx="${cx}" cy="${-h - 30}" rx="40" ry="34" fill="#C08858" ${S(4)}/><path d="M${cx - 42},${-h - 50} L${cx},${-h - 110} L${cx + 42},${-h - 50} Z" fill="url(#thatch)" ${S(4)}/>`
               : `<path d="M${cx - 46},${-h + 4} L${cx},${-h - 60} L${cx + 46},${-h + 4} Z" fill="url(#thatch)" ${S(4)}/>`;
    for (let k = 0; k < 4; k++) g += `<path d="M${cx - 30},${-h + 40 + k * 30} h60" stroke="#00000018" stroke-width="3"/>`;
  });
  g += `<path d="M-20,0 V-60 Q0,-80 20,-60 V0 Z" fill="#3B2A1E" ${S(3)}/><rect x="-150" y="-118" width="300" height="12" fill="#A8683A" ${S(3)}/>`;
  return g + '</g>';
}
function ganvie(t) {
  let g = `<rect width="1080" height="1920" fill="url(#skyBlue)"/>` + cloud(250, 220, .8) + cloud(820, 330, .6) + gull(600, 260) + gull(660, 230, .7);
  g += `<path d="M0,760 Q300,730 600,750 T1080,740 V800 H0 Z" fill="#5E9A4A" ${S(3)}/>` + palm(60, 790, 220, 20) + palm(1020, 780, 200, -20);
  g += `<rect x="0" y="790" width="1080" height="1130" fill="url(#lake)"/>`;
  [[150, 900, .5, '#C8A06A', 'tin'], [380, 880, .45, '#B88A5A', 'thatch'], [620, 895, .5, '#D0A878', 'tin'], [860, 885, .45, '#B8905A', 'thatch'], [1010, 905, .5, '#C8A06A', 'tin'],
   [90, 1080, .8, '#C89A60', 'thatch'], [420, 1060, .75, '#D2AA74', 'tin'], [800, 1075, .8, '#B8885A', 'thatch']].forEach(([x, y, s, w, r], i) => g += stilt(x, y, s, w, r, i));
  for (let i = 0; i < 40; i++) g += `<path d="M${(i * 137) % 1080},${820 + (i * 71) % 1000} q16,-6 32,0" stroke="#A8D0DA" stroke-width="4" fill="none" opacity=".7"/>`;
  g += pirogue(260, 1220, .8, true) + person(260, 1210, .55, '#E86A3A', '#5E3720', `<path d="M-22,-104 q22,-30 44,0" fill="#F2C230" ${S(3)}/>`) + pirogue(880, 1260, .7, true, -1) + person(880, 1250, .5, '#2F6FC0', '#5E3720');
  g += pirogue(640, 1200, .6, false) + person(640, 1190, .45, '#3E8C6A', '#7A4A2C');
  for (let i = 0; i < 18; i++) g += `<ellipse cx="${(i * 173) % 1080}" cy="${1360 + (i * 97) % 520}" rx="${22 + i % 3 * 8}" ry="9" fill="#5EA05A" ${S(2)}/>`;
  g += `<path d="M170,1640 L910,1640 L880,1610 L200,1610 Z" fill="#4A2E18" ${S(4)}/>`;
  g += ch('jake', 560, M.sitGround(0.3), 'surprised', 'jake_explorer', { scale: .95, y: 1700, groundAll: true });
  g += `<path d="M150,1630 L930,1630 L880,1740 Q540,1810 200,1740 Z" fill="#6E4528" ${S(5)}/><path d="M160,1650 H920" stroke="#8A5A30" stroke-width="10"/><path d="M820,1500 L980,1820" stroke="#8A5A30" stroke-width="14"/><ellipse cx="985" cy="1830" rx="26" ry="50" fill="#8A5A30" ${S(4)} transform="rotate(-28,985,1830)"/>`;
  for (let i = 0; i < 6; i++) g += `<path d="M${120 + i * 160},1800 q30,-10 60,0" stroke="#A8D0DA" stroke-width="5" fill="none"/>`;
  g += `<path d="M40,1320 h160 M60,1320 v-120 M180,1320 v-120" stroke="#5A3E22" stroke-width="6"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${60 + i * 17},1210 q8,60 0,110" stroke="#C8B890" stroke-width="2" fill="none"/>`).join('');
  g += gull(380, 1420, 1.2) + gull(430, 1400, .9);
  return g + placeTag('Ganvié, Benin') + label(40, 300, ['🛶 ~20,000 people live on', '   Lake Nokoué in stilt houses', '✊ "Ganvié" = "we survived":', '   a refuge from slave raiders'], 520);
}
function doorNoReturn(t) {
  let g = `<rect width="1080" height="1920" fill="url(#sunset)"/><circle cx="540" cy="980" r="150" fill="#FFD9A0" opacity=".85"/>`;
  g += `<rect x="0" y="1000" width="1080" height="200" fill="#6A5A9A"/>`; for (let i = 0; i < 14; i++) g += `<path d="M${(i * 97) % 1080},${1020 + (i * 13) % 160} h${40 + (i % 3) * 20}" stroke="#FFD9A0" stroke-width="4" opacity=".7"/>`;
  g += `<rect x="0" y="1200" width="1080" height="720" fill="#E8C890"/>` + palm(80, 1260, 360, 30) + palm(1000, 1240, 320, -30);
  g += `<path d="M300,1300 V820 Q540,640 780,820 V1300 H700 V880 Q540,760 380,880 V1300 Z" fill="#C8B8A8" ${S(6)}/>`;
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) g += person(330 + k * 22, 900 + r * 100, .22, '#8A7A6A', '#8A7A6A') + person(706 + k * 22, 900 + r * 100, .22, '#8A7A6A', '#8A7A6A');
  g += `<path d="M300,1300 H780" stroke="${OUT}" stroke-width="6"/>`;
  for (let i = 0; i < 30; i++) g += `<ellipse cx="${(i * 131) % 1080}" cy="${1330 + (i * 61) % 560}" rx="${6 + i % 3 * 3}" ry="4" fill="#C8A870"/>`;
  for (let i = 0; i < 6; i++) g += `<path d="M${120 + i * 160},1220 q40,-14 80,0" stroke="#fff" stroke-width="6" fill="none" opacity=".8"/>`;
  [[150, 1480], [930, 1500], [240, 1760], [860, 1780]].forEach(([x, y], i) => g += `<g transform="translate(${x},${y})"><path d="M-30,0 q30,-40 60,0 Z" fill="${['#F2D0A0', '#E8B8A0', '#F4E0C0', '#E0C0A0'][i]}" ${S(3)}/><path d="M-20,-4 l10,-20 M0,-4 v-24 M20,-4 l-10,-20" stroke="#C8987A" stroke-width="2"/></g>`);
  g += flower(480, 1700, '#E86A3A', 16) + flower(620, 1720, '#F2C230', 14) + `<path d="M470,1760 h160" stroke="#3E7D33" stroke-width="6"/>`;
  g += ch('jake', 540, M.idleFront(0.3), 'sad', 'jake_casual', { scale: 1.0, y: 1600 });
  return g + placeTag('Ouidah, Benin') + label(40, 300, ['🕊️ The Door of No Return:', '   over a million enslaved people', '   were shipped from here'], 520);
}
function tataSomba(t) {
  let g = `<rect width="1080" height="1920" fill="url(#savanna)"/>` + sun(860, 240, 70, '#FFF0B0') + cloud(250, 260, .6);
  g += `<path d="M0,900 Q300,840 600,880 T1080,860 V1000 H0 Z" fill="#B8A060" ${S(3)}/>` + baobab(140, 1020, .9) + baobab(980, 980, .6);
  g += `<rect x="0" y="980" width="1080" height="940" fill="#D9B878"/>`;
  g += tata(560, 1300, 1.25) + tata(200, 1060, .5) + tata(880, 1050, .45);
  g += goat(330, 1420) + goat(760, 1440, -1) + chicken(420, 1460);
  g += ground(1350, 9, ['#B89A60', '#8A7A4A', '#C8A870'], ['stone', 'tuft', 'pebble']);
  g += ch('jake', 860, M.point(0.4), 'happy', 'jake_explorer', { scale: 1.0, y: 1620, facing: -1 });
  return g + placeTag('Atakora, northern Benin') + label(40, 300, ['🏰 Tata Somba: two-storey', '   mud tower houses', '🐐 Animals sleep downstairs,', '   the family upstairs'], 520);
}
function pendjari(t) {
  let g = `<rect width="1080" height="1920" fill="url(#savanna)"/>` + sun(220, 240, 70, '#FFF0B0') + gull(700, 300) + gull(760, 270, .7);
  g += `<path d="M0,880 Q270,830 540,870 T1080,850 V1000 H0 Z" fill="#9AB06A" ${S(3)}/>` + acacia(160, 960, .9) + acacia(900, 940, .7) + acacia(620, 930, .5);
  g += `<rect x="0" y="960" width="1080" height="960" fill="#E0C27A"/>`;
  for (let i = 0; i < 60; i++) g += `<path d="M${(i * 53) % 1080},${1000 + (i * 37) % 600} l6,-26 l6,22 l6,-30 l6,26" fill="#C8A050" ${S(2)}/>`;
  g += `<ellipse cx="560" cy="1250" rx="360" ry="70" fill="#6FA8B8" ${S(4)}/><ellipse cx="560" cy="1240" rx="300" ry="44" fill="#8FC0CC"/>`;
  g += elephant(760, 1230, 1.4) + elephant(980, 1190, .9, -1) + elephant(440, 1170, .75) + elephant(300, 1150, .5, -1);
  for (let i = 0; i < 10; i++) g += `<ellipse cx="${(i * 211) % 1080}" cy="${1500 + (i * 83) % 380}" rx="${50 + i % 3 * 20}" ry="${30 + i % 2 * 10}" fill="${i % 2 ? '#7A9A4A' : '#8AAA5A'}" ${S(3)}/>`;
  g += lion(200, 1420, 1.2);
  g += ch('jake', 620, M.point(0.3), 'surprised', 'jake_explorer', { scale: 1.0, y: 1700 });
  return g + placeTag('Pendjari National Park') + label(40, 300, ['🐘 Elephants, lions and', '   cheetahs: one of West', "   Africa's last wild refuges"], 500);
}
window.frame = function (t) {
  const s = Math.min(3, Math.floor(t));
  document.getElementById('root').innerHTML = [ganvie, doorNoReturn, tataSomba, pendjari][s](t) + `<rect width="1080" height="1920" fill="url(#vig)"/>`;
};
window.DURATION = 4;
