// Game state and rules. Pure logic, no drawing: the scene and HUD read this,
// and the forecast table prices its rows from exactly these numbers.
import { TIDE_SECONDS, LOCKS, KEEPSAKES, clueText } from './data.js';
import { unlockedNotes, integrity, nextNote } from './journal.js';

function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newGame(seed = 1) {
  const r = rng(seed * 7919 + 13);
  const digit = () => 1 + Math.floor(r() * 9);
  return {
    seed, phase: 'title',            // title | play | escaped | flooded
    timeLeft: TIDE_SECONDS, elapsed: 0,
    locksOpen: [false, false, false],
    inventory: [],                   // item ids, in found order
    keepsakes: [],                   // keepsake ids collected
    cluesRead: [],
    safeCode: [digit(), digit(), digit()],   // the tide chart's three heights
    dials: [0, 0, 0],
    doorCode: [digit(), digit(), digit()],   // hidden ink, lit by the beam
    keypad: '',
    prismFitted: false, prismAngle: 0,       // angle 3 of 8 hits the door eye
    fuseFitted: false, beamOn: false,
    searched: {}, message: '', messageAt: 0,
    wrongTries: 0, turns: 0,
  };
}

export const locksOpened = (g) => g.locksOpen.filter(Boolean).length;
export const has = (g, item) => g.inventory.includes(item);
export const beamAligned = (g) => g.beamOn && g.prismFitted && g.prismAngle === 3;

export function say(g, text) { g.message = text; g.messageAt = g.elapsed; }

function spend(g, seconds) {
  g.timeLeft = Math.max(0, g.timeLeft - seconds);
  if (g.timeLeft <= 0 && g.phase === 'play') g.phase = 'flooded';
}

function give(g, item) { if (!has(g, item)) g.inventory.push(item); }

function openLock(g, i, line) {
  g.locksOpen[i] = true; g.turns++;
  say(g, line + ' The tidewheel turns — the whole room tilts toward the sea.');
}

// One click on one hotspot. Returns true when the click changed anything.
export function act(g, id) {
  if (g.phase === 'title') { g.phase = 'play'; say(g, 'The causeway drowns in twelve minutes. Three locks, Wren.'); return true; }
  if (g.phase !== 'play') return false;
  const cost = ACTION_COST[id] ?? 6;
  spend(g, cost);
  if (g.phase !== 'play') return true;

  switch (id) {
    case 'teapot':
      if (!has(g, 'brassKey') && !g.locksOpen[0]) {
        give(g, 'brassKey'); say(g, 'Inside the teapot: a brass key, still warm. (+ Brass key)');
      } else say(g, 'Just tea leaves and Maren\'s opinion of weak tea.');
      return true;
    case 'drawer':
      if (g.locksOpen[0]) { say(g, 'The drawer holds tide tables and a pencil stub.'); return true; }
      if (!has(g, 'brassKey')) { say(g, 'Locked. ' + LOCKS[0].hint); return true; }
      give(g, 'crank'); give(g, 'note');
      openLock(g, 0, 'The brass key turns. Inside: a crank handle and Maren\'s note.');
      return true;
    case 'note':
      readClue(g, 'note'); return true;
    case 'chart':
      readClue(g, 'chart');
      say(g, `Tide chart: high ${g.safeCode[0]} m, low ${g.safeCode[1]} m, high again ${g.safeCode[2]} m.`);
      return true;
    case 'safeHandle': {
      if (g.locksOpen[1]) { say(g, 'The safe stands open, smelling of paraffin.'); return true; }
      if (g.dials.join() === g.safeCode.join()) {
        give(g, 'prism'); give(g, 'fuse');
        openLock(g, 1, 'The tide safe sighs open: a glass prism and a lamp fuse.');
      } else {
        g.wrongTries++; spend(g, 20);
        say(g, `The dials refuse ${g.dials.join('-')}. The chart knows better. (−0:20)`);
      }
      return true;
    }
    case 'lampPanel':
      if (!has(g, 'fuse')) { readClue(g, 'lamp'); say(g, clueText('lamp')); return true; }
      if (!g.fuseFitted) {
        g.fuseFitted = true; g.beamOn = true;
        say(g, 'Fuse seated. The lamp throws a hard white beam across the room.');
      } else say(g, 'The lamp hums. The beam wants bending, not more power.');
      return true;
    case 'prismStand':
      if (!has(g, 'prism')) { say(g, 'An empty brass stand, angled at the door like it expects something.'); return true; }
      if (!g.prismFitted) {
        g.prismFitted = true; g.prismAngle = 0;
        say(g, 'The prism clicks into its stand. Click it to turn the beam.');
      } else {
        g.prismAngle = (g.prismAngle + 1) % 8;
        say(g, beamAligned(g)
          ? 'The beam lands square on the door\'s eye — and ink wakes on the door!'
          : `Prism at notch ${g.prismAngle + 1} of 8. The beam paints the wall, not the door.`);
      }
      return true;
    case 'door':
      if (!beamAligned(g)) { say(g, 'The keypad is dark. ' + LOCKS[2].hint); return true; }
      say(g, `In the beam, painted digits glow on the door: ${g.doorCode.join(' · ')}. Key them in.`);
      return true;
    default:
      if (id.startsWith('dial')) {
        const i = Number(id.slice(4));
        g.dials[i] = (g.dials[i] + 1) % 10;
        say(g, `Dial ${i + 1} clicks to ${g.dials[i]}. Safe reads ${g.dials.join('-')}.`);
        return true;
      }
      if (id.startsWith('key')) return pressKey(g, id.slice(3));
      if (id.startsWith('keep_')) return takeKeepsake(g, id.slice(5));
      if (CLUE_SPOTS[id]) { readClue(g, CLUE_SPOTS[id]); say(g, clueText(CLUE_SPOTS[id])); return true; }
      return false;
  }
}

