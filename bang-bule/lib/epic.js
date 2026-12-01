// Epic African backdrops (1080x1920). Each leaves the lower ~420px as ground for characters.
const sky = (id, stops) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
const OLc = '#2b1a0e';
function acacia(x, y, sc, col = '#3e2614', crown = '#4f772d') { return `<g transform="translate(${x},${y}) scale(${sc})"><path d="M0,0 L-8,-160 L-60,-230 M-8,-160 L50,-240 M-8,-110 L-50,-150" stroke="${col}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-170,-240 Q-120,-300 0,-300 Q140,-305 190,-245 Q60,-215 -170,-240Z" fill="${crown}" stroke="${OLc}" stroke-width="7"/></g>`; }
function giraffe(x, y, sc, f, ph = 0) { const b = Math.sin(f * .05 + ph) * 3; return `<g transform="translate(${x},${y}) scale(${sc})"><path d="M-60,-150 L60,-150 L70,-100 L-70,-100Z" fill="#e9a23b" stroke="${OLc}" stroke-width="6"/>${[-55, -25, 25, 55].map(lx => `<path d="M${lx},-100 L${lx},0" stroke="${OLc}" stroke-width="14"/><path d="M${lx},-100 L${lx},0" stroke="#e9a23b" stroke-width="8"/>`).join('')}<path d="M40,-140 L${90 + b},-330 L${115 + b},-320 L66,-130Z" fill="#e9a23b" stroke="${OLc}" stroke-width="6"/><path d="M${80 + b},-340 Q${120 + b},-360 ${150 + b},-330 L${110 + b},-315Z" fill="#e9a23b" stroke="${OLc}" stroke-width="6"/>${[[-30, -130], [10, -120], [-50, -112], [70, -220], [88, -280]].map(([px, py]) => `<circle cx="${px}" cy="${py}" r="9" fill="#8d4a1c"/>`).join('')}</g>`; }
function sunDisc(x, y, r, col) { return `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${col}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`; }
function groundBand(y, col, edge = '#2b1a0e') { return `<path d="M-40,${y} Q540,${y - 60} 1120,${y} L1120,1960 L-40,1960Z" fill="${col}" stroke="${edge}" stroke-width="8"/>`; }
// 1 Savanna + Kilimanjaro (Tanzania)
function bgKilimanjaro(f) { let s = sky('gK', [[0, '#ffb36b'], [.45, '#ffd9a0'], [.6, '#f6e2b3']]) + sunDisc(820, 650, 90, '#fff1a8');
  s += `<path d="M-60,1260 L300,980 Q420,900 540,890 Q660,900 780,980 L1140,1260Z" fill="#7d6aa8" stroke="${OLc}" stroke-width="8"/><path d="M380,940 Q460,895 540,890 Q620,895 700,940 Q640,960 600,940 Q560,980 520,945 Q470,970 380,940Z" fill="#fff" stroke="${OLc}" stroke-width="5"/>`;
  s += groundBand(1300, '#c9a050') + acacia(200, 1360, 1.1) + acacia(880, 1330, .8) + giraffe(640, 1520, .9, f);
  for (let i = 0; i < 18; i++) s += `<path d="M${i * 64},1480 l8,-26 l8,26" stroke="#8a6d2f" stroke-width="5" fill="none"/>`; return s + groundBand(1560, '#a0763a'); }
// 2 Victoria Falls (Zambia / Zimbabwe)
function bgVicFalls(f) { let s = sky('gV2', [[0, '#7fc8f8'], [.5, '#cfeffd']]);
  s += `<path d="M-40,700 L1120,700 L1120,860 L-40,860Z" fill="#4f772d" stroke="${OLc}" stroke-width="7"/><path d="M-40,860 L1120,860 L1120,1500 L-40,1500Z" fill="#6b4c35" stroke="${OLc}" stroke-width="7"/>`;
  s += `<path d="M-40,860 Q540,840 1120,860 L1120,1500 L-40,1500Z" fill="#eaf7ff"/>`;
  for (let i = 0; i < 26; i++) { const x = i * 43 + 10, off = (f * 10 + i * 53) % 160; s += `<path d="M${x},${860 + off} V${990 + off}" stroke="#b5e2f7" stroke-width="${6 + (i % 3) * 3}" stroke-linecap="round" opacity=".9"/><path d="M${x + 18},${940 + (off + 80) % 160} V${1060 + (off + 80) % 160}" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>`; }
  s += `<path d="M-40,860 Q540,840 1120,860" stroke="#2b1a0e" stroke-width="7" fill="none"/>`;
  s += `<ellipse cx="540" cy="1480" rx="700" ry="140" fill="#fff" opacity=".8"/>${['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'].map((c, i) => `<path d="M60,1420 A520,420 0 0 1 1020,1420" stroke="${c}" stroke-width="18" fill="none" opacity=".55" transform="translate(0,${i * 18})"/>`).join('')}`;
  return s + groundBand(1560, '#4f772d') + `<path d="M-40,1700 Q540,1650 1120,1700 L1120,1960 L-40,1960Z" fill="#7a5a3a" stroke="${OLc}" stroke-width="8"/>`; }
