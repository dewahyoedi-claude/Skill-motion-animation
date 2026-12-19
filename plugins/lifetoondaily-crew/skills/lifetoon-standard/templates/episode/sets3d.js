/* The Last Dragon: Komodo dragons (Lifetoon 3D, Earth facts). Realistic PBR sets, metres, z forward (see lib3d.js).
 * Five builds:
 *   0 viewpoint (day): a dry grassy ridge high above the bays of the Komodo islands; steep golden hills, turquoise shallows,
 *     pink and white beaches, lontar palms, far islands and Flores on the horizon
 *   1 the map: Natural Earth floor map, Indonesia to Australia, with a sharp inset of the dragon islands, pins and an ancestry route
 *   2 savanna (Rinca): a dry valley floor at dragon height: golden grass, a game trail, a muddy waterhole, lontar palms, a tamarind
 *     tree, rocks and the hills behind
 *   3 monsoon forest: leaf litter, tall trunks and a dark canopy, a nest mound with egg holes, a big climbing tree
 *   4 ranger post at sunset: raised wooden huts on stilts, a boardwalk, the park sign, a jetty and a boat in the bay
 * Layout and timing come from window.EP (shots.js).
 */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeDragons } from './dragon3d.js';
const EP = window.EP;
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const DEG = Math.PI / 180;
const loadAll = async (L, names) => Object.fromEntries(await Promise.all(names.map(async n => [n, await L.model(n)])));
const place3 = (o, x, y, z, yawDeg = 0) => { o.position.set(x, y, -z); o.rotation.y = -yawDeg * DEG; return o; };
const nz = (x, z) => Math.sin(x * 0.0123 + 1.3) * Math.sin(z * 0.0151 + 0.4) * 0.5 + Math.sin(x * 0.031 + z * 0.027 + 2.1) * 0.3 + Math.sin(x * 0.083 - z * 0.071) * 0.2;
const nzF = (x, z) => nz(x * 4.1, z * 4.3) * 0.6 + nz(x * 11, z * 9.7) * 0.4;
const ridged = (x, z) => 1 - Math.abs(nz(x, z));

/* ------------------------------------------------------------------ terrain with vertex colours (warped grid: dense near the camera) */
function vterrain(L, THREE, o) {
  const { x0, x1, z0, z1, nx, nzz, h, col } = o, wx = o.warp ?? 1.6, wz = o.warpZ ?? 1.8, cx = o.cx ?? 0, cz = o.cz ?? z0;
  const pos = [], idx = [];
  for (let j = 0; j <= nzz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx, v = j / nzz, f = (cx - x0) / (x1 - x0);
    const x = u < f ? cx - (cx - x0) * Math.pow(1 - u / f, wx) : cx + (x1 - cx) * Math.pow((u - f) / (1 - f), wx);
    pos.push(x, 0, -(cz + (z1 - cz) * Math.pow(v, wz)));
  }
  for (let j = 0; j < nzz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const n = pos.length / 3; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  const uv = new Float32Array(n * 2), tile = o.tile || 6; for (let i = 0; i < n; i++) { uv[i * 2] = pos[i * 3] / tile; uv[i * 2 + 1] = -pos[i * 3 + 2] / tile; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const p = g.attributes.position, C = g.attributes.color, c = new THREE.Color();
  for (let i = 0; i < n; i++) p.setY(i, h(p.getX(i), -p.getZ(i)));
  g.computeVertexNormals(); const N = g.attributes.normal;
  for (let i = 0; i < n; i++) { col(p.getX(i), -p.getZ(i), p.getY(i), N.getY(i), c); C.setXYZ(i, c.r, c.g, c.b); }
  g.computeBoundingSphere();
  const mat = o.mat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }); mat.vertexColors = true;
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; L.scene.add(m); return m;
}
const mix3 = (c, a, b, u) => c.setRGB(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
const hex3 = h => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map(v => Math.pow(v, 2.2)); };
const COL = { gold: hex3('#6a5026'), gold2: hex3('#806236'), straw: hex3('#8e744a'), olive: hex3('#3e4a22'), green: hex3('#2c4418'), rock: hex3('#584a3e'),
  cliff: hex3('#463a30'), sand: hex3('#e6dcc4'), pink: hex3('#e2a698'), shallow: hex3('#7ad0c4'), reef: hex3('#3aa0a8'), deep: hex3('#1e5a7a'), dirt: hex3('#8a7050') };

/* ------------------------------------------------------------------ sea: physical water, moving ripples, see-through shallows */
function sea(L, THREE, y, o = {}) {
  const n1 = L.tex('maps/waternormals.jpg', { srgb: false }), n2 = n1.clone();
  const sz = o.size || 8000; n1.repeat.set(sz / (o.rip || 14), sz / (o.rip || 14)); n2.repeat.set(sz / 40, sz / 40);
  const m = new THREE.MeshPhysicalMaterial({ color: o.color ?? 0x1a7a96, roughness: o.rough ?? 0.05, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(o.ns ?? 0.4, o.ns ?? 0.4),
    clearcoat: 1, clearcoatRoughness: 0.03, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(0.8, 0.8), envMapIntensity: o.envI ?? 1.0, transparent: true, opacity: o.alpha ?? 0.78, depthWrite: false });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz).rotateX(-Math.PI / 2), m); w.position.set(o.cx || 0, y, -(o.cz || 0)); w.receiveShadow = true; w.renderOrder = 2; L.scene.add(w);
  w.tick = t => { n1.offset.set(t * 0.012, t * 0.008); n2.offset.set(-t * 0.006, t * 0.01); };
  return w;
}

/* ------------------------------------------------------------------ dry grass: instanced crossed cards with painted blades */
let BLADES = null;
function bladeTex(L) {
  return BLADES || (BLADES = L.canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); const rnd = L.rng(11);
    for (let k = 0; k < 46; k++) { const x = w * (0.3 + 0.4 * rnd()), top = h * (0.05 + 0.55 * rnd()), bend = (rnd() - 0.5) * 120, c = rnd();
      g.strokeStyle = `rgb(${150 + 70 * c},${115 + 60 * c},${55 + 40 * c})`; g.lineWidth = 1.5 + 2 * rnd(); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + bend * 0.3, (h + top) / 2, x + bend, top); g.stroke(); }
    for (let k = 0; k < 8; k++) { const x = w * (0.25 + 0.5 * rnd()), y = h * (0.05 + 0.3 * rnd()); g.fillStyle = 'rgba(230,205,150,.95)'; g.beginPath(); g.ellipse(x, y, 3, 10, (rnd() - 0.5), 0, Math.PI * 2); g.fill(); }
  }));
}
function grass(L, THREE, list, o = {}) {
  const a = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), b = a.clone().rotateY(Math.PI / 2), c = a.clone().rotateY(Math.PI / 4);
  const geo = mergeGeometries([a, b, c]);
  const m = new THREE.MeshStandardMaterial({ map: bladeTex(L), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.95, color: o.color ?? 0xffffff });
  const im = new THREE.InstancedMesh(geo, m, list.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3(), cc = new THREE.Color();
  list.forEach(([x, y, z, s, r, tone], k) => { E.set(0, r, 0); Q.setFromEuler(E); S.set(s * 0.9, s, s * 0.9); P.set(x, y - 0.03, -z); M4.compose(P, Q, S); im.setMatrixAt(k, M4);
    cc.setRGB(lerp(0.78, 1.0, tone), lerp(0.70, 0.92, tone), lerp(0.55, 0.72, tone)); im.setColorAt(k, cc); });
  im.castShadow = !!o.cast; im.receiveShadow = true; L.scene.add(im); return im;
}

