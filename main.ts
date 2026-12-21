// The Tidewright's Cabin — hand-in program (Node 22, standard library only).
// The game is the game/ folder beside this file: static files a desktop
// browser plays offline. This copies game/ and screenshots/ to /output and
// writes /output/dossier.json with the vendored make.fun library, which is
// the summary the judge reads. Locally: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly before copying anything if the playable entry or its four
// screenshots are missing: a partial hand-in helps nobody, least of all Wren.
if (!existsSync(join(here, 'game', 'index.html')))
  throw new Error('game/index.html is missing — nothing to hand in');
const shotCount = readdirSync(join(here, 'screenshots'))
  .filter((name) => /\.(jpg|jpeg|png)$/i.test(name)).length;
if (shotCount < 3 || shotCount > 4)
  throw new Error(`expected 3 or 4 screenshots, found ${shotCount}`);
console.log(`handing in the turning room with ${shotCount} screenshots`);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots')))
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) console.error(`dossier refused: ${err.message}`);
  else throw err;
  process.exitCode = 1;
}
