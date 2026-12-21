// The room itself: one dense, bright, full-bleed cabin frame. Everything the
// player can click is drawn here, and the tidewheel's tilt is applied to the
// whole room so opening a lock visibly turns the board.
import { TILTS, WATERLINE } from './data.js';
import { locksOpened, beamAligned, has } from './model.js';

export const W = 1280, H = 720;

export const HOTSPOTS = [
  { id: 'teapot',     x: 118, y: 392, w: 86,  h: 74,  label: 'Teapot on the stove' },
  { id: 'drawer',     x: 330, y: 470, w: 190, h: 66,  label: 'Desk drawer — LOCK 1' },
  { id: 'chart',      x: 408, y: 118, w: 132, h: 168, label: 'Tide chart (clue in plain sight)' },
  { id: 'gulls',      x: 252, y: 128, w: 140, h: 104, label: 'Gull painting' },
  { id: 'clock',      x: 566, y: 96,  w: 74,  h: 74,  label: 'Wall clock' },
  { id: 'safeHandle', x: 512, y: 486, w: 150, h: 140, label: 'Tide safe handle — LOCK 2' },
  { id: 'dial0',      x: 528, y: 512, w: 34,  h: 44,  label: 'Safe dial 1 (click to turn)' },
  { id: 'dial1',      x: 570, y: 512, w: 34,  h: 44,  label: 'Safe dial 2 (click to turn)' },
  { id: 'dial2',      x: 612, y: 512, w: 34,  h: 44,  label: 'Safe dial 3 (click to turn)' },
  { id: 'lampPanel',  x: 668, y: 150, w: 92,  h: 118, label: 'Lamp fuse panel' },
  { id: 'prismStand', x: 700, y: 418, w: 96,  h: 130, label: 'Prism stand (click to turn)' },
  { id: 'door',       x: 824, y: 150, w: 172, h: 492, label: 'Lamp door — LOCK 3' },
  { id: 'wheel',      x: 40,  y: 120, w: 120, h: 200, label: 'The tidewheel' },
  { id: 'rug',        x: 430, y: 600, w: 300, h: 56,  label: 'Slid rug' },
  { id: 'coat',       x: 762, y: 300, w: 56,  h: 130, label: "Maren's oilskin coat" },
  { id: 'keep_shell',   x: 596, y: 404, w: 40, h: 34, label: 'Spiral shell' },
  { id: 'keep_coin',    x: 700, y: 618, w: 36, h: 30, label: 'Tide coin' },
  { id: 'keep_photo',   x: 160, y: 250, w: 52, h: 44, label: 'Crew photograph' },
  { id: 'keep_marble',  x: 210, y: 560, w: 34, h: 30, label: 'Green marble' },
  { id: 'keep_stamp',   x: 482, y: 428, w: 40, h: 32, label: 'Harbour stamp' },
  { id: 'keep_feather', x: 788, y: 268, w: 34, h: 38, label: 'Gull feather' },
];

