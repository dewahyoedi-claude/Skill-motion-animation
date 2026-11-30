/* 14 code-drawn dishes, semi-real cartoon style (gradients, highlights, thick outline). 0 credits.
 * FOOD[id](cx, cy, r) returns SVG. Needs FOOD_DEFS in <defs>. Ids: pho sushi ramen butter birria kulcha pizza arroz lepinja kontosouvli rendang sate cag tajarin vori
 */
const FO = '#1A1210';
const frnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7 + 5.3) * 43758.5453; return x - Math.floor(x); };
window.FOOD_DEFS = `
<radialGradient id="crust" cx=".5" cy=".5" r=".5"><stop offset=".78" stop-color="#E9B66A"/><stop offset=".9" stop-color="#C77A2E"/><stop offset="1" stop-color="#8A4A1A"/></radialGradient>
<radialGradient id="sauce" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#E8432E"/><stop offset="1" stop-color="#A81E14"/></radialGradient>
<radialGradient id="broth" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#F6D27A"/><stop offset="1" stop-color="#C98A2E"/></radialGradient>
<radialGradient id="clearBroth" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#E9C88A"/><stop offset="1" stop-color="#A8743A"/></radialGradient>
<radialGradient id="ramenBroth" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#C9804A"/><stop offset="1" stop-color="#7A3E1A"/></radialGradient>
<radialGradient id="curry" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#F28A3A"/><stop offset="1" stop-color="#B8481A"/></radialGradient>
<radialGradient id="consomme" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#D8482A"/><stop offset="1" stop-color="#7A1A0E"/></radialGradient>
<linearGradient id="bowlW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F1EA"/><stop offset="1" stop-color="#B8B2A6"/></linearGradient>
<linearGradient id="bowlBlack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3A3A"/><stop offset="1" stop-color="#111"/></linearGradient>
<linearGradient id="bowlCopper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E89A5A"/><stop offset="1" stop-color="#8A4A1A"/></linearGradient>
<radialGradient id="plate" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".85" stop-color="#E6E2DA"/><stop offset="1" stop-color="#B8B2A6"/></radialGradient>
<linearGradient id="salmon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA27A"/><stop offset="1" stop-color="#E8603A"/></linearGradient>
<linearGradient id="grill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8542A"/><stop offset="1" stop-color="#5A2A12"/></linearGradient>
<linearGradient id="bread" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C27A"/><stop offset="1" stop-color="#B8742E"/></linearGradient>
<linearGradient id="tortilla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8A24A"/><stop offset="1" stop-color="#A8541E"/></linearGradient>
<linearGradient id="riceMold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2DCCB"/></linearGradient>
<linearGradient id="pasta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE29A"/><stop offset="1" stop-color="#E2B44A"/></linearGradient>
<radialGradient id="rendang" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#7A3A16"/><stop offset=".6" stop-color="#4A1E0A"/><stop offset="1" stop-color="#2A1006"/></radialGradient>
<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5EB04A"/><stop offset="1" stop-color="#2E7A2A"/></linearGradient>
<filter id="drop" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="16" stdDeviation="12" flood-color="#000" flood-opacity=".5"/></filter>`;

const steam = (cx, cy, r, n = 3) => { let g = ''; for (let i = 0; i < n; i++) g += `<path d="M${cx - r * .3 + i * r * .3},${cy - r * .35} q-${r * .1},-${r * .2} 0,-${r * .4} q${r * .1},-${r * .2} 0,-${r * .4}" fill="none" stroke="#fff" stroke-width="${r * .04}" opacity=".45" stroke-linecap="round"/>`; return g; };
const shine = (x, y, rx, ry, rot = -25) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".28" transform="rotate(${rot},${x},${y})"/>`;
function bowl(cx, cy, r, fill, rimFill = '#F4F1EA', deco = '#2F6FC0') {
  return `<path d="M${cx - r},${cy} Q${cx - r * .95},${cy + r * .95} ${cx},${cy + r} Q${cx + r * .95},${cy + r * .95} ${cx + r},${cy} Z" fill="url(#${fill})" stroke="${FO}" stroke-width="${r * .03}"/>`
    + (deco ? `<path d="M${cx - r * .7},${cy + r * .45} q${r * .7},${r * .25} ${r * 1.4},0" fill="none" stroke="${deco}" stroke-width="${r * .04}" opacity=".7"/>` : '')
    + `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .32}" fill="${rimFill}" stroke="${FO}" stroke-width="${r * .03}"/>`;
}
function plate(cx, cy, r) { return `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .42}" fill="url(#plate)" stroke="${FO}" stroke-width="${r * .025}"/><ellipse cx="${cx}" cy="${cy - r * .02}" rx="${r * .72}" ry="${r * .29}" fill="none" stroke="#D2CCC0" stroke-width="${r * .02}"/>`; }

