/* A realistic 3D Komodo dragon for the PBR sets: a lofted body that bends every frame (lateral S-undulation of a lizard walk),
 * sprawling legs with clawed feet, a hinged lower jaw, glossy eyes and a forked yellow tongue. Beaded skin is painted on a canvas
 * (colour + bump). Shots describe dragons per frame in shot.kd: [{x, y, z, len, facing, yaw, ph, w, tongue, jaw, look, lunge, baby,
 * seed, free, F, Up}] in metres (z forward). Ground mode follows the set's ground(x, z); free mode (climbing) uses F and Up as given.
 */
export const KDS = 1.25;   // on-screen length = len * KDS metres
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const lerp = (a, b, u) => a + (b - a) * u;
// body profile: s (0 snout .. 1 tail tip), half-width, half-height, centre height (units of body length)
const PROF = [[0, .002, .002, .065], [.003, .015, .012, .065], [.012, .023, .018, .065], [.035, .029, .022, .066], [.07, .038, .029, .069], [.1, .043, .034, .071], [.125, .044, .038, .072],
  [.17, .05, .047, .075], [.23, .066, .056, .078], [.31, .08, .062, .078], [.39, .081, .06, .077], [.46, .07, .055, .074], [.53, .053, .046, .064],
  [.61, .04, .036, .048], [.71, .028, .026, .032], [.84, .016, .015, .019], [.995, .004, .004, .005], [1, .0005, .0005, .004]];
const gauss = (x, w) => Math.exp(-(x / w) * (x / w));
// cross-section detail: returns [lateral, vertical] offsets for angle a at s (unit body lengths), given base half sizes
function section(s, a, hw, hh, breath) {
  const ca = Math.cos(a), sa = Math.sin(a), top = sa >= 0;
  const head = s < 0.125, trunk = clamp((s - 0.2) / 0.05) * clamp((0.56 - s) / 0.06);
  let x = hw * Math.sign(ca) * Math.pow(Math.abs(ca), head ? 0.7 : 0.85);
  let y = top ? hh * Math.pow(sa, head ? 0.55 : 0.9) : -hh * 0.82 * Math.pow(-sa, 0.6);
  // shoulders and hips bulge over the legs; the belly sags a little at the sides; breathing
  x *= 1 + 0.13 * gauss(s - 0.245, 0.035) * Math.abs(ca) + 0.15 * gauss(s - 0.475, 0.035) * Math.abs(ca) + trunk * (0.1 * Math.max(0, -sa) * Math.abs(ca) + breath);
  // the long lateral skin fold along the flank, and a low dorsal ridge
  x += Math.sign(ca) * hw * 0.06 * trunk * gauss(Math.abs(Math.atan2(sa, Math.abs(ca))) - 0.3, 0.12) * (sa < 0 ? 1 : 0);
  y += hh * 0.07 * gauss(a - Math.PI / 2, 0.22) * clamp((s - 0.14) / 0.05) * clamp((0.8 - s) / 0.2);
  // gular folds: loose rings of skin under the neck
  if (s > 0.11 && s < 0.23 && !top) { const fold = Math.pow(Math.abs(Math.sin((s - 0.11) * Math.PI * 28)), 3); x *= 1 + 0.04 * fold; y *= 1 + 0.08 * fold; }
  // head: heavy jowls behind the mouth, brow ridges over the eyes, a flat crown
  if (s < 0.13) { x *= 1 + 0.14 * gauss(s - 0.105, 0.02) * (top ? 0.3 : 1);
    y += hh * 0.16 * gauss(s - 0.066, 0.012) * gauss(Math.abs(a - Math.PI / 2) - 0.75, 0.22) * (top ? 1 : 0); }
  return [x, y];
}
function prof(s) {
  for (let i = 1; i < PROF.length; i++) if (s <= PROF[i][0]) { const a = PROF[i - 1], b = PROF[i], u = (s - a[0]) / (b[0] - a[0]), v = u * u * (3 - 2 * u);
    return [lerp(a[1], b[1], v), lerp(a[2], b[2], v), lerp(a[3], b[3], v)]; }
  return PROF[PROF.length - 1].slice(1);
}
const HINGE = 0.112, NR = 120, M = 20;   // rings, segments per half ring

