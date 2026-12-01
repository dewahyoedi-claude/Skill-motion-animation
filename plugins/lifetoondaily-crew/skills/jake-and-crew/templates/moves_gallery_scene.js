/* Moves gallery: every human move on one 9:16 sheet, so you can check poses, ground contact and limb
 * placement before writing a story. Preview only (it is a QA sheet, not an episode).
 *   node ../scripts/render.js moves_gallery_scene.js --preview 0.4,0.9,1.3 --outdir preview/gallery
 */
const R = window.ToonRig, M = R.MOVES;
window.DURATION = 4;
const W = 1080, H = 1920;
const f = n => Math.round(n * 10) / 10;

// name, who, move(lt), outfit
const CELLS = [
  ['sit on floor', 'emma', lt => M.sitFloorCross(lt), 'emma_casual'],
  ['lie on stomach', 'kwame', lt => M.lieProne(lt), 'kwame_casual'],
  ['push-up', 'jake', lt => M.pushUp(lt, 1.3), 'jake_casual'],
  ['squat', 'budi', lt => M.squat(lt, 1.6), 'budi_casual'],
  ['front kick', 'jake', lt => M.kick(lt % 1.4, 1.0), 'jake_explorer'],
  ['jab', 'kwame', lt => M.punch(lt % 1.3, 0.8), 'kwame_casual'],
  ['high five', 'emma', lt => M.highFive(lt % 1.9, 1.1), 'emma_casual'],
  ['throw', 'budi', lt => M.throwBall(lt % 1.9, 1.1), 'budi_casual'],
  ['somersault', 'jake', lt => M.flip(lt % 1.9, 1.25), 'jake_casual'],
  ['spin (3D turn)', 'emma', lt => M.spinFront(lt, 1.2), 'emma_dress'],
  ['sit on chair', 'kwame', lt => M.sitChair(lt), 'kwame_formal'],
  ['walk', 'budi', lt => M.walk(lt), 'budi_casual']
];

function cell(i) {
  const col = i % 4, row = Math.floor(i / 4);
  return { cx: 135 + col * 270, floor: 330 + row * 440 };
}

window.frame = function (t) {
  let g = `<rect width="${W}" height="${H}" fill="#FBF4E4"/>`;
  CELLS.forEach(([name, who, mv, outfit], i) => {
    const c = cell(i);
    g += `<rect x="${c.cx - 128}" y="${c.floor - 360}" width="256" height="400" rx="16" fill="#F2E7CB" stroke="#B89F6E" stroke-width="3"/>`;
    g += `<path d="M${c.cx - 128},${c.floor} L${c.cx + 128},${c.floor}" stroke="#B89F6E" stroke-width="4"/>`;
    const dx = /prone|push|sit on floor/.test(name) ? -46 : 0; // long lying figures: shift into the card
    g += R.draw(who, { x: c.cx + dx, y: c.floor, scale: 0.62, facing: 1, pose: mv(t), outfit, expr: 'determined', blink: false, t });
    g += `<text x="${c.cx}" y="${c.floor + 44}" text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="700" font-size="22" fill="#2B2118">${name}</text>`;
  });
  document.getElementById('root').innerHTML = g;
};