// 3 Nairobi skyline with giraffes (Kenya)
function bgNairobi(f) { let s = sky('gN', [[0, '#8ecae6'], [.55, '#e0f4ff']]);
  const bl = [[120, 160, 420], [260, 120, 560], [370, 90, 380], [470, 140, 640], [600, 110, 470], [700, 160, 520], [850, 120, 400], [960, 100, 300]];
  for (const [x, w, h] of bl) s += `<rect x="${x - w / 2}" y="${1260 - h}" width="${w}" height="${h}" fill="#9aa5b1" stroke="${OLc}" stroke-width="6"/>${[...Array(Math.floor(h / 60))].map((_, r) => `<rect x="${x - w / 2 + 16}" y="${1260 - h + 24 + r * 60}" width="${w - 32}" height="20" fill="#cfe8ff" opacity=".8"/>`).join('')}`;
  s += `<rect x="455" y="560" width="30" height="80" fill="#9aa5b1" stroke="${OLc}" stroke-width="5"/>`;
  s += groundBand(1260, '#c9a050') + acacia(160, 1420, .8) + giraffe(380, 1560, .85, f) + giraffe(820, 1540, .75, f, 2);
  return s + groundBand(1600, '#a0763a'); }
// 4 Pyramids of Giza (Egypt)
function bgPyramids(f) { let s = sky('gP', [[0, '#ffb25e'], [.5, '#ffe0a3']]) + sunDisc(220, 600, 80, '#fff1a8');
  for (const [x, w, h, c] of [[300, 520, 420, '#e0b46a'], [700, 640, 520, '#d9a85a'], [960, 300, 220, '#e7c07a']]) s += `<path d="M${x - w / 2},1300 L${x},${1300 - h} L${x + w / 2},1300Z" fill="${c}" stroke="${OLc}" stroke-width="8" stroke-linejoin="round"/><path d="M${x},${1300 - h} L${x + w * .12},1300" stroke="#b98a45" stroke-width="5"/>${[...Array(6)].map((_, i) => `<path d="M${x - w / 2 + (i + 1) * w / 14},${1300 - (i + 1) * h / 7} L${x + w / 2 - (i + 1) * w / 14},${1300 - (i + 1) * h / 7}" stroke="#b98a45" stroke-width="3" opacity=".6"/>`).join('')}`;
  s += groundBand(1290, '#e8c98a');
  for (let i = 0; i < 3; i++) { const x = (f * 1.5 + i * 140) % 1300 - 100; s += `<g transform="translate(${n1(x)},1420) scale(.55)"><path d="M-60,-60 Q-30,-120 0,-70 Q30,-130 60,-60 L70,-40 L-70,-40Z" fill="#a0763a" stroke="${OLc}" stroke-width="6"/><path d="M60,-60 L100,-120 L120,-110" stroke="#a0763a" stroke-width="14" fill="none"/><path d="M-50,-40 V0 M-20,-40 V0 M20,-40 V0 M50,-40 V0" stroke="#a0763a" stroke-width="10"/></g>`; }
  return s + groundBand(1580, '#d9b070'); }
// 5 Table Mountain, Cape Town (South Africa)
function bgTableMountain(f) { let s = sky('gT2', [[0, '#5fa8d3'], [.5, '#cae9ff']]);
  s += `<path d="M-40,1240 L-40,1100 L90,1020 L170,1000 L230,760 L870,756 L930,960 L1010,1010 L1120,1080 L1120,1240Z" fill="#6b705c" stroke="${OLc}" stroke-width="8" stroke-linejoin="round"/>${[300, 420, 540, 660, 780].map(x => `<path d="M${x},770 L${x - 30},1180" stroke="#565b48" stroke-width="5" opacity=".7"/>`).join('')}<path d="M240,758 Q550,700 860,754 Q700,782 550,770 Q400,786 240,758Z" fill="#fff" opacity=".95"/><path d="M-40,1000 L60,860 L130,1000Z" fill="#7b8068" stroke="${OLc}" stroke-width="6"/>`;
  s += `<path d="M-40,1240 L1120,1240 L1120,1330 L-40,1330Z" fill="#1fb5c9"/>${[...Array(10)].map((_, i) => `<rect x="${60 + i * 100}" y="${1160 - (i % 3) * 30}" width="60" height="${80 + (i % 3) * 30}" fill="#f1faee" stroke="${OLc}" stroke-width="4"/>`).join('')}`;
  return s + groundBand(1340, '#90a955') + groundBand(1640, '#7a5a3a'); }
