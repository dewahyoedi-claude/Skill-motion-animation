// Renders the Bang Bule cast sheet: node scripts/sheet.js [out.png]
// Row 1: Bang Bule in every look. Row 2: the Indonesian crew. Row 3: Mom x3 and episode guests.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { LIBS, DEFS_EXPR } = require('./libs');
const out = process.argv[2] || path.join(__dirname, '..', 'assets', 'cast_sheet.png');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2400, height: 3000 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.setContent(`<html><body style="margin:0"><div id="c"></div>${LIBS.map(f => `<script>${fs.readFileSync(f, 'utf8')}</script>`).join('')}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate((DEFS_EXPR) => {
    UID = 0; const f = 30; let s = '<rect width="2400" height="3000" fill="#f6f1e6"/>';
    const HANG = { armR: { S: [-88, -690], E: [-114, -548], W: [-120, -410] }, armL: { S: [88, -690], E: [114, -548], W: [120, -410] }, handR: 'fist', handL: 'fist', thR: 1, thL: -1 };
    const WAVE = { ...HANG, armL: { S: [88, -690], E: [200, -760], W: [214, -900] }, handL: 'open', thL: 1 };
    const label = (x, y, t, sub) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#141018">${t}</text><text x="${x}" y="${y + 44}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="28" fill="#6b6460">${sub}</text>`;
    const title = (y, t) => `<text x="60" y="${y}" font-family="Inter" font-weight="900" font-size="56" fill="#141018">${t}</text><path d="M60,${y + 18} H2340" stroke="#141018" stroke-width="4"/>`;
    s += `<text x="1200" y="110" text-anchor="middle" font-family="Inter" font-weight="900" font-size="90" fill="#141018">BANG BULE &amp; FRIENDS</text>`;
    // row 1: Bang Bule looks
    s += title(220, 'Bang Bule (host)');
    const looks = [
      ['Tourist', { outfit: 'tourist', skin: 'P', blush: .6 }],
      ['Local', { outfit: 'local', skin: 'T' }],
      ['Bule C', { outfit: 'local', skin: 'T', hair: 'crew', stubble: 1, shades: 'up' }],
      ['Shades on', { outfit: 'local', skin: 'T', hair: 'crew', stubble: 1, shades: 'on' }],
      ['Alpine', { outfit: 'alpine', skin: 'T', hair: 'crew', stubble: 1 }],
      ['Gho', { outfit: 'gho', skin: 'T', hair: 'crew', stubble: 1, shades: 'up' }],
      ['Jersey', { outfit: 'jersey', skin: 'T', hair: 'crew', stubble: 1, shades: 'up' }],
    ];
    looks.forEach(([name, o], i) => { const x = 190 + i * 335, p = { ...BASE, ...o, ...WAVE, x, y: 1060, s: .72, mouth: 'grin', blinkOff: 40, lid: [0, 0] }; s += charSvg(p, f, 'body') + charSvg(p, f, 'front') + label(x, 1120, name, ''); });
    // row 2: Indonesian crew
    s += title(1260, 'The Indonesian crew');
    ['budi', 'adit', 'jali', 'siti', 'darto', 'raka', 'dinda'].forEach((k, i) => { const x = 190 + i * 335; s += personSvg(k, POSES[k] ? POSES[k][0] : HANG, x, 2060, .72, POSES[k] ? POSES[k][1] : EXPR.laugh) + label(x, 2120, CAST[k].name, CAST[k].role.split('·')[0].replace(' who helps', '').slice(0, 20)); });
    // row 3: Mom + guests
    s += title(2240, 'Mom & episode guests');
    [['mom', 'Mom'], ['momCoat', 'Mom · arrival'], ['momBatik', 'Mom · week 2'], ['elder', 'Village elder'], ['mama', 'Mama'], ['monk', 'Monk (Bhutan)'], ['kira', 'Bhutanese lady']].forEach(([k, n], i) => { const x = 190 + i * 335; s += personSvg(k, WAVE, x, 2880, .6, EXPR.laugh, k === 'monk' ? MONKSASH : '') + label(x, 2935, n, ''); });
    document.getElementById('c').innerHTML = `<svg viewBox="0 0 2400 3000" width="2400" height="3000">${eval(DEFS_EXPR)}${s}</svg>`;
  }, DEFS_EXPR);
  await p.screenshot({ path: out }); await b.close();
  if (errs.length) console.log('page errors:\n' + errs.join('\n')); console.log('saved', out);
})();