// Keypad keys on the door, drawn and clicked in place.
export const KEYS = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
  const label = ['1','2','3','4','5','6','7','8','9','C','0','✓'][r * 3 + c];
  KEYS.push({ id: 'key' + label, label, x: 884 + c * 36, y: 452 + r * 36, w: 30, h: 30 });
}

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
function txt(c, s, x, y, size, color, align = 'left', weight = '700') {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

export function drawRoom(c, g, t) {
  const opened = locksOpened(g);
  const tilt = TILTS[opened] * Math.PI / 180;
  c.save();
  c.translate(W / 2, H / 2); c.rotate(tilt); c.translate(-W / 2, -H / 2);
  drawWalls(c); drawPorthole(c, g, t); drawFurnishings(c, g, t);
  drawSafe(c, g); drawDoor(c, g, t); drawBeam(c, g, t);
  drawWren(c, g, t); drawCat(c, t);
  c.restore();
  if (opened > 0) { // tilt tag: the twist, labelled on the board it changed
    c.fillStyle = 'rgba(13,27,38,.85)'; rr(c, 12, 362, 296, 34, 8); c.fill();
    txt(c, `TIDEWHEEL ×${opened} · TILT ${TILTS[opened]}° · SEA RISING`,
      160, 380, 14, '#ffd98a', 'center');
  }
}

function drawWalls(c) {
  const wall = c.createLinearGradient(0, 0, 0, 720);
  wall.addColorStop(0, '#f3dfba'); wall.addColorStop(.62, '#e8c491'); wall.addColorStop(1, '#c98d54');
  c.fillStyle = wall; c.fillRect(-40, -40, W + 80, H + 80);
  c.strokeStyle = 'rgba(122,78,40,.35)'; c.lineWidth = 2;
  for (let x = -40; x < W + 40; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 560); c.stroke(); }
  // floor boards in perspective
  c.fillStyle = '#9a6636'; c.fillRect(-40, 556, W + 80, 204);
  c.strokeStyle = 'rgba(70,42,18,.5)';
  for (let i = -6; i < 16; i++) {
    c.beginPath(); c.moveTo(640 + i * 46, 556); c.lineTo(640 + i * 130, 760); c.stroke();
  }
  for (let y = 580; y < 760; y += 34) { c.beginPath(); c.moveTo(-40, y); c.lineTo(W + 40, y); c.stroke(); }
  // ceiling beams + string lights
  c.fillStyle = '#7a4e28';
  for (const x of [120, 470, 820, 1140]) c.fillRect(x, -20, 34, 96);
  c.fillRect(-40, 52, W + 80, 20);
  for (let i = 0; i < 22; i++) {
    const x = 30 + i * 58, y = 84 + Math.sin(i * 1.7) * 7;
    circ(c, x, y, 6); c.fillStyle = i % 3 ? '#ffd98a' : '#ff9d6b'; c.fill();
    c.strokeStyle = 'rgba(90,55,20,.6)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x - 29, y - 8); c.lineTo(x, y - 5); c.stroke();
  }
  // rug, slid sideways by years of turning
  c.save(); c.translate(580, 628); c.rotate(-0.03);
  c.fillStyle = '#a63d40'; rr(c, -170, -30, 340, 60, 10); c.fill();
  c.strokeStyle = '#e8c491'; c.lineWidth = 4; rr(c, -152, -18, 304, 36, 8); c.stroke();
  c.fillStyle = '#e8c491';
  for (let i = -4; i <= 4; i++) { circ(c, i * 34, 0, 5); c.fill(); }
  c.restore();
}

