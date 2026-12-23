#!/usr/bin/env node
/* Render a realistic (three.js PBR) LifeToonDaily episode: 3D sets in WebGL, the 2D crew + subtitles as an SVG overlay.
 *
 *   node render3d.js <episode_dir> <out.mp4> [--fps 30] [--workers 3] [--audio mix.wav]
 *        [--frames DIR]   keep the frames in DIR; run the same command again to resume after an interruption
 *   node render3d.js <episode_dir> --preview 1.5,4,9.2 [--outdir preview3d] [--nosubs]   (stills; --nosubs for thumbnails)
 *
 * The episode dir holds: timeline.js (window.TL), shots.js (classic script: window.SHOT(t) -> {i, cam, svg}),
 * sets3d.js (ES module: export default [async (L, THREE) => ({scene, update(t, shot), exposure}), ...]).
 * cam is in METRES: {x, y, z, yaw, pitch, f, roll} with World3D's conventions (z forward, + pitch looks down).
 * Assets come from $LIFETOON3D_CACHE or ~/.cache/lifetoon3d (run fetch_assets.py first). three.js from the skill's node_modules
 * (cd <skill> && npm i). The crew rig (toonrig.js and helpers) is in this folder.
 * Chromium runs WebGL on SwiftShader (CPU); each worker renders a contiguous block of frames so it builds few sets.
 */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const ep = path.resolve(args[0]);
const preview = opt('preview', null);
const out = preview ? null : path.resolve(args[1]);
const FPS = +opt('fps', 30), WORKERS = +opt('workers', 4), Wd = 1080, Ht = 1920;
const audio = opt('audio', null);
const here = __dirname, skill = path.resolve(here, '..');
const scripts = process.env.TOONRIG_DIR || here;
const three = process.env.LIFETOON3D_THREE || path.join(skill, 'node_modules/three');
const assets = process.env.LIFETOON3D_CACHE || path.join(require('os').homedir(), '.cache/lifetoon3d');
if (!fs.existsSync(three)) throw new Error(`three.js missing: (cd ${skill} && npm i)`);
if (!fs.existsSync(path.join(scripts, 'toonrig.js'))) throw new Error('crew rig (toonrig.js) not found in scripts/');
if (!fs.existsSync(assets)) throw new Error(`asset cache missing: python3 ${path.join(here, 'fetch_assets.py')} <episode>/assets.json`);
for (const f of ['timeline.js', 'shots.js', 'sets3d.js']) if (!fs.existsSync(path.join(ep, f))) throw new Error(`${f} missing in ${ep}` + (f === 'timeline.js' ? ': run build_timeline.py first' : ''));
const rig = ['toonrig.js', 'props.js', 'world3d.js', 'depth.js', 'depth_sets.js', 'depth_props.js'].map(n => fs.readFileSync(path.join(scripts, n), 'utf8')).join('\n;\n');
const R = require(path.join(scripts, 'toonrig.js'));
// rim light for the flat crew: <g filter="url(#rimL)"> (key from the left) or rimR; colours rimL/rimR warm, rimLc/rimRc cool
const RIM = [['rimL', 5, '#FFD898'], ['rimR', -5, '#FFD898'], ['rimLc', 5, '#CFE4FF'], ['rimRc', -5, '#CFE4FF']].map(([id, dx, c]) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${dx}" dy="5" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="1.6" result="b"/><feFlood flood-color="${c}" flood-opacity=".95"/><feComposite in2="b" operator="in" result="r"/><feComposite in="r" in2="SourceAlpha" operator="in" result="ri"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ri"/></feMerge></filter>`).join('');
const furl = p => 'file://' + p;
const work = preview ? path.resolve(opt('outdir', path.join(ep, 'preview3d'))) : opt('frames', null) ? path.resolve(opt('frames')) : fs.mkdtempSync(path.join(require('os').tmpdir(), 'real3d-'));
fs.mkdirSync(work, { recursive: true });
const html = path.join(work, 'scene.html');
fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;background:#000;overflow:hidden}#gl,#ov{position:absolute;left:0;top:0;display:block}</style>
<script type="importmap">{"imports":{"three":"${furl(three)}/build/three.module.js","three/addons/":"${furl(three)}/examples/jsm/","lifetoon/":"${furl(here)}/"}}</script></head><body>
<canvas id="gl" width="${Wd}" height="${Ht}" style="width:${Wd}px;height:${Ht}px"></canvas>
<svg id="ov" width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}" xmlns="http://www.w3.org/2000/svg"><defs id="defs">${R.defs()}${RIM}</defs><g id="root"></g></svg>
<script>${rig}</script>${args.includes('--nosubs') ? '<script>window.NO_SUBS=true</script>' : ''}
<script src="${furl(path.join(ep, 'timeline.js'))}"></script>
<script src="${furl(path.join(ep, 'shots.js'))}"></script>
<script>if(window.EXTRA_DEFS)document.getElementById('defs').insertAdjacentHTML('beforeend',window.EXTRA_DEFS);</script>
<script type="module">
import { boot } from '${furl(path.join(here, 'lib3d.js'))}';
import SETS from '${furl(path.join(ep, 'sets3d.js'))}?v=${Date.now()}';
boot(SETS, { assets: '${furl(assets)}', width: ${Wd}, height: ${Ht} });
</script></body></html>`);

