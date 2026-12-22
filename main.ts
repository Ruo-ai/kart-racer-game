import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
for (const name of ['game', 'screenshots']) {
  const source = join(import.meta.dirname, name);
  const target = join(output, name);
  mkdirSync(target, { recursive: true });
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}

const file = join(output, 'dossier.json');
try {
  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(file, dossier);
} catch (error) {
  if (!(error instanceof DossierError && error.message.includes('screenshots/ holds no image'))) throw error;
  console.warn('Pending screenshots. Run again after adding the race renders.');
  writeFileSync(file, JSON.stringify({ status: 'pending screenshots', images: [] }));
}
