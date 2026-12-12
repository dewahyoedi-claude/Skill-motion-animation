/* Buried cities v3: realistic PBR sets (three.js). One async builder per scene; shots.js supplies cameras + the crew.
 * Materials are CC0 ambientCG scans (1K), skies are Poly Haven HDRIs, props are Poly Haven scanned models.
 * All coordinates in metres, z forward (see lib3d.js).
 */
const EP = window.EP;
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;

/* ------------------------------------------------------------------ shared pieces */
function materials(L) {
  const m = {};
  m.asphalt = L.mat('Asphalt026C', { tile: 4, only: 'cn', rough: 0.92, tint: '#9a9a9a' });
  m.paving = L.mat('PavingStones130', { tile: 2.2 });
  m.curb = L.mat('Concrete048', { tile: 2, tint: '#d8d4cc' });
  m.concrete = L.mat('Concrete034', { tile: 3 });
  m.concreteDark = L.mat('Concrete048', { tile: 3, tint: '#a8a49c' });
  m.metal = L.mat('Metal032', { tile: 1.5, metal: 0.9, rough: 0.6 });
  m.plates = L.mat('MetalPlates006', { tile: 1.5, metal: 0.6, rough: 0.8, tint: '#c8ccd0' });
  m.white = L.plain({ color: 0xeeeeea, roughness: 0.5 });
  m.yellow = L.plain({ color: 0xf2c21a, roughness: 0.5 });
  m.glassDark = L.plain({ color: 0x18222c, roughness: 0.04, metalness: 0.6, physical: { clearcoat: 1 } });
  return m;
}
function car(L, THREE, col, M) {
  const g = new THREE.Group(), paint = L.plain({ color: col, roughness: 0.25, metalness: 0.5, physical: { clearcoat: 1, clearcoatRoughness: 0.05 } });
  const tyre = L.plain({ color: 0x151515, roughness: 0.9 }), rim = L.plain({ color: 0xbfc3c7, roughness: 0.3, metalness: 1 });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const body = new THREE.BoxGeometry(1.8, 0.62, 4.3, 1, 1, 1); add(body, paint, 0, 0.66, 0);
  const hood = new THREE.BoxGeometry(1.76, 0.12, 4.0); add(hood, paint, 0, 1.0, 0);
  const cab = new THREE.CylinderGeometry(0.8, 1.0, 0.55, 4, 1); cab.rotateY(Math.PI / 4); cab.scale(1.15, 1, 1.75); add(cab, M.glassDark, 0, 1.33, 0.25);
  const roof = new THREE.BoxGeometry(1.42, 0.06, 1.9); add(roof, paint, 0, 1.62, 0.25);
  const wheel = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20); wheel.rotateZ(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 12); hub.rotateZ(Math.PI / 2);
  for (const [x, z] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) { add(wheel, tyre, x, 0.34, z); add(hub, rim, x, 0.34, z); }
  const lamp = L.plain({ color: 0xffffff, emissive: 0xfff4d8, emissiveIntensity: 2 }), tail = L.plain({ color: 0x600000, emissive: 0xff2010, emissiveIntensity: 1.2 });
  for (const x of [-0.6, 0.6]) { add(new THREE.BoxGeometry(0.4, 0.12, 0.05), lamp, x, 0.82, -2.16); add(new THREE.BoxGeometry(0.4, 0.12, 0.05), tail, x, 0.82, 2.16); }
  L.scene.add(g); return g;
}

