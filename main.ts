// main.ts — hands The Lantern Keeper's Last Tide in for grading.
// Copies game/ and screenshots/ from this repository to the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and
// writes dossier.json with the kit's buildDossier, byte for byte.
// Deterministic: sorted traversal, no clock, no randomness, no network.
import { chmodSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot: string =
  process.env.MAKEFUN_BOT_DIR ?? fileURLToPath(new URL(".", import.meta.url));
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The bounty's gate caps. Only text_max_bytes shapes the dossier bytes;
// the rest make this program refuse exactly what the scorer refuses.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  chmodSync(targetDir, 0o755);
  const entries: string[] = readdirSync(sourceDir).sort();
  for (const name of entries) {
    const source: string = join(sourceDir, name);
    const target: string = join(targetDir, name);
    if (statSync(source).isDirectory()) {
      copyTree(source, target);
    } else {
      writeFileSync(target, readFileSync(source));
      chmodSync(target, 0o644);
    }
  }
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, "game"), join(outputDir, "game"));
copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));

const dossierPath: string = join(outputDir, "dossier.json");
writeFileSync(dossierPath, buildDossier(outputDir, caps));
chmodSync(dossierPath, 0o644);
console.log("main.ts: game/, screenshots/ and dossier.json written to " + outputDir);
