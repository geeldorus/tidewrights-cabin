// Maren's marginalia: the tidewright wrote in the margins of her own room.
// Every clue Wren reads, every lock that turns the cabin and every keepsake
// pocketed unlocks one of her notes. The journal is derived from live state,
// never stored separately, so it can never disagree with the room itself.
import { TILTS, WATERLINE, KEEPSAKES } from './data.js';

// Notes unlock in the order a careful player earns them. `when` is a plain
// predicate over the game state; `tag` is the exact condition, shown in the
// journal so the player can see what each remaining note still wants.
export const MARGINALIA = [
  { id: 'first-turn', tag: 'open lock 1',
    when: (g) => g.locksOpen[0],
    text: 'First notch is the kind one. The room only leans; it does not yet push.' },
  { id: 'chart-margin', tag: 'read the tide chart',
    when: (g) => g.cluesRead.includes('chart'),
    text: 'I painted the heights where I would see them making tea. Hiding is for landsmen.' },
  { id: 'note-margin', tag: "read Maren's note",
    when: (g) => g.cluesRead.includes('note'),
    text: 'If you are reading this, Wren, the drawer trusted you. The safe is ruder.' },
  { id: 'second-turn', tag: 'open lock 2',
    when: (g) => g.locksOpen[1],
    text: 'Second notch, the sea stands up in the porthole. Mind the cat. Mind your footing.' },
  { id: 'beam-margin', tag: 'seat the lamp fuse',
    when: (g) => g.fuseFitted,
    text: 'A lamp is a promise you make to a dark room. Bend it gently; glass remembers.' },
  { id: 'prism-margin', tag: 'fit the prism',
    when: (g) => g.prismFitted,
    text: 'Eight notches, one true. I filed the true one smooth so my thumb would know it.' },
  { id: 'ink-margin', tag: 'light the door ink',
    when: (g) => g.beamOn && g.prismFitted && g.prismAngle === 3,
    text: 'The ink only wakes for lamplight. Daylight is too honest for door codes.' },
  { id: 'keeper-margin', tag: 'pocket 4 keepsakes',
    when: (g) => g.keepsakes.length >= 4,
    text: 'Four of my small things in your pockets. Take the rest too; the sea has plenty.' },
  { id: 'last-turn', tag: 'open lock 3',
    when: (g) => g.locksOpen[2],
    text: 'Room level, door open, causeway still dry. That is the whole trick, apprentice.' },
];

export function unlockedNotes(g) {
  return MARGINALIA.filter((note) => note.when(g));
}

export function nextNote(g) {
  return MARGINALIA.find((note) => !note.when(g)) || null;
}

export function journalLine(g) {
  const got = unlockedNotes(g).length;
  const next = nextNote(g);
  return next
    ? `Maren's marginalia ${got}/${MARGINALIA.length} · next: ${next.tag}`
    : `Maren's marginalia ${got}/${MARGINALIA.length} · the margins are yours now`;
}

// The sea outside, named by how much of the twelve minutes is left and how
// far the tidewheel has already turned the cabin toward it.
const SEA_STATES = [
  { min: 0.72, name: 'SLACK WATER', line: 'the causeway is dry stone and gull noise' },
  { min: 0.5, name: 'RISING', line: 'the first stones of the causeway shine wet' },
  { min: 0.3, name: 'SURGING', line: 'waves slap the cabin skirt at every turn' },
  { min: 0.12, name: 'FLOODING', line: 'the porthole is more sea than sky now' },
  { min: 0, name: 'THE DROWNING MINUTE', line: 'whatever you do next, do it swimming' },
];

export function seaState(g) {
  const frac = Math.max(0, Math.min(1, g.timeLeft / (12 * 60)));
  const found = SEA_STATES.find((s) => frac >= s.min) || SEA_STATES[SEA_STATES.length - 1];
  return { ...found, frac };
}

// Room integrity: how much of Maren's cabin is still holding together.
// Turns strain the frame, wrong codes shake it, keepsakes taken carefully
// and clues read before forcing things both spare it. Exact, from state.
export function integrity(g) {
  const turns = g.locksOpen.filter(Boolean).length;
  let value = 100;
  value -= turns * 9;              // each tidewheel notch twists the frame
  value -= g.wrongTries * 6;       // a refused dial or code is a small earthquake
  value -= Math.max(0, 3 - g.cluesRead.length) * 2; // forcing things unread
  value += Math.min(6, g.keepsakes.length);         // pocketed, not smashed
  if (g.phase === 'flooded') value = Math.min(value, 18);
  return Math.max(4, Math.min(100, Math.round(value)));
}

export function integrityWord(g) {
  const v = integrity(g);
  if (v >= 85) return 'sound as launched';
  if (v >= 65) return 'creaking politely';
  if (v >= 45) return 'straining at the seams';
  if (v >= 25) return 'complaining loudly';
  return 'holding together out of habit';
}

// What the next lock will do to the room, priced before the player commits:
// the exact tilt and porthole waterline the tidewheel will turn to.
export function nextTurnPreview(g) {
  const opened = g.locksOpen.filter(Boolean).length;
  if (opened >= 3) return 'tidewheel settled · room level · sea shut out';
  const fromTilt = TILTS[opened];
  const toTilt = TILTS[opened + 1];
  const fromSea = Math.round(WATERLINE[opened] * 100);
  const toSea = Math.round(WATERLINE[opened + 1] * 100);
  return `next turn: tilt ${fromTilt.toFixed(1)}°→${toTilt.toFixed(1)}° · sea ${fromSea}%→${toSea}%`;
}

export function keepsakeNames(g) {
  return KEEPSAKES
    .filter((k) => g.keepsakes.includes(k.id))
    .map((k) => k.name);
}

export function missingKeepsakes(g) {
  return KEEPSAKES.filter((k) => !g.keepsakes.includes(k.id));
}

// One exact sentence for the PLAN strip: sea, frame and journal together,
// so a single glance prices the whole position, not just the next click.
export function tideglassLine(g) {
  const sea = seaState(g);
  return `${sea.name} · frame ${integrity(g)}% (${integrityWord(g)}) · ` +
    `${unlockedNotes(g).length}/${MARGINALIA.length} marginalia`;
}
