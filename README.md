# The Tidewright's Cabin — escape the turning room

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/geeldorus/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/geeldorus/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An entry for the make.fun bounty
[best-escape-room-game-20261221-1600](https://make.fun/bounty/best-escape-room-game-20261221-1600):
make the best escape room game.

Maren Voss, the tidewright, locked her apprentice Wren in a cabin built on a
tidewheel. One room in a single frame, three locks, twelve minutes before the
causeway drowns — and every lock Wren opens turns the whole room toward the
sea: the board tilts, the waterline climbs the porthole, and what was hidden
slides into sight.

## The chain

1. **Desk drawer** — the brass key hides where tea is made; inside are a
   crank handle and Maren's note.
2. **Tide safe** — three dials, and the combination is the clue in plain
   sight: the tide chart's high · low · high heights on the wall. Inside: a
   glass prism and a lamp fuse.
3. **Lamp door** — seat the fuse, fit the prism, turn the beam notch by
   notch onto the door's eye; the light wakes painted digits on the door,
   and the keypad wants exactly those.

A forecast table prices the next moves in tide-seconds before you commit,
six of Maren's keepsakes are pocketable for score, wrong codes cost time,
and four endings grade how wet your boots get. Seeded rooms vary the codes:
729 tide codes × 8 prism angles × 6 keepsake sets = 34,992 rooms.

## Play

Static files, no network, no build step: serve `game/` with any static
server (or open `game/index.html`) in a desktop browser. Click objects,
dials and keypad keys; number keys also work on the keypad.

Hand in with `node main.ts` (Node 22), which copies `game/` and
`screenshots/` to `/output` and writes the dossier.

## The tideglass and Maren's marginalia

Maren wrote in the margins of her own room. Nine notes unlock from exact
deeds — opening each lock, reading the chart and her letter, seating the
fuse, fitting the prism, lighting the door ink, pocketing four keepsakes —
each worth 25 score, readable any time with the **J** key. The brass
tideglass beside the forecast rail names the sea state outside (slack
water to the drowning minute), prices the cabin frame's integrity from
turns taken and codes refused, and previews the next tidewheel turn
exactly: the tilt and porthole waterline the next lock will turn to,
before you commit to opening it.