function drawPorthole(c, g, t) {
  const cx = 672, cy = 300, r = 128, opened = locksOpened(g);
  circ(c, cx, cy, r + 16); c.fillStyle = '#6e4a26'; c.fill();
  circ(c, cx, cy, r + 6); c.fillStyle = '#c9a227'; c.fill();
  c.save(); circ(c, cx, cy, r); c.clip();
  const sky = c.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#ffe3a3'); sky.addColorStop(.55, '#ffb877'); sky.addColorStop(1, '#ff8f6b');
  c.fillStyle = sky; c.fillRect(cx - r, cy - r, r * 2, r * 2);
  circ(c, cx + 44, cy - 42, 34); c.fillStyle = '#fff3c4'; c.fill(); // dawn sun
  // distant headland + lighthouse
  c.fillStyle = '#7d5a7a';
  c.beginPath(); c.moveTo(cx - r, cy + 30); c.lineTo(cx - 40, cy - 6);
  c.lineTo(cx + 30, cy + 26); c.lineTo(cx + r, cy + 40); c.lineTo(cx + r, cy + r);
  c.lineTo(cx - r, cy + r); c.closePath(); c.fill();
  c.fillStyle = '#f6ead2'; c.fillRect(cx - 58, cy - 52, 14, 48);
  c.fillStyle = '#a63d40'; c.fillRect(cx - 58, cy - 40, 14, 9); c.fillRect(cx - 58, cy - 22, 14, 9);
  // the sea, higher with every lock opened
  const seaY = cy + r - WATERLINE[opened] * r * 1.15;
  const sea = c.createLinearGradient(0, seaY, 0, cy + r);
  sea.addColorStop(0, '#2e8fa3'); sea.addColorStop(1, '#14586e');
  c.fillStyle = sea; c.beginPath(); c.moveTo(cx - r, seaY);
  for (let x = -r; x <= r; x += 16)
    c.lineTo(cx + x, seaY + Math.sin(x / 22 + t * 2.2) * 5);
  c.lineTo(cx + r, cy + r); c.lineTo(cx - r, cy + r); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
  c.beginPath();
  for (let x = -r; x <= r; x += 16) {
    const y = seaY + Math.sin(x / 22 + t * 2.2) * 5;
    x === -r ? c.moveTo(cx + x, y) : c.lineTo(cx + x, y);
  }
  c.stroke();
  // gulls
  c.strokeStyle = '#5a3d2e'; c.lineWidth = 2.5;
  for (const [gx, gy, s] of [[-70, -78, 11], [-30, -94, 9], [78, -88, 10]]) {
    c.beginPath(); c.arc(cx + gx - s, cy + gy, s, Math.PI * 1.15, Math.PI * 1.85);
    c.arc(cx + gx + s, cy + gy, s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  }
  c.restore();
  for (let i = 0; i < 10; i++) { // rivets
    const a = i / 10 * Math.PI * 2;
    circ(c, cx + Math.cos(a) * (r + 11), cy + Math.sin(a) * (r + 11), 4);
    c.fillStyle = '#5e3d1c'; c.fill();
  }
  // shell on the sill
  if (!g.keepsakes.includes('shell')) {
    c.fillStyle = '#f2b8c6'; circ(c, 616, 420, 15); c.fill();
    c.strokeStyle = '#c96f8a'; c.lineWidth = 2;
    c.beginPath(); c.arc(616, 420, 9, 0, Math.PI * 1.6); c.stroke();
    c.beginPath(); c.arc(616, 420, 4, 0, Math.PI * 1.6); c.stroke();
  }
}

function drawFurnishings(c, g, t) {
  // tidewheel, left wall: the named mechanism, spokes and rope
  c.save(); c.translate(100, 216); c.rotate(locksOpened(g) * 0.5 + Math.sin(t * .6) * .02);
  c.strokeStyle = '#6e4a26'; c.lineWidth = 13; circ(c, 0, 0, 74); c.stroke();
  c.lineWidth = 9;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 92, Math.sin(a) * 92); c.stroke();
    circ(c, Math.cos(a) * 98, Math.sin(a) * 98, 9); c.fillStyle = '#8a5f30'; c.fill();
  }
  c.restore();
  circ(c, 100, 216, 17); c.fillStyle = '#c9a227'; c.fill();
  txt(c, 'THE TIDEWHEEL', 100, 330, 15, '#5e3d1c', 'center');
  txt(c, 'every lock turns the room', 100, 350, 13, '#7a5636', 'center', '400');

  // notice board + photograph
  c.fillStyle = '#8a5f30'; rr(c, 150, 240, 120, 92, 6); c.fill();
  const notes = ['#fff6da', '#ffd9d9', '#d9ecff', '#e4ffd9', '#fff6da', '#ffe9c9'];
  notes.forEach((col, i) => {
    c.fillStyle = col;
    c.save(); c.translate(168 + (i % 3) * 38, 258 + Math.floor(i / 3) * 40);
    c.rotate((i % 2 ? -1 : 1) * .06); c.fillRect(-15, -16, 30, 34); c.restore();
  });
  if (!g.keepsakes.includes('photo')) {
    c.fillStyle = '#274b63'; c.fillRect(168, 256, 34, 30);
    c.fillStyle = '#ffd98a'; circ(c, 179, 268, 5); c.fill(); circ(c, 192, 268, 5); c.fill();
  }

  // gull painting
  c.fillStyle = '#6e4a26'; rr(c, 246, 122, 152, 116, 6); c.fill();
  c.fillStyle = '#bfe3ee'; c.fillRect(256, 132, 132, 96);
  c.fillStyle = '#2e8fa3'; c.fillRect(256, 196, 132, 32);
  c.strokeStyle = '#33424f'; c.lineWidth = 3;
  for (const [gx, gy] of [[282, 158], [312, 148], [342, 158], [368, 146], [322, 178]]) {
    c.beginPath(); c.arc(gx - 8, gy, 8, Math.PI * 1.1, Math.PI * 1.9);
    c.arc(gx + 8, gy, 8, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  }
  txt(c, 'FOUR · ONE · FOUR', 322, 220, 13, '#5e3d1c', 'center');

  // tide chart — the clue in plain sight, heights big enough to read
  c.fillStyle = '#fff8e6'; rr(c, 408, 118, 132, 168, 4); c.fill();
  c.strokeStyle = '#8a5f30'; c.lineWidth = 3; rr(c, 408, 118, 132, 168, 4); c.stroke();
  txt(c, 'TIDE CHART', 474, 140, 17, '#274b63', 'center');
  txt(c, 'high · low · high', 474, 162, 13, '#7a5636', 'center', '400');
  const labels = ['HIGH', 'LOW', 'HIGH'];
  g.safeCode.forEach((d, i) => {
    const y = 196 + i * 34;
    txt(c, labels[i], 430, y, 14, '#7a5636');
    c.fillStyle = i === 1 ? '#2e8fa3' : '#a63d40';
    c.fillRect(472, y - 9, d * 6, 16);
    txt(c, `${d} m`, 478 + d * 6, y, 16, '#274b63');
  });

  // clock stopped at twelve to the hour
  circ(c, 603, 133, 37); c.fillStyle = '#fff8e6'; c.fill();
  c.strokeStyle = '#6e4a26'; c.lineWidth = 6; circ(c, 603, 133, 37); c.stroke();
  c.strokeStyle = '#33424f'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(603, 133); c.lineTo(603, 108); c.stroke();
  c.beginPath(); c.moveTo(603, 133); c.lineTo(588, 146); c.stroke();

  // shelves of jars and books, top right of the porthole
  c.fillStyle = '#7a4e28'; c.fillRect(1006, 128, 238, 12); c.fillRect(1006, 196, 238, 12);
  const jarCols = ['#c96f4a', '#7fa653', '#4a7fa6', '#c9a227', '#a64a6e', '#5aa68f'];
  jarCols.forEach((col, i) => {
    c.fillStyle = col; rr(c, 1018 + i * 38, 92, 28, 36, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(1023 + i * 38, 97, 7, 24);
  });
  for (let i = 0; i < 11; i++) {
    c.fillStyle = jarCols[i % 6];
    const lean = i === 10 ? .16 : 0;
    c.save(); c.translate(1024 + i * 20, 196); c.rotate(lean);
    c.fillRect(-8, -44 - (i % 3) * 5, 16, 44 + (i % 3) * 5); c.restore();
  }

  // stove + teapot (brass key inside)
  c.fillStyle = '#3d4750'; rr(c, 96, 452, 150, 128, 12); c.fill();
  circ(c, 171, 512, 34); c.fillStyle = '#232a30'; c.fill();
  circ(c, 171, 512, 24); c.fillStyle = '#ff8a3d'; c.fill();
  circ(c, 171, 512, 13); c.fillStyle = '#ffd23d'; c.fill();
  c.fillStyle = '#3d4750'; c.fillRect(150, 300, 42, 156); // flue
  c.fillStyle = '#b8c4cc'; circ(c, 161, 430, 34); c.fill();   // teapot body
  c.beginPath(); c.moveTo(190, 418); c.lineTo(222, 398); c.lineTo(196, 440); c.closePath(); c.fill();
  c.strokeStyle = '#8a979f'; c.lineWidth = 7;
  c.beginPath(); c.arc(126, 428, 20, Math.PI * .6, Math.PI * 1.5); c.stroke();
  circ(c, 161, 398, 9); c.fillStyle = '#5e6a72'; c.fill();
  if (!has(g, 'brassKey') && !g.locksOpen[0]) {
    c.strokeStyle = '#e8c34a'; c.lineWidth = 4;      // key glinting at the lid
    circ(c, 176, 388, 7); c.stroke();
    c.beginPath(); c.moveTo(182, 393); c.lineTo(194, 404); c.stroke();
  }
  if (!g.keepsakes.includes('marble')) { circ(c, 226, 574, 11); c.fillStyle = '#3fa66e'; c.fill(); }

  // desk with the locked drawer
  c.fillStyle = '#8a5f30'; c.fillRect(318, 448, 216, 18);
  c.fillStyle = '#75502a'; c.fillRect(330, 466, 192, 104);
  c.fillRect(330, 570, 16, 62); c.fillRect(506, 570, 16, 62);
  const open = g.locksOpen[0];
  c.fillStyle = open ? '#5e3d1c' : '#96693a';
  rr(c, 338, 474 + (open ? 14 : 0), 176, 54, 5); c.fill();
  c.strokeStyle = '#5e3d1c'; c.lineWidth = 3; rr(c, 338, 474 + (open ? 14 : 0), 176, 54, 5); c.stroke();
  circ(c, 426, 501 + (open ? 14 : 0), 11); c.fillStyle = '#c9a227'; c.fill();
  txt(c, open ? 'LOCK 1 OPEN ✓' : 'LOCK 1', 426, 552, 15, open ? '#3fa66e' : '#ffd98a', 'center');
  // desk clutter: mug, papers, stamp, candle
  c.fillStyle = '#fff8e6'; c.fillRect(346, 428, 62, 20); c.fillRect(354, 420, 62, 20);
  c.fillStyle = '#a63d40'; rr(c, 434, 420, 26, 28, 4); c.fill();
  if (!g.keepsakes.includes('stamp')) {
    c.fillStyle = '#274b63'; rr(c, 488, 430, 30, 18, 3); c.fill();
    c.fillStyle = '#c9a227'; c.fillRect(496, 416, 14, 14);
  }
  circ(c, 330, 414, 16); c.fillStyle = 'rgba(255,210,110,.5)'; c.fill();
  c.fillStyle = '#fff3c4'; c.fillRect(326, 412, 8, 36);

  // coat hook + oilskin + feather
  c.fillStyle = '#d9a03d';
  c.beginPath(); c.moveTo(790, 302); c.lineTo(762, 430); c.lineTo(820, 430);
  c.closePath(); c.fill();
  c.fillStyle = '#b87f2a'; c.fillRect(784, 330, 10, 100);
  if (!g.keepsakes.includes('feather')) {
    c.save(); c.translate(805, 284); c.rotate(.5);
    c.fillStyle = '#f6ead2'; c.beginPath();
    c.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2); c.fill(); c.restore();
  }

  // boots, bucket, rope, oar — a lived-in room
  c.fillStyle = '#33424f';
  rr(c, 830, 606, 30, 40, 6); c.fill(); rr(c, 866, 606, 30, 40, 6); c.fill();
  c.fillStyle = '#7fa6b8'; c.beginPath();
  c.moveTo(1010, 596); c.lineTo(1072, 596); c.lineTo(1062, 650); c.lineTo(1020, 650);
  c.closePath(); c.fill();
  c.strokeStyle = '#c9a86a'; c.lineWidth = 7;
  circ(c, 1120, 626, 30); c.stroke(); circ(c, 1120, 626, 18); c.stroke();
  c.strokeStyle = '#8a5f30'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(1196, 470); c.lineTo(1150, 650); c.stroke();
  c.fillStyle = '#a8743c'; c.beginPath();
  c.ellipse(1146, 656, 16, 34, .25, 0, Math.PI * 2); c.fill();
  if (!g.keepsakes.includes('coin')) {
    circ(c, 718, 632, 13); c.fillStyle = '#e8c34a'; c.fill();
    txt(c, 'T', 718, 633, 15, '#8a6a14', 'center');
  }
}