/* ------------------------------------------------------------------ the city (scenes 1 and 8) */
async function city(L, THREE, o = {}) {
  const { ROOF, CUT } = EP.city, M = materials(L), rnd = L.rng(41), scene = L.scene;
  await L.sky('kloofendal_48d_partly_cloudy_puresky', { rot: 140, envI: 0.9 });
  scene.fog = new THREE.Fog(0xb9c6d4, 160, 1500);
  const sun = L.sun([-0.45, 0.8, -0.6], 3.4, 0xfff0dc, { r: 45, map: 2048 });
  const facades = [['Facade017', 15], ['Facade020A', 14], ['Facade006', 11], ['Facade001', 9], ['Facade005', 9]].map(([id, tile]) => L.mat(id, { tile, rough: 0.9 }));
  const front = L.group(), back = scene;      // front = everything in front of the cut (hidden once we dive)
  const P = (grp) => ({ parent: grp });
  // ground: asphalt beyond the cut, a lid in front of it
  L.terrain(-1200, 1200, CUT, 1800, 4, 4, () => 0, M.asphalt);
  const lid = L.terrain(-1200, 1200, -1400, CUT, 4, 2, () => 0, M.asphalt, { parent: front });
  const blocks = [];
  for (let gx = -4; gx <= 4; gx++) for (let gz = -1; gz <= 7; gz++) blocks.push({ gx, gz, cx: gx * 40, cz: gz * 40 + 8 });
  const isFront = z => z < CUT;
  for (const b of blocks) {
    const inFront = isFront(b.cz), x0 = b.cx - 14, x1 = b.cx + 14, z0 = b.cz - 14, z1 = b.cz + 14;
    const grp = inFront ? { parent: front } : {};
    if (inFront) { // statics in front of the cut go into a dynamic group so they can vanish
      L.geo(new THREE.BoxGeometry(28, 0.16, 28).translate(b.cx, 0.08, b.cz), M.paving, { dynamic: true, parent: front });
    } else { L.box(x0, x1, 0, 0.16, z0, z1, M.paving); }
    // kerbs
    for (const [a0, a1, c0, c1] of [[x0, x1, z0, z0 + 0.3], [x0, x1, z1 - 0.3, z1], [x0, x0 + 0.3, z0, z1], [x1 - 0.3, x1, z0, z1]])
      inFront ? L.geo(new THREE.BoxGeometry(a1 - a0, 0.18, c1 - c0).translate((a0 + a1) / 2, 0.09, (c0 + c1) / 2), M.curb, { dynamic: true, parent: front }) : L.box(a0, a1, 0, 0.18, c0, c1, M.curb);
    // buildings on the lot (3 m in from the kerb)
    const ours = b.gx === 0 && b.gz === 0;
    const lots = ours ? [[-11, 11, -3, 19, ROOF]] : (() => {
      const r = rnd(), L0 = [];
      const far = b.gz >= 2 ? 1.6 : 1, nearCam = inFront && b.cx > -10 && b.cx < 50;
      const ht = () => nearCam ? 12 + rnd() * 10 : (18 + rnd() * 60) * far * (Math.abs(b.gx) > 2 ? 0.8 : 1);
      if (r < 0.35) L0.push([x0 + 3, x1 - 3, z0 + 3, z1 - 3, ht()]);
      else if (r < 0.7) { L0.push([x0 + 3, b.cx - 0.5, z0 + 3, z1 - 3, ht()]); L0.push([b.cx + 0.5, x1 - 3, z0 + 3, z1 - 3, ht()]); }
      else for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) L0.push([a ? b.cx + 0.5 : x0 + 3, a ? x1 - 3 : b.cx - 0.5, c ? b.cz + 0.5 : z0 + 3, c ? z1 - 3 : b.cz - 0.5, ht()]);
      return L0;
    })();
    for (const [a0, a1, c0, c1, h] of lots) {
      const fm = ours ? facades[1] : facades[Math.floor(rnd() * facades.length)];
      const mk = (geo, mat) => inFront ? L.geo(geo, mat, { dynamic: true, parent: front }) : L.geo(geo, mat);
      mk(new THREE.BoxGeometry(a1 - a0, h - 4, c1 - c0).translate((a0 + a1) / 2, 4 + (h - 4) / 2, (c0 + c1) / 2), fm);
      // shop floor: dark glazing set back under a concrete band, with a coloured awning
      mk(new THREE.BoxGeometry(a1 - a0 - 0.6, 4, c1 - c0 - 0.6).translate((a0 + a1) / 2, 2, (c0 + c1) / 2), M.glassDark);
      mk(new THREE.BoxGeometry(a1 - a0 + 0.2, 0.5, c1 - c0 + 0.2).translate((a0 + a1) / 2, 3.95, (c0 + c1) / 2), M.concreteDark);
      for (let x = a0 + 1; x < a1 - 1; x += 3.2) mk(new THREE.BoxGeometry(0.35, 3.7, 0.35).translate(x, 1.85, c0 - 0.05), M.concreteDark);
      // roof slab, parapet, roof kit
      mk(new THREE.BoxGeometry(a1 - a0 + 0.3, 0.3, c1 - c0 + 0.3).translate((a0 + a1) / 2, h + 0.15, (c0 + c1) / 2), M.concrete);
      if (!ours) {
        for (let k = 0; k < 2 + Math.floor(rnd() * 3); k++) { const x = lerp(a0 + 2, a1 - 2, rnd()), z = lerp(c0 + 2, c1 - 2, rnd()), s = 1 + rnd() * 1.5;
          mk(new THREE.BoxGeometry(s * 1.6, s * 1.1, s * 1.2).translate(x, h + 0.3 + s * 0.55, z), M.plates); }
        if (rnd() < 0.5) mk(new THREE.CylinderGeometry(1.4, 1.4, 3, 20).translate(lerp(a0 + 3, a1 - 3, rnd()), h + 1.8, lerp(c0 + 3, c1 - 3, rnd())), M.metal);
      }
    }
  }
  // our roof: concrete deck, parapets, helipad, water tank, AC plant, stair hut, planters
  { const deckMat = L.mat('Concrete048', { tile: 2.5, tint: '#b0aaa0' });
    L.box(-11, 11, ROOF, ROOF + 0.32, -3, 19, deckMat);
    for (const [a0, a1, c0, c1] of [[-11.3, 11.3, -3.3, -2.9], [-11.3, 11.3, 18.9, 19.3], [-11.3, -10.9, -3.3, 19.3], [10.9, 11.3, -3.3, 19.3]]) L.box(a0, a1, ROOF, ROOF + 1.15, c0, c1, M.concreteDark);
    const pad = L.canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#4a4e52'; g.beginPath(); g.arc(w / 2, w / 2, w * 0.49, 0, 7); g.fill();
      g.strokeStyle = '#f2c21a'; g.lineWidth = 28; g.beginPath(); g.arc(w / 2, w / 2, w * 0.43, 0, 7); g.stroke();
      g.fillStyle = '#f4f2ea'; g.fillRect(w * 0.34, w * 0.27, w * 0.08, w * 0.46); g.fillRect(w * 0.58, w * 0.27, w * 0.08, w * 0.46); g.fillRect(w * 0.34, w * 0.46, w * 0.32, w * 0.08); });
    const padMat = L.plain({ map: pad, roughness: 0.75, transparent: true });
    const pg = new THREE.CircleGeometry(4.6, 48); pg.rotateX(-Math.PI / 2); const pm = new THREE.Mesh(pg, padMat); pm.position.set(-3.5, ROOF + 0.335, -13); pm.receiveShadow = true; scene.add(pm);
    L.cyl(6.5, ROOF + 0.3, 14.5, 1.6, 0.6, M.concreteDark); L.cyl(6.5, ROOF + 0.9, 14.5, 1.45, 3.4, M.metal, { seg: 32 }); L.cyl(6.5, ROOF + 4.3, 14.5, 1.5, 0.5, M.metal, { r2: 0.2, seg: 32 });
    for (const [x, z] of [[2.5, 16.5], [-1.5, 16.5]]) { L.box(x - 1, x + 1, ROOF + 0.3, ROOF + 1.7, z - 0.8, z + 0.8, M.plates); L.cyl(x, ROOF + 1.7, z, 0.55, 0.12, M.metal); }
    L.box(-10.5, -6, ROOF + 0.3, ROOF + 3.2, 12, 18.5, L.mat('Concrete048', { tile: 2.5, tint: '#c9c3b8' }));
    L.box(-8.6, -7.4, ROOF + 0.3, ROOF + 2.4, 11.95, 12.0, L.plain({ color: 0x3a4a56, roughness: 0.4, metalness: 0.6 }));
    for (let x = -10; x <= 10; x += 2.5) L.cyl(x, ROOF + 1.15, 18.9, 0.04, 1.0, M.metal, { seg: 8 });
    L.box(-11, 11, ROOF + 2.1, ROOF + 2.16, 18.85, 18.95, M.metal);
    const pot = await L.model('planter_pot_clay'), plant = await L.model('potted_plant_04'), shrub = await L.model('shrub_04');
    for (const [x, z] of [[-9.6, 2.5], [9.6, 3], [9.6, 9]]) { L.place(pot, x, ROOF + 0.32, z, { fit: 0.8 }); L.place(shrub, x, ROOF + 0.9, z, { fit: 1.3, ry: x * 40 }); }
    L.place(plant, 3.4, ROOF + 0.32, 9.5, { fit: 1.0 }); L.place(plant, -2.8, ROOF + 0.32, 10.2, { fit: 0.9, ry: 70 });
    const lantern = await L.model('utility_box_01'); L.place(lantern, -9.4, ROOF + 0.32, 8.2, { fit: 1.4, ry: 90 });
  }
  // street furniture along the sidewalks near the camera paths
  { const lamp = await L.model('street_lamp_01'), hyd = await L.model('fire_hydrant'), bench = await L.model('modular_street_seating'), tree = await L.model('jacaranda_tree'), box = await L.model('utility_box_01');
    const where = (x, z) => isFront(z) ? { parent: front } : {};
    for (const x of [-26, -12, 16, 30]) { L.place(lamp, x, 0.16, -4.6, { fit: 6.5, ry: 180, ...where(0, -4.6) }); L.place(lamp, x + 7, 0.16, -19.4, { fit: 6.5, ...where(0, -19.4) }); }
    for (const [x, z, s] of [[-24, -4.2, 6], [12, -4.2, 7], [26, 23.5, 6.5], [-30, 23.5, 7]]) L.place(tree, x, 0.16, z, { fit: s, ry: x * 13 });
    L.place(hyd, 8.6, 0.16, -4.4, { fit: 0.75 }); L.place(bench, -6, 0.16, -4.6, { fit: 0.8, ry: 0 }); L.place(box, 13.2, 0.16, -4.5, { fit: 1.3 });
    L.place(hyd, -9, 0.16, -19.6, { fit: 0.75, parent: front });
  }
  // road paint: centre dashes and zebra crossings
  { const paint = L.plain({ color: 0xe9e6dc, roughness: 0.65 }), yel = L.plain({ color: 0xe8b818, roughness: 0.6 });
    for (let gz = -1; gz <= 7; gz++) { const zc = gz * 40 + 28 - 40; if (zc < CUT - 1 && zc > CUT - 40) continue;
      for (let x = -170; x < 170; x += 6) if (Math.abs(((x + 20) % 40 + 40) % 40 - 20) > 9) L.box(x, x + 3, 0.005, 0.02, zc - 0.08, zc + 0.08, yel, { cast: false }); }
    for (let gx = -4; gx <= 4; gx++) { const xc = gx * 40 + 20; for (let z = CUT + 1; z < 300; z += 6) if (Math.abs(((z - 8) % 40 + 40) % 40 - 20) < 11 ? false : true) L.box(xc - 0.08, xc + 0.08, 0.005, 0.02, z, z + 3, yel, { cast: false }); }
    for (const xc of [-20, 20]) for (let k = 0; k < 7; k++) { const z = -5.4 - 0.4 - k * 0; }
    for (const [xc, zc] of [[-20, -12], [20, -12]]) for (let k = -5; k <= 5; k++) { if (zc + k * 1.0 < CUT + 0.2) continue; L.box(xc - 1.6, xc + 1.6, 0.005, 0.025, zc + k * 1.0 - 0.25, zc + k * 1.0 + 0.25, paint, { cast: false }); }
    for (let k = -7; k <= 7; k++) L.box(k * 1.0 - 0.25, k * 1.0 + 0.25, 0.005, 0.025, 22.8, 26.2, paint, { cast: false });
  }
  // traffic
  const CARS = [], cols = [0x8e1b1b, 0x1d3f73, 0xd8d8d4, 0x202224, 0x5d6a74, 0xc9a227, 0x2f5d4a, 0xb8bcc0];
  for (let k = 0; k < 18; k++) { const alongZ = k % 3 === 0, lane = rnd() < 0.5 ? -1 : 1;
    const fixed = alongZ ? Math.round(rnd() * 6 - 3) * 40 + 20 + lane * 2.6 : [28, 68, -12][k % 3] + lane * 2.6;
    const c = car(L, THREE, cols[k % cols.length], M); CARS.push({ c, alongZ, fixed, p0: rnd() * 400, v: (6 + rnd() * 6) * lane, lane }); }
  // the cutaway under the street: strata with the buried cities, and ruins sticking out of the cut face
  const LAY = [
    { y0: -1.0, y1: 0, mat: L.mat('Gravel023', { tile: 1.2, tint: '#8a8a86' }) },                      // modern road base
    { y0: -3.2, y1: -1.0, mat: L.mat('Ground048', { tile: 2.2 }) },                                        // medieval fill
    { y0: -5.8, y1: -3.2, mat: L.mat('Ground080', { tile: 2.4, tint: '#c4ad8c' }) },                      // Roman level
    { y0: -8.6, y1: -5.8, mat: L.mat('Ground054', { tile: 2.2, tint: '#9c6e5c' }) },                      // oldest settlement (clay)
    { y0: -80, y1: -8.6, mat: L.mat('Rock030', { tile: 4, tint: '#a8a49c' }) }];                         // bedrock
  for (const l of LAY) { l.mat.emissive = new THREE.Color(0xffb35a); l.mat.emissiveIntensity = 0; l.mat.emissiveMap = l.mat.map; L.box(-140, 140, l.y0, l.y1, CUT, CUT + 80, l.mat, { cast: false }); }
  const loadAll = async names => Object.fromEntries(await Promise.all(names.map(async n => [n, await L.model(n)])));
  const MD = await loadAll(['antique_ceramic_vase_01', 'ceramic_vase_02', 'ceramic_vase_03', 'brass_pot_01', 'stone_01', 'rock_09', 'wooden_barrels_01', 'treasure_chest']);
  const marble = L.mat('Marble012', { tile: 1.5, rough: 0.7 }), brick = L.mat('Bricks083', { tile: 2.2 }), mud = L.mat('Bricks085', { tile: 1.6, tint: '#b88a6a' });
  const wood = L.mat('Wood049', { tile: 1.2 });
  const F = CUT;   // face plane; things poke out toward the camera (smaller z)
  // modern: a concrete sewer pipe and a cable duct
  L.cyl(-7, -0.7, F + 4, 0.55, 30, M.concreteDark, { seg: 24 }); { const g = new THREE.CylinderGeometry(0.55, 0.55, 12, 24, 1, true); g.rotateX(Math.PI / 2); g.translate(-7, -0.62, F + 5.4); L.geo(g, M.concreteDark); }
  L.box(4, 4.6, -0.8, -0.3, F - 0.2, F + 30, L.plain({ color: 0x4a6a8a, roughness: 0.5 }));
  // medieval: stone foundations, a timber beam, barrels
  L.box(-12, -6.5, -2.9, -1.4, F - 0.35, F + 3, brick); L.box(2, 8.5, -3.0, -1.6, F - 0.3, F + 3, brick);
  L.box(-3.5, 2.5, -1.75, -1.45, F - 0.25, F + 2, wood);
  L.place(MD.wooden_barrels_01, 9.6, -3.15, F + 0.1, { fit: 1.25, ry: 20 });
  // Roman: a mosaic floor ledge, broken columns, a fallen drum, amphorae
  { const mos = L.canvasTex(1024, 256, (g, w, h) => { const c = ['#e8dcc0', '#b5533c', '#2e4a6a', '#d9b25a', '#f2ece0', '#3a3028'];
      for (let i = 0; i < w; i += 8) for (let j = 0; j < h; j += 8) { const u = i / w, v = j / h, k = (Math.floor(u * 24) + Math.floor(v * 6)) % 2;
        const r = Math.hypot((u * 24 % 1) - 0.5, (v * 6 % 1) - 0.5); g.fillStyle = r < 0.28 ? c[(Math.floor(u * 24) % 3) + 1] : (j < 16 || j > h - 24 ? c[5] : c[k ? 0 : 4]);
        g.fillRect(i + 0.6, j + 0.6, 6.8, 6.8); } });
    const mm = L.plain({ map: mos, roughness: 0.55 }), mg = new THREE.BoxGeometry(9, 0.12, 1.6); mg.translate(-3, -5.62, F + 0.4);
    L.geo(mg, mm, { keepUV: true, dynamic: true }); L.box(-7.5, 1.5, -5.8, -5.68, F - 0.45, F + 3, brick); }
  for (const [x, h] of [[-6.2, 2.3], [-1.2, 1.5], [3.4, 2.5]]) L.lathe(x, -5.68, F + 0.15, [[0.44, 0], [0.44, 0.22], [0.34, 0.3], [0.32, h * 0.98], [0.33, h]], marble, { seg: 28 });
  for (const x of [-6.2, 3.4]) L.box(x - 0.5, x + 0.5, -5.68 + 0, -5.68 + 0.22, F - 0.35, F + 0.65, marble);
  { const g = new THREE.CylinderGeometry(0.34, 0.34, 2.2, 28); g.rotateZ(Math.PI / 2); g.rotateY(0.3); g.translate(6.6, -5.4, F + 0.2); L.geo(g, marble); }
  L.place(MD.antique_ceramic_vase_01, 0.8, -5.68, F - 0.05, { fit: 0.95, ry: 30 }); L.place(MD.antique_ceramic_vase_01, 1.7, -5.68, F + 0.2, { fit: 0.85, ry: -20 });
  L.place(MD.brass_pot_01, -4.3, -5.68, F - 0.1, { fit: 0.45 });
  // the oldest town: mudbrick walls and clay pots
  L.box(-10, -4.4, -8.4, -6.6, F - 0.3, F + 3, mud); L.box(4.5, 9.5, -8.4, -6.9, F - 0.3, F + 3, mud);
  L.place(MD.ceramic_vase_02, -2.2, -8.45, F - 0.1, { fit: 0.7, tint: '#c07850' }); L.place(MD.ceramic_vase_03, -1.2, -8.45, F + 0.05, { fit: 0.55, tint: '#b06a44' });
  L.place(MD.treasure_chest, 1.6, -8.45, F + 0.1, { fit: 0.6, ry: 15 });
  for (const [x, y, s] of [[-8, -10.6, 0.9], [3, -12, 1.2], [9, -10.2, 0.8], [-2, -13.5, 1.4]]) L.place(MD.rock_09, x, y, F + 0.2, { fit: s, ry: x * 30 });
  for (const [x, y] of [[-5, -9.4], [6.5, -9.2], [0, -10.4]]) L.place(MD.stone_01, x, y, F, { fit: 0.4, ry: x * 50 });
  L.flush();
  const set = { exposure: 1.0, scene, CARS, front, LAY, sun };
  set.update = (t, shot) => {
    const under = o.cut || shot.s.under;
    front.visible = !under;
    for (const k of CARS) { let p = ((k.p0 + k.v * t) % 400 + 400) % 400 - 200; const x = k.alongZ ? k.fixed : p, z = k.alongZ ? p : k.fixed;
      k.c.position.set(x, 0, -z); k.c.rotation.y = k.alongZ ? (k.v > 0 ? Math.PI : 0) : (k.v > 0 ? Math.PI / 2 : -Math.PI / 2) * -1;
      k.c.visible = !(under && z < CUT + 3) && !(Math.abs(x) < 12 && z > -3 && z < 20); }
    const g = o.glow ? o.glow(t) : null;
    LAY.forEach((l, i) => { l.mat.emissiveIntensity = g && g.i === i ? 0.35 * g.a : 0; });
    // keep the sun's shadow map on what the camera looks at
    const c = shot.cam, yaw = c.yaw * Math.PI / 180, fx = c.x + Math.sin(yaw) * 18, fz = c.z + Math.cos(yaw) * 18;
    sun.target.position.set(fx, Math.max(-6, Math.min(c.y, 24)), -fz); sun.position.copy(sun.target.position).add(new THREE.Vector3(-0.45, 0.8, 0.6).normalize().multiplyScalar(140));
  };
  return set;
}

