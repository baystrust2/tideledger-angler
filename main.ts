// Tideledger Angler — make.fun entry program (Node 22, standard library only).
// The game is the static site under game/ (index.html plus ES modules, no build
// step, no network). This program hands it in: it copies game/ and screenshots/
// beside this file into /output (MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with the kit's buildDossier library, unchanged.
//
// Tideledger Angler: 72 fish across 8 waters, 36 quests, 24 gear in the tackle
// shop and 6 derbies against 7 rival anglers. Hold to charge a cast, strike on
// the splash, then read the fish — reel on its rests, ease off on its runs and
// jumps, keep tension in the green for a perfect catch. Sell the creel, upgrade
// rods, lures, boats and tackle, fill the 72-species Log Book, sleep, repeat.
//
// Run locally:  node serve.ts   (then open http://localhost:8080)
// Hand in:      mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: 3-4 screenshots of at most 256 KiB, game/ within 993
// entries and 48 MiB, paths within 1000 bytes, dossier text within 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) n += countFiles(join(dir, entry.name));
    else if (entry.isFile()) n += 1;
  }
  return n;
}

function treeBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) total += treeBytes(path);
    else if (entry.isFile()) total += statSync(path).size;
  }
  return total;
}

mkdirSync(out, { recursive: true });
copyTree(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) copyTree(join(here, 'screenshots'), join(out, 'screenshots'));

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log('Tideledger Angler handed in.');
  console.log(`game/: ${countFiles(join(out, 'game'))} files, ${treeBytes(join(out, 'game'))} bytes`);
  console.log(`screenshots/: ${shots.join(', ')}`);
  console.log(`dossier.json: ${Buffer.byteLength(dossier)} bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  console.error('Fix the named cap or file, then run main.ts again.');
  process.exitCode = 1;
}