function drawSafe(c, g) {
  const open = g.locksOpen[1];
  c.fillStyle = '#2f4a5a'; rr(c, 512, 470, 168, 162, 12); c.fill();
  c.strokeStyle = '#1d303d'; c.lineWidth = 4; rr(c, 512, 470, 168, 162, 12); c.stroke();
  c.fillStyle = open ? '#16242e' : '#3d5c70'; rr(c, 528, 486, 136, 104, 8); c.fill();
  if (open) {
    txt(c, 'PRISM + FUSE', 596, 522, 16, '#ffd98a', 'center');
    txt(c, 'TAKEN ✓', 596, 548, 16, '#3fa66e', 'center');
  } else {
    g.dials.forEach((d, i) => {
      const x = 545 + i * 42;
      circ(c, x, 534, 19); c.fillStyle = '#e8c34a'; c.fill();
      c.strokeStyle = '#8a6a14'; c.lineWidth = 3; circ(c, x, 534, 19); c.stroke();
      txt(c, String(d), x, 535, 24, '#274b63', 'center');
    });
    txt(c, 'CLICK DIALS · THEN HANDLE', 596, 572, 12, '#bfe3ee', 'center');
  }
  circ(c, 596, 608, 15); c.fillStyle = '#c9a227'; c.fill();
  c.strokeStyle = '#8a6a14'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(596, 608); c.lineTo(596 + (open ? -26 : 26), 608); c.stroke();
  txt(c, open ? 'LOCK 2 OPEN ✓' : 'LOCK 2 · TIDE SAFE', 596, 652, 15,
    open ? '#3fa66e' : '#ffd98a', 'center');
}