const CLUE_SPOTS = { gulls: 'gulls', wheel: 'wheel', rug: 'rug', clock: 'clock', coat: 'coat' };

function readClue(g, id) { if (!g.cluesRead.includes(id)) g.cluesRead.push(id); }

function pressKey(g, key) {
  if (!beamAligned(g)) { say(g, 'The keypad has no power until the beam watches the door eye.'); return true; }
  if (key === 'C') { g.keypad = ''; say(g, 'Keypad cleared.'); return true; }
  g.keypad = (g.keypad + key).slice(-3);
  if (g.keypad.length < 3) { say(g, `Keypad: ${g.keypad}···`); return true; }
  if (g.keypad === g.doorCode.join('')) {
    g.locksOpen[2] = true; g.turns++; g.phase = 'escaped';
    say(g, 'The lamp door swings wide. Dawn, wet stone, and the causeway — still dry.');
  } else {
    g.wrongTries++; spend(g, 30); g.keypad = '';
    say(g, 'The door buzzes, offended. Wrong code. (−0:30)');
  }
  return true;
}

function takeKeepsake(g, id) {
  const k = KEEPSAKES.find((x) => x.id === id);
  if (!k || g.keepsakes.includes(id)) return false;
  g.keepsakes.push(id);
  say(g, `Pocketed: Maren's ${k.name} from the ${k.at}. (${g.keepsakes.length}/6 keepsakes)`);
  return true;
}

export const ACTION_COST = {
  teapot: 12, drawer: 10, chart: 8, safeHandle: 10, lampPanel: 14,
  prismStand: 8, door: 6, note: 6,
};

// The forecast table: the next sensible moves, each priced exactly from live
// state — seconds of tide it costs and what it buys. This is the PLAN line,
// widened to several options so the player can choose with open eyes.
export function forecast(g) {
  const rows = [];
  const mmss = (s) => `−0:${String(s).padStart(2, '0')}`;
  if (!g.locksOpen[0]) {
    if (!has(g, 'brassKey')) rows.push(['Search the teapot', mmss(12), 'brass key, if Maren hid it there']);
    else rows.push(['Unlock the desk drawer', mmss(10), 'crank + note · room turns 1 notch']);
    rows.push(['Read the tide chart', mmss(8), 'the safe\'s three heights, in plain sight']);
  } else if (!g.locksOpen[1]) {
    rows.push(['Read the tide chart', mmss(8), `heights ${g.safeCode.join(' · ')} — set the dials to match`]);
    rows.push(['Turn the safe handle', mmss(10), g.dials.join() === g.safeCode.join()
      ? 'dials match: prism + fuse · room turns' : 'dials do not match yet: −0:20 refusal']);
    rows.push(['Re-read Maren\'s note', mmss(6), 'confirms the chart is the combination']);
  } else if (!g.locksOpen[2]) {
    if (!g.fuseFitted) rows.push(['Seat the fuse', mmss(14), 'lamp beam on · keypad still dark']);
    if (!g.prismFitted) rows.push(['Fit the prism', mmss(8), 'beam can be bent toward the door eye']);
    else if (!beamAligned(g)) rows.push(['Turn the prism one notch', mmss(8),
      `notch ${g.prismAngle + 1}→${((g.prismAngle + 1) % 8) + 1} of 8 · notch 4 lights the door ink`]);
    else rows.push(['Key the lit digits', mmss(6), `door shows ${g.doorCode.join(' · ')} · wrong code −0:30`]);
    rows.push(['Check the gull painting', mmss(6), 'a red herring with feathers, probably']);
  }
  const left = KEEPSAKES.filter((k) => !g.keepsakes.includes(k.id));
  if (left.length && g.phase === 'play')
    rows.push([`Pocket the ${left[0].name}`, mmss(6), `+1 keepsake (${g.keepsakes.length}/6) · score only`]);
  if (g.phase === 'play') rows.push(journalForecastRow(g));
  return rows.slice(0, 4);
}

export function score(g) {
  const timeBonus = Math.round((g.timeLeft / TIDE_SECONDS) * 600);
  const marginBonus = unlockedNotes(g).length * 25;
  const frameBonus = Math.round(integrity(g) * 1.5);
  return locksOpened(g) * 300 + g.keepsakes.length * 60 +
    g.cluesRead.length * 15 + timeBonus + marginBonus + frameBonus -
    g.wrongTries * 40;
}

// The next marginalium, named with its exact deed, for the forecast rail:
// reading Maren is priced like any other move, never a free side quest.
export function journalForecastRow(g) {
  const next = nextNote(g);
  if (!next) return ['Re-read the margins [J]', '−0:00', 'all 9 notes earned · +25 each, banked'];
  return [`Earn Maren's next note`, '−0:00', `${next.tag} · +25 score · press J to read`];
}

export function tick(g, dt) {
  if (g.phase !== 'play') return;
  g.elapsed += dt; spend(g, dt);
}