const loadAll = async (L, names) => Object.fromEntries(await Promise.all(names.map(async n => [n, await L.model(n)])));
const prism = (THREE, w, h, len) => { const g = new THREE.CylinderGeometry(w / Math.sqrt(3), w / Math.sqrt(3), len, 3, 1); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI); g.scale(1, h / (w * 0.866) , 1); return g; };
// gable roof along z: width w (x), ridge height h, length len; base at y0
function gable(L, THREE, cx, y0, cz, w, h, len, mat) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(cx, y0, cz - len / 2); return L.geo(g, mat);
}
function hipRoof(L, THREE, cx, y0, cz, w, d, h, mat) {   // four-sided pyramid roof
  const g = new THREE.CylinderGeometry(0, Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(w, h, d); g.translate(cx, y0 + h / 2, cz); return L.geo(g, mat);
}

/* ------------------------------------------------------------------ 2. river village */
async function village(L, THREE) {
  const V = EP.vil, scene = L.scene, rnd = L.rng(7);
  await L.sky('farm_field_puresky', { rot: 60, bgI: 0.75 });
  scene.fog = new THREE.Fog(0xc8d2d8, 90, 700);
  const sun = L.sun([-0.55, 0.7, -0.45], 3.2, 0xfff0d8, { r: 55, cz: 18, map: 2048 });
  const grass = L.mat('Grass004', { tile: 3.5 }), meadow = L.mat('Ground037', { tile: 4 });
  const terr = L.terrain(-120, 130, -40, 220, 170, 170, V.ground, grass);
  // river bed + banks
  L.terrain(14, 34, -40, 220, 24, 120, (x, z) => V.ground(x, z) - 0.04 + (Math.abs(x - 24) > 7 ? -2 : 0), L.mat('Ground049C', { tile: 3 }));
  const mudM = L.mat('Ground109', { tile: 3, tint: '#a08a70' });
  const sedH = (t) => (x, z) => { const m = V.mask(x, z) * (1 - sm((V.hill(x, z) - 0.6) / 1.5)); return m > 0.02 ? V.ground(x, z) + V.sed(t) * m - 0.08 : V.ground(x, z) - 1.5; };
  const mud = L.terrain(-30, 40, -5, 55, 90, 80, sedH(0), mudM);
  const newGrass = L.mat('Grass004', { tile: 3.5 }); newGrass.transparent = true; newGrass.opacity = 0; newGrass.depthWrite = false;
  const ng = L.terrain(-30, 40, -5, 55, 90, 80, sedH(0), newGrass);
  // water: a glossy surface that floods and drains
  const water = L.mat('Ground054', { tile: 9, only: 'n', nscale: 0.35, physical: { clearcoat: 1, clearcoatRoughness: 0.05 } });
  water.color.set(0x2f4a52); water.roughness = 0.05; water.metalness = 0.1; water.transparent = true; water.opacity = 0.93;
  const wm = L.terrain(-120, 130, -40, 220, 2, 2, () => 0, water); wm.receiveShadow = false;
  // round mudbrick huts with thatch, doors, a few granaries
  const wall = L.mat('Plaster001', { tile: 2.2, tint: '#a07a56' }), thatch = L.mat('ThatchedRoof001A', { tile: 2.2 }), wood = L.mat('Wood049', { tile: 1.2 });
  const HUTS = [[-2, 12, 2.2], [4.5, 9, 2.4], [9.5, 15, 2.0], [1, 20, 2.6], [7.5, 24, 2.2], [-4.5, 27, 2.3], [12.5, 30, 2.0], [3, 33, 2.5], [-8, 18, 1.8], [-1, 38, 2.1]];
  for (const [x, z, r] of HUTS) { const y = V.ground(x, z) - 0.2;
    L.cyl(x, y, z, r, 2.5, wall, { seg: 28 }); L.cyl(x, y + 2.45, z, r + 0.6, 2.6, thatch, { r2: 0.05, seg: 28 });
    L.box(x - 0.45, x + 0.45, y + 0.2, y + 1.9, z - r - 0.05, z - r + 0.2, L.plain({ color: 0x2a1c12, roughness: 0.9 })); }
  // fields with crop rows and a wattle fence
  const crop = L.plain({ color: 0x5e7a2a, roughness: 0.9 }), wheat = L.plain({ color: 0xb59a48, roughness: 0.9 });
  for (let z = 6; z < 36; z += 0.9) for (const [x0, x1, m] of [[13.5, 16.5, crop], [17, 19.6, wheat]]) L.box(x0, x1, V.ground(15, z), V.ground(15, z) + 0.35, z, z + 0.45, m);
  for (let z = 5.5; z <= 36.5; z += 1.5) for (const x of [13, 20]) L.cyl(x, V.ground(x, z) - 0.1, z, 0.05, 1.2, wood, { seg: 6 });
  for (const x of [13, 20]) for (const y of [0.5, 0.95]) L.box(x - 0.03, x + 0.03, V.ground(x, 20) + y, V.ground(x, 20) + y + 0.05, 5.5, 36.5, wood);
  for (const [x, z] of [[-6, 33], [10, 37], [-9, 10]]) L.cyl(x, V.ground(x, z) - 0.1, z, 1.3, 2.2, thatch, { r2: 0.1, seg: 20 });
  // boats moored on the river
  const BOATS = [];
  for (const [z, c] of [[14, '#6a4a2e'], [30, '#7a5a3a'], [46, '#5a3e28']]) { const g = new THREE.Group();
    const hull = new THREE.CylinderGeometry(0.7, 0.7, 4.2, 16, 1, false, 0, Math.PI); hull.rotateX(Math.PI / 2); hull.rotateZ(Math.PI); hull.scale(1, 0.55, 1);
    const hm = new THREE.Mesh(hull, L.mat('Wood049', { tile: 1, tint: c })); hm.castShadow = true; g.add(hm); scene.add(g); BOATS.push({ g, z, x: 23 + (z % 3) }); }
  const MD = await loadAll(L, ['jacaranda_tree', 'shrub_02', 'shrub_04', 'rock_07', 'tree_stump_01', 'wooden_bucket_01', 'wicker_basket_01']);
  for (const [x, z, s] of [[-24, 22, 8], [-20, 48, 9], [31, 8, 7.5], [34, 40, 8.5], [-30, 6, 7]]) L.place(MD.jacaranda_tree, x, V.ground(x, z) - 0.1, z, { fit: s, ry: x * 23 });
  for (let k = 0; k < 26; k++) { const x = -40 + rnd() * 80, z = -6 + rnd() * 70; if (Math.abs(x - 24) < 9 || (x > 12 && x < 21 && z > 4 && z < 38) || HUTS.some(([a, b]) => Math.hypot(a - x, b - z) < 4) || Math.hypot(x + 14, z) < 5) continue;
    L.place(rnd() < 0.5 ? MD.shrub_02 : MD.shrub_04, x, V.ground(x, z) - 0.05, z, { fit: 0.8 + rnd() * 1.4, ry: rnd() * 360 }); }
  for (const [x, z, s] of [[-17, 3, 1.1], [-10.5, 2.5, 0.8], [-12, -3.5, 0.6], [30, 22, 1.6], [16, 2, 1.2], [-26, 30, 1.8]]) L.place(MD.rock_07, x, V.ground(x, z) - 0.25 * s, z, { fit: s, ry: x * 40 });
  L.place(MD.wooden_bucket_01, 5.8, V.ground(5.8, 6.8), 6.8, { fit: 0.4 }); L.place(MD.wicker_basket_01, 2.2, V.ground(2.2, 9.3), 9.3, { fit: 0.45 });
  const SAP = []; for (let k = 0; k < 7; k++) { const x = -4 + k * 2.6, z = 14 + (k % 3) * 6; SAP.push({ m: L.place(MD.shrub_02, x, 0, z, { fit: 1.6, ry: k * 50 }), x, z }); }
  // hearth smoke
  const SMOKE = []; for (const [x, z] of HUTS.slice(0, 6)) for (let k = 0; k < 6; k++) SMOKE.push({ s: L.puff(x, 0, z, 1, 0xd8d4cc, 0.5), x, z, k });
  L.flush();
  const skyBase = 0.75;
  return { scene, exposure: 1, update(t) {
    const st = V.storm(t), dy = V.day(t), sed = V.sed(t), rg = V.regrow(t), fl = V.flood(t);
    scene.backgroundIntensity = skyBase * lerp(1, 0.3, st) * lerp(0.25, 1, dy); scene.environmentIntensity = lerp(1, 0.35, st) * lerp(0.3, 1, dy);
    sun.intensity = 3.2 * (1 - 0.9 * st) * dy; scene.fog.color.set(0xc8d2d8).lerp(new THREE.Color(0x5a6068), st);
    scene.fog.near = lerp(90, 20, st); scene.fog.far = lerp(700, 260, st);
    mud.setH(sedH(t)); ng.setH(sedH(t)); mud.visible = ng.visible = sed > 0.01; newGrass.opacity = rg; mudM.color.set(0xa08a70).lerp(new THREE.Color(0x6a7a4a), rg * 0.6);
    wm.position.y = -0.75 + fl; water.color.set(0x2f4a52).lerp(new THREE.Color(0x6a5638), clamp(fl / 1.5));
    for (const b of BOATS) b.g.position.set(b.x + 0.2 * Math.sin(t + b.z), -0.75 + fl + 0.05 + 0.04 * Math.sin(t * 2.1 + b.z), -(b.z + 0.6 * Math.sin(t * 0.4 + b.z)));
    for (const p of SAP) { const s = 0.05 + 0.95 * rg; p.m.visible = rg > 0.01; p.m.scale.multiplyScalar(0); const base = 1.6 / (p.m.userData.h || 1); p.m.scale.setScalar(s * 0.0 + s); p.m.position.y = V.ground(p.x, p.z) + sed * V.mask(p.x, p.z) - 0.1; }
    for (const p of SMOKE) { const u = ((t * 0.35 + p.k / 6 + p.x * 0.07) % 1); p.s.position.set(p.x + u * 2.5, V.ground(p.x, p.z) + 4.6 + u * 7, -(p.z + u * 1)); p.s.scale.setScalar(0.8 + u * 3.5);
      p.s.material.opacity = 0.45 * Math.sin(u * Math.PI) * (1 - st) * (sed < 2 ? 1 : 0); }
  } };
}

/* ------------------------------------------------------------------ 3. Pompeii */
async function pompeii(L, THREE) {
  const P = EP.pom, scene = L.scene, rnd = L.rng(79);
  await L.sky('qwantani_noon_puresky', { rot: 200 });
  scene.fog = new THREE.Fog(0xc9d4de, 400, 9000);
  const sun = L.sun([-0.35, 0.85, -0.55], 3.6, 0xfff2dc, { r: 40, cz: 18 });
  const warm = new THREE.HemisphereLight(0xffb070, 0x302018, 0); scene.add(warm);
  const basalt = L.mat('PavingStones046', { tile: 2.6, tint: '#8c8882' }), trav = L.mat('Travertine009', { tile: 1.6 }), marble = L.mat('Marble012', { tile: 1.4, rough: 0.6 });
  const roofM = L.mat('RoofingTiles006', { tile: 2 }), wood = L.mat('Wood049', { tile: 1 }), dark = L.plain({ color: 0x1e1610, roughness: 0.95 });
  const walls = [L.mat('Plaster007', { tile: 2.5, tint: '#e0b47c' }), L.mat('PaintedPlaster017', { tile: 2.5, tint: '#c4664a' }), L.mat('Plaster001', { tile: 2.5, tint: '#ecd6ae' }), L.mat('Plaster007', { tile: 2.5, tint: '#d89a6a' })];
  const dado = L.mat('PaintedPlaster017', { tile: 2, tint: '#7a2e22' });
  L.terrain(-400, 400, -60, 900, 4, 4, () => -0.02, L.mat('Ground080', { tile: 5, tint: '#b8a888' }));
  L.box(-3, 3, -0.3, 0, -12, 70, basalt);
  for (const s of [-1, 1]) { L.box(s > 0 ? 3 : -4.7, s > 0 ? 4.7 : -3, 0, 0.35, -12, 70, trav); }
  for (const x of [-1.6, 0, 1.6]) L.box(x - 0.45, x + 0.45, 0, 0.42, 6.7, 7.3, basalt);
  const intact = L.group(), ruinG = L.group(); ruinG.visible = false;
  const I = { parent: intact, dynamic: true }, Rg = { parent: ruinG, dynamic: true };
  // two-storey houses and shops on both sides
  for (const s of [-1, 1]) for (let z = -10; z < 50; z += 10) {
    const x0 = s * 4.7, x1 = s * 15, h = 5.5 + rnd() * 2, wm = walls[Math.floor(rnd() * walls.length)], cx = (x0 + x1) / 2, xf = x0 + s * 0.02;
    L.box(Math.min(x0, x1), Math.max(x0, x1), 0, 2.8, z + 0.1, z + 9.9, wm);
    L.box(Math.min(xf, xf + s * -0.05), Math.max(xf, xf - s * 0.05), 0.35, 1.25, z + 0.1, z + 9.9, dado);
    L.geo(new THREE.BoxGeometry(Math.abs(x1 - x0), h - 2.8, 9.8).translate(cx, 2.8 + (h - 2.8) / 2, z + 5), wm, I);
    // roof overhang toward the street
    const rg = new THREE.BoxGeometry(Math.abs(x1 - x0) + 1.2, 0.18, 10.2); rg.rotateZ(s * 0.22); rg.translate(cx - s * 0.6, h + 0.95, z + 5); L.geo(rg, roofM, I);
    L.geo(new THREE.BoxGeometry(Math.abs(x1 - x0), 0.25, 9.8).translate(cx, h + 0.1, z + 5), wm, I);
    // doors, shop openings and shutters
    const shop = rnd() < 0.55;
    L.box(xf - s * 0.25, xf + s * 0.01, 0.35, shop ? 2.5 : 2.3, z + (shop ? 1.5 : 3.8), z + (shop ? 6.5 : 5.4), dark);
    if (shop) { L.box(xf - s * 0.1, xf - s * 0.9, 0.35, 1.25, z + 1.6, z + 6.4, trav, {});
      for (let k = 0; k < 3; k++) { const vz = z + 2.2 + k * 1.5; L.place(await L.model('antique_ceramic_vase_01'), xf - s * 0.55, 1.25, vz, { fit: 0.7, ry: k * 70, parent: intact }); }
      const aw = L.canvasTex(512, 64, (g, w, hh) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f0e6cf' : (rnd() < 0.5 ? '#a8342a' : '#2e5e8c'); g.fillRect(i * 64, 0, 64, hh); } });
      const ag = new THREE.PlaneGeometry(5.4, 1.5); ag.rotateY(s * Math.PI / 2); ag.rotateZ(0); const am = new THREE.Mesh(ag, L.plain({ map: aw, roughness: 0.9, side: THREE.DoubleSide }));
      am.position.set(xf - s * 0.7, 2.85, -(z + 4)); am.rotation.z = s * -0.55; am.castShadow = true; intact.add(am); }
    for (const zz of [z + 2, z + 7.5]) L.geo(new THREE.BoxGeometry(0.12, 1.1, 0.9).translate(xf - s * 0.04, 4.1, zz), wood, I);
    // ruins: broken upper walls, rubble
    for (let k = 0; k < 4; k++) { const z0 = z + k * 2.5, hh = 2.8 + rnd() * 1.8 * (k % 2 ? 1 : 0.4);
      L.geo(new THREE.BoxGeometry(Math.abs(x1 - x0) * (0.4 + rnd() * 0.6), hh - 2.8 + 0.01, 2.5).translate(cx + s * rnd(), 2.8 + (hh - 2.8) / 2, z0 + 1.25), wm, Rg); }
  }
  // portico, fountain, cart, temple of Jupiter at the end of the street
  for (let z = 18; z <= 42; z += 3) L.lathe(-4.25, 0.35, z, [[0.24, 0], [0.24, 0.12], [0.2, 0.2], [0.18, 3.1], [0.26, 3.25], [0.26, 3.35]], marble, { seg: 20 });
  L.geo(new THREE.BoxGeometry(0.7, 0.45, 25).translate(-4.25, 3.9, 30), trav, I);
  L.box(3.2, 4.4, 0.35, 0.95, 9.2, 10.6, trav); L.lathe(4.2, 0.95, 9.9, [[0.12, 0], [0.12, 0.6], [0.2, 0.7], [0.0, 0.75]], marble, { seg: 16 });
  { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 2.2), wood); b.position.y = 1.0; g.add(b);
    for (const x of [-0.75, 0.75]) { const wg = new THREE.CylinderGeometry(0.55, 0.55, 0.12, 20); wg.rotateZ(Math.PI / 2); const w = new THREE.Mesh(wg, wood); w.position.set(x, 0.55, 0); g.add(w); }
    g.traverse(q => q.isMesh && (q.castShadow = true)); g.position.set(-1.2, 0, -15); intact.add(g); }
  const TZ = 62;
  L.box(-10, 10, 0, 3, TZ, TZ + 18, trav); for (let k = 0; k < 8; k++) L.box(-6, 6, 0, 3 - k * 0.37, TZ - 3 + k * 0.37, TZ - 2.6 + k * 0.37, trav);
  const colH = [9, 9, 9, 9, 9, 9];
  for (let k = 0; k < 6; k++) { const x = -7.5 + k * 3, hR = k === 1 ? 4 : k === 4 ? 6 : 9;
    L.lathe(x, 3, TZ + 1, [[0.62, 0], [0.62, 0.3], [0.52, 0.45], [0.48, 8.4], [0.62, 8.7], [0.7, 9]], marble, { seg: 24, dynamic: true, parent: intact });
    L.lathe(x, 3, TZ + 1, [[0.62, 0], [0.62, 0.3], [0.52, 0.45], [0.49, hR]], marble, { seg: 24, dynamic: true, parent: ruinG }); }
  L.geo(new THREE.BoxGeometry(19, 1.2, 3).translate(0, 12.6, TZ + 1), marble, I);
  { const sh = new THREE.Shape(); sh.moveTo(-9.75, 0); sh.lineTo(9.75, 0); sh.lineTo(0, 3.4); sh.lineTo(-9.75, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 13, bevelEnabled: false }); g.translate(0, 13.2, TZ - 0.5); L.geo(g, roofM, I); }
  L.box(-6, 6, 3, 11, TZ + 4, TZ + 17, walls[2]);
  // Vesuvius
  const VX = 600, VZ = 4200, vH = (x, z) => { const r = Math.hypot(x - VX, z - VZ); return Math.max(-5, 1250 * Math.pow(Math.max(0, 1 - r / 3000), 1.6) - 160 * Math.exp(-(r * r) / (260 * 260))) + 18 * Math.sin(x * 0.01) * Math.cos(z * 0.013); };
  L.terrain(-3500, 4800, 1500, 7800, 140, 110, vH, L.mat('Rock035', { tile: 60, tint: '#9a9088' }));
  L.terrain(-4000, 4000, 600, 1500, 20, 10, (x, z) => 8 * Math.sin(x * 0.004) - 6, L.mat('Grass004', { tile: 40, tint: '#a0a070' }));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    uniforms: { a: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float a; varying vec3 p; void main(){ float h = clamp(p.y*1.6,0.,1.); vec3 c = mix(vec3(0.55,0.30,0.16), vec3(0.16,0.12,0.11), h); gl_FragColor = vec4(c, a); }' }));
  dome.renderOrder = -1; scene.add(dome);
  const PL = [], top = vH(VX, VZ) + 120;
  for (let k = 0; k < 90; k++) { const u = k / 90; const sp = L.puff(VX, top, VZ, 10, 0x3a3430, 0); sp.material.fog = false; PL.push({ s: sp, u, a: rnd() * 6.28, r: rnd() }); }
  const lavaGlow = L.puff(VX, top, VZ - 30, 400, 0xff6a20, 0); lavaGlow.material.fog = false;
  lavaGlow.material.blending = THREE.AdditiveBlending;
  const ashM = L.mat('Ground054', { tile: 3, tint: '#8e8984' });
  const ash = L.terrain(-16, 16, -14, 75, 60, 120, (x, z) => 0.2 * Math.sin(x * 0.9) * Math.cos(z * 0.6), ashM, { cast: true });
  const MD = await loadAll(L, ['shrub_02', 'planter_pot_clay', 'rock_09', 'stone_01']);
  for (const [x, z] of [[-4.2, 4], [4.2, 15], [-4.2, 48], [4.2, 33]]) { L.place(MD.planter_pot_clay, x, 0.35, z, { fit: 0.6, parent: intact }); L.place(MD.shrub_02, x, 0.85, z, { fit: 1.1, ry: z * 30, parent: intact }); }
  for (let k = 0; k < 14; k++) { const s = rnd() < 0.5 ? -1 : 1; L.place(rnd() < 0.5 ? MD.rock_09 : MD.stone_01, s * (3.4 + rnd() * 1.2), 0.3, -5 + rnd() * 55, { fit: 0.3 + rnd() * 0.5, ry: rnd() * 360, parent: ruinG, tint: '#d8c8b0' }); }
  L.flush();
  return { scene, exposure: 1, update(t) {
    const ruin = t >= P.tRuin, dk = ruin ? 0 : P.dark(t), u = ruin ? 0 : P.u(t), aL = ruin ? 0 : P.ash(t);
    intact.visible = !ruin; ruinG.visible = ruin; dome.material.uniforms.a.value = dk * 0.92; dome.visible = dk > 0.01;
    scene.backgroundIntensity = lerp(1, 0.18, dk); scene.environmentIntensity = lerp(1, 0.35, dk); sun.intensity = lerp(3.6, 0.5, dk); sun.color.set(0xfff2dc).lerp(new THREE.Color(0xff8a50), dk);
    warm.intensity = 1.2 * dk; scene.fog.color.set(0xc9d4de).lerp(new THREE.Color(0x4a3a30), dk); scene.fog.near = lerp(400, 30, dk); scene.fog.far = lerp(9000, 2600, dk);
    ash.visible = aL > 0.05; ash.position.y = aL - 0.25;
    lavaGlow.material.opacity = 0.9 * clamp(u * 4); lavaGlow.scale.setScalar(500 + 300 * Math.sin(t * 9) ** 2);
    for (const p of PL) { const age = u * 1.6 - p.u * 0.9; if (age <= 0) { p.s.material.opacity = 0; continue; }
      const col = Math.min(age, 0.7) / 0.7, h = col * 5200 + Math.max(0, age - 0.7) * 600, spread = 150 + col * 500 + Math.max(0, age - 0.6) * 4500 * p.r;
      p.s.position.set(VX + Math.cos(p.a) * spread, top + h, -(VZ + Math.sin(p.a) * spread * 0.6)); p.s.scale.setScalar(500 + col * 1600 + Math.max(0, age - 0.6) * 1800);
      p.s.material.opacity = 0.9; p.s.material.color.set(0x3a3430).lerp(new THREE.Color(0xc0602a), clamp(1 - h / 1500) * 0.8); p.s.material.rotation = p.a + t * 0.1; }
  } };
}