function drawDoor(c, g, t) {
  const open = g.locksOpen[2];
  c.fillStyle = '#5e3d1c'; rr(c, 816, 142, 188, 506, 10); c.fill();
  const doorGrad = c.createLinearGradient(824, 0, 996, 0);
  doorGrad.addColorStop(0, '#2e7d8f'); doorGrad.addColorStop(1, '#1f5c6e');
  c.fillStyle = open ? '#ffe3a3' : doorGrad; rr(c, 828, 154, 164, 482, 8); c.fill();
  if (open) { // dawn through the open door
    circ(c, 910, 300, 52); c.fillStyle = '#fff3c4'; c.fill();
    c.fillStyle = '#2e8fa3'; c.fillRect(828, 470, 164, 166);
    txt(c, 'OUT!', 910, 410, 34, '#a63d40', 'center');
    return;
  }
  c.strokeStyle = 'rgba(13,40,50,.55)'; c.lineWidth = 3;
  for (let x = 856; x < 992; x += 28) { c.beginPath(); c.moveTo(x, 158); c.lineTo(x, 632); c.stroke(); }
  circ(c, 910, 238, 44); c.fillStyle = '#bfe3ee'; c.fill();   // door window
  c.strokeStyle = '#c9a227'; c.lineWidth = 7; circ(c, 910, 238, 44); c.stroke();
  circ(c, 930, 222, 15); c.fillStyle = '#fff3c4'; c.fill();
  // the door's eye: where the beam must land
  circ(c, 910, 330, 17); c.fillStyle = beamAligned(g) ? '#3fa66e' : '#7a2e35'; c.fill();
  circ(c, 910, 330, 8); c.fillStyle = beamAligned(g) ? '#c9ffd9' : '#3d1518'; c.fill();
  txt(c, 'DOOR EYE', 910, 360, 13, '#dff3f8', 'center');
  if (beamAligned(g)) { // ink waking in the beam
    c.fillStyle = 'rgba(255,243,196,.92)'; rr(c, 852, 376, 116, 52, 8); c.fill();
    txt(c, g.doorCode.join(' · '), 910, 403, 30, '#a63d40', 'center');
  } else {
    txt(c, 'ink sleeps here…', 910, 402, 15, 'rgba(223,243,248,.75)', 'center', '400');
  }
  // keypad
  c.fillStyle = '#16242e'; rr(c, 876, 440, 120, 162, 8); c.fill();
  for (const k of KEYS) {
    c.fillStyle = beamAligned(g) ? '#e8c34a' : '#4a5a66';
    rr(c, k.x, k.y, k.w, k.h, 5); c.fill();
    txt(c, k.label, k.x + 15, k.y + 16, 17, '#16242e', 'center');
  }
  txt(c, g.keypad ? `CODE ${g.keypad}···` : 'LOCK 3 · KEYPAD', 910, 622, 15, '#ffd98a', 'center');
}

