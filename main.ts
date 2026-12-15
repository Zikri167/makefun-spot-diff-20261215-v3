// Doublelight Atelier — hand-in program (Node 22, standard library
// plus the vendored make.fun kit). Copies the playable game and its
// screenshots into MAKEFUN_OUTPUT_DIR (falling back to /output),
// then asks the kit to build dossier.json under this bounty's caps:
// 160 KiB of dossier text, at most 4 screenshots of 256 KiB each,
// game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), {
    recursive: true,
  });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(outputDir, caps);
if (dossier.length === 0) {
  throw new Error('doublelight: dossier came out empty, refusing to hand in');
}
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(
  'doublelight: game/, screenshots/ and dossier.json (' +
    dossier.length +
    ' bytes) written to ' +
    outputDir,
);