/* ------------------------------------------------------------------ 4. museum diorama */
async function museum(L, THREE) {
  const Mu = EP.mus, scene = L.scene;
  await L.sky('museum_of_history', { bg: false, envI: 0.5 });
  scene.background = new THREE.Color(0x10141c); scene.fog = new THREE.Fog(0x10141c, 18, 45);
  const floor = L.mat('Marble016', { tile: 2.5, rough: 0.45 }), wallM = L.mat('Plaster001', { tile: 3, tint: '#3a4252' }), panel = L.mat('Wood067', { tile: 1.5 });
  const brass = L.mat('Metal048A', { tile: 0.6, metal: 1, rough: 0.35, tint: '#e0b860' });
  L.terrain(-20, 20, -12, 14, 2, 2, () => 0, floor);
  L.box(-20, 20, 0, 8, 12, 12.4, wallM); L.box(-20, 20, 0, 1.1, 11.8, 12, panel); L.box(-12.4, -12, 0, 8, -12, 12, wallM); L.box(12, 12.4, 0, 8, -12, 12, wallM);
  // wall panel: "LAYERS OF TIME"
  { const tex = L.canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#e9e2d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2118'; g.font = '900 92px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('LAYERS OF TIME', w / 2, 150);
      g.font = '600 40px Georgia, serif'; g.fillText('Cities built on cities, 3000 BC to today', w / 2, 230); const c = ['#a0583a', '#b98a52', '#7e5a3e', '#4e8a3c']; c.forEach((q, i) => { g.fillStyle = q; g.fillRect(150, 290 + i * 46, w - 300, 38); }); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), L.plain({ map: tex, roughness: 0.7 })); m.position.set(-5.5, 3.6, -11.75); scene.add(m);
    const m2 = m.clone(); m2.position.set(6.2, 3.6, -11.75); scene.add(m2); }
  // plinth with brass trim
  L.box(-2.7, 2.7, 0, Mu.base, -0.15, 3.75, panel); L.box(-2.75, 2.75, Mu.base - 0.06, Mu.base, -0.2, 3.8, brass);
  // strata block: base layer plus three layers that rise
  const lv = k => Mu.L0 + Mu.LH * k;
  L.box(-2.5, 2.5, Mu.base, Mu.L0, 0, 3.5, L.mat('Gravel023', { tile: 0.6, tint: '#8a847a' }));
  const LM = [L.mat('Ground054', { tile: 0.8, tint: '#a8644a' }), L.mat('Ground080', { tile: 0.8, tint: '#c8a070' }), L.mat('Ground048', { tile: 0.8 })];
  const LAYERS = LM.map((m, k) => { const g = new THREE.BoxGeometry(5, 1, 3.5); g.translate(0, 0.5, 0); L.worldUV(g, 0.8); const me = new THREE.Mesh(g, m); me.position.set(0, lv(k), -1.75); me.castShadow = me.receiveShadow = true; scene.add(me); return me; });
  const turf = new THREE.Mesh(new THREE.BoxGeometry(5.02, 0.04, 3.52), L.mat('Grass004', { tile: 0.7 })); turf.position.set(0, 0, -1.75); turf.receiveShadow = true; scene.add(turf);
  // miniature generations (about 1:12)
  const GEN = [L.group(), L.group(), L.group(), L.group()];
  const mud = L.mat('Plaster001', { tile: 0.4, tint: '#a07a56' }), thatch = L.mat('ThatchedRoof001A', { tile: 0.4 }), roofM = L.mat('RoofingTiles006', { tile: 0.3 }), white = L.mat('Plaster001', { tile: 0.4, tint: '#e8dcc4' });
  const slate = L.mat('RoofingTiles013A', { tile: 0.3 }), timber = L.mat('Wood067', { tile: 0.3 });
  const fac = [L.mat('Facade017', { tile: 1.2 }), L.mat('Facade006', { tile: 0.9 }), L.mat('Facade001', { tile: 0.8 })];
  const G = (k, geo, mat) => L.geo(geo, mat, { dynamic: true, parent: GEN[k] });
  for (const [x, z] of [[-1.8, 0.12], [-0.9, 1.2], [0.3, 0.15], [1.4, 1.6], [2.0, 0.6], [-1.5, 2.5], [0.6, 2.8]]) {   // huts
    G(0, new THREE.CylinderGeometry(0.2, 0.2, 0.22, 16).translate(x, 0.11, z), mud); G(0, new THREE.CylinderGeometry(0.02, 0.27, 0.24, 16).translate(x, 0.34, z), thatch); }
  for (const [x, z, w] of [[-1.6, 0.25, 0.7], [0.2, 1.4, 0.8], [1.5, 0.3, 0.6], [-0.6, 2.6, 0.9]]) {     // Roman houses
    G(1, new THREE.BoxGeometry(w, 0.3, 0.5).translate(x, 0.15, z), white); const r = new THREE.CylinderGeometry(0, 0.5, 0.14, 4); r.rotateY(Math.PI / 4); r.scale(w * 1.5, 1, 0.75); r.translate(x, 0.37, z); G(1, r, roofM); }
  for (let k = 0; k < 4; k++) G(1, new THREE.CylinderGeometry(0.03, 0.03, 0.34, 10).translate(-0.6 + k * 0.18, 0.17, 0.12), white);
  for (const [x, z, w] of [[-1.7, 0.2, 0.5], [-1.0, 1.0, 0.6], [0.4, 0.25, 0.55], [1.3, 1.3, 0.6], [2.0, 0.3, 0.45]]) {   // medieval houses + church
    G(2, new THREE.BoxGeometry(w, 0.36, 0.45).translate(x, 0.18, z), white); for (const dx of [-w / 2 + 0.03, 0, w / 2 - 0.03]) G(2, new THREE.BoxGeometry(0.025, 0.36, 0.46).translate(x + dx, 0.18, z), timber);
    const r = new THREE.CylinderGeometry(0, 0.5, 0.22, 4); r.rotateY(Math.PI / 4); r.scale(w * 1.45, 1, 0.66); r.translate(x, 0.47, z); G(2, r, slate); }
  G(2, new THREE.BoxGeometry(0.3, 0.8, 0.3).translate(-0.2, 0.4, 2.2), white); G(2, new THREE.CylinderGeometry(0, 0.24, 0.35, 4).translate(-0.2, 0.98, 2.2), slate);
  for (const [x, z, w, h, f] of [[-1.6, 0.4, 0.6, 1.3, 0], [-0.5, 1.6, 0.7, 1.9, 1], [0.7, 0.5, 0.5, 1.0, 2], [1.7, 1.5, 0.6, 1.6, 0], [0.3, 2.8, 0.8, 0.9, 2]]) G(3, new THREE.BoxGeometry(w, h, w).translate(x, h / 2, z), fac[f]);
  const shrub = await L.model('shrub_04'); for (const [x, z] of [[-2.2, 1.2], [1.0, 1.3], [2.2, 2.7]]) L.place(shrub, x, 0, z, { fit: 0.22, parent: GEN[3] });
  // brass stanchions and a velvet rope
  const posts = [-3.4, -1.15, 1.15, 3.4];
  for (const x of posts) L.lathe(x, 0, -1.4, [[0.17, 0], [0.17, 0.04], [0.04, 0.08], [0.035, 0.92], [0.06, 0.95], [0.04, 1.0], [0, 1.02]], brass, { seg: 24 });
  const velvet = L.mat('Fabric030', { tile: 0.3, tint: '#9a1e2c' });
  for (let i = 0; i < 3; i++) { const a = posts[i], b = posts[i + 1], P = []; for (let k = 0; k <= 8; k++) { const u = k / 8; P.push([lerp(a, b, u), 0.9 - 0.25 * Math.sin(u * Math.PI), -1.4]); } L.tube(P, 0.035, velvet, { n: 24 }); }
  // lights
  L.spot(0, 6.5, -3.2, 0, 1.5, 1.6, 0xffe4b8, 420, { angle: 32, pen: 0.45, map: 2048 });
  L.spot(3.4, 6, -3.5, 3.1, 0, -0.8, 0xfff0d8, 200, { angle: 24, pen: 0.6 });
  L.spot(-6, 6, -9, -5.5, 3.6, -11.8, 0xffe8c0, 160, { angle: 30, pen: 0.6, shadow: false }); L.spot(6, 6, -9, 6.2, 3.6, -11.8, 0xffe8c0, 160, { angle: 25, pen: 0.6, shadow: false });
  scene.add(new THREE.AmbientLight(0x6a7488, 0.9)); scene.add(new THREE.HemisphereLight(0x8090a8, 0x201810, 0.6));
  L.flush();
  return { scene, exposure: 1.3, update(t) {
    const top = Mu.top(t);
    LAYERS.forEach((m, k) => { const h = clamp(top - lv(k), 0, Mu.LH); m.visible = h > 0.002; m.scale.y = Math.max(h, 0.001); });
    turf.position.y = top + 0.02;
    GEN.forEach((g, k) => { const born = Mu.born(k), gr = sm((t - born) / 0.35); g.visible = t > born; g.scale.set(1, Math.max(0.01, gr), 1); g.position.set(-0.05 * 0, lv(k) , -0 ); });
  } };
}