function drawBeam(c, g, t) {
  // lamp + fuse panel
  c.fillStyle = '#33424f'; rr(c, 668, 150, 92, 118, 8); c.fill();
  txt(c, 'LAMP', 714, 172, 15, '#ffd98a', 'center');
  c.fillStyle = g.fuseFitted ? '#3fa66e' : '#7a2e35'; rr(c, 688, 190, 52, 30, 5); c.fill();
  txt(c, g.fuseFitted ? 'FUSE ✓' : 'NO FUSE', 714, 206, 14, '#fff', 'center');
  circ(c, 714, 244, 13); c.fillStyle = g.beamOn ? '#fff3c4' : '#5e6a72'; c.fill();
  if (g.beamOn) { circ(c, 714, 244, 26); c.fillStyle = 'rgba(255,243,196,.35)'; c.fill(); }
  // prism stand
  c.strokeStyle = '#6e4a26'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(748, 548); c.lineTo(748, 478); c.stroke();
  c.beginPath(); c.moveTo(718, 548); c.lineTo(778, 548); c.stroke();
  if (g.prismFitted) {
    c.save(); c.translate(748, 452); c.rotate(g.prismAngle * Math.PI / 8);
    c.fillStyle = 'rgba(64,190,230,.95)';
    c.beginPath(); c.moveTo(0, -42); c.lineTo(38, 30); c.lineTo(-38, 30); c.closePath(); c.fill();
    c.strokeStyle = '#14586e'; c.lineWidth = 4; c.stroke(); c.restore();
    txt(c, `PRISM NOTCH ${g.prismAngle + 1}/8`, 748, 592, 14, '#274b63', 'center');
  } else {
    txt(c, 'EMPTY STAND', 748, 452, 14, '#7a5636', 'center');
  }
  if (!g.beamOn) return;
  const flicker = .75 + Math.sin(t * 9) * .08;
  c.strokeStyle = `rgba(255,240,170,${flicker})`; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(714, 257);
  if (g.prismFitted) {
    c.lineTo(748, 452);
    const targets = [[640, 560], [700, 590], [800, 470], [910, 330],
                     [960, 250], [880, 190], [790, 300], [700, 380]];
    const [tx, ty] = targets[g.prismAngle];
    c.lineTo(tx, ty);
    c.stroke();
    circ(c, tx, ty, beamAligned(g) ? 26 : 16);
    c.fillStyle = beamAligned(g) ? 'rgba(120,255,170,.55)' : 'rgba(255,240,170,.5)'; c.fill();
  } else {
    c.lineTo(748, 520); c.stroke();
  }
  c.lineCap = 'butt';
}