function skin(L, THREE, baby) {
  const W = 2048, H = 1024, rnd = L.rng(baby ? 77 : 41), cells = [];
  for (let j = 0, y = 0; y < H + 8; j++, y += 6.2) for (let x = (j % 2) * 2.6; x < W + 8; x += 5.2) cells.push([x + (rnd() - 0.5) * 1.4, y + (rnd() - 0.5) * 1.6, rnd(), rnd()]);
  // texture space: x = (1 - s) * W (tail at 0, snout at W); y = angle / 2pi * H (0 right side, .25 spine, .5 left side, .75 belly)
  const sx = s => (1 - s) * W, foldV = [0.548, 0.952];
  const band = (x, y) => baby ? (Math.sin(x / W * Math.PI * 2 * 18) > 0.3 ? 1 : 0) * (Math.abs(y / H - 0.75) > 0.15 ? 1 : 0) : 0;
  const fold = (g, wid, a) => {   // skin creases: gular rings under the neck, the flank fold, wrinkles at the leg roots
    g.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const x = sx(0.11 + k * (0.12 / 9) + 0.006); g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = wid; g.beginPath();
      for (let y = H * 0.5; y <= H; y += 8) g.lineTo(x + 3 * Math.sin(y * 0.05 + k), y); g.stroke(); }
    for (const v of foldV) { g.lineWidth = wid * 1.3; g.beginPath(); for (let s = 0.2; s < 0.56; s += 0.004) g.lineTo(sx(s), v * H + 5 * Math.sin(s * 90)); g.stroke(); }
    const rr = L.rng(5); for (const s0 of [0.245, 0.475]) for (const v of [0.1, 0.4, 0.6, 0.9]) for (let k = 0; k < 7; k++) { const cx = sx(s0) + (rr() - 0.5) * 60, cy = v * H + (rr() - 0.5) * 50, a0 = rr() * 6.3;
      g.lineWidth = wid * 0.6; g.strokeStyle = `rgba(0,0,0,${a * 0.6})`; g.beginPath(); g.arc(cx, cy, 14 + rr() * 24, a0, a0 + 0.6 + rr() * 0.8); g.stroke(); }
  };
  const col = L.canvasTex(W, H, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    const C = baby ? ['#6e6a40', '#33381c', '#454826', '#a89a62', '#d8c894', '#a89a62', '#6e6a40'] : ['#6a5f4f', '#4b443a', '#5a5145', '#706452', '#8a7c63', '#706452', '#6a5f4f'];
    [0, .25, .38, .55, .75, .92, 1].forEach((p, i) => gr.addColorStop(p, C[i])); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // head greyer and paler, a yellow-brown cast on the neck, the tail darker toward the tip
    const hg = g.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, 'rgba(25,20,14,.4)'); hg.addColorStop(0.25, 'rgba(0,0,0,0)'); hg.addColorStop(0.8, baby ? 'rgba(0,0,0,0)' : 'rgba(150,120,60,.12)'); hg.addColorStop(0.89, baby ? 'rgba(200,170,80,.25)' : 'rgba(150,140,125,.28)'); hg.addColorStop(1, baby ? 'rgba(210,180,90,.3)' : 'rgba(160,150,135,.35)');
    g.fillStyle = hg; g.fillRect(0, 0, W, H);
    // mottling, speckle clusters
    for (let k = 0; k < 1600; k++) { const x = rnd() * W, y = rnd() * H, r = 4 + rnd() * 30; g.fillStyle = baby ? `rgba(${rnd() < 0.5 ? '18,18,8' : '210,150,40'},${0.12 + rnd() * 0.15})` : `rgba(${rnd() < 0.55 ? '28,22,16' : rnd() < 0.5 ? '140,120,90' : '120,95,55'},${0.05 + rnd() * 0.09})`; g.beginPath(); g.ellipse(x, y, r * 1.5, r, rnd() * 3, 0, 7); g.fill(); }
    // dry dust on the lower flanks and belly
    for (let k = 0; k < 700; k++) { const x = rnd() * W, v = 0.75 + (rnd() - 0.5) * 0.42, r = 10 + rnd() * 40; g.fillStyle = `rgba(190,165,125,${0.05 + rnd() * 0.07})`; g.beginPath(); g.ellipse(x, v * H, r * 2, r * 0.6, 0, 0, 7); g.fill(); }
    // bead scales: dark gaps, each bead slightly different, a few pale beads
    g.fillStyle = 'rgba(16,12,9,.26)'; g.fillRect(0, 0, W, H);
    const img = g.getImageData(0, 0, W, H).data;
    for (const [x, y, a, b] of cells) { const xi = clamp(Math.round(x), 0, W - 1), yi = clamp(Math.round(y), 0, H - 1), o = (yi * W + xi) * 4, f = 1.22 + (a - 0.5) * 0.3;
      let r = img[o] * f, gg = img[o + 1] * f, bb = img[o + 2] * f;
      if (band(x, y)) { r = r * 0.35 + 160; gg = gg * 0.35 + 125; bb = bb * 0.35 + 30; if (b < 0.14) { r = 28; gg = 24; bb = 12; } }
      else if (b < 0.035) { r *= 1.3; gg *= 1.22; bb *= 1.05; } else if (b > 0.97) { r *= 0.6; gg *= 0.6; bb *= 0.6; }
      g.fillStyle = `rgb(${r | 0},${gg | 0},${bb | 0})`; g.beginPath(); g.ellipse(x, y, 2.3, 2.7, 0, 0, 7); g.fill(); }
    fold(g, 3, 0.4);
  });
  const bump = L.canvasTex(W, H, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (const [x, y, a] of cells) { const rg = g.createRadialGradient(x - 0.5, y - 0.6, 0, x, y, 2.8); const c = 180 + (a * 75 | 0); rg.addColorStop(0, `rgb(${c},${c},${c})`); rg.addColorStop(0.75, '#777'); rg.addColorStop(1, '#000'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 2.5, 2.9, 0, 0, 7); g.fill(); }
    fold(g, 4, 0.85);
  }, false);
  for (const t of [col, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; }
  const mk = (rx, ry) => {
    const c = rx === 1 && ry === 1 ? col : col.clone(), b = rx === 1 && ry === 1 ? bump : bump.clone(); c.repeat.set(rx, ry); b.repeat.set(rx, ry); c.needsUpdate = b.needsUpdate = true;
    const m = new THREE.MeshStandardMaterial({ map: c, bumpMap: b, bumpScale: 1.6, roughness: 0.7, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.8 });
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.34, 0.08, 0.08);'); };
    return m;
  };
  const limb = mk(0.06, 0.35); limb.side = THREE.FrontSide; limb.onBeforeCompile = () => {}; limb.customProgramCacheKey = () => 'limb';
  return { body: mk(1, 1), limb };
}

