// BudgetKu — program penyerahan entry (Node 22, stdlib saja).
//
// Menyalin situs statis di app/ dan screenshot di screenshots/ dari repo
// ini ke direktori output, lalu menulis dossier.json memakai library
// make.fun yang divendor di vendor/makefun-frontend.ts. File vendor itu
// dibiarkan apa adanya — scorer membandingkan dossier dengan salinannya
// sendiri, jadi dossier harus dibuat dari library yang sama.
//
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang sama dengan yang dipakai gate scorer: teks dossier maksimal
// 160 KiB, maksimal 4 screenshot @ 256 KiB, app/ maksimal 993 entri / 16 MiB.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(
    join(outputDir, 'dossier.json'),
    buildDossier(outputDir, DOSSIER_LIMITS),
  );
}

handIn();