const FOOD = {
  pho(cx, cy, r) {
    let g = bowl(cx, cy, r, 'bowlW', '#F4F1EA', '#C23B3B') + `<ellipse cx="${cx}" cy="${cy + r * .02}" rx="${r * .9}" ry="${r * .26}" fill="url(#clearBroth)"/>`;
    for (let i = 0; i < 9; i++) g += `<path d="M${cx - r * .7 + i * r * .17},${cy + r * .1} q${r * .05},-${r * .2} ${r * .12},-${r * .05}" fill="none" stroke="#F7F1E0" stroke-width="${r * .05}" stroke-linecap="round"/>`;
    [[-.35, -.05], [.05, -.1], [.38, 0]].forEach(([dx, dy]) => g += `<path d="M${cx + dx * r - r * .17},${cy + dy * r} q${r * .17},-${r * .12} ${r * .34},0 q-${r * .17},${r * .1} -${r * .34},0 Z" fill="#B86A5A" stroke="#7A3A2E" stroke-width="${r * .015}"/>`);
    for (let i = 0; i < 7; i++) g += `<path d="M${cx + (frnd(i, 1) - .5) * r * 1.4},${cy + (frnd(i, 2) - .5) * r * .3} l${r * .06},-${r * .04} l${r * .03},${r * .07} Z" fill="#3E9A3E"/>`;
    g += `<circle cx="${cx + r * .55}" cy="${cy - r * .06}" r="${r * .1}" fill="#9AD05A" stroke="#4E7A2A" stroke-width="${r * .015}"/><path d="M${cx + r * .48},${cy - r * .06} h${r * .14}" stroke="#4E7A2A" stroke-width="${r * .015}"/>`;
    g += `<g transform="rotate(-20,${cx},${cy})"><rect x="${cx - r * .1}" y="${cy - r * 1.05}" width="${r * .05}" height="${r * .95}" rx="${r * .02}" fill="#B8864A" stroke="${FO}" stroke-width="${r * .012}"/><rect x="${cx + r * .02}" y="${cy - r * 1.05}" width="${r * .05}" height="${r * .95}" rx="${r * .02}" fill="#B8864A" stroke="${FO}" stroke-width="${r * .012}"/></g>`;
    return g + steam(cx, cy, r);
  },
  sushi(cx, cy, r) {
    let g = `<rect x="${cx - r}" y="${cy - r * .05}" width="${r * 2}" height="${r * .5}" rx="${r * .08}" fill="#3A2A20" stroke="${FO}" stroke-width="${r * .025}"/><rect x="${cx - r * .9}" y="${cy + r * .45}" width="${r * .15}" height="${r * .12}" fill="#2A1A12"/><rect x="${cx + r * .75}" y="${cy + r * .45}" width="${r * .15}" height="${r * .12}" fill="#2A1A12"/>`;
    [-.48, .48].forEach(dx => {
      const x = cx + dx * r, y = cy - r * .02;
      g += `<ellipse cx="${x}" cy="${y}" rx="${r * .42}" ry="${r * .2}" fill="url(#riceMold)" stroke="${FO}" stroke-width="${r * .02}"/>`;
      for (let i = 0; i < 14; i++) g += `<ellipse cx="${x + (frnd(i, dx * 10) - .5) * r * .7}" cy="${y + (frnd(i, 3) - .2) * r * .15}" rx="${r * .03}" ry="${r * .018}" fill="#F7F3E8" stroke="#D8D2C2" stroke-width="1"/>`;
      g += `<path d="M${x - r * .48},${y - r * .05} Q${x - r * .2},${y - r * .42} ${x + r * .48},${y - r * .12} Q${x + r * .1},${y + r * .05} ${x - r * .48},${y - r * .05} Z" fill="url(#salmon)" stroke="${FO}" stroke-width="${r * .02}"/>`;
      for (let k = 0; k < 4; k++) g += `<path d="M${x - r * .3 + k * r * .18},${y - r * .25 + k * r * .02} q${r * .06},${r * .12} ${r * .04},${r * .22}" fill="none" stroke="#FFE0D0" stroke-width="${r * .025}" opacity=".85"/>`;
      g += shine(x - r * .1, y - r * .22, r * .14, r * .04, -15);
    });
    g += `<path d="M${cx - r * .1},${cy + r * .25} q${r * .1},-${r * .12} ${r * .2},0 q-${r * .1},${r * .06} -${r * .2},0 Z" fill="#7AB83A" stroke="#4E7A2A" stroke-width="2"/><path d="M${cx + r * .6},${cy + r * .32} q${r * .12},-${r * .12} ${r * .26},-${r * .02} q-${r * .1},${r * .1} -${r * .26},${r * .02} Z" fill="#F2A8A0" stroke="#C26A62" stroke-width="2"/>`;
    return `<g>${g}</g>`;
  },
  ramen(cx, cy, r) {
    let g = bowl(cx, cy, r, 'bowlBlack', '#2A2A2A', '#C23B3B') + `<ellipse cx="${cx}" cy="${cy + r * .02}" rx="${r * .9}" ry="${r * .26}" fill="url(#ramenBroth)"/>`;
    for (let i = 0; i < 10; i++) g += `<path d="M${cx - r * .7 + i * r * .14},${cy + r * .15} q${r * .1},-${r * .2} ${r * .02},-${r * .3}" fill="none" stroke="#F2D48A" stroke-width="${r * .04}" stroke-linecap="round"/>`;
    g += `<ellipse cx="${cx - r * .38}" cy="${cy - r * .02}" rx="${r * .24}" ry="${r * .1}" fill="#C88A6A" stroke="#7A4A2A" stroke-width="${r * .015}"/><ellipse cx="${cx - r * .38}" cy="${cy - r * .03}" rx="${r * .16}" ry="${r * .06}" fill="#E8B898"/>`;
    g += `<ellipse cx="${cx + r * .2}" cy="${cy - r * .03}" rx="${r * .17}" ry="${r * .11}" fill="#FBF6E6" stroke="${FO}" stroke-width="${r * .015}"/><ellipse cx="${cx + r * .2}" cy="${cy - r * .03}" rx="${r * .09}" ry="${r * .065}" fill="#F2A21E"/>`;
    g += `<rect x="${cx + r * .45}" y="${cy - r * .45}" width="${r * .3}" height="${r * .4}" fill="#1E2A1A" stroke="${FO}" stroke-width="${r * .015}" transform="rotate(12,${cx + r * .6},${cy - r * .25})"/>`;
    for (let i = 0; i < 12; i++) g += `<circle cx="${cx + (frnd(i, 7) - .5) * r * 1.2}" cy="${cy + (frnd(i, 8) - .5) * r * .3}" r="${r * .025}" fill="#6EBA3A"/>`;
    g += `<ellipse cx="${cx - r * .05}" cy="${cy + r * .06}" rx="${r * .08}" ry="${r * .04}" fill="#F7F7F7"/><path d="M${cx - r * .1},${cy + r * .06} q${r * .05},-${r * .03} ${r * .1},0" stroke="#E8506A" stroke-width="2" fill="none"/>`;
    return g + steam(cx, cy, r);
  },
  butter(cx, cy, r) {
    let g = bowl(cx, cy, r * .9, 'bowlCopper', '#C8783A', null) + `<ellipse cx="${cx}" cy="${cy + r * .02}" rx="${r * .8}" ry="${r * .23}" fill="url(#curry)"/>`;
    for (let i = 0; i < 7; i++) { const x = cx + (frnd(i, 11) - .5) * r * 1.1, y = cy + (frnd(i, 12) - .5) * r * .25; g += `<path d="M${x - r * .1},${y} q${r * .1},-${r * .12} ${r * .2},0 q-${r * .05},${r * .08} -${r * .2},0 Z" fill="#C8603A" stroke="#7A3A1E" stroke-width="2"/>`; }
    g += `<path d="M${cx - r * .5},${cy - r * .02} q${r * .5},-${r * .12} ${r * 1},0" fill="none" stroke="#FFF6E6" stroke-width="${r * .04}" opacity=".9" stroke-linecap="round"/>`;
    for (let i = 0; i < 6; i++) g += `<path d="M${cx + (frnd(i, 13) - .5) * r},${cy - r * .05 + frnd(i, 14) * r * .1} l${r * .05},-${r * .03} l${r * .02},${r * .05} Z" fill="#3E9A3E"/>`;
    g += `<path d="M${cx + r * .35},${cy - r * .1} Q${cx + r * 1.15},${cy - r * .55} ${cx + r * 1.05},${cy + r * .3} Q${cx + r * .8},${cy + r * .5} ${cx + r * .55},${cy + r * .2} Z" fill="url(#bread)" stroke="${FO}" stroke-width="${r * .025}"/>`;
    for (let i = 0; i < 6; i++) g += `<circle cx="${cx + r * (.65 + frnd(i, 15) * .35)}" cy="${cy + r * (-.25 + frnd(i, 16) * .45)}" r="${r * .03}" fill="#6A3A12" opacity=".7"/>`;
    return g + steam(cx, cy, r * .9);
  },
  birria(cx, cy, r) {
    let g = plate(cx, cy + r * .15, r);
    [-.45, .05].forEach((dx, k) => {
      const x = cx + dx * r, y = cy + r * .05;
      g += `<path d="M${x - r * .42},${y + r * .05} Q${x},${y - r * .65} ${x + r * .42},${y + r * .05} Z" fill="url(#tortilla)" stroke="${FO}" stroke-width="${r * .022}"/>`;
      g += `<path d="M${x - r * .32},${y} Q${x},${y - r * .25} ${x + r * .32},${y}" fill="#7A2A12" stroke="${FO}" stroke-width="${r * .015}"/>`;
      for (let i = 0; i < 6; i++) g += `<circle cx="${x + (frnd(i, k + 20) - .5) * r * .5}" cy="${y - r * .05 - frnd(i, k + 21) * r * .12}" r="${r * .025}" fill="#F4F1EA"/>`;
      for (let i = 0; i < 4; i++) g += `<path d="M${x - r * .2 + i * r * .12},${y - r * .02} l${r * .03},-${r * .05}" stroke="#4E9A3A" stroke-width="${r * .03}" stroke-linecap="round"/>`;
      g += shine(x - r * .1, y - r * .3, r * .12, r * .04, -30);
    });
    g += `<path d="M${cx + r * .45},${cy - r * .05} l${r * .06},${r * .36} h${r * .36} l${r * .06},-${r * .36} Z" fill="#E8E4DA" stroke="${FO}" stroke-width="${r * .02}"/><ellipse cx="${cx + r * .69}" cy="${cy - r * .05}" rx="${r * .24}" ry="${r * .07}" fill="url(#consomme)" stroke="${FO}" stroke-width="${r * .02}"/>`;
    g += `<circle cx="${cx + r * .6}" cy="${cy + r * .4}" r="${r * .11}" fill="#9AD05A" stroke="#4E7A2A" stroke-width="2"/>`;
    return g + steam(cx + r * .69, cy, r * .5, 2);
  },
  kulcha(cx, cy, r) {
    let g = plate(cx, cy + r * .1, r);
    g += `<ellipse cx="${cx - r * .1}" cy="${cy}" rx="${r * .65}" ry="${r * .28}" fill="url(#bread)" stroke="${FO}" stroke-width="${r * .025}"/>`;
    for (let i = 0; i < 22; i++) { const a = frnd(i, 30) * 6.28, rr = Math.sqrt(frnd(i, 31)); g += `<ellipse cx="${cx - r * .1 + Math.cos(a) * rr * r * .55}" cy="${cy + Math.sin(a) * rr * r * .22}" rx="${r * .045}" ry="${r * .025}" fill="${i % 3 ? '#8A4A1A' : '#5A2E0E'}" opacity=".75"/>`; }
    g += `<path d="M${cx - r * .2},${cy - r * .08} l${r * .16},-${r * .05} l${r * .12},${r * .06} l-${r * .14},${r * .06} Z" fill="#FFF1A8" stroke="#D8B83A" stroke-width="2"/>` + shine(cx - r * .35, cy - r * .1, r * .18, r * .05, -10);
    g += `<path d="M${cx + r * .42},${cy - r * .02} l${r * .04},${r * .22} h${r * .24} l${r * .04},-${r * .22} Z" fill="#B8783A" stroke="${FO}" stroke-width="${r * .018}"/><ellipse cx="${cx + r * .58}" cy="${cy - r * .02}" rx="${r * .16}" ry="${r * .05}" fill="#C88A2E"/>`;
    for (let i = 0; i < 5; i++) g += `<circle cx="${cx + r * (.5 + frnd(i, 32) * .2)}" cy="${cy - r * .02}" r="${r * .022}" fill="#5A3A1A"/>`;
    return g;
  },
  pizza(cx, cy, r) {
    let g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#crust)" stroke="${FO}" stroke-width="${r * .028}"/>`;
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; g += `<ellipse cx="${cx + Math.cos(a) * r * .93}" cy="${cy + Math.sin(a) * r * .93}" rx="${r * .07}" ry="${r * .05}" fill="#5A2E12" opacity=".55"/>`; }
    g += `<circle cx="${cx}" cy="${cy}" r="${r * .8}" fill="url(#sauce)"/>`;
    [[-.35, -.25, .2], [.25, -.35, .18], [.3, .2, .22], [-.2, .3, .19], [0, 0, .16], [-.5, .1, .12], [.5, -.05, .12]].forEach(([dx, dy, s]) => {
      g += `<circle cx="${cx + dx * r}" cy="${cy + dy * r}" r="${s * r}" fill="#FBF6E6"/><ellipse cx="${cx + dx * r - s * r * .3}" cy="${cy + dy * r - s * r * .3}" rx="${s * r * .35}" ry="${s * r * .2}" fill="#fff"/>`; });
    [[-.1, -.45], [.45, .4], [-.45, -.05], [.1, .45], [.38, -.45]].forEach(([dx, dy], i) => g += `<path d="M${cx + dx * r},${cy + dy * r} q${r * .12},-${r * .1} ${r * .2},0 q-${r * .08},${r * .1} -${r * .2},0 Z" fill="#2E8A2E" stroke="#1A5A1A" stroke-width="2" transform="rotate(${i * 50},${cx + dx * r},${cy + dy * r})"/>`);
    return g + shine(cx - r * .35, cy - r * .45, r * .35, r * .12);
  },
  arroz(cx, cy, r) {
    let g = plate(cx, cy + r * .25, r);
    g += `<path d="M${cx - r * .45},${cy + r * .2} L${cx - r * .38},${cy - r * .45} Q${cx},${cy - r * .62} ${cx + r * .38},${cy - r * .45} L${cx + r * .45},${cy + r * .2} Q${cx},${cy + r * .35} ${cx - r * .45},${cy + r * .2} Z" fill="url(#riceMold)" stroke="${FO}" stroke-width="${r * .022}"/>`;
    g += `<ellipse cx="${cx}" cy="${cy - r * .45}" rx="${r * .38}" ry="${r * .12}" fill="#FFFFFF" stroke="${FO}" stroke-width="${r * .018}"/>`;
    for (let i = 0; i < 26; i++) g += `<ellipse cx="${cx + (frnd(i, 40) - .5) * r * .8}" cy="${cy - r * .4 + frnd(i, 41) * r * .6}" rx="${r * .025}" ry="${r * .012}" fill="#EAE4D4"/>`;
    g += `<path d="M${cx - r * .42},${cy - r * .05} Q${cx},${cy + r * .05} ${cx + r * .42},${cy - r * .05} L${cx + r * .43},${cy + r * .06} Q${cx},${cy + r * .16} ${cx - r * .43},${cy + r * .06} Z" fill="#8A3A1A" stroke="${FO}" stroke-width="${r * .012}"/>`;
    for (let i = 0; i < 8; i++) g += `<circle cx="${cx - r * .35 + i * r * .1}" cy="${cy + r * .04}" r="${r * .025}" fill="${['#F2C230', '#3E9A3E', '#5A2A12'][i % 3]}"/>`;
    g += `<path d="M${cx + r * .5},${cy + r * .2} q${r * .15},-${r * .25} ${r * .3},-${r * .05} q-${r * .1},${r * .18} -${r * .3},${r * .05} Z" fill="#F2E6A8" stroke="#B8A040" stroke-width="2"/><ellipse cx="${cx - r * .65}" cy="${cy + r * .25}" rx="${r * .16}" ry="${r * .07}" fill="#E8D88A" stroke="#B8A040" stroke-width="2"/>`;
    return g + shine(cx - r * .2, cy - r * .3, r * .12, r * .05, -70);
  },
  lepinja(cx, cy, r) {
    let g = plate(cx, cy + r * .15, r);
    g += `<path d="M${cx - r * .7},${cy + r * .1} Q${cx - r * .75},${cy - r * .45} ${cx},${cy - r * .5} Q${cx + r * .75},${cy - r * .45} ${cx + r * .7},${cy + r * .1} Q${cx},${cy + r * .3} ${cx - r * .7},${cy + r * .1} Z" fill="url(#bread)" stroke="${FO}" stroke-width="${r * .025}"/>`;
    g += `<path d="M${cx - r * .55},${cy - r * .05} Q${cx},${cy - r * .35} ${cx + r * .55},${cy - r * .05} Q${cx},${cy + r * .12} ${cx - r * .55},${cy - r * .05} Z" fill="#F7F0D8" stroke="#C8B88A" stroke-width="${r * .015}"/>`;
    g += `<ellipse cx="${cx}" cy="${cy - r * .1}" rx="${r * .26}" ry="${r * .13}" fill="#FBF6E6" stroke="#D8C8A0" stroke-width="2"/><ellipse cx="${cx + r * .02}" cy="${cy - r * .12}" rx="${r * .1}" ry="${r * .07}" fill="#F2A21E"/>`;
    for (let i = 0; i < 14; i++) g += `<path d="M${cx + (frnd(i, 50) - .5) * r * 1.1},${cy + r * (.05 + frnd(i, 51) * .1)} q${r * .04},${r * .03} ${r * .08},0" fill="none" stroke="#8A4A1A" stroke-width="${r * .025}" stroke-linecap="round"/>`;
    return g + shine(cx - r * .4, cy - r * .3, r * .15, r * .05, -20);
  },
  kontosouvli(cx, cy, r) {
    let g = plate(cx, cy + r * .2, r);
    g += `<path d="M${cx - r * 1.05},${cy + r * .1} L${cx + r * 1.05},${cy - r * .25}" stroke="#9AA0A6" stroke-width="${r * .04}" stroke-linecap="round"/>`;
    for (let i = 0; i < 5; i++) { const t = i / 4, x = cx - r * .7 + t * r * 1.4, y = cy + r * .04 - t * r * .24; g += `<path d="M${x - r * .17},${y + r * .12} q-${r * .05},-${r * .22} ${r * .05},-${r * .25} q${r * .2},-${r * .06} ${r * .28},${r * .08} q${r * .03},${r * .2} -${r * .1},${r * .22} q-${r * .15},${r * .04} -${r * .23},-${r * .05} Z" fill="url(#grill)" stroke="${FO}" stroke-width="${r * .02}"/>`;
      for (let k = 0; k < 3; k++) g += `<path d="M${x - r * .1 + k * r * .07},${y - r * .1} l${r * .04},${r * .16}" stroke="#2A1206" stroke-width="${r * .02}" opacity=".7"/>`; g += shine(x - r * .05, y - r * .08, r * .06, r * .02, -20); }
    g += `<path d="M${cx - r * .6},${cy + r * .35} q${r * .2},-${r * .1} ${r * .4},0" fill="none" stroke="#C23B3B" stroke-width="${r * .03}"/><circle cx="${cx + r * .5}" cy="${cy + r * .32}" r="${r * .1}" fill="#F2E6A8" stroke="#B8A040" stroke-width="2"/>`;
    for (let i = 0; i < 8; i++) g += `<rect x="${cx - r * .2 + i * r * .06}" y="${cy + r * .3}" width="${r * .04}" height="${r * .14}" fill="#F2D48A" stroke="#B8943A" stroke-width="1"/>`;
    return g;
  },
  sate(cx, cy, r) {
    let g = `<path d="M${cx - r},${cy + r * .05} Q${cx},${cy + r * .25} ${cx + r},${cy + r * .05} L${cx + r * .9},${cy + r * .35} Q${cx},${cy + r * .5} ${cx - r * .9},${cy + r * .35} Z" fill="#4E9A3A" stroke="${FO}" stroke-width="${r * .02}"/>`;
    for (let s = 0; s < 4; s++) { const y = cy - r * .25 + s * r * .14, x0 = cx - r * .85 + s * r * .04; g += `<path d="M${x0},${y} L${x0 + r * 1.75},${y - r * .1}" stroke="#C8A06A" stroke-width="${r * .025}" stroke-linecap="round"/>`;
      for (let k = 0; k < 5; k++) { const x = x0 + r * .2 + k * r * .22, yy = y - k * r * .012; g += `<rect x="${x - r * .09}" y="${yy - r * .08}" width="${r * .18}" height="${r * .16}" rx="${r * .04}" fill="url(#grill)" stroke="${FO}" stroke-width="${r * .015}"/><path d="M${x - r * .06},${yy - r * .04} l${r * .1},${r * .08}" stroke="#2A1206" stroke-width="${r * .02}"/>`; } }
    g += `<ellipse cx="${cx + r * .55}" cy="${cy + r * .35}" rx="${r * .26}" ry="${r * .1}" fill="#3A2412" stroke="${FO}" stroke-width="${r * .015}"/>`;
    for (let i = 0; i < 6; i++) g += `<circle cx="${cx + r * (.4 + frnd(i, 60) * .3)}" cy="${cy + r * .33}" r="${r * .025}" fill="${i % 2 ? '#F4F1EA' : '#E8324A'}"/>`;
    return g + `<path d="M${cx - r * .7},${cy + r * .32} q${r * .1},-${r * .1} ${r * .2},0" fill="none" stroke="#F4F1EA" stroke-width="${r * .03}"/>`;
  },
  cag(cx, cy, r) {
    let g = `<ellipse cx="${cx}" cy="${cy + r * .15}" rx="${r}" ry="${r * .4}" fill="#F2D9A8" stroke="${FO}" stroke-width="${r * .022}"/>`;
    for (let i = 0; i < 12; i++) g += `<circle cx="${cx + (frnd(i, 70) - .5) * r * 1.6}" cy="${cy + r * .15 + (frnd(i, 71) - .5) * r * .55}" r="${r * .03}" fill="#C88A4A" opacity=".6"/>`;
    g += `<path d="M${cx - r * 1.1},${cy - r * .05} L${cx + r * 1.1},${cy - r * .05}" stroke="#9AA0A6" stroke-width="${r * .035}" stroke-linecap="round"/>`;
    for (let i = 0; i < 8; i++) { const x = cx - r * .7 + i * r * .2; g += `<path d="M${x - r * .1},${cy + r * .08} q-${r * .02},-${r * .25} ${r * .04},-${r * .28} h${r * .14} q${r * .06},${r * .05} ${r * .04},${r * .28} Z" fill="url(#grill)" stroke="${FO}" stroke-width="${r * .015}"/><path d="M${x - r * .05},${cy - r * .15} v${r * .2}" stroke="#E89A5A" stroke-width="${r * .02}" opacity=".6"/>`; }
    g += `<path d="M${cx - r * .5},${cy + r * .3} q${r * .1},-${r * .1} ${r * .2},0 M${cx + r * .3},${cy + r * .35} q${r * .1},-${r * .1} ${r * .2},0" fill="none" stroke="#C23B3B" stroke-width="${r * .03}"/>`;
    g += `<path d="M${cx + r * .1},${cy + r * .3} l${r * .1},-${r * .05} l${r * .03},${r * .08} Z M${cx - r * .2},${cy + r * .36} l${r * .1},-${r * .05} l${r * .03},${r * .08} Z" fill="#3E9A3E"/>`;
    return g + steam(cx, cy - r * .1, r * .6, 2);
  },
  tajarin(cx, cy, r) {
    let g = plate(cx, cy + r * .12, r);
    g += `<path d="M${cx - r * .62},${cy + r * .08} Q${cx - r * .6},${cy - r * .5} ${cx},${cy - r * .55} Q${cx + r * .6},${cy - r * .5} ${cx + r * .62},${cy + r * .08} Q${cx},${cy + r * .25} ${cx - r * .62},${cy + r * .08} Z" fill="url(#pasta)" stroke="${FO}" stroke-width="${r * .022}"/>`;
    for (let i = 0; i < 34; i++) { const y0 = cy - r * .45 + frnd(i, 83) * r * .5, x0 = cx + (frnd(i, 84) - .5) * r * 1.0, w = r * (.2 + frnd(i, 85) * .35);
      g += `<path d="M${x0 - w / 2},${y0} q${w / 4},-${r * .07} ${w / 2},0 t${w / 2},0" fill="none" stroke="${['#E8B848', '#FBE29A', '#F2C85A', '#D8A030'][i % 4]}" stroke-width="${r * .022}" stroke-linecap="round"/>`; }
    for (let i = 0; i < 10; i++) { const x = cx + (frnd(i, 80) - .5) * r * .9, y = cy - r * .32 + (frnd(i, 81) - .5) * r * .3; g += `<ellipse cx="${x}" cy="${y}" rx="${r * .12}" ry="${r * .07}" fill="#EADCC0" stroke="#8A7050" stroke-width="2" transform="rotate(${frnd(i, 82) * 60 - 30},${x},${y})"/><path d="M${x - r * .07},${y} q${r * .07},-${r * .035} ${r * .14},0 M${x - r * .05},${y + r * .025} q${r * .05},-${r * .02} ${r * .1},0" stroke="#A88A6A" stroke-width="1.5" fill="none"/>`; }
    g += `<circle cx="${cx + r * .1}" cy="${cy - r * .5}" r="${r * .05}" fill="#3E8A2E"/>`;
    return g + shine(cx - r * .3, cy - r * .3, r * .16, r * .05, -15);
  },
  rendang(cx, cy, r) {
    let g = plate(cx, cy + r * .15, r);
    g += `<path d="M${cx - r * .85},${cy + r * .1} Q${cx - r * .4},${cy - r * .45} ${cx + r * .3},${cy - r * .35} Q${cx + r * .9},${cy - r * .2} ${cx + r * .8},${cy + r * .15} Q${cx},${cy + r * .38} ${cx - r * .85},${cy + r * .1} Z" fill="url(#leaf)" stroke="${FO}" stroke-width="${r * .02}"/>`;
    for (let i = 0; i < 7; i++) g += `<path d="M${cx - r * .7 + i * r * .2},${cy + r * .15} l${r * .12},-${r * .35}" stroke="#7AC85E" stroke-width="2" opacity=".6"/>`;
    g += `<path d="M${cx - r * .62},${cy + r * .08} Q${cx - r * .55},${cy - r * .35} ${cx},${cy - r * .38} Q${cx + r * .6},${cy - r * .32} ${cx + r * .6},${cy + r * .06} Q${cx},${cy + r * .22} ${cx - r * .62},${cy + r * .08} Z" fill="#5A260C"/>`;
    for (let i = 0; i < 11; i++) { const x = cx + (frnd(i, 90) - .5) * r * 1.0, y = cy - r * .12 + (frnd(i, 91) - .5) * r * .32, s = r * (.11 + frnd(i, 92) * .06);
      g += `<path d="M${x - s},${y + s * .4} q-${s * .2},-${s} ${s * .6},-${s * 1.1} q${s * .9},-${s * .1} ${s * 1.3},${s * .5} q${s * .1},${s * .8} -${s * .7},${s} q-${s * .8},${s * .1} -${s * 1.2},-${s * .4} Z" fill="url(#rendang)" stroke="${FO}" stroke-width="${r * .012}"/>`;
      g += `<path d="M${x - s * .5},${y - s * .3} q${s * .4},-${s * .3} ${s * .8},0" fill="none" stroke="#B8642A" stroke-width="${r * .012}" opacity=".8"/>`; }
    for (let i = 0; i < 26; i++) g += `<circle cx="${cx + (frnd(i, 93) - .5) * r * 1.1}" cy="${cy - r * .1 + (frnd(i, 94) - .5) * r * .4}" r="${r * .012}" fill="#C8783A" opacity=".8"/>`;
    [[.35, -.3], [-.4, -.25], [.1, -.4]].forEach(([dx, dy], i) => g += `<path d="M${cx + dx * r},${cy + dy * r} q${r * .1},-${r * .06} ${r * .2},${r * .02}" fill="none" stroke="#D8241E" stroke-width="${r * .035}" stroke-linecap="round"/>`);
    g += `<path d="M${cx + r * .15},${cy - r * .42} q${r * .08},-${r * .1} ${r * .16},-${r * .02} q-${r * .08},${r * .06} -${r * .16},${r * .02} Z" fill="#3E8A2E"/>`;
    g += shine(cx - r * .2, cy - r * .28, r * .14, r * .035, -10) + shine(cx + r * .2, cy - r * .15, r * .08, r * .025, -10);
    return g;
  },
  vori(cx, cy, r) {
    let g = bowl(cx, cy, r, 'bowlW', '#F4F1EA', '#2F6FC0') + `<ellipse cx="${cx}" cy="${cy + r * .02}" rx="${r * .9}" ry="${r * .26}" fill="url(#broth)"/>`;
    for (let i = 0; i < 16; i++) { const x = cx + (frnd(i, 5) - .5) * r * 1.5, y = cy + (frnd(i, 6) - .5) * r * .35, s = r * (.07 + frnd(i, 7) * .04); g += `<circle cx="${x}" cy="${y}" r="${s}" fill="#F2D06A" stroke="#B8862A" stroke-width="${r * .012}"/><circle cx="${x - s * .3}" cy="${y - s * .35}" r="${s * .3}" fill="#FFF3C0"/>`; }
    for (let i = 0; i < 6; i++) g += `<path d="M${cx + (frnd(i, 8) - .5) * r},${cy + (frnd(i, 9) - .5) * r * .3} l${r * .04},-${r * .025} l${r * .025},${r * .04} Z" fill="#3E9A3E"/>`;
    return g + steam(cx, cy, r);
  }
};
window.FOOD = FOOD;
window.FOOD_INFO = {
  pho: ['PHỞ BÒ', 'VIETNAM', '🇻🇳'], sushi: ['SUSHI', 'JAPAN', '🇯🇵'], ramen: ['RAMEN', 'JAPAN', '🇯🇵'], butter: ['BUTTER CHICKEN', 'INDIA', '🇮🇳'],
  birria: ['BIRRIA TACOS', 'MEXICO', '🇲🇽'], kulcha: ['AMRITSARI KULCHA', 'INDIA', '🇮🇳'], pizza: ['PIZZA NAPOLETANA', 'ITALY', '🇮🇹'], arroz: ['ARROZ TAPADO', 'PERU', '🇵🇪'],
  lepinja: ['KOMPLET LEPINJA', 'SERBIA', '🇷🇸'], kontosouvli: ['KONTOSOUVLI', 'GREECE', '🇬🇷'], sate: ['SATE KAMBING', 'INDONESIA', '🇮🇩'], cag: ['CAĞ KEBABI', 'TURKEY', '🇹🇷'],
  tajarin: ['TAJARIN AL TARTUFO', 'ITALY', '🇮🇹'], rendang: ['BEEF RENDANG', 'INDONESIA', '🇮🇩'], vori: ['VORI-VORI', 'PARAGUAY', '🇵🇾']
};