export function makeDragons(L, THREE, ground, n = 3) {
  const mats = { adult: skin(L, THREE, false), baby: skin(L, THREE, true) };
  const claw = new THREE.MeshStandardMaterial({ color: 0x2a2418, roughness: 0.45 }), eyeM = new THREE.MeshStandardMaterial({ color: 0x0c0806, roughness: 0.08, metalness: 0 });
  const tongueM = new THREE.MeshStandardMaterial({ color: 0xe8b830, roughness: 0.35 }), toothM = new THREE.MeshStandardMaterial({ color: 0xeee6d0, roughness: 0.4 });
  const lathe = pts => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 16);
  const upG = lathe([[0.001, -0.08], [0.85, 0], [1.12, 0.2], [1.08, 0.5], [0.86, 0.82], [0.78, 1.0], [0.001, 1.08]]);
  const loG = lathe([[0.001, -0.06], [0.95, 0], [1.05, 0.22], [0.85, 0.65], [0.66, 1.0], [0.001, 1.04]]);
  const toeG = lathe([[0.001, -0.1], [1, 0], [0.95, 0.35], [0.75, 0.7], [0.6, 1.0], [0.001, 1.05]]);
  const clawG = new THREE.ConeGeometry(1, 1, 8).translate(0, 0.5, 0);
  const lidG = new THREE.TorusGeometry(1, 0.28, 8, 20);
  const cylG = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, 0.5, 0), sphG = new THREE.SphereGeometry(1, 14, 10), coneG = new THREE.ConeGeometry(1, 1, 8).translate(0, 0.5, 0);
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
  const seg = (mesh, a, b, r0, r1) => { const d = b.clone().sub(a), l = d.length() || 1e-4; mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(up, d.divideScalar(l)); mesh.scale.set(r0, l, r0); mesh.userData.r1 = r1; };
  const pool = [];
  function rig() {
    const g = new THREE.Group(), geo = new THREE.BufferGeometry(), per = 2 * (M + 1), nv = NR * per;
    const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = [];
    for (let i = 0; i < NR; i++) for (let h = 0; h < 2; h++) for (let j = 0; j <= M; j++) { const k = i * per + h * (M + 1) + j; uv[k * 2] = 1 - i / (NR - 1); uv[k * 2 + 1] = (h * M + j) / (2 * M); }
    for (let i = 0; i < NR - 1; i++) for (let h = 0; h < 2; h++) for (let j = 0; j < M; j++) { const a = i * per + h * (M + 1) + j, b = a + 1, c = a + per, d = c + 1; idx.push(a, b, c, b, d, c); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const body = new THREE.Mesh(geo, mats.adult.body); body.castShadow = body.receiveShadow = true; body.frustumCulled = false; g.add(body);
    const legs = [0, 1, 2, 3].map(() => { const o = { up: new THREE.Mesh(upG, mats.adult.limb), lo: new THREE.Mesh(loG, mats.adult.limb), j2: new THREE.Mesh(sphG, mats.adult.limb),
      foot: new THREE.Mesh(sphG, mats.adult.limb), toes: [0, 1, 2, 3, 4].map(() => new THREE.Mesh(toeG, mats.adult.limb)), claws: [0, 1, 2, 3, 4].map(() => new THREE.Mesh(clawG, claw)) };
      for (const m of [o.up, o.lo, o.j2, o.foot, ...o.toes, ...o.claws]) { m.castShadow = m.receiveShadow = true; g.add(m); } return o; });
    const lids = [0, 1].map(() => { const m = new THREE.Mesh(lidG, mats.adult.limb); m.castShadow = true; g.add(m); return m; });
    const nost = [0, 1].map(() => { const m = new THREE.Mesh(sphG, eyeM); g.add(m); return m; });
    const eyes = [0, 1].map(() => { const m = new THREE.Mesh(sphG, eyeM); g.add(m); return m; });
    const tongue = [0, 1, 2].map(() => { const m = new THREE.Mesh(cylG, tongueM); m.castShadow = true; g.add(m); return m; });
    const teeth = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(coneG, toothM); g.add(m); return m; });
    L.scene.add(g);
    return { g, geo, pos, body, legs, eyes, lids, nost, tongue, teeth, per };
  }
  for (let i = 0; i < n; i++) pool.push(rig());
  // three coords from metres (z forward)
  const T3 = (x, y, z) => V(x, y, -z);

  function pose(R, d) {
    const Lm = d.len * KDS, t = d.t || 0, ph = d.ph || 0, w = d.w ?? 0, lg = d.lunge || 0, look = d.look || 0, seed = d.seed || 0, baby = !!d.baby;
    const M8 = baby ? mats.baby : mats.adult; R.body.material = M8.body; R.legs.forEach(l => { for (const m of [l.up, l.lo, l.j2, l.foot, ...l.toes]) m.material = M8.limb; }); R.lids.forEach(m => m.material = M8.limb);
    // frame: forward F, up U, lateral B (three coords)
    let F, U;
    if (d.free) { F = T3(...d.F).normalize(); U = T3(...d.Up).normalize(); }
    else { const yaw = d.yaw != null ? d.yaw * Math.PI / 180 : (d.facing || 1) > 0 ? 0 : Math.PI; F = T3(Math.cos(yaw), 0, Math.sin(yaw)).normalize(); U = V(0, 1, 0); }
    const B = F.clone().cross(U).normalize();
    const O = d.free ? T3(d.x, d.y, d.z) : T3(d.x, ground(d.x, d.z), d.z);
    const W2 = (f, u, l) => O.clone().addScaledVector(F, f * Lm).addScaledVector(U, u * Lm).addScaledVector(B, l * Lm);
    const gAt = (p) => d.free ? 0 : (ground(p.x, -p.z) - O.y) / Lm;   // ground under a world point, in body units relative to O
    // spine
    const sway = Math.sin(t * 1.3 + seed) * 0.5 + Math.sin(t * 0.7 + seed * 2) * 0.5;
    const spine = [];
    for (let i = 0; i < NR; i++) {
      const s = i / (NR - 1), [hw, hh, c] = prof(s);
      let f = 0.36 - s + lg * 0.05 * clamp((0.3 - s) / 0.3);
      const env = s < 0.2 ? 0.25 : s < 0.5 ? 0.6 : 1 + (s - 0.5) * 1.6;
      let l = w * 0.028 * Math.sin(Math.PI * 2 * s * 0.85 - ph) * env + (1 - w * 0.6) * 0.05 * sway * Math.pow(clamp((s - 0.45) / 0.55), 2)
        + (1 - w * 0.7) * 0.03 * Math.sin(t * 0.8 + seed * 3) * Math.pow(clamp((0.2 - s) / 0.2), 1.5);
      let u = c * (1 - 0.28 * lg * clamp((0.62 - s) / 0.4)) + look * 0.35 * Math.pow(clamp((0.22 - s) / 0.22), 1.3) * 0.22 + w * 0.004 * Math.abs(Math.sin(ph));
      const p0 = W2(f, 0, l); const gl = gAt(p0); const tailOnGround = s > 0.5 ? clamp((s - 0.5) / 0.3) : 0;
      u += gl * (1 - 0.0) ; u = Math.max(u, gl + hh * 0.95 * tailOnGround + (1 - tailOnGround) * 0);
      spine.push({ s, hw, hh, f, u, l });
    }
    // rings
    const breath = 0.02 * Math.sin(t * 1.7 + seed);
    const P = R.pos, jawA = clamp(d.jaw || 0) * 0.42, hingeI = spine.findIndex(q => q.s >= HINGE), hq = spine[hingeI];
    for (let i = 0; i < NR; i++) {
      const q = spine[i], qa = spine[Math.max(0, i - 1)], qb = spine[Math.min(NR - 1, i + 1)];
      // local tangent in (f, l) plane for the ring orientation
      const tf = qa.f - qb.f, tl = qa.l - qb.l, tn = Math.hypot(tf, tl) || 1, lf = -tl / tn, ll = tf / tn;   // lateral direction rotated with the bend
      const dew = q.s > 0.12 && q.s < 0.24 ? 1 + 0.25 * Math.sin((q.s - 0.12) / 0.12 * Math.PI) : 1;
      for (let h = 0; h < 2; h++) for (let j = 0; j <= M; j++) {
        const a = (h * M + j) / (2 * M) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        let [rx, ry] = section(q.s, a, q.hw, q.hh, breath); if (sa < 0) ry *= dew;
        let f = q.f + lf * rx, l = q.l + ll * rx, u = q.u + ry + (sa < 0 && q.s < HINGE ? -q.hh * 0.05 : 0);
        if (h === 1 && i <= hingeI && jawA > 0) {   // the lower jaw swings down about the hinge
          const df = f - hq.f, du = u - (hq.u - hq.hh * 0.2), cs = Math.cos(jawA), sn = Math.sin(jawA);
          f = hq.f + df * cs + du * sn; u = hq.u - hq.hh * 0.2 - df * sn + du * cs;
        }
        const p = W2(f, u, l), k = (i * R.per + h * (M + 1) + j) * 3; P[k] = p.x; P[k + 1] = p.y; P[k + 2] = p.z;
      }
    }
    R.geo.attributes.position.needsUpdate = true; R.geo.computeVertexNormals();
    { const N = R.geo.attributes.normal.array, M1 = M + 1;   // weld the side seams (split only for the open jaw)
      for (let i = 0; i < NR; i++) { if (i <= hingeI && jawA > 0.01) continue; for (const [a, b] of [[0, 2 * M1 - 1], [M, M1]]) { const ka = (i * R.per + a) * 3, kb = (i * R.per + b) * 3;
        for (let c = 0; c < 3; c++) { const v = (N[ka + c] + N[kb + c]) / 2; N[ka + c] = N[kb + c] = v; } } }
      R.geo.attributes.normal.needsUpdate = true; }
    R.geo.computeBoundingSphere();
    // legs: diagonal pairs, sprawling elbows, muscular limbs, five splayed toes with curved claws
    const at = s => spine[Math.round(clamp(s) * (NR - 1))];
    const segL = (mesh, a, b, r) => { const d = b.clone().sub(a), l = d.length() || 1e-4; mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(up, d.divideScalar(l)); mesh.scale.set(r, l, r); };
    [[0.245, 1, 0], [0.245, -1, Math.PI], [0.475, 1, Math.PI], [0.475, -1, 0]].forEach(([sr, side, off], k) => {
      const Lg = R.legs[k], q = at(sr), front = sr < 0.3, p = ph + off;
      const root = W2(q.f, q.u - q.hh * 0.3, q.l + side * q.hw * 0.72);
      const stride = 0.065 * w * Math.sin(p), lift = Math.max(0, Math.cos(p)) * 0.035 * w;
      const fp0 = W2(q.f + (front ? 0.035 : -0.01) + stride + lg * (front ? 0.05 : -0.02), 0, q.l * 0.6 + side * (q.hw + 0.085));
      const foot = fp0.clone().addScaledVector(U, (gAt(fp0) + lift + 0.012) * Lm);
      const elbow = root.clone().lerp(foot, 0.42).addScaledVector(B, side * 0.05 * Lm).addScaledVector(F, (front ? -0.02 : 0.022) * Lm).addScaledVector(U, 0.022 * Lm);
      const r0 = (front ? 0.027 : 0.033) * Lm, r1 = (front ? 0.019 : 0.021) * Lm;
      segL(Lg.up, root, elbow, r0); segL(Lg.lo, elbow, foot, r1);
      Lg.j2.position.copy(elbow); Lg.j2.scale.setScalar(r1 * 1.02);
      const fd = F.clone().multiplyScalar(front ? 1 : 0.9).addScaledVector(B, side * (front ? 0.3 : 0.5)).normalize();
      Lg.foot.position.copy(foot).addScaledVector(fd, 0.008 * Lm).addScaledVector(U, -0.004 * Lm); Lg.foot.scale.set(0.022 * Lm, 0.009 * Lm, 0.022 * Lm);
      Lg.foot.quaternion.setFromUnitVectors(V(1, 0, 0), fd);
      const spread = [-0.95, -0.45, 0, 0.42, 0.9], tl = [0.55, 0.85, 1, 0.92, 0.62];
      Lg.toes.forEach((m, c) => { const dir = fd.clone().applyAxisAngle(U, spread[c] * side * -1).normalize(), base = foot.clone().addScaledVector(dir, 0.01 * Lm).addScaledVector(U, -0.004 * Lm);
        const tip = base.clone().addScaledVector(dir, 0.032 * tl[c] * Lm).addScaledVector(U, -0.005 * Lm);
        segL(m, base, tip, 0.0062 * Lm);
        const cl = Lg.claws[c]; cl.position.copy(tip); cl.quaternion.setFromUnitVectors(up, dir.clone().addScaledVector(U, -0.45).normalize()); cl.scale.set(0.0034 * Lm, 0.019 * Lm, 0.0034 * Lm); });
    });
    // eyes
    const qe = at(0.064), qn = at(0.012);
    R.eyes.forEach((m, k) => { const sd = k ? 1 : -1, c = W2(qe.f, qe.u + qe.hh * 0.42, qe.l + sd * qe.hw * 0.83), r = 0.0078 * Lm * (baby ? 1.3 : 1);
      m.position.copy(c); m.scale.setScalar(r);
      const lid = R.lids[k]; lid.position.copy(c); lid.scale.setScalar(r * 1.02); lid.quaternion.setFromUnitVectors(V(0, 0, 1), B.clone().multiplyScalar(sd).addScaledVector(U, 0.35).normalize()); });
    R.nost.forEach((m, k) => { const sd = k ? 1 : -1; m.position.copy(W2(qn.f - 0.002, qn.u + qn.hh * 0.45, qn.l + sd * qn.hw * 0.55)); m.scale.set(0.0035 * Lm, 0.0022 * Lm, 0.0035 * Lm); });
    // teeth: only when the mouth is open
    R.teeth.forEach((m, k) => { if (jawA < 0.05) { m.visible = false; return; } m.visible = true; const sd = k % 2 ? 1 : -1, s = 0.012 + (k >> 1) * 0.013, q = at(s);
      m.position.copy(W2(q.f, q.u - q.hh * 0.02, q.l + sd * q.hw * 0.86)); m.quaternion.setFromUnitVectors(up, U.clone().negate()); m.scale.set(0.0028 * Lm, 0.009 * Lm, 0.0028 * Lm); });
    // forked tongue
    const tg = clamp(d.tongue || 0), q0 = spine[0];
    if (tg < 0.03) R.tongue.forEach(m => m.visible = false);
    else { const wv = 0.006 * Math.sin(t * 40), a = W2(q0.f - 0.006, q0.u - q0.hh * 0.6, q0.l), b = W2(q0.f + 0.075 * tg, q0.u - 0.004 + wv, q0.l);
      R.tongue.forEach(m => m.visible = true); seg(R.tongue[0], a, b, 0.0042 * Lm, 0.004 * Lm);
      [-1, 1].forEach((sd, k) => { const c = W2(q0.f + 0.075 * tg + 0.026 * tg, q0.u - 0.004 + wv + sd * 0.004, q0.l + sd * 0.012 * tg); seg(R.tongue[k + 1], b, c, 0.0034 * Lm, 0.002 * Lm); }); }
    R.g.visible = true;
  }
  return {
    update(list = [], t = 0) { pool.forEach((R, i) => { if (list[i]) pose(R, { t, ...list[i] }); else R.g.visible = false; }); }
  };
}
