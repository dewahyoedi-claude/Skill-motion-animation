// Render an episode to JPEG frames with 4 parallel pages.
//   node scripts/render.js EPISODE_DIR all              -> EPISODE_DIR/frames/f0000.jpg … + timeline.json
//   node scripts/render.js EPISODE_DIR stills 0,120,300 -> EPISODE_DIR/stills/
// EPISODE_DIR must contain volen.js (window.VO_LEN = { w0: seconds, … }) and scenes.js, which must set
// window.renderEpisode(frame) -> <svg> string, window.AN (total frames), window.ACUES ([[frame, 'sfx'], …]) and
// window.AVO ([['w0', startSeconds], …]).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { LIBS } = require('./libs');
const dir = path.resolve(process.argv[2] || '.'), mode = process.argv[3] || 'stills';
const lib = [...LIBS, path.join(dir, 'volen.js'), path.join(dir, 'scenes.js')].map(f => fs.readFileSync(f, 'utf8'));
(async () => {
  const b = await chromium.launch();
  const mk = async () => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERR', e.message));
    await p.setContent(`<html><body style="margin:0"><div id="c"></div>${lib.map(s => `<script>${s}</script>`).join('')}</body></html>`);
    await p.evaluate(() => document.fonts.ready); return p;
  };
  const first = await mk(); const info = await first.evaluate(() => ({ N: window.AN, cues: window.ACUES, vo: window.AVO }));
  fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify({ total: info.N, vo: info.vo, cues: info.cues }));
  const frames = mode === 'all' ? [...Array(info.N).keys()] : (process.argv[4] || '0').split(',').map(Number);
  const out = path.join(dir, mode === 'all' ? 'frames' : 'stills'); fs.mkdirSync(out, { recursive: true });
  const pages = [first, ...(await Promise.all([1, 2, 3].map(mk)))];
  await Promise.all(pages.map(async (p, w) => {
    for (const f of frames.filter((_, i) => i % 4 === w)) {
      await p.evaluate(f => { document.getElementById('c').innerHTML = window.renderEpisode(f); }, f);
      await p.screenshot({ path: path.join(out, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
    }
  }));
  console.log('frames', info.N, '->', out); await b.close();
})();