/* ------------------------------------------------------------------ lontar palms (Borassus): a straight grey trunk, a ball of fan leaves */
let FAN = null;
function fanTex(L) {   // a palmate leaf: pleated segments radiating from the stalk, split tips
  return FAN || (FAN = L.canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); const cx = w / 2, cy = h * 0.92, n = 34;
    for (let k = 0; k < n; k++) { const a = Math.PI * (0.08 + 0.84 * k / (n - 1)), r = h * (0.78 + 0.08 * Math.sin(k * 1.7)), tip = [cx - Math.cos(a) * r, cy - Math.sin(a) * r];
      const da = 0.045; g.fillStyle = k % 2 ? '#5f7a3c' : '#6e8a46';
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - Math.cos(a - da) * r * 0.95, cy - Math.sin(a - da) * r * 0.95); g.lineTo(tip[0], tip[1]); g.lineTo(cx - Math.cos(a + da) * r * 0.95, cy - Math.sin(a + da) * r * 0.95); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,55,25,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(tip[0], tip[1]); g.stroke(); }
  }));
}
function lontar(L, THREE, x, y, z, h, seed, mats) {
  const rnd = L.rng(seed), g = new THREE.Group(); g.position.set(x, y, -z); L.scene.add(g);
  const lean = (rnd() - 0.5) * 0.08;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.022, h * 0.032, h, 10, 8).translate(0, h / 2, 0), mats.bark); trunk.rotation.z = lean; trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);
  const top = new THREE.Vector3(-Math.sin(lean) * h, h, 0);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.04, h * 0.026, h * 0.07, 10, 1, true).translate(0, -h * 0.04, 0), mats.dead); skirt.position.copy(top); skirt.castShadow = true; g.add(skirt);
  const leaf = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const n = 22 + Math.floor(rnd() * 8);
  for (let k = 0; k < n; k++) {
    const yaw = rnd() * Math.PI * 2, up = -0.3 + rnd() * 1.6, s = h * (0.16 + 0.05 * rnd()), stalk = h * (0.05 + 0.04 * rnd());
    const dead = up < 0 && rnd() < 0.5;
    const holder = new THREE.Group(); holder.position.copy(top); holder.rotation.set(0, yaw, 0); g.add(holder);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, stalk, 5).translate(0, stalk / 2, 0), mats.stalk); st.rotation.x = Math.PI / 2 - up; holder.add(st);
    const f = new THREE.Mesh(leaf, dead ? mats.deadLeaf : mats.leaf); f.scale.set(s * 1.1, s, 1);
    const dir = new THREE.Vector3(0, Math.sin(up), Math.cos(up)); f.position.copy(dir.clone().multiplyScalar(stalk)); f.rotation.x = Math.PI / 2 - up - 0.25; f.castShadow = true; holder.add(f);
  }
  return g;
}
function palmMats(L, THREE) {
  return { bark: L.mat('Bark007', { tile: 1.2, tint: '#8a8478' }), dead: new THREE.MeshStandardMaterial({ color: 0x3a3226, roughness: 1, side: THREE.DoubleSide }),
    stalk: new THREE.MeshStandardMaterial({ color: 0x7a6a40, roughness: 0.9 }),
    leaf: new THREE.MeshStandardMaterial({ map: fanTex(L), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }),
    deadLeaf: new THREE.MeshStandardMaterial({ map: fanTex(L), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9, color: 0xb8945a }) };
}
// far palms: instanced trunks and leafy balls
function farPalms(L, THREE, list) {
  const tg = new THREE.CylinderGeometry(0.25, 0.35, 1, 6).translate(0, 0.5, 0), cg = new THREE.IcosahedronGeometry(1, 1);
  const tm = new THREE.MeshStandardMaterial({ color: 0x6a6458, roughness: 1 }), cm = new THREE.MeshStandardMaterial({ color: 0x5a7036, roughness: 0.9, flatShading: true });
  const ti = new THREE.InstancedMesh(tg, tm, list.length), ci = new THREE.InstancedMesh(cg, cm, list.length), M4 = new THREE.Matrix4(), cc = new THREE.Color();
  list.forEach(([x, y, z, h, tone], k) => { M4.makeScale(1, h, 1).setPosition(x, y, -z); ti.setMatrixAt(k, M4); M4.makeScale(h * 0.2, h * 0.16, h * 0.2).setPosition(x, y + h, -z); ci.setMatrixAt(k, M4);
    cc.setHSL(0.22 + tone * 0.05, 0.35, 0.3 + tone * 0.08); ci.setColorAt(k, cc); });
  L.scene.add(ti, ci);
}
// lumpy broadleaf crowns (instanced): the distant woods in the gullies
let LEAFT = null;
function leafTex(L) {
  return LEAFT || (LEAFT = L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a6a2c'; g.fillRect(0, 0, w, h); const rnd = L.rng(5);
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${30 + rnd() * 70},${60 + rnd() * 70},${20 + rnd() * 30},.85)`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 4 + rnd() * 5, 2 + rnd() * 3, rnd() * 3, 0, Math.PI * 2); g.fill(); } }));
}
function canopy(L, THREE, list, o = {}) {
  const g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1 + 0.18 * Math.sin(x * 5 + y * 3) * Math.sin(z * 4); p.setXYZ(i, x * s, y * s * 0.75, z * s); }
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: leafTex(L), roughness: 0.95 });
  const im = new THREE.InstancedMesh(g, m, list.length), M4 = new THREE.Matrix4(), cc = new THREE.Color();
  list.forEach(([x, y, z, r, tone], k) => { M4.makeScale(r, r, r).setPosition(x, y + r * 0.5, -z); im.setMatrixAt(k, M4); cc.setHSL(0.22 + tone * 0.06, 0.4 + (o.sat || 0), (o.l ?? 0.32) + tone * 0.1); im.setColorAt(k, cc); });
  im.castShadow = !!o.cast; im.receiveShadow = true; L.scene.add(im); return im;
}
// a big broadleaf tree (tamarind / fig): a forked trunk and clustered leafy crowns
function bigTree(L, THREE, x, z, h, seed, mats, y = 0, o = {}) {
  const rnd = L.rng(seed), g = new THREE.Group(); g.position.set(x, y, -z); L.scene.add(g);
  const tr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0.2, h * 0.3, 0.1), new THREE.Vector3(-0.1, h * 0.55, 0)]), 10, h * (o.girth || 0.045), 10), mats.bark);
  tr.castShadow = true; g.add(tr);
  const crown = new THREE.IcosahedronGeometry(1, 2), cp = crown.attributes.position;
  for (let i = 0; i < cp.count; i++) { const a = cp.getX(i), b = cp.getY(i), c = cp.getZ(i), s = 1 + 0.2 * Math.sin(a * 6 + b * 4) * Math.cos(c * 5); cp.setXYZ(i, a * s, b * s * 0.7, c * s); }
  crown.computeVertexNormals();
  for (let k = 0; k < (o.limbs || 6); k++) {
    const a = k / (o.limbs || 6) * Math.PI * 2 + rnd(), len = h * (0.25 + 0.15 * rnd()), base = new THREE.Vector3(0, h * (0.45 + 0.1 * rnd()), 0), end = base.clone().add(new THREE.Vector3(Math.cos(a) * len, len * (0.3 + 0.4 * rnd()), Math.sin(a) * len));
    const lb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([base, base.clone().lerp(end, 0.5).add(new THREE.Vector3(0, len * 0.15, 0)), end]), 6, h * 0.016, 6), mats.bark); lb.castShadow = true; g.add(lb);
    for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(crown, mats.leaf), r = h * (0.13 + 0.06 * rnd()); m.scale.setScalar(r); m.position.copy(end).add(new THREE.Vector3((rnd() - 0.5) * r * 1.4, (rnd() - 0.2) * r, (rnd() - 0.5) * r * 1.4)); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  }
  const top = new THREE.Mesh(crown, mats.leaf); top.scale.set(h * 0.24, h * 0.16, h * 0.24); top.position.set(0, h * 0.8, 0); top.castShadow = true; g.add(top);
  return g;
}

/* ================================================================== 0. the viewpoint above the bays */
// hills as ellipses: [cx, cz, rx, rz, height, rot]; the land is the max of them; the sea floor shelves gently off every shore
const HILLS = [[0, -10, 260, 720, 148, 0, 0], [-760, 950, 300, 760, 240, 0.45], [700, 1150, 330, 640, 270, -0.4], [-60, 1650, 220, 300, 120, 0.2],
  [-300, 4300, 1900, 900, 430, 0.1], [2700, 5300, 900, 600, 360, -0.3], [-3200, 6200, 1300, 700, 520, 0.2], [1500, 9800, 4200, 1300, 780, 0.05], [-5200, 3000, 900, 1500, 300, 0.6]];
const LOOK = 152;   // the lookout's height above the sea: the set is shifted so Jake stands at y = 0 and the sea lies at -LOOK
function viewH0(x, z) {
  let best = -1e9;
  for (const [cx, cz, rx, rz, H, r, amp = 0.32] of HILLS) { const dx = x - cx, dz = z - cz, ca = Math.cos(r), sa = Math.sin(r), u = (dx * ca - dz * sa) / rx, v = (dx * sa + dz * ca) / rz, q = Math.hypot(u, v);
    const k = (H * Math.pow(Math.max(0, 1 - q), amp ? 1.25 : 1.7)) * (1 - amp + amp * 1.1 * ridged(x * 0.9, z * 0.9)) - (q > 1 ? (q - 1) * 60 : 0); if (k > best) best = k; }
  let h = best > 0 ? best + 4 * nzF(x, z) * sm(best / 10) : Math.max(best * 0.2, -38);
  const dl = Math.hypot(x, (z - 4) * 0.8); if (dl < 45) h = lerp(h, LOOK - 0.004 * dl * dl, sm(1 - dl / 45));   // a flattish lookout on the ridge top
  return h;
}
const viewH = (x, z) => viewH0(x, z) - LOOK;
function viewCol(x, z, y, ny, c) {
  y += LOOK;
  const n = nzF(x * 0.3, z * 0.3) * 0.5 + 0.5;
  if (y < -6) return mix3(c, COL.reef, COL.deep, clamp((-y - 6) / 20));
  if (y < 0.4) return mix3(c, COL.shallow, COL.sand, clamp((y + 6) / 6.4));
  if (y < 3.5) { const pinkBay = Math.hypot(x + 380, z - 1150) < 420; return mix3(c, pinkBay ? COL.pink : COL.sand, COL.gold, clamp((y - 2) / 1.5)); }
  if (ny < 0.6) return mix3(c, COL.cliff, COL.rock, n);
  const gully = sm((0.45 - n) / 0.2) * (ny < 0.9 ? 1 : 0.55);
  return mix3(c, mix3(c, COL.gold, COL.gold2, n).toArray(), COL.olive, gully * 0.8);
}
async function viewpoint(L, THREE) {
  const scene = L.scene;
  await L.sky('kloofendal_48d_partly_cloudy_puresky', { bgI: 1.0, envI: 0.95, rot: 30 });
  scene.fog = new THREE.Fog(0xb8cce0, 3000, 38000);
  L.sun([-0.45, 0.85, -0.3], 3.3, 0xfff1e0, { r: 26, cz: 4, map: 2048 });
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x6a5a3a, 0.65));
  const gm = L.mat('Ground037', { tile: 3, only: 'n', nscale: 0.7 });
  vterrain(L, THREE, { x0: -30000, x1: 30000, z0: -60, z1: 36000, nx: 360, nzz: 320, cx: 0, cz: -60, warp: 2.6, warpZ: 2.5, h: viewH, col: viewCol, mat: gm, tile: 3 });
  const water = sea(L, THREE, -LOOK, { size: 70000, color: 0x1a7d98, rip: 16, ns: 0.3, alpha: 0.72 });
  // the lookout: a trodden dirt patch, a few rocks, rope posts along the drop
  const dirt = L.mat('Ground079S', { tile: 2.2, tint: '#d8c0a0' }), post = L.mat('Wood049', { tile: 1, tint: '#7a5a3a' }), rope = L.plain({ color: 0xc8b890, roughness: 0.9 });
  L.terrain(-22, 22, -8, 26, 88, 68, (x, z) => viewH(x, z) + 0.05, dirt);
  for (const x of [-6, -3, 0, 3, 6]) L.cyl(x, viewH(x, 8) - 0.2, 8, 0.06, 1.2, post, { seg: 8 });
  for (let k = 0; k < 4; k++) { const xa = -6 + k * 3, xb = xa + 3; L.tube([[xa, viewH(xa, 8) + 0.85, 8], [(xa + xb) / 2, viewH(xa, 8) + 0.7, 8], [xb, viewH(xb, 8) + 0.85, 8]], 0.02, rope, { n: 6 }); }
  const MD = await loadAll(L, ['rock_07', 'rock_09', 'boulder_01', 'shrub_02']);
  for (const [n, x, z, f, r] of [['boulder_01', -7.5, 4, 1.4, 20], ['rock_07', 5.2, 2.6, 0.7, 60], ['rock_09', 8.5, 6.5, 1.0, 10], ['rock_07', -3.8, 9.5, 0.5, 90], ['shrub_02', 11, 11, 1.4, 0], ['shrub_02', -12, 7, 1.2, 70]])
    L.place(MD[n], x, viewH(x, z), z, { fit: f, ry: r });
  // grass: dense tufts on the ridge, thinning down the slopes; none on the trodden path
  const rnd = L.rng(21), tufts = [];
  for (let k = 0; k < 14000; k++) { const x = (rnd() - 0.5) * 44, z = -6 + Math.pow(rnd(), 1.6) * 34; if (Math.abs(x) < 5.5 && z < 8.5) continue; if (Math.abs(x) < 1.2 && z > 8) continue;
    const y = viewH(x, z); if (y + LOOK < 3) continue; tufts.push([x, y, z, 0.22 + rnd() * 0.32, rnd() * 6, rnd()]); }
  grass(L, THREE, tufts);
  const pm = palmMats(L, THREE);
  for (const [x, z, h, sd] of [[-14, 22, 13, 1], [16, 30, 15, 2], [-26, 46, 14, 3], [30, 60, 16, 4]]) lontar(L, THREE, x, viewH(x, z) - 0.2, z, h, sd, pm);
  const fp = []; for (let k = 0; k < 2400; k++) { const x = (rnd() - 0.5) * 6000, z = 40 + Math.pow(rnd(), 1.4) * 9000, y = viewH(x, z); if (y + LOOK < 4) continue; if (nzF(x * 0.3, z * 0.3) > -0.1 && rnd() < 0.7) continue; fp.push([x, y, z, 10 + rnd() * 6, rnd()]); }
  farPalms(L, THREE, fp);
  const cl = []; for (let k = 0; k < 900; k++) { const x = (rnd() - 0.5) * 5000, z = 200 + rnd() * 5000, y = viewH(x, z); if (y + LOOK < 6 || nzF(x * 0.3, z * 0.3) > -0.25) continue; cl.push([x, y - 2, z, 8 + rnd() * 8, rnd()]); }
  canopy(L, THREE, cl);
  // boats in the bays
  const boats = [boat(L, THREE, -220, -LOOK, 1300, 60, 1.6), boat(L, THREE, 380, -LOOK, 2100, 250, 1.8, 0x2a6ab8), boat(L, THREE, -900, -LOOK, 2600, 120, 2.2, 0xd8a020)];
  const clouds = []; for (let k = 0; k < 26; k++) clouds.push(L.puff(-18000 + rnd() * 36000, 2000 + rnd() * 1600, 14000 + rnd() * 14000, 3500 + rnd() * 3500, 0xffffff, 0.5, { rot: rnd() * 6 }));
  L.flush();
  const KDR = makeDragons(L, THREE, (x, z) => viewH(x, z) + 0.05);
  return { scene, exposure: 1.0, update(t, shot) { KDR.update(shot && shot.kd, t); water.tick(t); boats.forEach((b, k) => { b.userData.x0 ??= b.position.x; const yaw = b.rotation.y; b.position.x = b.userData.x0 - Math.sin(yaw) * (3 + k) * t; b.position.y = -LOOK + 0.15 * Math.sin(t * 1.4 + k); }); } };
}
// a wooden tour boat: white hull, a coloured trim, a cabin with a red roof, a little wake
function boat(L, THREE, x, y, z, yaw, s = 1, col = 0x2a9a5a) {
  const g = new THREE.Group(); place3(g, x, y, z, yaw); g.scale.setScalar(s);
  const hull = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.5 }), trim = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }), wood = new THREE.MeshStandardMaterial({ color: 0x8a5a30, roughness: 0.7 }), roof = new THREE.MeshStandardMaterial({ color: 0xc83a2a, roughness: 0.6 });
  const b = (w, h, d, x0, y0, z0, mm) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm); q.position.set(x0, y0, z0); q.castShadow = true; g.add(q); return q; };
  b(3.4, 1.2, 14, 0, 0.3, 0, hull); b(3.45, 0.28, 14.05, 0, 0.85, 0, trim); b(2.8, 1.5, 6, 0, 1.7, 1.5, wood); b(3.2, 0.18, 7, 0, 2.5, 1.5, roof);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 4, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4), hull); bow.scale.set(1, 0.3, 1); bow.position.set(0, 0.3, -9); g.add(bow);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6), wood); mast.position.set(0, 4, -3); g.add(mast);
  const wm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
  for (const sx of [-1, 1]) { const wk = new THREE.Mesh(new THREE.PlaneGeometry(1, 26).rotateX(-Math.PI / 2), wm); wk.position.set(sx * 4, 0.05, 18); wk.rotation.y = sx * 0.16; g.add(wk); }
  L.scene.add(g); return g;
}

/* ================================================================== 1. the map: Indonesia to Australia, with the dragon islands */
async function mapSet(L, THREE) {
  const MP = EP.mp, scene = L.scene;
  await L.sky('kloofendal_48d_partly_cloudy_puresky', { bg: false, envI: 0.45 });
  scene.background = new THREE.Color(0x3c6e98); scene.fog = new THREE.Fog(0x3c6e98, 200, 520);
  const plane = (lon0, lon1, lat0, lat1, file, y) => {
    const [x0, z0] = MP.xz(lon0, lat0), [x1, z1] = MP.xz(lon1, lat1), w = x1 - x0, h = z1 - z0;
    const tex = L.tex(file, { clamp: true, aniso: 16 }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, -(z0 + z1) / 2); scene.add(m); return { m, w, h, x0, x1, z0, z1 };
  };
  const F = plane(MP.lon[0], MP.lon[1], MP.lat[0], MP.lat[1], 'maps/komodo_map.jpg', 0);
  const I = plane(...EP.mp.inset, 'maps/komodo_inset.jpg', 0.004);
  { const slab = new THREE.Mesh(new THREE.BoxGeometry(F.w + 2000, 0.5, F.h + 2000), new THREE.MeshBasicMaterial({ color: 0x3c6e98 }));
    slab.position.set((F.x0 + F.x1) / 2, -0.32, -(F.z0 + F.z1) / 2); scene.add(slab); }
  const key = new THREE.DirectionalLight(0xfff4e8, 2.6); key.position.set(-10, 20, 10); scene.add(key); scene.add(new THREE.AmbientLight(0x8094b0, 0.9));
  const pins = MP.pins.map(([lon, lat, col, s = 1]) => {
    const g = new THREE.Group(), [x, z] = MP.xz(lon, lat); g.position.set(x, 0, -z); g.userData.s = s;
    const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.35, metalness: 0.1 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.2, 24), m); cone.rotation.x = Math.PI; cone.position.y = 1.2;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 20), m); ball.position.y = 2.8;
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); shine.position.set(-0.32, 3.1, 0.5);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(cone, ball, shine, ring); scene.add(g); return { g, ring };
  });
  // the five islands: glowing outlines that pop one by one
  const isl = MP.islands.map(([lon, lat, rx, ry]) => { const [x, z] = MP.xz(lon, lat);
    const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 64), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    r.rotation.x = -Math.PI / 2; r.scale.set(rx * 4, ry * 4, 1); r.position.set(x, 0.02, -z); scene.add(r); return r; });
  L.flush();
  return { scene, exposure: 1.0, update(t) {
    pins.forEach((P, k) => { const pb = MP.pinPop(k, t), pop = pb <= 0 ? 0.001 : pb * (1 + 0.35 * Math.sin(Math.PI * clamp(pb * 1.2)));
      P.g.scale.setScalar(pop * P.g.userData.s * (MP.pinScale ? MP.pinScale(k, t) : 1)); P.g.visible = pb > 0; const r = (t * 1.3 + k * 0.3) % 1; P.ring.scale.setScalar(1 + 0.5 * r); P.ring.material.opacity = 0.8 * (1 - r); });
    isl.forEach((r, k) => { const a = MP.islPop(k, t); r.material.opacity = 0.95 * a; r.visible = a > 0; });
  } };
}

/* ================================================================== 2. the savanna valley on Rinca (dragon height) */
function valH(x, z) {
  let h = 0.04 * nzF(x * 6, z * 6) + 0.25 * nz(x * 0.6, z * 0.6);
  const [wx, wz, wr] = EP.val.hole; const d = Math.hypot((x - wx) / 1.3, z - wz); h -= 0.45 * (1 - sm((d - wr * 0.6) / (wr * 0.6)));   // the waterhole
  h += sm((z - 60) / 120) * (30 + 18 * nz(x * 0.2, z * 0.2)) + sm((z - 260) / 260) * (110 + 60 * ridged(x * 0.08, z * 0.08));   // hills behind
  h += sm((Math.abs(x) - 50) / 80) * 22 * (1 - sm((z - 200) / 200));
  return h;
}
function valCol(x, z, y, ny, c) {
  const n = nzF(x * 0.3, z * 0.3) * 0.5 + 0.5;
  if (ny < 0.65) return mix3(c, COL.cliff, COL.rock, n);
  if (z > 60) { const n2 = nzF(x * 0.045, z * 0.045) * 0.5 + 0.5, n3 = nzF(x * 0.9, z * 0.9) * 0.5 + 0.5;
    const scrub = Math.min(1, sm((0.55 - n) / 0.25) * 0.8 + sm((n2 - 0.5) / 0.2) * 0.6) * (0.75 + 0.25 * n3);
    return mix3(c, mix3(c, COL.gold, COL.gold2, n3).multiplyScalar(0.8).toArray(), COL.olive, 0.25 + 0.7 * scrub); }
  return mix3(c, COL.gold, COL.straw, n);
}
async function savanna(L, THREE, o = {}) {
  const scene = L.scene, V = EP.val;
  await L.sky('kloofendal_48d_partly_cloudy_puresky', { bgI: 1.0, envI: 0.9, rot: 150 });
  scene.fog = new THREE.Fog(0xc4d0dc, 160, 3200);
  L.sun([-0.6, 0.75, -0.45], 3.3, 0xfff0dc, { r: 28, cz: 10, map: 4096 });
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x6a5a3a, 0.6));
  vterrain(L, THREE, { x0: -3000, x1: 3000, z0: 40, z1: 4000, nx: 160, nzz: 120, cx: 0, cz: 40, warp: 1.6, warpZ: 1.6, h: valH, col: valCol, tile: 6, mat: L.mat('Ground037', { tile: 6, only: 'n' }) });
  const ground = L.mat('Ground079S', { tile: 2.4, tint: '#c8a87c' }), mud = L.mat('Ground054', { tile: 1.5, tint: '#7a5a3a' });
  L.terrain(-60, 60, -20, 44, 160, 96, (x, z) => valH(x, z), ground);
  // the waterhole: muddy water, cracked mud rim
  const [wx, wz, wr] = V.hole;
  { // round, feathered mud rim (alpha on uv channel 1) instead of a square patch
    const NR = 24, NA = 64, pos = [], uv = [], uv1 = [], idx = [], R = wr * 1.9;
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = j / NA * Math.PI * 2, wob = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7), rr = R * i / NR * wob;
      const x = wx + Math.cos(a) * rr * 1.3, z = wz + Math.sin(a) * rr; pos.push(x, valH(x, z) + 0.03, -z); uv.push(x / 1.5, z / 1.5); uv1.push(0.5 + 0.5 * i / NR * Math.cos(a), 0.5 + 0.5 * i / NR * Math.sin(a)); }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2)); g.setIndex(idx); g.computeVertexNormals();
    const am = L.canvasTex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.62, '#fff'); gr.addColorStop(1, '#000'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }, false);
    am.channel = 1; mud.alphaMap = am; mud.transparent = true; mud.depthWrite = false; mud.polygonOffset = true; mud.polygonOffsetFactor = -2;
    const mm = new THREE.Mesh(g, mud); mm.receiveShadow = true; mm.renderOrder = 1; scene.add(mm); }
  const wm = new THREE.MeshPhysicalMaterial({ color: 0x4a3e26, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.35, transparent: true, opacity: 0.94 });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(wr * 0.75, 48).rotateX(-Math.PI / 2), wm); pond.scale.set(1.3, 1, 1); pond.position.set(wx, -0.24, -wz); scene.add(pond);
  // grass everywhere but the game trail and the waterhole
  const rnd = L.rng(31), tufts = [];
  for (let k = 0; k < 20000; k++) { const x = (rnd() - 0.5) * 80, z = -6 + Math.pow(rnd(), 1.3) * 56; const trail = Math.abs(x - V.trail(z)) < 1.6, patch = nzF(x * 0.35, z * 0.35);
    if (trail || Math.hypot((x - wx) / 1.3, z - wz) < wr * 1.7 || patch < -0.15) continue; if (Math.abs(x) < 2.5 && z < 6) continue; if (V.clear && V.clear(x, z)) continue;
    tufts.push([x, valH(x, z), z, (0.2 + rnd() * 0.45) * (0.7 + 0.6 * (patch + 0.15)), rnd() * 6, rnd()]); }
  grass(L, THREE, tufts);
    const pm = palmMats(L, THREE), tm = { bark: L.mat('Bark012', { tile: 1, tint: '#7a6a5a' }), leaf: new THREE.MeshStandardMaterial({ color: 0x5a7a3a, map: leafTex(L), roughness: 0.9 }) };
  for (const [x, z, h, sd] of V.palms) lontar(L, THREE, x, valH(x, z) - 0.2, z, h, sd, pm);
  bigTree(L, THREE, V.tree[0], V.tree[1], 13, 4, tm, valH(V.tree[0], V.tree[1]));
  const fp = []; for (let k = 0; k < 500; k++) { const x = (rnd() - 0.5) * 2400, z = 70 + Math.pow(rnd(), 1.2) * 1500; fp.push([x, valH(x, z), z, 10 + rnd() * 6, rnd()]); }
  farPalms(L, THREE, fp);
  const cl = []; for (let k = 0; k < 400; k++) { const x = (rnd() - 0.5) * 3000, z = 150 + rnd() * 1600; if (nzF(x * 0.3, z * 0.3) > -0.2) continue; cl.push([x, valH(x, z) - 1, z, 6 + rnd() * 6, rnd()]); }
  canopy(L, THREE, cl);
  const MD = await loadAll(L, ['rock_07', 'rock_09', 'boulder_01', 'dead_tree_trunk', 'shrub_02', 'stone_01']);
  for (const [n, x, z, f, r] of V.rocks) L.place(MD[n], x, valH(x, z), z, { fit: f, ry: r });
  // deer tracks and dragon drag marks along the trail (dark streaks)
  const st = L.plain({ color: 0x6a5238, roughness: 1, transparent: true, opacity: 0.45 });
  for (let z = -2; z < 40; z += 0.6) { const x = V.trail(z) + 0.25 * Math.sin(z * 1.7); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.5).rotateX(-Math.PI / 2), st); m.position.set(x, valH(x, z) + 0.03, -z); m.rotation.y = 0.3 * Math.sin(z); scene.add(m); }
  const dust = []; for (let k = 0; k < 24; k++) dust.push(L.puff(0, -99, 0, 1.2, 0xd8c8a0, 0, { rot: rnd() * 6 }));
  L.flush();
  const KDR = makeDragons(L, THREE, (x, z) => valH(x, z) + 0.01);
  return { scene, exposure: 1.0, update(t, shot) {
    KDR.update(shot && shot.kd, t);
    // dust kicked up during the ambush
    const a = V.dust(t); dust.forEach((p, k) => { if (a <= 0) { p.position.y = -99; return; } const [dx, dz] = V.dustAt, u = ((t * 0.6 + k * 0.13) % 1);
      p.position.set(dx + Math.cos(k * 2.4) * (0.5 + 2 * u), 0.3 + 1.2 * u, -(dz + Math.sin(k * 2.4) * (0.4 + 1.2 * u))); p.scale.setScalar(1 + 2.5 * u); p.material.opacity = 0.55 * a * (1 - u); });
  } };
}

/* ================================================================== 3. monsoon forest: the nest mound and the climbing tree */
async function forest(L, THREE) {
  const scene = L.scene, F = EP.fo;
  await L.sky('kloofendal_48d_partly_cloudy_puresky', { bgI: 0.55, envI: 0.55, rot: 200 });
  scene.fog = new THREE.Fog(0x7a8a6a, 14, 120);
  L.sun([-0.35, 0.9, 0.2], 3.4, 0xfff0d0, { r: 26, cz: 6, map: 4096 });
  scene.add(new THREE.HemisphereLight(0xb8d0a0, 0x3a3020, 0.5));
  const litter = L.mat('Ground048', { tile: 2, tint: '#b89a80' }), soil = L.mat('Ground054', { tile: 1.4, tint: '#9a7452' });
  const fh = (x, z) => 0.08 * nzF(x * 3, z * 3) + 0.4 * nz(x * 0.8, z * 0.8) + sm((z - 30) / 40) * 4;
  L.terrain(-70, 70, -20, 120, 140, 140, fh, litter);
  // the nest mound: a broad heap of soil with egg holes dug into it
  const [mx, mz] = F.mound;
  const mh = (x, z) => fh(x, z) + 1.1 * Math.pow(clamp(1 - Math.hypot((x - mx) / 3.2, (z - mz) / 2.6)), 0.9) + 0.02;
  L.terrain(mx - 3.6, mx + 3.6, mz - 3, mz + 3, 60, 50, (x, z) => mh(x, z) + 0.03 * nzF(x * 8, z * 8), soil);
  const hole = L.plain({ color: 0x2a1e14, roughness: 1 });
  for (const [hx, hz, r] of F.holes) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20).rotateX(-Math.PI / 2 + 0.5), hole); m.position.set(mx + hx, mh(mx + hx, mz + hz) + 0.05, -(mz + hz)); scene.add(m); }
  // trunks: the big climbing tree near the camera, then a forest of tall straight trunks
  const bark = L.mat('Bark012', { tile: 1.2, tint: '#8a7868' }), bark2 = L.mat('Bark007', { tile: 1.4, tint: '#7a7064' });
  const [tx, tz, tr] = F.tree;
  L.tube([[tx, -0.5, tz], [tx + 0.1, 4, tz + 0.1], [tx - 0.2, 9, tz], [tx - 0.1, 16, tz + 0.2]], tr, bark, { n: 24, seg: 16 });
  for (const [a, h, l] of [[40, 6.5, 3.5], [200, 9, 4], [120, 12, 3.6]]) { const ca = Math.cos(a * DEG), sa = Math.sin(a * DEG); L.tube([[tx, h, tz], [tx + ca * l * 0.5, h + 0.8, tz + sa * l * 0.5], [tx + ca * l, h + 1.6, tz + sa * l]], tr * 0.35, bark, { n: 10, seg: 8 }); }
  for (let k = 0; k < 5; k++) { const a = k * 72 * DEG; L.tube([[tx + Math.cos(a) * tr * 0.8, 0.7, tz + Math.sin(a) * tr * 0.8], [tx + Math.cos(a) * tr * 1.8, 0.15, tz + Math.sin(a) * tr * 1.8], [tx + Math.cos(a) * tr * 2.8, -0.1, tz + Math.sin(a) * tr * 2.8]], tr * 0.22, bark, { n: 8, seg: 8 }); }   // buttress roots
  const rnd = L.rng(41), trunks = [];
  for (let k = 0; k < 120; k++) { const x = (rnd() - 0.5) * 120, z = 4 + rnd() * 100; if (Math.hypot(x - mx, z - mz) < 6 || Math.hypot(x - tx, z - tz) < 3 || (Math.abs(x) < 4 && z < 10)) continue; trunks.push([x, z, 0.18 + rnd() * 0.35, 14 + rnd() * 10]); }
  for (const [x, z, r, h] of trunks) L.cyl(x, fh(x, z) - 0.3, z, r, h, rnd() < 0.5 ? bark : bark2, { seg: 10, r2: r * 0.7 });
  // the canopy: dark leafy masses high overhead (they cast the dappled shade), and a green understorey
  const cl = []; for (let k = 0; k < 160; k++) cl.push([(rnd() - 0.5) * 120, 13 + rnd() * 8, rnd() * 110, 4 + rnd() * 4, rnd()]);
  canopy(L, THREE, cl, { cast: true, l: 0.22 });
  const und = []; for (let k = 0; k < 140; k++) { const x = (rnd() - 0.5) * 100, z = 6 + rnd() * 90; if (Math.hypot(x - mx, z - mz) < 5 || (Math.abs(x) < 5 && z < 12)) continue; und.push([x, fh(x, z) - 0.4, z, 0.8 + rnd() * 1.4, rnd()]); }
  canopy(L, THREE, und, { l: 0.26 });
  const MD = await loadAll(L, ['fern_02', 'shrub_02', 'shrub_04', 'tree_stump_01', 'rock_07', 'boulder_01']);
  for (const [n, x, z, f, r] of F.props) L.place(MD[n], x, fh(x, z), z, { fit: f, ry: r });
  // fallen leaves drifting through the light shafts
  const leaves = []; for (let k = 0; k < 30; k++) leaves.push(L.puff(0, -99, 0, 0.12, 0xb89050, 0.9, { rot: rnd() * 6 }));
  // eggs in the front hole (shown when the hatching card plays)
  const egg = L.plain({ color: 0xf0ead8, roughness: 0.6 }); const eggs = [];
  for (let k = 0; k < 5; k++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), egg); e.scale.set(1, 1.6, 1); const [hx, hz] = F.holes[0]; e.position.set(mx + hx + (k - 2) * 0.09, mh(mx + hx, mz + hz) + 0.08 + (k % 2) * 0.03, -(mz + hz) + 0.05); e.castShadow = true; scene.add(e); eggs.push(e); }
  L.flush();
  const KDR = makeDragons(L, THREE, (x, z) => mh(x, z) + 0.01);
  return { scene, exposure: 1.05, update(t, shot) {
    KDR.update(shot && shot.kd, t);
    leaves.forEach((p, k) => { const u = ((t * 0.08 + k * 0.137) % 1); p.position.set(-6 + (k * 1.7) % 14 + Math.sin(t + k) * 0.6, 7 - 7 * u, -(3 + (k * 2.3) % 12)); p.material.rotation = t * 2 + k; });
  } };
}

/* ================================================================== 4. the ranger post at sunset */
let SIGN = null;
function signTex(L) {
  return SIGN || (SIGN = L.canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { g.fillStyle = `rgba(0,0,0,${0.12 + 0.06 * Math.sin(y)})`; g.fillRect(0, y, w, 4); }
    g.strokeStyle = '#e8d8b0'; g.lineWidth = 12; g.strokeRect(24, 24, w - 48, h - 48);
    g.fillStyle = '#f2e6c8'; g.textAlign = 'center'; g.font = 'bold 64px Arial'; g.fillText('TAMAN NASIONAL', w / 2, 150); g.font = '900 118px Arial Black, Arial'; g.fillText('KOMODO', w / 2, 290);
    g.font = 'bold 50px Arial'; g.fillText('KOMODO NATIONAL PARK', w / 2, 380);
    g.save(); g.translate(w / 2, 440); g.fillStyle = '#e8c050'; g.beginPath(); g.ellipse(0, 0, 120, 18, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }));
}
function hut(L, M, x, z, yaw, o = {}) {   // a raised timber hut: posts, a plank floor 1.8 m up, walls with windows, a hipped tin roof, stairs
  const W = o.W || 6, D = o.D || 5, FH = 1.8, g = (x0, x1, y0, y1, z0, z1, m) => L.box(x + x0, x + x1, y0, y1, z + z0, z + z1, m);
  for (const px of [-W / 2 + 0.2, 0, W / 2 - 0.2]) for (const pz of [-D / 2 + 0.2, D / 2 - 0.2]) g(px - 0.12, px + 0.12, 0, FH, pz - 0.12, pz + 0.12, M.post);
  g(-W / 2 - 0.6, W / 2 + 0.2, FH, FH + 0.15, -D / 2 - 1.2, D / 2, M.plank);   // floor with a front veranda
  g(-W / 2, -W / 2 + 0.1, FH, FH + 2.4, -D / 2, D / 2, M.wall); g(W / 2 - 0.1, W / 2, FH, FH + 2.4, -D / 2, D / 2, M.wall); g(-W / 2, W / 2, FH, FH + 2.4, D / 2 - 0.1, D / 2, M.wall);
  g(-W / 2, -1.2, FH, FH + 2.4, -D / 2, -D / 2 + 0.1, M.wall); g(-0.2, W / 2, FH, FH + 2.4, -D / 2, -D / 2 + 0.1, M.wall); g(-1.2, -0.2, FH + 2.0, FH + 2.4, -D / 2, -D / 2 + 0.1, M.wall);
  g(0.6, 1.8, FH + 1.0, FH + 1.8, -D / 2 - 0.02, -D / 2 + 0.12, M.glow);
  for (const px of [-W / 2 - 0.5, W / 2 + 0.1]) g(px, px + 0.1, FH, FH + 1.0, -D / 2 - 1.15, -D / 2 - 1.05, M.post);
  g(-W / 2 - 0.5, W / 2 + 0.2, FH + 0.95, FH + 1.05, -D / 2 - 1.15, -D / 2 - 1.05, M.post);
  for (let k = 0; k < 6; k++) g(-W / 2 - 2.0 + k * 0.0, -W / 2 - 0.9, FH - k * 0.3 - 0.1, FH - k * 0.3, -D / 2 - 0.8 - k * 0.32, -D / 2 - 0.5 - k * 0.32, M.plank);
  for (const s of [-1, 1]) { const geo = new L.THREE.BoxGeometry(W + 1.6, 0.08, D / 2 + 1.6); geo.rotateX(s * 0.42); geo.translate(x, FH + 3.1, z + s * (D / 4 + 0.35)); L.geo(geo, M.roof); }
  L.box(x - W / 2 - 0.8, x + W / 2 + 0.8, FH + 3.45, FH + 3.6, z - 0.15, z + 0.15, M.post);
}
async function rangerPost(L, THREE) {
  const scene = L.scene, R = EP.rp;
  await L.sky('qwantani_sunset_puresky', { bgI: 0.95, envI: 0.8, rot: 200 });
  scene.fog = new THREE.Fog(0xd8a888, 200, 5000);
  L.sun([0.35, 0.18, 1], 2.6, 0xffa860, { r: 30, cz: 8, map: 4096 });
  scene.add(new THREE.HemisphereLight(0xffc8a0, 0x4a3a2a, 0.55));
  const rh = (x, z) => 0.05 * nzF(x * 4, z * 4) - sm((z - 34) / 14) * 2.2 + sm((Math.abs(x) - 40) / 60) * 20 * (1 - sm((z - 60) / 60));
  const gh = (x, z) => z < 70 ? rh(x, z) : -3 + sm((z - 500) / 300) * (160 + 80 * ridged(x * 0.06, z * 0.06)) + sm((Math.abs(x) - 600) / 600) * 120;
  vterrain(L, THREE, { x0: -4000, x1: 4000, z0: 60, z1: 5000, nx: 140, nzz: 100, cx: 0, cz: 60, warp: 1.5, warpZ: 1.5, h: gh, col: (x, z, y, ny, c) => y < 0.5 ? mix3(c, COL.sand, COL.reef, clamp(-y / 3)) : mix3(c, COL.gold, COL.olive, clamp(nzF(x, z) * 0.5 + 0.5 - (ny < 0.8 ? 0.4 : 0))), tile: 8 });
  const ground = L.mat('Ground079S', { tile: 2.4, tint: '#c8a07a' });
  L.terrain(-70, 70, -20, 72, 140, 92, rh, ground);
  const water = sea(L, THREE, -0.9, { size: 9000, color: 0x3a5a7a, rip: 8, alpha: 0.82, cz: 2000 });
  const M = { post: L.mat('Wood049', { tile: 1, tint: '#6a4a30' }), plank: L.mat('Planks037A', { tile: 1.3, tint: '#9a7a58' }), wall: L.mat('WoodSiding008', { tile: 1.5, tint: '#c8a882' }),
    roof: L.mat('CorrugatedSteel007A', { tile: 1.2, tint: '#a0402e', rough: 0.55 }), glow: L.plain({ color: 0xffd8a0, emissive: 0xffb860, emissiveIntensity: 1.6 }) };
  M.roof.side = THREE.DoubleSide;
  for (const [x, z, yaw] of R.huts) hut(L, M, x, z, yaw);
  // the boardwalk to the jetty, the jetty into the bay
  for (let z = 6; z < 34; z += 0.5) L.box(R.walkX - 1, R.walkX + 1, 0.4 + rh(R.walkX, z), 0.46 + rh(R.walkX, z), z, z + 0.42, M.plank);
  for (let z = 6; z < 34; z += 3) for (const s of [-1, 1]) L.cyl(R.walkX + s, -0.5, z, 0.08, 1.4 + rh(R.walkX, z), M.post, { seg: 8 });
  L.box(R.walkX - 1.4, R.walkX + 1.4, -0.3, -0.22, 34, 70, M.plank); for (let z = 35; z < 70; z += 3) for (const s of [-1.3, 1.3]) L.cyl(R.walkX + s, -4, z, 0.1, 3.9, M.post, { seg: 8 });
  // the park sign on two posts
  const [sx, sz] = R.sign; L.cyl(sx - 1.3, 0, sz, 0.12, 2.6, M.post, { seg: 10 }); L.cyl(sx + 1.3, 0, sz, 0.12, 2.6, M.post, { seg: 10 });
  const sg = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 0.12), [M.post, M.post, M.post, M.post, new THREE.MeshStandardMaterial({ map: signTex(L), roughness: 0.8 }), M.post]); sg.position.set(sx, 1.85, -sz); sg.rotation.y = -R.signYaw * DEG; sg.castShadow = true; scene.add(sg);
  const pm = palmMats(L, THREE);
  for (const [x, z, h, sd] of R.palms) lontar(L, THREE, x, rh(x, z) - 0.2, z, h, sd, pm);
  const rnd = L.rng(51), tufts = [];
  for (let k = 0; k < 9000; k++) { const x = (rnd() - 0.5) * 100, z = -6 + rnd() * 34; if (Math.abs(x - R.walkX) < 1.6 || (Math.abs(x) < 4 && z < 6)) continue; if (R.huts.some(([hx, hz]) => Math.abs(x - hx) < 4.2 && Math.abs(z - hz) < 4)) continue; tufts.push([x, rh(x, z), z, 0.35 + rnd() * 0.45, rnd() * 6, rnd()]); }
  grass(L, THREE, tufts, { color: 0xffe0c0 });
  const MD = await loadAll(L, ['wooden_bucket_01', 'wooden_crate_01', 'rock_07', 'boulder_01', 'shrub_02']);
  for (const [n, x, z, f, r] of R.props) L.place(MD[n], x, rh(x, z), z, { fit: f, ry: r });
  const boats = [boat(L, THREE, R.walkX + 5, -0.9, 66, 80, 0.9, 0x2a6ab8), boat(L, THREE, -60, -0.9, 260, 120, 1.4)];
  L.flush();
  const KDR = makeDragons(L, THREE, (x, z) => rh(x, z) + 0.01);
  return { scene, exposure: 1.05, update(t, shot) { KDR.update(shot && shot.kd, t); water.tick(t); boats.forEach((b, k) => { b.position.y = -0.9 + 0.08 * Math.sin(t * 1.3 + k); b.rotation.z = 0.02 * Math.sin(t * 1.1 + k); }); } };
}

export default [
  (L, T) => viewpoint(L, T),
  (L, T) => mapSet(L, T),
  (L, T) => savanna(L, T),
  (L, T) => forest(L, T),
  (L, T) => rangerPost(L, T)
];