// Wren, the tidewright's apprentice — large, complete, centre-left foreground,
// lantern in hand, looking toward the lamp door she has to open.
function drawWren(c, g, t) {
  const x = 285, bob = Math.sin(t * 1.6) * 3;
  c.save(); c.translate(x, bob);
  // shadow
  c.fillStyle = 'rgba(60,35,10,.35)';
  c.beginPath(); c.ellipse(0, 668, 104, 17, 0, 0, Math.PI * 2); c.fill();
  // boots + legs
  c.fillStyle = '#33424f'; c.fillRect(-52, 580, 34, 66); c.fillRect(20, 580, 34, 66);
  c.fillStyle = '#a63d40'; rr(c, -62, 640, 52, 26, 8); c.fill(); rr(c, 12, 640, 52, 26, 8); c.fill();
  // yellow oilskin coat, wide and bright
  const coat = c.createLinearGradient(-110, 0, 110, 0);
  coat.addColorStop(0, '#e8a91c'); coat.addColorStop(.5, '#ffc93d'); coat.addColorStop(1, '#e8a91c');
  c.fillStyle = coat;
  c.beginPath(); c.moveTo(-58, 372); c.quadraticCurveTo(0, 348, 58, 372);
  c.lineTo(104, 600); c.quadraticCurveTo(0, 626, -104, 600); c.closePath(); c.fill();
  c.strokeStyle = '#b87f14'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#b87f14'; c.fillRect(-4, 380, 8, 216);          // placket
  for (let i = 0; i < 4; i++) { circ(c, 0, 412 + i * 48, 7); c.fillStyle = '#7a5636'; c.fill(); }
  rr(c, -84, 512, 52, 44, 7); c.fillStyle = '#e8a91c'; c.fill();  // pockets
  rr(c, 34, 512, 52, 44, 7); c.fill();
  c.strokeStyle = '#b87f14'; rr(c, -84, 512, 52, 44, 7); c.stroke();
  rr(c, 34, 512, 52, 44, 7); c.stroke();
  if (has(g, 'brassKey')) { // key on a cord at her chest
    c.strokeStyle = '#7a5636'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-16, 386); c.lineTo(14, 430); c.stroke();
    circ(c, 18, 436, 9); c.strokeStyle = '#c9a227'; c.lineWidth = 4; c.stroke();
  }
  // left arm down, right arm raised holding the lantern toward the door
  c.strokeStyle = '#e8a91c'; c.lineWidth = 40; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-56, 396); c.quadraticCurveTo(-112, 470, -96, 548); c.stroke();
  c.beginPath(); c.moveTo(56, 396); c.quadraticCurveTo(128, 440, 148, 500); c.stroke();
  c.lineCap = 'butt';
  circ(c, -96, 556, 19); c.fillStyle = '#f2c49b'; c.fill();       // hands
  circ(c, 150, 508, 19); c.fill();
  // lantern
  circ(c, 162, 566, 52); c.fillStyle = 'rgba(255,220,130,.4)'; c.fill();
  c.strokeStyle = '#5e3d1c'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(150, 508); c.lineTo(162, 532); c.stroke();
  c.fillStyle = '#33424f'; rr(c, 138, 532, 48, 66, 8); c.fill();
  c.fillStyle = '#ffe9a8'; rr(c, 146, 542, 32, 46, 6); c.fill();
  circ(c, 162, 565, 11); c.fillStyle = '#fff8dc'; c.fill();
  // scarf
  c.fillStyle = '#a63d40';
  c.beginPath(); c.ellipse(0, 366, 52, 20, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(30, 376); c.lineTo(66, 452); c.lineTo(34, 460); c.lineTo(12, 388);
  c.closePath(); c.fill();
  // head: dark bob, determined face turned toward the door
  circ(c, 0, 300, 62); c.fillStyle = '#f2c49b'; c.fill();
  c.fillStyle = '#3d2b23';
  c.beginPath(); c.arc(0, 292, 66, Math.PI * .95, Math.PI * 2.05); c.fill();
  c.fillRect(-66, 286, 26, 84); c.fillRect(40, 286, 26, 84);
  c.beginPath(); c.ellipse(0, 240, 58, 26, 0, Math.PI, Math.PI * 2); c.fill();
  circ(c, -58, 252, 12); c.fillStyle = '#e8c34a'; c.fill();       // hair clip
  c.fillStyle = '#2b1d16';
  circ(c, 18, 306, 6); c.fill(); circ(c, 48, 306, 6); c.fill();   // eyes, looking right
  c.strokeStyle = '#2b1d16'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(8, 290); c.lineTo(28, 286); c.stroke(); // brows
  c.beginPath(); c.moveTo(38, 286); c.lineTo(58, 290); c.stroke();
  c.strokeStyle = '#b87a5a'; c.lineWidth = 3;
  c.beginPath(); c.arc(34, 332, 13, Math.PI * .15, Math.PI * .75); c.stroke(); // mouth
  circ(c, -34, 328, 11); c.fillStyle = 'rgba(240,140,120,.55)'; c.fill();
  circ(c, 62, 328, 9); c.fill();
  c.restore();
  c.fillStyle = '#274b63'; rr(c, x + 34, 428, 62, 24, 6); c.fill();
  txt(c, 'WREN', x + 65, 441, 15, '#ffd98a', 'center');
}

