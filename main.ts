// Gobble Run — hand-in program (Node 22, standard library only).
//
// It gathers the finished game and its screenshots into the output directory
// the grader reads, then writes /output/dossier.json: the summary the judge
// reads, produced by the vendored make.fun library from the files themselves.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The run is deterministic: same repository, same bytes out, every time.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name) {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) throw new Error(`hand-in: missing ${name}/ beside main.ts`);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  return to;
}

mkdirSync(outputDir, { recursive: true });
const gameDir = copyTree('game');
const shotsDir = copyTree('screenshots');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`gobble-run: game files copied to ${gameDir}`);
console.log(`gobble-run: screenshots copied to ${shotsDir}`);
console.log(`gobble-run: dossier.json written (${dossier.length} bytes)`);
