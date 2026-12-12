#!/usr/bin/env node
/* Render a ToonRig scene to frames and an MP4.
 *
 *   node render.js <scene.js> <out.mp4> [--audio file.wav] [--fps 30] [--workers 4] [--width 1080 --height 1920]
 *   node render.js <scene.js> --preview 1.5,4,9.2 [--outdir preview]     (stills only, for checking)
 *
 * A scene file is plain browser JS. It may use window.ToonRig, window.Props, window.World3D and must define:
 *   window.DURATION = <seconds>;
 *   window.frame = function (t) { document.getElementById('root').innerHTML = '<svg markup>'; };
 * Optional: window.EXTRA_DEFS = '<linearGradient …/>'  (added to <defs> before the first frame).
 * Needs Node, Playwright (require('playwright')) and ffmpeg.
 */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const scene = path.resolve(args[0]);
const preview = opt('preview', null);
const out = preview ? null : path.resolve(args[1]);
const FPS = +opt('fps', 30), WORKERS = +opt('workers', 4), Wd = +opt('width', 1080), Ht = +opt('height', 1920);
const audio = opt('audio', null);
const here = __dirname;
// The rig and the helper libraries are injected into every scene page, in this order.
const rig = ['toonrig.js', 'props.js', 'world3d.js', 'depth.js', 'depth_sets.js', 'depth_props.js'].map(n => fs.readFileSync(path.join(here, n), 'utf8')).join('\n;\n');
const R = require(path.join(here, 'toonrig.js'));

const work = preview ? path.resolve(opt('outdir', path.join(path.dirname(scene), 'preview')))
  : fs.mkdtempSync(path.join(require('os').tmpdir(), 'toonrig-'));
fs.mkdirSync(work, { recursive: true });
const html = path.join(work, 'scene.html');
fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}svg{display:block}</style></head><body>
<svg width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}" xmlns="http://www.w3.org/2000/svg"><defs id="defs">${R.defs()}</defs><g id="root"></g></svg>
<script>${rig}</script><script>${fs.readFileSync(scene, 'utf8')}</script>
<script>if(window.EXTRA_DEFS)document.getElementById('defs').insertAdjacentHTML('beforeend',window.EXTRA_DEFS);</script></body></html>`);

(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const probe = await b.newPage(); await probe.goto('file://' + html);
  const DUR = await probe.evaluate(() => window.DURATION); await probe.close();
  if (!DUR && !preview) throw new Error('scene must set window.DURATION');
  const times = preview ? preview.split(',').map(Number) : Array.from({ length: Math.round(DUR * FPS) }, (_, i) => i / FPS);
  let next = 0, errors = 0;
  async function worker() {
    const p = await b.newPage({ viewport: { width: Wd, height: Ht } });
    p.on('pageerror', e => { errors++; console.error('scene error:', e.message); });
    await p.goto('file://' + html);
    while (next < times.length) {
      const k = next++, t = times[k];
      await p.evaluate(t => window.frame(t), t);
      const file = preview ? path.join(work, `t_${t.toFixed(2)}.jpg`) : path.join(work, `f_${String(k).padStart(5, '0')}.jpg`);
      await p.screenshot({ path: file, type: 'jpeg', quality: 92 });
      if (!preview && k % (FPS * 5) === 0) console.log(`frame ${k}/${times.length}`);
    }
    await p.close();
  }
  await Promise.all(Array.from({ length: preview ? 1 : WORKERS }, worker));
  await b.close();
  if (errors) { console.error(`${errors} scene error(s); fix the scene before encoding.`); process.exit(1); }
  if (preview) { console.log('preview stills in', work); return; }
  const ff = ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(work, 'f_%05d.jpg')];
  if (audio) ff.push('-i', path.resolve(audio)); else ff.push('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo');
  ff.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k');
  if (audio) ff.push('-af', 'loudnorm=I=-16:TP=-1.5:LRA=11');
  ff.push('-t', String(DUR), '-movflags', '+faststart', out);
  execFileSync('ffmpeg', ff, { stdio: 'inherit' });
  fs.rmSync(work, { recursive: true, force: true });
  console.log('wrote', out);
})().catch(e => { console.error(e); process.exit(1); });