/* ------------------------------------------------------------------ 5. desert temple */
async function desert(L, THREE) {
  const De = EP.des, scene = L.scene, rnd = L.rng(5);
  await L.sky('syferfontein_18d_clear_puresky', { rot: 120 });
  scene.fog = new THREE.Fog(0xe8d8bc, 120, 1800);
  L.sun([-0.6, 0.55, -0.45], 4.2, 0xffe6c0, { r: 50, cz: 12 });
  const sandM = L.mat('Ground093C', { tile: 5 }), stone = L.mat('Bricks084', { tile: 2.6 }), smooth = L.mat('Travertine009', { tile: 2, tint: '#e0c49a' });
  const gold = L.plain({ color: 0xe8b84a, roughness: 0.25, metalness: 1 });
  const sand = L.terrain(-140, 140, -40, 260, 150, 160, (x, z) => De.h(x, z, 0), sandM);
  // temple pylon gateway with a carved relief
  for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(Math.SQRT1_2 * 0.82, Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(10, 14, 6); g.translate(s * 8, 7, 26); L.geo(g, stone);
    L.box(s * 8 - 4.4, s * 8 + 4.4, 14, 14.9, 22.6, 29.4, smooth); }
  L.box(-3.3, 3.3, 8.6, 10.6, 24, 28, smooth); L.box(-3.4, -3, 0, 8.6, 24.5, 27.5, stone); L.box(3, 3.4, 0, 8.6, 24.5, 27.5, stone);
  { const tex = L.canvasTex(1024, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); const r = L.rng(3); g.strokeStyle = 'rgba(70,45,20,0.75)'; g.lineWidth = 6;
      for (let c = 0; c < 9; c++) for (let k = 0; k < 14; k++) { const x = 40 + c * 108, y = 40 + k * 68, t = Math.floor(r() * 6); g.beginPath();
        if (t === 0) g.arc(x + 30, y + 26, 20, 0, 7); else if (t === 1) { g.moveTo(x + 6, y + 50); g.lineTo(x + 54, y + 50); g.moveTo(x + 30, y + 6); g.lineTo(x + 30, y + 50); }
        else if (t === 2) { g.moveTo(x + 6, y + 40); g.quadraticCurveTo(x + 30, y, x + 54, y + 40); } else if (t === 3) { g.rect(x + 12, y + 10, 36, 36); }
        else if (t === 4) { g.moveTo(x + 10, y + 46); g.lineTo(x + 30, y + 8); g.lineTo(x + 50, y + 46); } else { g.ellipse(x + 30, y + 28, 24, 12, 0, 0, 7); g.moveTo(x + 30, y + 28); g.arc(x + 30, y + 28, 5, 0, 7); }
        g.stroke(); } });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 10), L.plain({ map: tex, transparent: true, roughness: 0.9, depthWrite: false })); m.position.set(s * 8, 6.2, -22.95); scene.add(m); } }
  // avenue of columns with papyrus capitals, obelisks, colossi
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) L.lathe(s * 5.2, -0.5, 8 + k * 4, [[0.75, 0], [0.75, 0.5], [0.62, 0.7], [0.58, 6.2], [0.9, 7.0], [1.0, 7.4], [0.8, 7.6]], smooth, { seg: 24 });
  for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.42, 0.8, 11, 4); g.rotateY(Math.PI / 4); g.translate(s * 3.9, 5.5, 22); L.geo(g, smooth);
    const c = new THREE.CylinderGeometry(0, 0.6, 1.0, 4); c.rotateY(Math.PI / 4); c.translate(s * 3.9, 11.5, 22); L.geo(c, gold); }
  const MD = await loadAll(L, ['gothic_statue', 'rock_07', 'boulder_01', 'dead_tree_trunk']);
  for (const s of [-1, 1]) { L.box(s * 12.8 - 1.6, s * 12.8 + 1.6, 0, 1.6, 20.4, 23.6, smooth); L.place(MD.gothic_statue, s * 12.8, 1.6, 22, { fit: 7.5, ry: 180, tint: '#d8b27a' }); }
  // distant pyramids
  for (const [x, z, w, h] of [[-260, 620, 230, 140], [40, 820, 190, 115], [300, 700, 210, 128]]) { const g = new THREE.CylinderGeometry(0, w * Math.SQRT1_2, h, 4); g.rotateY(Math.PI / 4); g.translate(x, h / 2 - 2, z); L.geo(g, L.mat('Bricks084', { tile: 9, tint: '#e2c89a' })); }
  // palms
  const bark = L.mat('Wood049', { tile: 0.8, tint: '#9a8a70' }), frond = L.plain({ color: 0x4e6a2a, roughness: 0.8, side: THREE.DoubleSide });
  for (const [x, z, h, lean] of [[-26, 30, 9, 0.12], [-30, 26, 7.5, -0.15], [24, 10, 8.5, 0.18], [29, 15, 10, -0.1], [-23, 8, 6.5, 0.2]]) {
    const y0 = De.h(x, z, 0) - 0.3, P = []; for (let k = 0; k <= 6; k++) { const u = k / 6; P.push([x + lean * h * u * u * 3, y0 + h * u, z + lean * 0.5 * h * u * u]); }
    L.tube(P, 0.22, bark, { n: 20, seg: 10 }); const tp = P[6];
    for (let f = 0; f < 11; f++) { const a = f / 11 * Math.PI * 2, pts = []; for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push(new THREE.Vector3(tp[0] + Math.cos(a) * 3.4 * u, tp[1] + 1.2 * u - 2.8 * u * u, -(tp[2] + Math.sin(a) * 3.4 * u))); }
      const geo = new THREE.BufferGeometry(), pos = [];
      for (let k = 0; k < 6; k++) { const A = pts[k], B = pts[k + 1], wa = 0.55 * Math.sin((k / 6) * Math.PI) + 0.05, wb = 0.55 * Math.sin(((k + 1) / 6) * Math.PI) + 0.05, nx = -Math.sin(a), nz = -Math.cos(a);
        pos.push(A.x - nx * wa, A.y, A.z - nz * wa, A.x + nx * wa, A.y, A.z + nz * wa, B.x + nx * wb, B.y, B.z + nz * wb, A.x - nx * wa, A.y, A.z - nz * wa, B.x + nx * wb, B.y, B.z + nz * wb, B.x - nx * wb, B.y, B.z - nz * wb); }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, frond); m.castShadow = true; scene.add(m); } }
  for (const [x, z, s] of [[-34, 4, 3], [33, 30, 4], [-6, -4, 1.0], [16, 0, 1.6], [-40, 40, 5]]) L.place(MD.rock_07, x, De.h(x, z, 0) - s * 0.3, z, { fit: s, ry: x * 31, tint: '#e8c89a' });
  L.place(MD.boulder_01, 40, De.h(40, 60, 0) - 1, 60, { fit: 6, tint: '#e0c090' });
  L.place(MD.dead_tree_trunk, -18, De.h(-18, 14, 0) - 0.2, 14, { fit: 2.8, ry: 40 });
  L.flush();
  let last = -1;
  return { scene, exposure: 1.0, update(t) { const s = De.sand(t); if (Math.abs(s - last) > 1e-3) { sand.setH((x, z) => De.h(x, z, t)); last = s; } } };
}

