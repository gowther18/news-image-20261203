// The World Today, 3 December 2026 — entry program.
//
// The picture lives in this repository as entry.png (a 1024x1024 front
// page composed for the day). The grader wants those exact bytes at
// /output/entry.png, so this program's whole job is to put them there:
// make the output folder, copy the file, and confirm the copy landed
// whole. No network, no dependencies — Node's standard library only.
//
// Locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const picture = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

// The gate wants a whole PNG or JPEG of at most 1 MiB and 1024x1024.
// The shipped picture is built to fit; this check only speaks up on
// stderr if a future edit ever breaks that, it never blocks the copy.
function warnIfOversized(file: string): void {
  const head = readFileSync(file).subarray(0, 24);
  const isPng = head.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (isPng) {
    const width = head.readUInt32BE(16);
    const height = head.readUInt32BE(20);
    if (width > 1024 || height > 1024) {
      console.error(`entry.png is ${width}x${height}, past the 1024x1024 gate`);
    }
  }
  const bytes = statSync(file).size;
  if (bytes > 1048576) {
    console.error(`entry.png is ${bytes} bytes, past the 1 MiB gate`);
  }
}

warnIfOversized(picture);

mkdirSync(outDir, { recursive: true });
copyFileSync(picture, target);

const shipped = statSync(picture).size;
const landed = statSync(target).size;
if (landed !== shipped) {
  throw new Error(`copy came up short: ${landed} of ${shipped} bytes`);
}
console.log(`entry.png written (${landed} bytes)`);
