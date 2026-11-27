// BudgetKu v3 — penyerahan entry (Node 22, stdlib saja). Program ini
// menyalin app/ dan screenshots/ dari repo ke direktori output, lalu
// menulis dossier.json lewat library make.fun yang divendor di
// vendor/makefun-frontend.ts. File vendor dibiarkan apa adanya: scorer
// membangun ulang dossier dari salinannya sendiri dan membandingkan
// keduanya byte per byte, jadi dossier harus lahir dari library yang sama.
//
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang sama dengan gate scorer: teks dossier maksimal 160 KiB,
// maksimal 4 screenshot @ 256 KiB, app/ maksimal 993 entri / 16 MiB.
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, LIMITS));
}

handIn();
