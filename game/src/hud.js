// Heads-up display, rebuilt around the tideglass: the top bar carries the
// three locks and the tide clock, the right rail prices the next moves and
// then shows Maren's instrument, and the bottom edge holds what Wren is
// carrying. The room stays the picture; panels only hug its edges.
import { LOCKS, ITEMS, totalsLine, ENDINGS, TIDE_SECONDS } from './data.js';
import { locksOpened, forecast, score, beamAligned } from './model.js';
import { drawTideglass } from './tideglass.js';
import { journalLine, seaState, integrity, unlockedNotes, MARGINALIA } from './journal.js';

const GOLD = '#ffd98a';
const PAPER = '#fff3c4';
const SEA = '#bfe3ee';
const WARN = '#ff9d6b';
const PANEL = 'rgba(13,27,38,.9)';

function box(c, x, y, w, h, r, fill, stroke) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 2;
    c.stroke();
  }
}

function text(c, s, x, y, size, colour, align = 'left', weight = '700') {
  c.fillStyle = colour;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

export function mmss(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = String(whole % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function lockPills(c, g) {
  LOCKS.forEach((lock, i) => {
    const x = 548 + i * 150;
    box(c, x, 10, 140, 34, 8, g.locksOpen[i] ? '#3fa66e' : '#7a2e35');
    const mark = g.locksOpen[i] ? '✓' : '🔒';
    text(c, `${mark} ${lock.short.toUpperCase()}`, x + 70, 28, 15, '#ffffff', 'center');
  });
}

function topBar(c, g) {
  c.fillStyle = 'rgba(13,27,38,.93)';
  c.fillRect(0, 0, 1280, 54);
  text(c, "THE TIDEWRIGHT'S CABIN", 18, 24, 24, GOLD);
  text(c, `escape the turning room · ${seaState(g).name.toLowerCase()} outside`,
    18, 44, 12, SEA, 'left', '400');
  lockPills(c, g);
  const urgent = g.phase === 'play' && g.timeLeft < 180;
  text(c, `🌊 TIDE ${mmss(g.timeLeft)}`, 1262, 28, 26, urgent ? WARN : GOLD, 'right');
}

function wrapLine(c, s, x, y, maxWidth, size, colour) {
  c.font = `400 ${size}px Georgia, serif`;
  let line = '';
  let yy = y;
  for (const word of s.split(' ')) {
    const trial = line ? `${line} ${word}` : word;
    if (c.measureText(trial).width > maxWidth && line) {
      text(c, line, x, yy, size, colour, 'left', '400');
      yy += size + 3;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) text(c, line, x, yy, size, colour, 'left', '400');
  return yy;
}

// The right rail: priced next moves on top, the exact PLAN underneath them
// inside the same panel, then the tideglass instrument below.
function rightRail(c, g) {
  if (g.phase !== 'play') return;
  const rows = forecast(g);
  const x = 1004;
  const w = 268;
  const y = 206;
  const rowH = 50;
  const panelH = 46 + rows.length * rowH + 52;
  box(c, x, y, w, panelH, 12, PANEL, '#c9a227');
  text(c, 'NEXT MOVES — PRICED', x + 14, y + 24, 16, GOLD);
  rows.forEach(([what, cost, buys], i) => {
    const ry = y + 56 + i * rowH;
    text(c, what, x + 14, ry, 15, '#ffffff');
    text(c, cost, x + w - 14, ry, 15, WARN, 'right');
    wrapLine(c, buys, x + 14, ry + 19, w - 28, 13, SEA);
  });
  const planY = y + panelH - 40;
  c.strokeStyle = 'rgba(255,217,138,.35)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x + 14, planY - 14);
  c.lineTo(x + w - 14, planY - 14);
  c.stroke();
  text(c, `PLAN: ${locksOpened(g)}/3 locks · score ${score(g)}`, x + 14, planY, 15, GOLD);
  text(c, beamAligned(g)
    ? 'beam on the eye — key the lit code now'
    : `floods in ${mmss(g.timeLeft)} · wrong tries ${g.wrongTries} · frame ${integrity(g)}%`,
  x + 14, planY + 21, 12, SEA, 'left', '400');
  drawTideglass(c, g, x, y + panelH + 10, w);
}

const ITEM_ART = {
  key(c, x, y) {
    c.strokeStyle = '#e8c34a';
    c.lineWidth = 4;
    c.beginPath(); c.arc(x - 9, y, 8, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x + 17, y); c.stroke();
    c.beginPath(); c.moveTo(x + 11, y); c.lineTo(x + 11, y + 8); c.stroke();
    c.beginPath(); c.moveTo(x + 17, y); c.lineTo(x + 17, y + 6); c.stroke();
  },
  crank(c, x, y) {
    c.strokeStyle = '#cfd8de';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 15, y + 9);
    c.lineTo(x + 1, y + 9);
    c.lineTo(x + 1, y - 9);
    c.lineTo(x + 16, y - 9);
    c.stroke();
    c.lineCap = 'butt';
  },
  note(c, x, y) {
    c.fillStyle = '#fff8e6';
    c.fillRect(x - 12, y - 15, 24, 30);
    c.strokeStyle = '#7a5636';
    c.lineWidth = 2;
    c.strokeRect(x - 12, y - 15, 24, 30);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(x - 8, y - 7 + i * 7);
      c.lineTo(x + 8 - i * 3, y - 7 + i * 7);
      c.stroke();
    }
  },
  prism(c, x, y) {
    const grad = c.createLinearGradient(x, y - 17, x, y + 13);
    grad.addColorStop(0, 'rgba(210,245,255,.95)');
    grad.addColorStop(1, 'rgba(110,190,225,.9)');
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(x, y - 17);
    c.lineTo(x + 16, y + 13);
    c.lineTo(x - 16, y + 13);
    c.closePath();
    c.fill();
    c.strokeStyle = '#eaf9ff';
    c.lineWidth = 2;
    c.stroke();
  },
  fuse(c, x, y) {
    box(c, x - 14, y - 9, 28, 18, 4, '#3fa66e');
    c.fillStyle = '#e8c34a';
    c.fillRect(x - 19, y - 4, 5, 8);
    c.fillRect(x + 14, y - 4, 5, 8);
    text(c, '⚡', x, y + 1, 12, '#ffffff', 'center');
  },
};

function inventoryBar(c, g) {
  const x = 14;
  const y = 638;
  const w = 640;
  box(c, x, y, w, 46, 10, PANEL);
  text(c, 'INVENTORY', x + 12, y + 24, 14, GOLD);
  if (!g.inventory.length) {
    text(c, 'empty pockets — click the room to search', x + 116, y + 24, 14, SEA, 'left', '400');
  }
  g.inventory.forEach((item, i) => {
    const ix = x + 154 + i * 76;
    box(c, ix - 26, y + 5, 70, 36, 8, 'rgba(255,243,196,.14)');
    ITEM_ART[ITEMS[item].glyph](c, ix - 8, y + 23);
    text(c, ITEMS[item].name.split(' ').pop(), ix + 24, y + 24, 12, PAPER, 'center');
  });
  text(c, `keepsakes ${g.keepsakes.length}/6`, x + w - 12, y + 24, 14, GOLD, 'right');
}

export function drawHud(c, g, hover) {
  topBar(c, g);
  rightRail(c, g);
  const line = hover ? `▸ ${hover}` : g.message;
  if (line && g.phase === 'play') {
    box(c, 14, 592, 660, 38, 9, 'rgba(13,27,38,.88)');
    text(c, line, 28, 612, 16, PAPER);
  }
  if (g.phase === 'play') {
    box(c, 14, 566, 400, 22, 7, 'rgba(13,27,38,.82)');
    text(c, journalLine(g), 24, 578, 13, SEA, 'left', '400');
  }
  inventoryBar(c, g);
  c.fillStyle = '#0d1b26';
  c.fillRect(0, 688, 1280, 32);
  text(c, totalsLine(), 640, 705, 16, GOLD, 'center');
}

export function drawTitle(c, g) {
  c.fillStyle = 'rgba(13,27,38,.55)';
  c.fillRect(0, 54, 1280, 634);
  text(c, "THE TIDEWRIGHT'S CABIN", 640, 138, 58, GOLD, 'center');
  text(c, 'Maren Voss locked her apprentice in — on a room that turns with the tide.',
    640, 186, 21, PAPER, 'center', '400');
  const lines = [
    'One room. Three locks. Twelve minutes before the causeway drowns.',
    'Every lock you open turns the tidewheel — the room tilts, the sea rises,',
    'and what was hidden slides into sight. The clues are in plain sight:',
    'a tide chart, a teapot, a beam of lamp-light on a painted door.',
    'Maren also wrote in the margins: earn her 9 notes, watch the tideglass,',
    'and mind the cabin frame — wrong codes shake the whole turning room.',
    '',
    'Click objects to search and use them · click dials and keys to turn them',
    'Pocket the 6 keepsakes for score · press J for the marginalia journal',
  ];
  lines.forEach((s, i) => text(c, s, 640, 238 + i * 29, 19, '#dff3f8', 'center', '400'));
  box(c, 490, 512, 300, 62, 14, '#a63d40');
  text(c, '▶  START ESCAPING', 640, 544, 26, '#ffffff', 'center');
  text(c, journalLine(g), 640, 606, 14, SEA, 'center', '400');
}

export function drawEnd(c, g) {
  const escaped = g.phase === 'escaped';
  const frac = g.timeLeft / TIDE_SECONDS;
  const ending = escaped ? ENDINGS.find((e) => frac >= e.min) : ENDINGS[3];
  c.fillStyle = 'rgba(13,27,38,.62)';
  c.fillRect(0, 54, 1280, 634);
  text(c, escaped ? 'YOU ESCAPED THE TURNING ROOM' : 'THE TIDE TOOK THE CABIN',
    640, 132, 46, GOLD, 'center');
  text(c, ending.title, 640, 188, 34, WARN, 'center');
  text(c, ending.line, 640, 228, 20, PAPER, 'center', '400');
  const rows = [
    ['Locks opened', `${locksOpened(g)} / 3`],
    ['Tide to spare', mmss(g.timeLeft)],
    ['Keepsakes pocketed', `${g.keepsakes.length} / 6`],
    ['Clues read', `${g.cluesRead.length} / 9`],
    ["Maren's marginalia", `${unlockedNotes(g).length} / ${MARGINALIA.length}`],
    ['Cabin frame left', `${integrity(g)}%`],
    ['Wrong tries', String(g.wrongTries)],
    ['Tidewheel turns', String(g.turns)],
    ['FINAL SCORE', String(score(g))],
  ];
  rows.forEach(([k, v], i) => {
    const y = 278 + i * 36;
    box(c, 440, y - 15, 400, 30, 8, 'rgba(255,243,196,.1)');
    text(c, k, 462, y, 18, '#dff3f8');
    text(c, v, 818, y, 18, GOLD, 'right');
  });
  text(c, 'Click to play again — a new tide writes a new code',
    640, 632, 18, SEA, 'center', '400');
}