// 6 Avenue of the Baobabs (Madagascar) at sunset
function baobab(x, sc) { return `<g transform="translate(${x},1420) scale(${sc})"><path d="M-55,0 Q-65,-300 -40,-520 L40,-520 Q65,-300 55,0Z" fill="#8d5a3b" stroke="${OLc}" stroke-width="8"/><path d="M-40,-520 Q-90,-560 -110,-600 M-20,-520 Q-30,-580 -40,-620 M10,-520 Q20,-590 30,-630 M40,-520 Q90,-560 110,-590" stroke="#8d5a3b" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="-110" cy="-610" r="30" fill="#4f772d" stroke="${OLc}" stroke-width="5"/><circle cx="-40" cy="-630" r="32" fill="#4f772d" stroke="${OLc}" stroke-width="5"/><circle cx="30" cy="-640" r="30" fill="#4f772d" stroke="${OLc}" stroke-width="5"/><circle cx="110" cy="-600" r="28" fill="#4f772d" stroke="${OLc}" stroke-width="5"/></g>`; }
function bgBaobab(f) { let s = sky('gB', [[0, '#6a4c93'], [.4, '#ff8c69'], [.62, '#ffd29a']]) + sunDisc(540, 1150, 130, '#ffe8a3');
  s += groundBand(1360, '#b5651d') + baobab(140, .9) + baobab(380, 1.1) + baobab(720, 1.05) + baobab(950, .85);
  s += `<path d="M420,1960 L520,1380 L560,1380 L660,1960Z" fill="#d08c4a" opacity=".7"/>`;
  return s + groundBand(1660, '#8a4f22'); }
// 7 Sahara dunes + camel caravan (Morocco)
function bgSahara(f) { let s = sky('gS2', [[0, '#3d348b'], [.35, '#e76f51'], [.6, '#f4a261']]) + sunDisc(800, 900, 100, '#ffd166');
  s += `<path d="M-40,1180 Q200,1020 420,1160 Q640,1040 860,1170 Q1000,1090 1120,1150 L1120,1960 L-40,1960Z" fill="#e9a25a" stroke="${OLc}" stroke-width="7"/><path d="M-40,1340 Q300,1180 600,1320 Q860,1220 1120,1320 L1120,1960 L-40,1960Z" fill="#d9883e" stroke="${OLc}" stroke-width="7"/>`;
  for (let i = 0; i < 4; i++) { const x = 140 + i * 120 + (f * 1.2) % 120; s += `<g transform="translate(${n1(x)},1150) scale(.4)"><path d="M-60,-60 Q-30,-120 0,-70 L60,-60 L70,-40 L-70,-40Z" fill="#3b2414"/><path d="M60,-60 L100,-120 L120,-110" stroke="#3b2414" stroke-width="14" fill="none"/><path d="M-50,-40 V0 M-20,-40 V0 M20,-40 V0 M50,-40 V0" stroke="#3b2414" stroke-width="10"/></g>`; }
  return s + groundBand(1620, '#c47a35'); }
// 8 Great Migration, Serengeti / Masai Mara
function bgMigration(f) { let s = sky('gM', [[0, '#a2d2ff'], [.55, '#fdf0d5']]);
  s += `<path d="M-40,1100 Q300,1040 600,1090 T1120,1060 L1120,1300 L-40,1300Z" fill="#a3b18a" stroke="${OLc}" stroke-width="7"/>` + groundBand(1240, '#c9a050');
  const R = rng(5); for (let i = 0; i < 40; i++) { const x = ((R() * 1300 + f * (2 + R() * 1.5)) % 1300) - 110, y = 1290 + R() * 240, sc = .25 + (y - 1290) / 1200; s += `<g transform="translate(${n1(x)},${n1(y)}) scale(${sc.toFixed(2)})"><ellipse rx="60" ry="28" fill="#4a3b30"/><path d="M50,-10 L90,-40 L100,-20Z" fill="#4a3b30"/>${[-40, -15, 20, 45].map(lx => `<path d="M${lx},20 V70" stroke="#4a3b30" stroke-width="8"/>`).join('')}</g>`; }
  s += `<ellipse cx="540" cy="1380" rx="600" ry="60" fill="#e8d5a6" opacity=".4"/>` + acacia(920, 1260, .6);
  return s + groundBand(1620, '#a0763a'); }
const EPIC_BG = { jungle: jungleBG, kili: bgKilimanjaro, vic: bgVicFalls, nairobi: bgNairobi, giza: bgPyramids, table: bgTableMountain, baobab: bgBaobab, sahara: bgSahara, migration: bgMigration };
const EPIC_INFO = { jungle: ['🇨🇩', 'Congo Rainforest'], kili: ['🇹🇿', 'Kilimanjaro'], vic: ['🇿🇲🇿🇼', 'Victoria Falls'], nairobi: ['🇰🇪', 'Nairobi'], giza: ['🇪🇬', 'Pyramids of Giza'], table: ['🇿🇦', 'Table Mountain'], baobab: ['🇲🇬', 'Avenue of the Baobabs'], sahara: ['🇲🇦', 'Sahara'], migration: ['🇹🇿🇰🇪', 'Great Migration'] };
function placeTag(key) { const [fl, nm] = EPIC_INFO[key]; return `<g transform="translate(540,1880)"><rect x="-300" y="-36" width="600" height="72" rx="36" fill="#141018" opacity=".72"/><text y="13" text-anchor="middle" font-family="Inter" font-weight="900" font-size="36" fill="#fff">📍 ${fl} ${nm}</text></g>`; }
