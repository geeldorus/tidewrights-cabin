// The tideglass: Maren's brass instrument by the door, and the journal
// overlay it opens. The glass shows the sea state and the frame's integrity
// as two exact gauges; pressing J (or clicking the glass) opens the
// marginalia Wren has earned so far, with the next note's price named.
import {
  MARGINALIA, unlockedNotes, nextNote, seaState, integrity,
  integrityWord, nextTurnPreview,
} from './journal.js';

const INK = '#0d1b26';
const PAPER = '#fff3c4';
const SEA = '#7fd4e8';
const WARN = '#ff9d6b';
const GOLD = '#ffd98a';

function panel(c, x, y, w, h, r, fill, stroke) {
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

function label(c, text, x, y, size, color, align = 'left', weight = '700') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}

function wrapText(c, text, x, y, maxWidth, size, color, leading) {
  c.font = `400 ${size}px Georgia, serif`;
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (c.measureText(trial).width > maxWidth && line) {
      label(c, line, x, yy, size, color, 'left', '400');
      yy += leading;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) label(c, line, x, yy, size, color, 'left', '400');
  return yy + leading;
}

// A horizontal gauge with a labelled exact value at its right end. The fill
// colour is the warning: calm sea blue, then amber, then the drowning red.
function gauge(c, x, y, w, frac, caption, valueText) {
  label(c, caption, x, y - 9, 11, SEA);
  panel(c, x, y, w, 10, 5, 'rgba(255,243,196,.16)');
  const fillW = Math.max(8, Math.min(1, frac) * w);
  const colour = frac > 0.5 ? '#3fa66e' : frac > 0.28 ? '#e8c34a' : '#c24b4b';
  panel(c, x, y, fillW, 10, 5, colour);
  label(c, valueText, x + w, y - 9, 11, PAPER, 'right');
}

// The compact tideglass strip that lives under the forecast panel: sea
// state, frame integrity and the next tidewheel turn, all exact.
export function drawTideglass(c, g, x, y, w) {
  const sea = seaState(g);
  const frame = integrity(g);
  panel(c, x, y, w, 118, 12, 'rgba(13,27,38,.9)', '#7a5a21');
  label(c, '◉ TIDEGLASS', x + 14, y + 20, 15, GOLD);
  label(c, '[J] journal', x + w - 14, y + 20, 12, SEA, 'right', '400');
  gauge(c, x + 14, y + 48, w - 28, sea.frac, sea.name,
    `${Math.round(sea.frac * 100)}% of the tide left`);
  gauge(c, x + 14, y + 82, w - 28, frame / 100, 'CABIN FRAME',
    `${frame}% · ${integrityWord(g)}`);
  label(c, nextTurnPreview(g), x + 14, y + 106, 12, PAPER, 'left', '400');
  return 118;
}

// The full journal: every marginalium earned, in Maren's hand, and the
// exact deed the next one still wants. Locked notes show their price only,
// never their text — the room keeps its secrets until they are earned.
export function drawJournal(c, g) {
  c.fillStyle = 'rgba(8,18,26,.78)';
  c.fillRect(0, 54, 1280, 634);
  const x = 290;
  const y = 84;
  const w = 700;
  const h = 560;
  panel(c, x, y, w, h, 16, 'rgba(24,38,48,.97)', '#c9a227');
  label(c, "MAREN'S MARGINALIA", x + w / 2, y + 36, 30, GOLD, 'center');
  const got = unlockedNotes(g);
  label(c,
    `${got.length} of ${MARGINALIA.length} notes earned · ${seaState(g).name.toLowerCase()} outside`,
    x + w / 2, y + 68, 15, SEA, 'center', '400');

  let yy = y + 104;
  for (const note of MARGINALIA) {
    const earned = got.includes(note);
    panel(c, x + 34, yy - 13, w - 68, 40, 8,
      earned ? 'rgba(255,243,196,.1)' : 'rgba(255,243,196,.04)');
    label(c, earned ? '✎' : '🔒', x + 52, yy + 7, 16, earned ? GOLD : WARN);
    if (earned) {
      wrapText(c, note.text, x + 82, yy + 7, w - 150, 14, PAPER, 17);
    } else {
      label(c, `still hidden — ${note.tag}`, x + 82, yy + 7, 14, SEA, 'left', '400');
    }
    yy += 46;
    if (yy > y + h - 70) break;
  }

  const next = nextNote(g);
  label(c,
    next ? `Next note wants: ${next.tag} · frame ${integrity(g)}% · ${nextTurnPreview(g)}`
      : 'Every margin read. The cabin is yours, apprentice.',
    x + w / 2, y + h - 30, 14, GOLD, 'center', '400');
  label(c, 'press J or click to close', x + 34, y + 30, 12, SEA, 'left', '400');
  drawTideglassObject(c, g, x + w - 58, y + 58, 1.2);
}

// Small brass ring drawn on the room itself, beside the door, so the
// tideglass is an object in the scene and not only a panel. Its needle
// points at the sea state; its window fills as the water rises.
export function drawTideglassObject(c, g, cx, cy, t) {
  const sea = seaState(g);
  const bob = Math.sin(t * 1.7) * 1.5;
  c.save();
  c.translate(cx, cy + bob);
  c.beginPath();
  c.arc(0, 0, 30, 0, Math.PI * 2);
  c.fillStyle = '#8a6a2a';
  c.fill();
  c.beginPath();
  c.arc(0, 0, 24, 0, Math.PI * 2);
  c.fillStyle = '#dff3f8';
  c.fill();
  c.save();
  c.beginPath();
  c.arc(0, 0, 24, 0, Math.PI * 2);
  c.clip();
  const waterY = 24 - sea.frac * 0 - (1 - sea.frac) * 44;
  c.fillStyle = 'rgba(38,116,152,.85)';
  c.fillRect(-24, waterY, 48, 48);
  c.strokeStyle = 'rgba(255,255,255,.8)';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = -24; i <= 24; i += 6) {
    const wy = waterY + Math.sin(t * 3 + i * 0.4) * 2;
    if (i === -24) c.moveTo(i, wy); else c.lineTo(i, wy);
  }
  c.stroke();
  c.restore();
  const angle = -Math.PI * 0.75 + (1 - sea.frac) * Math.PI * 1.5;
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(Math.cos(angle) * 18, Math.sin(angle) * 18);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 4, 0, Math.PI * 2);
  c.fillStyle = INK;
  c.fill();
  c.restore();
  label(c, 'TIDEGLASS', cx, cy + 42, 11, GOLD, 'center');
}
