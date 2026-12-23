/* Lomba Tanam Jagung, realistic 3D sets: 0 = the farm, 1 = the cut-away (light + roots), 2 = trial plots + the balance table.
 * Metres, z forward. Every set is full of things that work: sprinklers, tractor, wind pump, chickens, canal, smoke, butterflies. */
import * as P3 from 'lifetoon/props3d.js';
const EP = window.EP, { clamp, lerp, ramp, T, wt, LN } = EP, hash = (i, j = 0, k = 0) => EP.hash(i, j, k), sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const load = async (L, names) => Object.fromEntries(await Promise.all(names.map(async n => [n, await L.model(n)])));

/* valley, village and moving background shared by all sets */
async function valley(L, THREE, o = {}) {
  const scene = L.scene, rnd = L.rng(o.seed || 11), A = [];
  await L.sky('kloofendal_48d_partly_cloudy_puresky', { rot: o.rot ?? 150, bgI: 0.85, envI: 0.75 });
  scene.fog = new THREE.Fog(0xb4c8d4, 70, 2300);
  const sun = L.sun(o.sun || [-0.55, 0.75, -0.5], 3.6, 0xffecd0, { r: o.r || 13, cz: o.cz ?? 5, map: 2048, bias: -0.0006 });
  const meadow = L.mat('Grass004', { tile: 3, tint: '#b9c48c', only: 'cna', nscale: 0.5, envI: 0.6 });
  const hill = (x, z) => 9 * sm((z - 55) / 60) * (0.6 + 0.4 * Math.sin(x * 0.05)) + 5 * sm((Math.abs(x) - 34) / 30) + (z > 14 ? 0.15 * Math.sin(x * 0.4) * Math.cos(z * 0.3) : 0);
  L.terrain(-260, 260, o.z0 ?? -40, 260, 120, 90, (x, z) => (o.cut ? 0 : -0.07) + hill(x, z), meadow);
  // green mountains, ridge noise
  const mt = L.mat('Ground037', { tile: 60, tint: '#5f8048', only: 'cn', nscale: 0.6, envI: 0.5 });
  L.terrain(-1500, 1500, 300, 1500, 200, 80, (x, z) => { let h = 0; for (const [cx, cz, r, hh] of [[-420, 900, 420, 330], [300, 1050, 520, 420], [900, 850, 420, 260], [-1050, 950, 480, 300]]) h = Math.max(h, hh * Math.exp(-Math.pow(Math.hypot(x - cx, z - cz) / r, 1.6) * 2.2)); return h * (1 + 0.10 * Math.sin(x * 0.012 + z * 0.009) + 0.07 * Math.sin(x * 0.027 - z * 0.017) + 0.03 * Math.sin(x * 0.061 + z * 0.04)) - 6; }, mt);
  const MD = await load(L, ['jacaranda_tree', 'shrub_02', 'shrub_04', 'rock_07', 'weed_plant_02', 'flower_gazania', 'wooden_bucket_01', 'wicker_basket_01', 'wooden_crate_01', 'compost_bags', 'rusted_spade_01', 'wooden_barrels_01', 'watering_can_metal_01', 'WoodenTable_02', 'seeding_tray_01', 'rubber_boots', 'wooden_stool_01']);
  for (const [x, z, s] of o.trees || [[-19, 25, 8], [18, 31, 9], [30, 20, 8]]) L.place(MD.jacaranda_tree, x, hill(x, z) - 0.1, z, { fit: s, ry: x * 23, tint: '#b9d08a' });
  for (let k = 0; k < 34; k++) { const x = -34 + rnd() * 68, z = 13 + rnd() * 34; if (z > 18.5 && z < 27 || Math.abs(x + 9) < 7 && z < 24) continue; L.place(rnd() < 0.5 ? MD.shrub_02 : MD.shrub_04, x, hill(x, z) - 0.05, z, { fit: 0.7 + rnd() * 1.3, ry: rnd() * 360 }); }
  A.push(P3.house(L, -9.5, 0, 15.5, { w: 7, d: 5 }), P3.windpump(L, 7.2, 0, 16.5, 7.5));
  for (const [x, z, h] of [[-14.6, 14.5, 3.2], [-4.6, 17.5, 3.5], [11.5, 14.5, 3.0], [13, 16, 3.6], [-15.8, 16.5, 3.8]]) A.push(P3.banana(L, x, 0, z, h));
  // tilled land with a working tractor
  L.terrain(-30, 32, 19, 27, 200, 4, x => 0.05 + 0.05 * Math.sin(x * 9), L.mat('Ground048', { tile: 3, tint: '#c0a080' })); A.push(P3.tractor(L, { x0: -17, x1: 20, y: 0.08, z: 22, speed: 1.7, ph: o.ph ?? 0.35 }), P3.tractor(L, { x0: -19, x1: 19, y: 0, z: 12.9, speed: 3.1, ph: o.ph2 ?? 0.3, col: 0x2f6fb0 }), P3.leaves(L, 90, [-7, 6, 5, 0.25, 9]));
  for (const f of o.folk || []) A.push(P3.farmer(L, f)); for (const f of o.run || []) A.push(P3.runner(L, f));
  return { sun, MD, hill, A, rnd, scene };
}
function fence(L, pts, m) { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5)); for (let k = 0; k <= n; k++) L.cyl(lerp(a[0], b[0], k / n), -0.1, lerp(a[1], b[1], k / n), 0.045, 1.15, m, { seg: 7 }); for (const y of [0.45, 0.85]) L.tube([[a[0], y, a[1]], [(a[0] + b[0]) / 2, y - 0.03, (a[1] + b[1]) / 2], [b[0], y, b[1]]], 0.028, m, { n: 4, seg: 6 }); } }
function board(L, x, z, txt, col) { const wd = L.mat('Wood049', { tile: 0.8 }); L.box(x - 0.04, x + 0.04, 0, 0.95, z, z + 0.06, wd); L.box(x - 0.44, x + 0.44, 0.62, 1.02, z - 0.03, z, wd); const m = new L.THREE.Mesh(new L.THREE.PlaneGeometry(0.84, 0.36), L.plain({ roughness: 0.8, map: L.canvasTex(512, 220, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.08 * hash(i, 1)})`; g.fillRect(0, hash(i, 2) * h, w, 2); } g.font = '900 120px Liberation Sans, Arial'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(txt, w / 2, 152); }) })); m.position.set(x, 0.82, -(z - 0.034)); L.scene.add(m); }

/* ------------------------------------------------------------------ 0. the farm */
async function farm(L, THREE) {
  const F = EP.farm, V = await valley(L, THREE, {
    folk: [{ act: 'carry', x: -9, x1: 9, z: 0.82, ph: 0.2, speed: 1.15, shirt: '#b5533c' }, { act: 'carry', x: 10, x1: -10, z: 11.05, ph: 0.45, speed: 1.0, shirt: '#5a7fa8' }, { act: 'basket', x: -8, x1: 8, z: 8.75, ph: 0.6, speed: 0.9, shirt: '#8a6aa8' },
      { act: 'hoe', x: -6.4, z: 3.6, ph: 0.1, shirt: '#c9b48a' }, { act: 'water', x: 5.75, z: 3.0, dir: -1, shirt: '#4e9a8c' }, { act: 'hoe', x: 3.0, z: 11.0, ph: 0.5, dir: -1, shirt: '#d08a3c' }], run: [{ x0: -8, x1: 8, z: 0.62, n: 4, ph: 0.1 }, { x0: 9, x1: -9, z: 10.95, n: 3, ph: 0.3 }] }), { MD, A, scene, sun } = V, wood = L.mat('Wood049', { tile: 1, tint: '#c8b090' });
  // trodden path, two beds, irrigation canal with a plank bridge
  const dirt = L.mat('Ground037', { tile: 2.4, tint: '#d0b294', only: 'cna', nscale: 0.8, envI: 0.7 }), soil = L.mat('Ground048', { tile: 1.5, tint: '#d8b090' });
  L.terrain(-30, 30, -2.6, 1.14, 160, 30, (x, z) => 0.004 + 0.012 * Math.sin(x * 2.1 + z) * Math.cos(z * 3) - 0.035 * Math.exp(-Math.pow((z + 1.75) / 0.12, 2)) - 0.035 * Math.exp(-Math.pow((z + 0.55) / 0.12, 2)), dirt);
  L.terrain(-0.62, 0.62, 1.0, 8.4, 8, 30, (x, z) => 0.0 - 0.04 * Math.abs(x), dirt);
  L.terrain(F.K[0], F.K[1], F.Z[0], F.Z[1], 90, 120, (x, z) => { const e = sm(Math.min(x - F.K[0], F.K[1] - x, z - F.Z[0], F.Z[1] - z) / 0.15); return -0.012 + e * (0.09 + 0.03 * Math.sin(x * 11 + z * 5) * Math.sin(z * 13) + 0.02 * hash(Math.round(x * 20), Math.round(z * 20))); }, soil);
  L.terrain(F.J[0], F.J[1], F.Z[0], F.Z[1], 150, 60, (x, z) => { const e = sm(Math.min(x - F.J[0], F.J[1] - x, z - F.Z[0], F.Z[1] - z) / 0.15); return -0.012 + e * (0.065 + 0.09 * (0.5 + 0.5 * Math.cos((x - F.jx(0)) / 0.7 * 6.2832)) + 0.02 * hash(Math.round(x * 24), Math.round(z * 24))); }, soil);
  A.push(P3.canal(L, -40, 40, 9.2, 10.4, 0.03)); for (const z of [9.1, 10.4]) L.box(-40, 40, -0.1, 0.14, z, z + 0.14, L.mat('Rock030', { tile: 1.5 })); for (let k = 0; k < 5; k++) L.box(-0.6 + k * 0.25, -0.38 + k * 0.25, 0.14, 0.19, 8.9, 10.7, wood);
  fence(L, [[-13, 11.6], [-1.4, 11.6]], wood); fence(L, [[1.4, 11.6], [13, 11.6]], wood); fence(L, [[-7.4, 1.6], [-7.4, 8.6]], wood); fence(L, [[7.4, 1.6], [7.4, 8.6]], wood);
  board(L, -4.4, 0.93, 'KWAME', '#c98a1c'); board(L, 4.4, 0.93, 'JAKE', '#2f78b4');
  A.push(P3.scarecrow(L, -6.2, 0, 5.2), P3.butterflies(L, 7, [-4, 5, 0.9, 2.4, 0.9, 3]), P3.grass(L, 5200, r => { for (;;) { const x = -11 + r() * 22, z = -4.5 + r() * 18; if ((z > -2.5 && z < 1.05) || (z > 1 && z < 8.6 && Math.abs(x) < 5.4) || (z > 8.9 && z < 10.7)) continue; return [x, -0.02, z]; } }));
  A.push(...[[-1.5, 0.7, 0.35, 0xb5562a], [1.6, 0.6, 0.35, 0xd8c8a8], [2.6, 0.7, 0.35, 0x6a3a22], [-5.6, 0.2, 0.6, 0xe6dcc6], [5.8, 0.3, 0.6, 0xb5562a]].map(([x, z, r, col], i) => P3.chicken(L, { x, z, r, col, seed: i + 2 })));
  // tools and supplies along the path
  L.place(MD.compost_bags, -5.9, 0, 1.2, { fit: 0.55, ry: 20 }); L.place(MD.wooden_barrels_01, 6.2, 0, 1.9, { fit: 1.0, ry: 40 }); L.place(MD.watering_can_metal_01, 5.35, 0, 0.75, { fit: 0.42, ry: 60 }); L.place(MD.wooden_bucket_01, -5.1, 0, 0.7, { fit: 0.36 }); L.place(MD.rusted_spade_01, -6.6, 0, 2.2, { s: 1 }); L.place(MD.rubber_boots, 6.0, 0, 0.8, { fit: 0.36, ry: 160 }); L.place(MD.seeding_tray_01, 5.6, 0, 1.5, { s: 1, ry: 10 });
  for (let k = 0; k < 16; k++) { const s = k % 2 ? 1 : -1, x = s * (5.8 + 4 * hash(k, 1)), z = 0.9 + 7 * hash(k, 2); L.place(k % 3 ? MD.weed_plant_02 : MD.flower_gazania, x, 0, z, { fit: k % 3 ? 0.35 + 0.3 * hash(k, 3) : 0.28, ry: k * 57 }); } for (const [x, z, s] of [[-8.5, -0.2, 0.5], [8.2, 0.2, 0.6], [-7.8, 7.8, 0.7], [0.0, 11.3, 0.4]]) L.place(MD.rock_07, x, -0.08, z, { fit: s, ry: x * 60 });
  for (let k = 0; k < 26; k++) { const x = -7 + 14 * hash(k, 41), z = -1.0 - 1.5 * hash(k, 42); if (k % 4 === 0) L.place(MD.rock_07, x, -0.02, z, { fit: 0.05 + 0.09 * hash(k, 43), ry: k * 70 }); else if (k % 4 === 1) L.place(MD.weed_plant_02, x, 0, z - 0.3, { fit: 0.13 + 0.12 * hash(k, 44), ry: k * 41 }); }
  L.place(MD.wooden_crate_01, -1.75, 0, -1.55, { fit: 0.3, ry: 20 }); L.place(MD.seeding_tray_01, -1.75, 0.3, -1.55, { s: 1, ry: 24 }); L.place(MD.watering_can_metal_01, 1.75, 0, -1.6, { fit: 0.38, ry: 200 }); L.place(MD.wooden_bucket_01, 4.6, 0, -1.7, { fit: 0.33 }); L.place(MD.wooden_bucket_01, -4.7, 0, -1.5, { fit: 0.33, ry: 90 });
  A.push(P3.grass(L, 420, r => { const u = r(); return [-8 + 16 * r(), 0, u < 0.5 ? -1.15 + 0.35 * (r() - 0.5) : 0.98 + 0.2 * (r() - 0.5)]; }, { s: 0.55, seed: 9 }));
  const SP = [P3.sprinkler(L, -2.8, 0.05, 4.4, { r: 2.6, n: 420 }), P3.sprinkler(L, 2.8, 0.05, 4.4, { r: 2.6, n: 420 })];
  const K = P3.crop(L, F.KP, { thin: true }), Jc = P3.crop(L, F.JP, {});
  // seeds: lying in the beds, flying from Kwame's hands
  const KS = P3.seeds(L, F.KH.length * 7), JS = P3.seeds(L, F.JP.length, { r: 0.017 }), FS = P3.seeds(L, 160, { r: 0.016 });
  // harvest baskets full of cobs (day 90)
  const harvest = L.group(); harvest.visible = false; const e0 = P3.ear(L, { simple: true, husk: false }), b0 = P3.ear(L, { simple: true, bad: true, husk: false });
  for (const [bx, bz, n, src] of [[3.95, 0.35, 26, e0], [4.75, 0.55, 26, e0], [0.55, 0.75, 22, e0], [-3.9, 0.5, 5, b0]]) { L.place(MD.wicker_basket_01, bx, 0, bz, { fit: 0.27, ry: bx * 30, parent: harvest }); for (let i = 0; i < n; i++) { const c = src.clone(), a = i * 2.4, r = 0.17 * Math.sqrt((i % 13) / 13); c.position.set(bx + Math.cos(a) * r, 0.16 + 0.07 * Math.floor(i / 9), -bz + Math.sin(a) * r); c.rotation.set(0.9 * Math.cos(a), a, 0.9 * Math.sin(a)); harvest.add(c); } }
  const hero = { good: P3.ear(L, {}), bad: P3.ear(L, { bad: true }) }; for (const k in hero) { hero[k].visible = false; scene.add(hero[k]); }
  const cDay = new THREE.Color(0xffecd0), cEve = new THREE.Color(0xff9a50), cNight = new THREE.Color(0x7f9ad8), fDay = new THREE.Color(0xbfd0dc), fNight = new THREE.Color(0x121c34);
  let ks = -1, js = -1;
  return { scene, exposure: 0.95, update(t, shot, cam3) {
    const s = shot.s, g = s.g ?? 0; for (const a of A) { a.update && a.update(s.fast ? t * 1.6 : t, cam3); if (a.bird) a.g.visible = !s.noBirds; } K.set({ g: g < 0.03 ? 0 : g * 1.0, yellow: 0.95 * ramp(g, 0.5, 1) }); Jc.set({ g: g < 0.03 ? 0 : g, yellow: 0.12 * ramp(g, 0.8, 1) }); K.update(t); Jc.update(t); harvest.visible = !!s.harvest; SP[0].update(t, s.water || 0); SP[1].update(t, s.water || 0);
    const kn = s.kSeeds ?? 1, jn = s.jSeeds ?? 1; if (kn !== ks) { ks = kn; let n = 0; F.KH.forEach(([x, z], i) => { if (hash(i, 77) > kn) return; for (let k = 0; k < 7; k++) KS.set(n++, x + (hash(i, k, 1) - 0.5) * 0.17, 0.095 + 0.02 * hash(i, k), z + (hash(i, k, 2) - 0.5) * 0.17); }); KS.flush(n); } if (jn !== js) { js = jn; let n = 0; F.JP.forEach((p, i) => { if (p.r / 28 > jn) return; JS.set(n++, p.x, 0.152, p.z); }); JS.flush(n); } KS.m.visible = JS.m.visible = g < 0.06;
    let n = 0; if (s.fly) for (const q of s.fly) FS.set(n++, q[0], q[1], q[2], 1.25); FS.flush(n);
    for (const k of ['good', 'bad']) { const h = s.ear && s.ear.k === k ? s.ear : null; hero[k].visible = !!h; if (h) { hero[k].position.set(h.x, h.y, -h.z); hero[k].scale.setScalar(h.s); hero[k].rotation.set(0.15, t * 0.9, -h.rot); } }
    // days fly by: the sun swings, clouds race, nights fall
    const cy = s.cyc; if (cy === undefined) { sun.intensity = 3.6; sun.color.copy(cDay); scene.backgroundIntensity = 0.85; scene.environmentIntensity = 0.75; scene.fog.color.copy(fDay); scene.backgroundRotation.y = 150 / 57.3; sun.position.set(-0.55 * 39, 0.75 * 39, 0.5 * 39 - 5); }
    else { const nt = s.night, a = cy * Math.PI; scene.backgroundRotation.y = 150 / 57.3 + s.u * 2.2; sun.position.set(-Math.cos(a) * 34, 10 + 28 * Math.sin(a), 15); sun.intensity = lerp(3.8, 0.35, nt); sun.color.copy(cDay).lerp(cEve, clamp(Math.abs(cy - 0.5) * 2.6 - 0.5)).lerp(cNight, nt); scene.backgroundIntensity = lerp(0.85, 0.06, nt); scene.environmentIntensity = lerp(0.75, 0.16, nt); scene.fog.color.copy(fDay).lerp(fNight, nt); }
  } };
}

/* ------------------------------------------------------------------ 1. the cut-away: light above, roots below */
async function science(L, THREE) {
  const Q = EP.sci, V = await valley(L, THREE, { cut: true, z0: 0, sun: [-0.62, 0.72, -0.42], r: 6, cz: 1, seed: 23, ph2: 0.1, folk: [{ act: 'carry', x: -6, x1: 6, z: 4.2, ph: 0.3, speed: 1.0, shirt: '#b5533c' }, { act: 'hoe', x: -3.4, z: 6.2, ph: 0.2, shirt: '#5a7fa8' }, { act: 'water', x: 3.0, z: 5.2, dir: -1, shirt: '#d08a3c' }], run: [{ x0: -6, x1: 6, z: 2.6, n: 4 }] }), { MD, A, scene } = V;
  // strata: turf edge, dark topsoil, clay, stony subsoil, rock; an uneven face with stones, dead roots and worms
  const face = (y0, y1, id, tint, tile, seed) => { const g = new THREE.PlaneGeometry(26, y1 - y0, 340, Math.max(4, Math.round((y1 - y0) * 16))); g.translate(0, (y0 + y1) / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.022 * Math.sin(x * 9 + seed) * Math.sin(y * 13) + 0.03 * (hash(Math.round(x * 14), Math.round(y * 16), seed) - 0.5)); if (y < y1 - 1e-4 && y > y0 + 1e-4) continue; p.setY(i, y + 0.035 * Math.sin(x * 2.3 + Math.round(y * 10)) * (y1 === 0 && y > -0.01 ? 0 : 1)); } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / tile, p.getY(i) / tile); const m = new THREE.Mesh(g, L.mat(id, { tile, tint, nscale: 1.4, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m); };
  face(-0.42, 0, 'Ground048', '#e0b896', 1.2, 1); face(-1.55, -0.42, 'Ground054', '#d09a6c', 1.9, 2); face(-2.6, -1.55, 'Ground080', '#dcb084', 1.8, 3); face(-12, -2.6, 'Rock030', '#d8c4ac', 2.6, 4); L.box(-14, 14, -13, -0.12, 0.08, 0.3, L.plain({ color: 0x4a3020, roughness: 1 }));
  const fill = new THREE.HemisphereLight(0xfff0dc, 0xd8b088, 0.9); scene.add(fill); const key = new THREE.DirectionalLight(0xffe8c8, 0.9); key.position.set(1.5, 0.3, 6); scene.add(key);
  for (let k = 0; k < 60; k++) { const y = -0.7 - 2.6 * Math.pow(hash(k, 1), 0.7), x = -3.6 + 7.2 * hash(k, 2); L.place(MD.rock_07, x, y, 0.02, { fit: 0.05 + 0.13 * hash(k, 3) * (y < -1.5 ? 1.7 : 0.8), ry: k * 77, tint: '#d8c0a0' }); }
  A.push(P3.grass(L, 2600, r => { for (;;) { const x = -4 + 8 * r(), z = 0.02 + 5 * Math.pow(r(), 1.5); if (z < 0.75 && ((x > -2.2 && x < -0.5) || (x > 0.3 && x < 2.0)) && r() > 0.25) continue; return [x, -0.01, z]; } }, { s: 0.8 }), P3.butterflies(L, 5, [-1.8, 2, 1.0, 2.6, 0.5, 2]), P3.chicken(L, { x: 0.0, z: 1.6, r: 0.5, seed: 3 }), P3.chicken(L, { x: 2.5, z: 1.9, r: 0.5, seed: 8, col: 0xe0d4bc }));
  const D = P3.crop(L, Q.D, { thin: true, h: 1.65 }), S = P3.crop(L, Q.S, { h: 2.05 });
  // roots
  const G = new P3.Geo(), root = (x, n, spread, depth, w, sd) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 - 1 + (hash(sd, i) - 0.5) * 0.25, Lh = depth * (0.6 + 0.5 * hash(sd, i, 2)) * (1 - 0.35 * a * a), P = u => [x + a * spread * Math.sin(u * 1.5) + 0.02 * Math.sin(u * 9 + sd + i), 0.03 - Lh * (0.45 * u * u + 0.55 * u), 0.035 + 0.05 * Math.sin(u * 3 + i) * u], pts = []; for (let k = 0; k <= 12; k++) pts.push(P(k / 12)); G.color('#ecd9b0').tube(pts, u => w * (1.05 - 0.85 * u), 7); for (let k = 2; k < 12; k++) { const b = pts[k], s = k % 2 ? 1 : -1, l = spread * (0.16 + 0.16 * hash(sd, i, k)); G.color('#dcc596').tube([b, [b[0] + s * l * 0.6, b[1] - l * 0.25, b[2] + 0.01], [b[0] + s * l, b[1] - l * 0.75, b[2]]], u => w * 0.28 * (1 - 0.7 * u), 4); } } };
  Q.D.forEach((p, i) => root(p.x, 5, 0.27, 0.72, 0.0075, i)); Q.S.forEach((p, i) => root(p.x, 11, 0.42, 1.5, 0.014, 70 + i)); const rm = new THREE.Mesh(G.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: 0x2a2010 })); rm.castShadow = rm.receiveShadow = true; scene.add(rm);
  // sunbeams, water drops, nitrogen, sugar
  const bm = new THREE.MeshBasicMaterial({ color: 0xffcf5a, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), BG = new THREE.CylinderGeometry(0.009, 0.013, 1, 10, 1, true); BG.translate(0, 0.5, 0); const beams = Q.R.map(() => { const m = new THREE.Mesh(BG, bm); scene.add(m); return m; }), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(-0.42, 0.9, 0.12).normalize();
  const PH = P3.seeds(L, 400, { r: 0.02, col: 0xffe25a, mat: { emissive: 0xffc020, emissiveIntensity: 1.6 } }), W = P3.seeds(L, 120, { r: 0.036, col: 0x2f9cf0, up: 1, mat: { roughness: 0.04, clearcoat: 1, emissive: 0x0a3a70 } }), N = P3.seeds(L, 120, { r: 0.034, col: 0x6fd23a, up: 1, mat: { roughness: 0.25, emissive: 0x1c4a08 } });
  const SG = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.045, 0.045), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1, emissive: 0x555048 }), 60), so = new THREE.Object3D(); SG.frustumCulled = false; scene.add(SG); PH.m.castShadow = false;
  const worms = [[-0.35, -0.95], [2.0, -0.6], [-1.9, -1.35]].map(([x, y]) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), L.plain({ color: 0xc87a68, roughness: 0.35 })); scene.add(m); return { m, x, y }; });
  return { scene, exposure: 1.0, update(t, shot, cam3) {
    const s = shot.s; for (const a of A) a.update && a.update(t, cam3); D.set({ g: 1, yellow: 0.75, lean: s.lean || 0 }); S.set({ g: 1, yellow: 0 }); D.update(t); S.update(t);
    const sun = s.sun || 0; bm.opacity = 0.17 + 0.03 * Math.sin(t * 3); let n = 0; beams.forEach((m, i) => { const [x, y, z] = Q.R[i], len = 4.2; m.visible = sun > 0.01; const e = new THREE.Vector3(x, y, -z), a = e.clone().addScaledVector(dir, len); m.position.copy(e).addScaledVector(dir, len * (1 - sun)); m.quaternion.setFromUnitVectors(up, dir); m.scale.set(1, len * sun, 1); if (sun > 0.3) for (let k = 0; k < 6; k++) { const u = (t * 0.55 + k / 6 + hash(i)) % 1; if (u > sun) continue; PH.set(n++, lerp(a.x, e.x, u), lerp(a.y, e.y, u), -lerp(a.z, e.z, u), 0.8); } }); PH.flush(n);
    let w = 0, q = 0; for (const p of s.nut || []) (p[3] ? N.set(q++, p[0], p[1], p[2], p[4]) : W.set(w++, p[0], p[1], p[2], p[4], 1.35)); W.flush(w); N.flush(q);
    let c = 0; for (const p of s.sugar || []) { so.position.set(p[0], p[1], -p[2]); so.rotation.set(t * 2 + c, t * 1.4 + c, 0); so.scale.setScalar(p[3]); so.updateMatrix(); SG.setMatrixAt(c++, so.matrix); } SG.count = c; SG.instanceMatrix.needsUpdate = true;
    for (const { m, x, y } of worms) { const g = new P3.Geo(), pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([x + 0.3 * u + 0.05 * Math.sin(t * 0.8 + x), y + 0.045 * Math.sin(u * 8 - t * 3.2), 0.03 + 0.012 * Math.cos(u * 6 - t * 3)]); } g.tube(pts, u => 0.014 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * u)), 0.4) * (1 + 0.1 * Math.sin(u * 60)), 8); m.geometry.dispose(); m.geometry = g.build(); }
  } };
}

/* ------------------------------------------------------------------ 2. trial plots and the balance table */
async function trial(L, THREE) {
  const Q = EP.tri, V = await valley(L, THREE, { r: 11, cz: 1, seed: 31, ph: 0.6, ph2: 0.75, folk: [{ act: 'carry', x: -8, x1: 8, z: 0.72, ph: 0.55, speed: 1.2, shirt: '#b5533c' }, { act: 'water', x: -2.15, z: 2.6, shirt: '#4e9a8c' }, { act: 'hoe', x: 2.15, z: 3.4, dir: -1, shirt: '#c9b48a' }, { act: 'basket', x: 9, x1: -9, z: 6.4, ph: 0.2, shirt: '#8a6aa8' }], run: [{ x0: -8, x1: 8, z: -1.1, n: 4, ph: 0.4 }] }), { MD, A, scene } = V, wood = L.mat('Wood049', { tile: 1, tint: '#c8b090' }), soil = L.mat('Ground048', { tile: 1.5, tint: '#d8b090' });
  L.terrain(-30, 30, -9, 1.2, 100, 20, (x, z) => 0.015 * Math.sin(x * 2 + z), L.mat('Ground037', { tile: 2.4, tint: '#d0b294', only: 'cna', nscale: 0.8, envI: 0.7 }));
  for (let k = 0; k < 40; k++) { const x = -7 + 14 * hash(k, 41), z = -5 + 4 * hash(k, 42); L.place(k % 2 ? MD.rock_07 : MD.weed_plant_02, x, -0.01, z, { fit: k % 2 ? 0.04 + 0.08 * hash(k, 43) : 0.12 + 0.14 * hash(k, 44), ry: k * 70 }); }
  for (const [x, z] of [[-5.6, -1.6], [-2.6, -1.9], [2.9, -1.8], [5.7, -1.6], [1.25, -1.9], [-1.3, -1.8]]) L.place(MD.wooden_bucket_01, x, 0, z, { fit: 0.3, ry: x * 50 });
  Q.plots.forEach(p => { L.terrain(p.x - 1.75, p.x + 1.75, 1.2, 5.4, 60, 60, (x, z) => 0.02 + 0.1 * sm(Math.min(x - p.x + 1.75, p.x + 1.75 - x, z - 1.2, 5.4 - z) / 0.2) + 0.03 * hash(Math.round(x * 20), Math.round(z * 20)), soil); for (const s of [-1.85, 1.75]) L.box(p.x + s, p.x + s + 0.1, 0, 0.25, 1.1, 5.4, wood); L.box(p.x - 1.85, p.x + 1.85, 0, 0.25, 1.1, 1.2, wood); L.box(p.x - 0.62, p.x + 0.62, 0, 0.06, -0.75, 0.35, wood); for (const [a, b, c, d] of [[-0.62, 0.62, -0.75, -0.7], [-0.62, 0.62, 0.3, 0.35], [-0.62, -0.57, -0.75, 0.35], [0.57, 0.62, -0.75, 0.35]]) for (const y of [0.05, 0.22]) L.box(p.x + a, p.x + b, y, y + 0.13, c, d, wood); });
  fence(L, [[-12, 7.4], [12, 7.4]], wood); const C = Q.plots.map(p => P3.crop(L, p.list, { thin: p.thin }));
  A.push(P3.scarecrow(L, 2.05, 0, 6.2), P3.grass(L, 3600, r => { for (;;) { const x = -10 + 20 * r(), z = 1 + 11 * r(); if (z < 5.6 && Q.plots.some(p => Math.abs(p.x - x) < 1.95)) continue; return [x, -0.02, z]; } }), P3.butterflies(L, 5, [-3, 3, 0.8, 2, -0.8, 1]), ...[[-2.1, 0.2, 0xb5562a], [2.1, -0.4, 0xe0d4bc], [2.3, 0.4, 0x6a3a22]].map(([x, z, col], i) => P3.chicken(L, { x, z, r: 0.45, col, seed: i + 5 })));
  // harvest heaps grow in the crates
  const e0 = P3.ear(L, { simple: true, husk: false }), b0 = P3.ear(L, { simple: true, bad: true, husk: false }), H = Q.plots.map(p => Array.from({ length: p.ears }, (_, i) => { const c = (p.thin ? b0 : e0).clone(), lay = Math.floor(i / 14), k = i % 14, y = 0.1 + lay * 0.085; c.position.set(p.x + (k % 7 - 3) * 0.15 * (1 - lay * 0.08), y, 0.42 - Math.floor(k / 7) * 0.4 * (1 - lay * 0.1) - 0.2); c.rotation.set(-Math.PI / 2 + (hash(i) - 0.5) * 0.3, 0, (hash(i, 2) - 0.5) * 0.9); c.scale.setScalar(1.45); scene.add(c); return { c, y }; }));
  // the table with the balance
  const pk = L.mat('Planks037A', { tile: 1.3 }); for (let k = 0; k < 5; k++) L.box(-1.05, 1.05, 0.74, 0.8, -6.42 + k * 0.172, -6.42 + k * 0.172 + 0.166, pk); for (const x of [-0.95, 0.85]) for (const z of [-6.38, -5.72]) L.box(x, x + 0.1, 0, 0.74, z, z + 0.1, wood); for (const z of [-6.38, -5.66]) L.box(-0.95, 0.95, 0.6, 0.72, z, z + 0.05, wood); const TY = 0.8, B = P3.balance(L, 0, TY, -6, 1.15), bad = P3.ear(L, { bad: true }), good = P3.ear(L, {}); bad.position.set(-0.07, -0.29, 0); bad.rotation.z = -Math.PI / 2; B.pans[0].add(bad); good.position.set(-0.12, -0.285, 0); good.rotation.z = -Math.PI / 2; B.pans[1].add(good);
  for (let i = 0; i < 4; i++) { const c = e0.clone(); c.position.set(0.5 + i * 0.075, TY + 0.03, 6.36); c.rotation.set(-Math.PI / 2, 0, 0.15 * (i - 1.5)); scene.add(c); }
  for (let i = 0; i < 3; i++) { const c = b0.clone(); c.position.set(-0.72 + i * 0.07, TY + 0.018, 6.34); c.rotation.set(-Math.PI / 2, 0, 0.2 * (i - 1)); scene.add(c); }
  L.place(MD.watering_can_metal_01, -1.5, 0, -5.0, { fit: 0.42 });
  return { scene, exposure: 0.95, update(t, shot, cam3) { const s = shot.s; for (const a of A) a.update && a.update(t, cam3); C.forEach((c, i) => { c.set({ g: 1, yellow: Q.plots[i].thin ? 0.8 : 0.08 }); c.update(t); }); B.tip(s.tip || 0);
    H.forEach((h, j) => h.forEach(({ c, y }, i) => { const u = clamp((t - Q.t[j] - i * Q.plots[j].dt) / 0.28); c.visible = u > 0; c.position.y = y + 0.9 * (1 - u) * (1 - u); })); } };
}
export default [farm, science, trial];