(async () => {
  const { chromium } = require('playwright');
  // one browser per worker: pages of one browser share a single GPU process, which then uses only half of the CPU (measured 2.7 s vs 0.7 s a frame)
  const launch = () => chromium.launch({ args: ['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function open() {
    const b = await launch();
    const p = await b.newPage({ viewport: { width: Wd, height: Ht } });
    p.on('pageerror', e => { errors++; console.error('page error:', e.message); });
    p.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FILE_NOT_FOUND')) console.error('console:', m.text()); });
    await p.goto(furl(html)); await p.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
    return p;
  }
  let errors = 0;
  const probe = await open(); const DUR = await probe.evaluate(() => window.DURATION || window.TL.duration); await probe.context().browser().close();
  const times = preview ? preview.split(',').map(Number) : Array.from({ length: Math.round(DUR * FPS) }, (_, i) => i / FPS);
  const nW = preview ? 1 : WORKERS, chunk = Math.ceil(times.length / nW);
  let done = 0; const t0 = Date.now();
  async function worker(w) {
    const p = await open();
    for (let k = w * chunk; k < Math.min(times.length, (w + 1) * chunk); k++) {
      const t = times[k];
      const file = preview ? path.join(work, `t_${t.toFixed(2)}.jpg`) : path.join(work, `f_${String(k).padStart(5, '0')}.jpg`);
      if (!preview && fs.existsSync(file)) { done++; continue; }   // --frames DIR: resume an interrupted render
      await p.evaluate(t => window.frame(t), t);
      await p.screenshot({ path: file + '.tmp', type: 'jpeg', quality: 93 }); fs.renameSync(file + '.tmp', file);
      if (++done % 30 === 0) { const el = (Date.now() - t0) / 1000; console.log(`${done}/${times.length} frames, ${(el / done).toFixed(2)} s/frame, eta ${((times.length - done) * el / done / 60).toFixed(1)} min`); }
    }
    await p.context().browser().close();
  }
  await Promise.all(Array.from({ length: nW }, (_, w) => worker(w)));
  if (errors) { console.error(`${errors} page error(s)`); if (!preview) process.exit(1); }
  if (preview) { console.log('preview stills in', work); return; }
  const ff = ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(work, 'f_%05d.jpg')];
  if (audio) ff.push('-i', path.resolve(audio)); else ff.push('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo');
  ff.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(DUR), '-movflags', '+faststart', out);
  execFileSync('ffmpeg', ff, { stdio: 'inherit' });
  if (!opt('frames', null)) fs.rmSync(work, { recursive: true, force: true });
  console.log('wrote', out);
})().catch(e => { console.error(e); process.exit(1); });
