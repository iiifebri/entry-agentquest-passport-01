// Sandbox entrypoint (Node 22): copies the bundled passport picture to
// /output/entry.png. The copy is byte-identical on every run by
// construction: no network, no timestamps, no randomness, and no image
// processing. Validation fails loudly so a bad bundle never ships quietly.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const OUTPUT_PATH = "/output/entry.png";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "assets", "entry-final.png");

if (!existsSync(sourcePath)) {
  throw new Error(`Bundled picture is missing: ${sourcePath}`);
}

const bytes = readFileSync(sourcePath);

if (bytes.length > MAX_BYTES) {
  throw new Error(
    `Bundled picture is ${bytes.length} bytes, over the ${MAX_BYTES} byte limit: ${sourcePath}`,
  );
}

// PNG signature is 8 bytes; the IHDR chunk then holds width and height
// as big-endian uint32 at byte offsets 16 and 20.
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng =
  bytes.length >= 24 &&
  pngSignature.every((value, i) => bytes[i] === value) &&
  bytes.toString("ascii", 12, 16) === "IHDR";
if (!isPng) {
  throw new Error(`Bundled picture is not a valid PNG file: ${sourcePath}`);
}

const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  throw new Error(
    `Bundled picture must be ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}, got ${width}x${height}: ${sourcePath}`,
  );
}

mkdirSync("/output", { recursive: true });
copyFileSync(sourcePath, OUTPUT_PATH);
