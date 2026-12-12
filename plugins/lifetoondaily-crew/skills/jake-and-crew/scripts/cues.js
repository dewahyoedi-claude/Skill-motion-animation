#!/usr/bin/env node
/* Story sound: build the sound spec for soundscape.py from the scene itself.
 *
 *   node cues.js <scene.js> <sound.json>
 *   python3 soundscape.py sound.json sound.wav
 *
 * A scene declares its sound next to its action, in window.STORY:
 *   window.STORY = {
 *     duration: 16, beds: ['field', 'stadium'], fade_in: 0.4, fade_out: 1.0,
 *     cues: [ {t: 3.2, type: 'kick', pan: -0.2},  {t: 4.0, type: 'cheer', dur: 3}, ... ]
 *   };
 * Because the cue times sit in the same file as the moves and camera, the sound follows the story:
 * the kick cue is the frame where the foot hits the ball, the cheer starts when the crew celebrates.
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const [scenePath, outPath] = process.argv.slice(2);
if (!scenePath || !outPath) { console.error('usage: node cues.js <scene.js> <sound.json>'); process.exit(2); }

const here = __dirname, win = {};
const ctx = { window: win, console, document: { getElementById: () => ({ innerHTML: '' }) } };
vm.createContext(ctx);
for (const f of ['toonrig.js', 'props.js', 'world3d.js', 'depth.js', 'depth_sets.js', 'depth_props.js']) vm.runInContext(fs.readFileSync(path.join(here, f), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.resolve(scenePath), 'utf8'), ctx);

const S = win.STORY;
if (!S || !Array.isArray(S.cues)) { console.error('scene must define window.STORY = { duration, beds, cues: [...] }'); process.exit(1); }
const DUR = S.duration || win.DURATION;
if (!DUR) { console.error('STORY.duration (or window.DURATION) is required'); process.exit(1); }

const KNOWN = new Set(['step', 'sniff', 'whoosh', 'pop', 'boing', 'thud', 'toucan', 'bird', 'chime',
  'kick', 'punch', 'bounce', 'clap', 'cheer', 'bonk', 'land', 'swish', 'rotor', 'sizzle', 'chew']);
const BEDS = new Set(['jungle', 'forest', 'beach', 'rain', 'night', 'city', 'market', 'room', 'field', 'drone', 'tension', 'stadium']);
const problems = [];
for (const c of S.cues) {
  if (!KNOWN.has(c.type)) problems.push(`unknown cue type "${c.type}" at t=${c.t}`);
  if (typeof c.t !== 'number' || c.t < 0 || c.t > DUR) problems.push(`cue ${c.type} at t=${c.t} is outside 0..${DUR}`);
}
for (const b of S.beds || []) if (!BEDS.has(b)) problems.push(`unknown bed "${b}"`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

const spec = {
  duration: DUR, beds: S.beds || [], steps: S.steps || undefined,
  events: S.cues.slice().sort((a, b) => a.t - b.t),
  fade_in: S.fade_in ?? 0.4, fade_out: S.fade_out ?? 1.0, seed: S.seed ?? 7
};
fs.writeFileSync(outPath, JSON.stringify(spec, null, 1));
const counts = {};
for (const c of spec.events) counts[c.type] = (counts[c.type] || 0) + 1;
console.log(`wrote ${outPath}: ${DUR}s, beds [${spec.beds.join(', ')}], ${spec.events.length} cues`, counts);