/* ------------------------------------------------------------------ 6. Egyptian tomb */
function mural(L, w, h, seed, rows = 2) {
  return L.canvasTex(w, h, (g) => { const r = L.rng(seed);
    g.fillStyle = '#e2cfa2'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(120,90,50,${0.03 + r() * 0.05})`; g.fillRect(0, y, w, 2); }
    g.fillStyle = '#2e5e8c'; g.fillRect(0, 0, w, h * 0.06); g.fillStyle = '#b5533c'; g.fillRect(0, h * 0.06, w, h * 0.02); g.fillStyle = '#2e5e8c'; g.fillRect(0, h * 0.94, w, h * 0.06);
    const rh = h * 0.86 / rows;
    for (let row = 0; row < rows; row++) { const y0 = h * 0.08 + row * rh; g.fillStyle = '#7a5a30'; g.fillRect(0, y0 + rh - 4, w, 4);
      for (let x = 30; x < w - 60; x += 150) { const c = ['#b5533c', '#2e5e8c', '#3e8a6a', '#c9a24a'][Math.floor(r() * 4)], fh = rh * 0.78, fy = y0 + rh - 6;
        if (r() < 0.7) {   // a standing figure in profile
          g.fillStyle = '#9a5a34'; g.beginPath(); g.arc(x + 34, fy - fh + 14, 12, 0, 7); g.fill();
          g.fillStyle = '#1e1a16'; g.beginPath(); g.moveTo(x + 22, fy - fh + 6); g.lineTo(x + 46, fy - fh + 4); g.lineTo(x + 50, fy - fh + 34); g.lineTo(x + 26, fy - fh + 30); g.fill();
          g.fillStyle = '#9a5a34'; g.fillRect(x + 26, fy - fh + 26, 16, fh * 0.35); g.fillStyle = '#f2ead6'; g.beginPath(); g.moveTo(x + 22, fy - fh * 0.55); g.lineTo(x + 46, fy - fh * 0.55); g.lineTo(x + 52, fy - fh * 0.2); g.lineTo(x + 18, fy - fh * 0.2); g.fill();
          g.fillStyle = c; g.fillRect(x + 22, fy - fh * 0.6, 24, 8); g.fillStyle = '#9a5a34'; g.fillRect(x + 25, fy - fh * 0.2, 7, fh * 0.2); g.fillRect(x + 38, fy - fh * 0.2, 7, fh * 0.2);
          g.strokeStyle = '#9a5a34'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 42, fy - fh + 34); g.lineTo(x + 70, fy - fh * 0.62); g.stroke();
        } else { g.fillStyle = c; g.beginPath(); g.ellipse(x + 45, fy - fh * 0.5, 30, fh * 0.32, 0, 0, 7); g.fill(); g.fillStyle = '#c9a24a'; g.fillRect(x + 20, fy - fh * 0.2, 50, 10); }
        g.strokeStyle = '#3a2a18'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const gx = x + 92, gy = y0 + 18 + k * (rh - 30) / 4; const tt = Math.floor(r() * 4); g.beginPath();
          if (tt === 0) g.arc(gx + 12, gy + 10, 8, 0, 7); else if (tt === 1) { g.moveTo(gx, gy + 16); g.lineTo(gx + 24, gy + 16); } else if (tt === 2) { g.moveTo(gx, gy + 16); g.quadraticCurveTo(gx + 12, gy, gx + 24, gy + 16); } else g.rect(gx + 4, gy + 4, 16, 14); g.stroke(); } } } });
}
async function tomb(L, THREE) {
  const scene = L.scene;
  await L.sky('scythian_tombs', { bg: false, envI: 0.18 });
  scene.background = new THREE.Color(0x0a0806); scene.fog = new THREE.Fog(0x120c08, 10, 30);
  const sand = L.mat('Bricks083', { tile: 2.4 }), floor = L.mat('Bricks084', { tile: 2.2, tint: '#c8a878' }), gold = L.mat('Metal048A', { tile: 0.6, metal: 1, rough: 0.3, tint: '#f0c050' });
  L.terrain(-3, 3, -6, 11, 2, 2, () => 0, floor);
  L.box(-3, -2.4, 0, 3.6, -6, 11, sand); L.box(2.4, 3, 0, 3.6, -6, 11, sand); L.box(-3, 3, 0, 3.6, 10.2, 10.8, sand);
  const ceil = L.canvasTex(512, 1024, (g, w, h) => { g.fillStyle = '#16244a'; g.fillRect(0, 0, w, h); const r = L.rng(4); g.fillStyle = '#f2c94c';
    for (let k = 0; k < 160; k++) { const x = r() * w, y = r() * h, s = 5 + r() * 5; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, rr = i % 2 ? s * 0.4 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 17), L.plain({ map: ceil, roughness: 0.9 })); m.rotation.x = Math.PI / 2; m.position.set(0, 3.4, -2.5); scene.add(m); }
  for (const s of [-1, 1]) { const tex = mural(L, 4096, 1024, s > 0 ? 11 : 12); const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.6), L.plain({ map: tex, roughness: 0.85 }));
    m.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; m.position.set(s * 2.39, 2.0, -2.6); scene.add(m); }
  { const tex = mural(L, 2048, 1024, 21, 3); const m = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 2.9), L.plain({ map: tex, roughness: 0.85 })); m.position.set(0, 1.85, -10.19); scene.add(m); }
  // painted pillars
  const band = mural(L, 1024, 1024, 31, 3);
  for (const s of [-1, 1]) for (const z of [3.2, 6.6]) { L.box(s * 1.5 - 0.3, s * 1.5 + 0.3, 0, 3.4, z - 0.3, z + 0.3, sand);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.6, 0.62), L.plain({ map: band, roughness: 0.85 })); m.position.set(s * 1.5, 1.9, -z); scene.add(m); }
  // gilded sarcophagus with lapis stripes
  const stripes = L.canvasTex(512, 1024, (g, w, h) => { g.fillStyle = '#e8b840'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e3e7a'; for (let y = 120; y < h; y += 60) g.fillRect(0, y, w, 26);
    g.fillStyle = '#c0392b'; g.fillRect(0, 80, w, 20); g.fillStyle = '#e8b840'; g.beginPath(); g.ellipse(w / 2, 60, w * 0.3, 50, 0, 0, 7); g.fill(); });
  const sm2 = L.plain({ map: stripes, metalness: 0.85, roughness: 0.32 });
  L.box(-0.75, 0.75, 0, 0.5, 7.2, 9.6, sand);
  { const g = new THREE.CapsuleGeometry(0.42, 1.6, 8, 24); g.rotateX(Math.PI / 2); g.scale(1.1, 0.7, 1); const m = new THREE.Mesh(g, sm2); m.position.set(0, 0.85, -8.4); m.castShadow = true; scene.add(m); }
  const MD = await loadAll(L, ['treasure_chest', 'brass_vase_03', 'brass_pot_01', 'ceramic_vase_01', 'ceramic_vase_03', 'antique_ceramic_vase_01', 'wooden_table_02', 'gothic_statue', 'wooden_candlestick']);
  L.place(MD.gothic_statue, 0, 0, 10.0, { fit: 2.4, ry: 180 }).traverse(q => { if (q.isMesh) { q.material = gold; } });
  L.place(MD.treasure_chest, -1.6, 0, 8.6, { fit: 0.75, ry: 25 }); L.place(MD.treasure_chest, 1.65, 0, 4.8, { fit: 0.6, ry: -30 });
  for (const [n, x, z, f] of [['brass_vase_03', 1.7, 8.6, 0.7], ['brass_pot_01', 1.3, 9.2, 0.35], ['ceramic_vase_01', -1.9, 5.0, 0.8], ['ceramic_vase_03', -1.6, 4.6, 0.55], ['antique_ceramic_vase_01', 1.9, 2.0, 1.0], ['antique_ceramic_vase_01', -1.95, 1.0, 0.9], ['brass_vase_03', -1.2, 9.4, 0.55]])
    L.place(MD[n], x, 0, z, { fit: f, ry: x * 60 });
  L.place(MD.wooden_table_02, 1.75, 0, 6.0, { fit: 0.8, ry: 90 }); L.place(MD.brass_pot_01, 1.75, 0.8, 6.0, { fit: 0.3 }); L.place(MD.wooden_candlestick, 1.7, 0.8, 5.6, { fit: 0.3 });
  // torches: bracket, flame sprite, flickering light
  const TOR = [];
  for (const [x, z] of [[-2.3, -0.5], [2.3, 2.2], [-2.3, 5], [2.3, 8.4]]) { const s = Math.sign(x);
    L.cyl(x - s * 0.12, 1.85, z, 0.05, 0.45, L.mat('Wood049', { tile: 0.5 }), { r2: 0.07, seg: 10 });
    const f = L.puff(x - s * 0.12, 2.42, z, 0.35, 0xffa040, 1); f.material.blending = THREE.AdditiveBlending;
    const f2 = L.puff(x - s * 0.12, 2.38, z, 0.16, 0xfff0b0, 1); f2.material.blending = THREE.AdditiveBlending;
    TOR.push({ f, f2, l: L.point(x - s * 0.35, 2.4, z, 0xff9a40, 14, 12, { shadow: TOR.length === 1 }), x, z }); }
  L.point(0, 3.0, 1.0, 0xffd8a0, 3, 9);
  L.flush();
  return { scene, exposure: 1.15, update(t) { for (const k of TOR) { const fl = 0.85 + 0.1 * Math.sin(t * 23 + k.z) + 0.07 * Math.sin(t * 37 + k.x); k.l.intensity = 14 * fl; k.f.scale.setScalar(0.35 * fl); k.f2.scale.setScalar(0.16 * fl); } } };
}

/* ------------------------------------------------------------------ 7. excavation trench */
async function dig(L, THREE) {
  const G = EP.dig, F = G.FLOOR, FACE = G.FACE, scene = L.scene, rnd = L.rng(17);
  await L.sky('quarry_01_puresky', { rot: 30 });
  scene.fog = new THREE.Fog(0xd8d8d0, 120, 900);
  L.sun([-0.5, 0.75, -0.6], 3.6, 0xfff0d8, { r: 25, cz: 2, cy: -1 });
  const LM = [L.mat('Ground048', { tile: 1.6 }), L.mat('Ground054', { tile: 1.6, tint: '#b09070' }), L.mat('Bricks085', { tile: 1.4, tint: '#a07058' }), L.mat('Gravel023', { tile: 1.0, tint: '#7a7470' }), L.mat('Ground080', { tile: 1.8, tint: '#d4b080' })];
  LM.forEach(m => { m.emissive = new THREE.Color(0xffc070); m.emissiveIntensity = 0; m.emissiveMap = m.map; });
  G.layers.forEach(([y1, y0], i) => { L.box(-60, 60, y0, y1, FACE, 120, LM[i], { cast: false }); for (const s of [-1, 1]) L.box(s > 0 ? 7 : -60, s > 0 ? 60 : -7, y0, y1, -40, FACE, LM[i], { cast: false }); });
  L.terrain(-7, 7, -40, FACE, 20, 60, (x, z) => F + 0.04 * Math.sin(x * 3 + z * 2), L.mat('Ground079S', { tile: 1.6 }));
  L.terrain(-60, 60, FACE, 160, 30, 40, () => 0.02, L.mat('Ground037', { tile: 3 }));
  for (const s of [-1, 1]) L.terrain(s > 0 ? 7 : -60, s > 0 ? 60 : -7, -40, FACE, 10, 10, () => 0.02, L.mat('Ground037', { tile: 3 }));
  // finds in the section: a mudbrick wall, pots, a column drum, burnt beam, stones
  const MD = await loadAll(L, ['ceramic_vase_02', 'ceramic_vase_03', 'antique_ceramic_vase_01', 'stone_01', 'wooden_ladder', 'wicker_basket_01', 'wooden_bucket_01', 'picke_dirty_01', 'rusted_spade_01', 'trowel_01', 'wooden_crate_01', 'wooden_table_02', 'portable_searchlight', 'Lantern_01']);
  const mud = L.mat('Bricks085', { tile: 1.0, tint: '#b07a5a' });
  L.box(-4.2, -2.4, -1.35, -0.85, FACE - 0.2, FACE + 1, mud); L.box(1.4, 3.6, -1.35, -0.9, FACE - 0.15, FACE + 1, mud);
  L.place(MD.ceramic_vase_02, -1.2, -1.32, FACE - 0.05, { fit: 0.42, tint: '#b86a40' }); L.place(MD.ceramic_vase_03, 0.6, -1.3, FACE + 0.02, { fit: 0.34, tint: '#9a5a3a', ry: 40 });
  L.place(MD.antique_ceramic_vase_01, 4.6, -1.78, FACE - 0.02, { fit: 0.5, ry: 80 });
  L.cyl(-5.2, -0.8, FACE - 0.1, 0.32, 0.45, L.mat('Travertine009', { tile: 0.6 }), { seg: 20 });
  { const g = new THREE.BoxGeometry(2.4, 0.16, 0.2); g.rotateZ(0.08); g.translate(-0.6, -0.22, FACE - 0.05); L.geo(g, L.plain({ color: 0x1e1410, roughness: 0.9 })); }
  for (let k = 0; k < 12; k++) L.place(MD.stone_01, -6 + rnd() * 12, -0.35 - rnd() * 3, FACE - 0.05, { fit: 0.12 + rnd() * 0.2, ry: rnd() * 360 });
  // survey grid strings and layer tags
  const str = L.plain({ color: 0xf2f0e6, roughness: 0.6 });
  for (let x = -6; x <= 6; x += 1.5) L.box(x - 0.008, x + 0.008, F, 0, FACE - 0.03, FACE - 0.015, str, { cast: false });
  for (let y = -0.5; y > F; y -= 0.5) L.box(-6.5, 6.5, y - 0.008, y + 0.008, FACE - 0.03, FACE - 0.015, str, { cast: false });
  ['A', 'B', 'C', 'D', 'E'].forEach((n, i) => { const [y1, y0] = G.layers[i]; const yy = i < 4 ? (y1 + y0) / 2 : -2.2;
    const tx = L.canvasTex(128, 128, (g, w) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w); g.strokeStyle = '#222'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, w - 8); g.fillStyle = '#222'; g.font = '900 86px Arial'; g.textAlign = 'center'; g.fillText(n, w / 2, w * 0.76); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), L.plain({ map: tx, roughness: 0.6 })); m.position.set(-6.2, yy, -(FACE - 0.04)); scene.add(m); });
  // dig kit on the trench floor
  L.place(MD.wooden_ladder, 4.2, F, FACE - 0.55, { fit: 3.6, ry: 0 }).rotation.x = -0.18;
  L.place(MD.wicker_basket_01, -2.2, F, -0.6, { fit: 0.45 }); L.place(MD.wooden_bucket_01, 2.0, F, -0.9, { fit: 0.4 }); L.place(MD.wooden_bucket_01, -3.4, F, 1.6, { fit: 0.35, ry: 50 });
  L.place(MD.picke_dirty_01, 1.5, F, 1.8, { fit: 0.25, ry: 60 }); L.place(MD.rusted_spade_01, -2.9, F, 2.3, { fit: 0.22, ry: -20 }); L.place(MD.trowel_01, -0.2, F, 2.4, { fit: 0.06, ry: 30 });
  L.place(MD.wooden_crate_01, 3.4, F, 1.6, { fit: 0.55, ry: 15 });
  L.place(MD.wooden_table_02, -4.4, F, -1.6, { fit: 0.8, ry: 90 }); L.place(MD.ceramic_vase_03, -4.6, F + 0.8, -1.6, { fit: 0.3, tint: '#a86040' }); L.place(MD.ceramic_vase_02, -4.2, F + 0.8, -1.4, { fit: 0.26, tint: '#9a5a3a' });
  L.place(MD.portable_searchlight, 5.4, F, -0.8, { fit: 1.6, ry: -40 }); L.place(MD.Lantern_01, -1.2, F, 2.6, { fit: 0.3 });
  // tents and site tape up top
  const canvasM = L.mat('Fabric019', { tile: 1, tint: '#efe8d8', side: THREE.DoubleSide });
  for (const [x, z, w, d, h] of [[5, 12, 6, 4, 2.6], [-9, 16, 5, 4, 2.4]]) { L.box(x - w / 2, x + w / 2, 0, h, z - d / 2, z + d / 2, canvasM); gable(L, THREE, x, h, z, w + 0.3, 1.2, d + 0.3, canvasM); }
  const tape = L.canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4f4f0' : '#d0281e'; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 - 16, h); g.fill(); } });
  tape.wrapS = THREE.RepeatWrapping; tape.repeat.set(30, 1);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.08), L.plain({ map: tape, roughness: 0.6, side: THREE.DoubleSide })); m.position.set(0, 0.9, -(FACE + 0.6)); scene.add(m); }
  for (let x = -14; x <= 14; x += 3.5) L.cyl(x, 0, FACE + 0.6, 0.025, 1.0, L.plain({ color: 0xd8d0c0 }), { seg: 6 });
  L.flush();
  return { scene, exposure: 1.0, update(t) { const g = G.glow(t); LM.forEach((m, i) => { m.emissiveIntensity = g && g.i === i ? 0.45 * g.a : 0; }); } };
}

/* ------------------------------------------------------------------ export: one builder per scene */
const stub = (name) => async (L, THREE) => { await L.sky('kloofendal_48d_partly_cloudy_puresky'); L.box(-20, 20, -0.2, 0, -10, 60, L.mat('PavingStones130', { tile: 2 })); L.sun([-0.4, 0.8, -0.5], 3); return { scene: L.scene }; };
export default [
  (L, T) => city(L, T),
  village, pompeii, museum, desert, tomb, dig,
  (L, T) => city(L, T, { cut: true, glow: EP.end.glow }),
];
