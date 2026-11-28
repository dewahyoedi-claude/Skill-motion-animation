#!/usr/bin/env node
/* Render the crew reference sheet (every character × outfit, plus a side view) to a PNG.
 *   node sheet.js out.png [--chars jake,emma] [--outfits jake_casual,emma_dress]
 * With no options: all characters and every outfit whose id starts with the character's id. */
const path = require('path'), R = require(path.join(__dirname, 'toonrig.js'));
const args = process.argv.slice(2), out = path.resolve(args[0] || 'crew_sheet.png');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1].split(',') : null; };
const ids = opt('chars') || Object.keys(R.CHARACTERS);
const only = opt('outfits');
const rows = ids.map(id => [id, Object.keys(R.OUTFITS).filter(o => o.startsWith(id + '_') && (!only || only.includes(o)))]);
const cols = Math.max(...rows.map(r => r[1].length)) + 1, W = 120 + cols * 300, H = 140 + rows.length * 525;
let g = `<rect width="${W}" height="${H}" fill="#FBF4E4"/>`;
const exprs = ['happy', 'laugh', 'curious', 'neutral', 'determined', 'surprised'];
rows.forEach(([id, outs], r) => {
  const y = 500 + r * 525;
  g += `<text x="40" y="${y - 400}" font-family="DejaVu Sans, Arial" font-weight="700" font-size="40" fill="#2B2118">${R.CHARACTERS[id].name}</text>`;
  outs.forEach((o, c) => { const x = 150 + c * 300;
    g += R.draw(id, { x, y, scale: 0.7, pose: R.MOVES.idleFront(c), outfit: o, expr: exprs[c % exprs.length] });
    g += `<text x="${x}" y="${y + 45}" text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="700" font-size="24" fill="#6b5a40">${R.OUTFITS[o].label}</text>`; });
  const sx = 150 + outs.length * 300;
  g += R.draw(id, { x: sx, y, scale: 0.7, pose: R.MOVES.walk(0.3), outfit: outs[0], expr: 'happy' });
  g += `<text x="${sx}" y="${y + 45}" text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="700" font-size="24" fill="#6b5a40">Side view</text>`;
});
(async () => {
  const { chromium } = require('playwright'); const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<body style="margin:0"><svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>${R.defs()}</defs>${g}</svg></body>`);
  await p.screenshot({ path: out }); await b.close(); console.log('wrote', out);
})();
