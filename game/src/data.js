// The Tidewright's Cabin — static content: locks, clues, keepsakes, forecast rows.
// Maren Voss built her cabin on a tidewheel: every lock Wren opens turns the
// whole room a notch toward the sea, so the board itself keeps changing.

export const TIDE_SECONDS = 12 * 60; // the cabin floods when this runs out

export const LOCKS = [
  { id: 'drawer', name: 'LOCK 1 · DESK DRAWER', short: 'drawer',
    hint: 'Something small and brass is hiding where tea is made.' },
  { id: 'safe', name: 'LOCK 2 · TIDE SAFE', short: 'tide safe',
    hint: 'Maren wrote the combination on the wall years ago — in tide heights.' },
  { id: 'door', name: 'LOCK 3 · LAMP DOOR', short: 'lamp door',
    hint: 'The door only listens when the lamp beam is watching its eye.' },
];

export const ITEMS = {
  brassKey: { name: 'Brass key', glyph: 'key' },
  crank:    { name: 'Crank handle', glyph: 'crank' },
  note:     { name: "Maren's note", glyph: 'note' },
  prism:    { name: 'Glass prism', glyph: 'prism' },
  fuse:     { name: 'Lamp fuse', glyph: 'fuse' },
};

export const KEEPSAKES = [
  { id: 'shell',  name: 'spiral shell',   at: 'windowsill' },
  { id: 'coin',   name: 'tide coin',      at: 'rug corner' },
  { id: 'photo',  name: 'crew photograph', at: 'notice board' },
  { id: 'marble', name: 'green marble',   at: 'stove hearth' },
  { id: 'stamp',  name: 'harbour stamp',  at: 'desk top' },
  { id: 'feather', name: 'gull feather',  at: 'coat hook' },
];

// Room tilt after each lock opens: the tidewheel visibly turns the board.
export const TILTS = [-2.6, 1.8, -0.9, 0];       // degrees, by locks opened
export const WATERLINE = [0.30, 0.48, 0.68, 0.86]; // sea height in the porthole

export const ENDINGS = [
  { min: 0.75, title: 'DRY BOOTS', line: 'Out with the tide still below the sill. Maren would approve.' },
  { min: 0.45, title: 'WET CUFFS', line: 'The last step splashes. The cabin turns on without you.' },
  { min: 0.15, title: 'KNEE-DEEP', line: 'You wade the causeway home, keepsakes held high.' },
  { min: 0,    title: 'THE LONG SWIM', line: 'The tide takes the cabin. It keeps turning, politely, without you.' },
];

// Totals strip: combinations the seeded generator really produces.
export function totalsLine() {
  const codes = 9 * 9 * 9;          // tide-chart triples
  const rooms = codes * 8 * 6;      // x prism angles x keepsake sets
  return `3 LOCKS · 9 CLUES · 9 MARGINALIA · ${codes} TIDE CODES · 8 PRISM ANGLES · ` +
    `6 KEEPSAKES · 4 ENDINGS · ${rooms.toLocaleString('en-US')} SEEDED ROOMS`;
}

// What Maren left written around the room, in the order a careful eye finds it.
export const CLUES = [
  { id: 'chart',  where: 'tide chart',  text: 'High, low, high again — the sea signs its name in metres.' },
  { id: 'note',   where: "Maren's note", text: 'Wren — the safe trusts the tide, not me. Read the chart.' },
  { id: 'gulls',  where: 'gull painting', text: 'Four gulls over the harbour, one over the roof, four coming home.' },
  { id: 'ink',    where: 'door ink',    text: 'Lamp-light wakes the ink Maren painted on the door.' },
  { id: 'wheel',  where: 'tidewheel',   text: 'Every lock you open turns my room toward the sea. Mind the tilt.' },
  { id: 'lamp',   where: 'lamp panel',  text: 'No fuse, no beam. No beam, no door. — M.' },
  { id: 'rug',    where: 'rug',         text: 'The rug has slid the same way for thirty years. Something is under it.' },
  { id: 'clock',  where: 'wall clock',  text: 'Stopped at the minute the causeway drowns: twelve to the hour.' },
  { id: 'coat',   where: 'oilskin coat', text: 'Maren\'s coat still smells of rain and paraffin.' },
];

export function clueText(id) {
  const c = CLUES.find((x) => x.id === id);
  return c ? c.text : '';
}