function drawCat(c, t) {
  const x = 1092, y = 640, tail = Math.sin(t * 2.4) * 10;
  c.fillStyle = 'rgba(60,35,10,.3)';
  c.beginPath(); c.ellipse(x, y + 14, 56, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e07b39';
  c.beginPath(); c.ellipse(x, y, 52, 26, 0, 0, Math.PI * 2); c.fill();
  circ(c, x - 46, y - 16, 21); c.fill();
  c.beginPath(); c.moveTo(x - 62, y - 30); c.lineTo(x - 56, y - 50); c.lineTo(x - 44, y - 34);
  c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x - 38, y - 34); c.lineTo(x - 28, y - 50); c.lineTo(x - 22, y - 30);
  c.closePath(); c.fill();
  c.strokeStyle = '#e07b39'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 48, y - 4);
  c.quadraticCurveTo(x + 84, y - 30, x + 76 + tail, y - 62); c.stroke();
  c.lineCap = 'butt';
  c.strokeStyle = '#b85a24'; c.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(x - 14 + i * 22, y - 24); c.lineTo(x - 10 + i * 22, y - 6); c.stroke();
  }
  c.fillStyle = '#2b1d16'; circ(c, x - 52, y - 18, 3.5); c.fill();
  txt(c, 'PILOT', x, y + 34, 12, '#5e3d1c', 'center');
}
