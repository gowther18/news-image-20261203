// The World Today — full-day edition for Thursday, 3 December 2026.
//
// The front page itself ships in this repository as entry.png: a
// 1024x1024 picture composed for that one day's news. The grader reads
// exactly one file, /output/entry.png, and runs this program twice
// expecting identical bytes, so the work here is deliberately small:
// locate the shipped picture, sanity-check it against the gate limits,
// and write its bytes to the output folder unchanged.
//
// Run it locally the same way the grader does, with MAKEFUN_OUTPUT_DIR
// standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node standard library only; nothing here touches the network.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576; // 1 MiB gate ceiling
const MAX_SIDE = 1024; // gate ceiling per side, in pixels
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const sourcePath = join(repoDir, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.png");

function checkGateLimits(bytes: Buffer): void {
  if (bytes.length > MAX_BYTES) {
    throw new Error(`entry.png is ${bytes.length} bytes; the gate allows ${MAX_BYTES}`);
  }
  const signatureOk = PNG_SIGNATURE.every((value, index) => bytes[index] === value);
  if (!signatureOk) {
    throw new Error("entry.png does not start with the PNG signature");
  }
  // PNG IHDR: width and height are big-endian uint32 at offsets 16 and 20.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > MAX_SIDE || height > MAX_SIDE) {
    throw new Error(`entry.png is ${width}x${height}; the gate allows ${MAX_SIDE}x${MAX_SIDE}`);
  }
}

const picture = readFileSync(sourcePath);
checkGateLimits(picture);

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, picture);

// Read the output back and compare it byte for byte with the shipped
// picture: a short or altered write must fail loudly here, not at the
// grader, because both graded runs have to produce identical bytes.
const landed = readFileSync(outputPath);
if (!landed.equals(picture)) {
  throw new Error(
    `output differs from the shipped picture: ${landed.length} of ${picture.length} bytes`,
  );
}

console.log(`wrote ${outputPath} (${picture.length} bytes, verified identical)`);
