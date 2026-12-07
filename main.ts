// main.ts — hands "The Clockmaker's Moth" in.
// Standard library only. Copies game/ and screenshots/ into the output
// directory and writes dossier.json with buildDossier from the kit's
// vendor/makefun-game.ts. Runs twice and writes the same bytes both times:
// no timestamps, no randomness, files copied in sorted order.

import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(srcDir: string, destDir: string): number {
  let count = 0;
  mkdirSync(destDir, { recursive: true });
  const names = readdirSync(srcDir).sort();
  for (const name of names) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    const stat = lstatSync(src);
    if (stat.isSymbolicLink()) {
      throw new Error(`main.ts: refusing symlink ${src}`);
    }
    if (stat.isDirectory()) {
      count += copyTree(src, dest);
    } else if (stat.isFile()) {
      copyFileSync(src, dest);
      count += 1;
    }
  }
  return count;
}

function main(): void {
  const gameDir = join(REPO_ROOT, "game");
  const shotsDir = join(REPO_ROOT, "screenshots");
  const indexHtml = join(gameDir, "index.html");
  if (!existsSync(indexHtml)) {
    throw new Error("main.ts: game/index.html is missing");
  }
  if (!existsSync(shotsDir)) {
    throw new Error("main.ts: screenshots/ is missing");
  }
  const shotNames = readdirSync(shotsDir)
    .filter((n) => !n.startsWith("."))
    .sort();
  if (shotNames.length < 3 || shotNames.length > 4) {
    throw new Error(`main.ts: screenshots/ must hold 3 or 4 images, found ${shotNames.length}`);
  }

  // A fresh output directory, so the two grader runs write the same bytes.
  // Never delete OUT_DIR itself: in the grader it is a root-owned mountpoint
  // and this program runs as an unprivileged user (EPERM). Clear its entries.
  mkdirSync(OUT_DIR, { recursive: true });
  for (const name of readdirSync(OUT_DIR)) {
    rmSync(join(OUT_DIR, name), { recursive: true, force: true });
  }

  const gameFiles = copyTree(gameDir, join(OUT_DIR, "game"));
  const shotFiles = copyTree(shotsDir, join(OUT_DIR, "screenshots"));

  const dossier = buildDossier(OUT_DIR, CAPS);
  writeFileSync(join(OUT_DIR, "dossier.json"), dossier);

  console.log(
    `The Clockmaker's Moth: ${gameFiles} game files, ${shotFiles} screenshots (${shotNames.join(", ")}), dossier.json ${dossier.length} bytes -> ${OUT_DIR}`,
  );
}

main();
