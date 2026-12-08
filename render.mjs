// Parent-run local renderer: screenshots page.html at 1024x1024 into
// assets/entry-final.png using a system Chromium/Chrome binary.
//
// This intentionally uses the Chromium CLI screenshot mode rather than a
// browser-automation library, so it needs no installed dependencies.
// Binary resolution order: $CHROMIUM_BIN, then the first of
// chromium / chromium-browser / google-chrome found on PATH.
// If none exists, install Chromium or set CHROMIUM_BIN to its full path.
//
// The inline script in page.html runs synchronously on load, so the
// screenshot taken after load already shows the filled streak slots.
// No virtual-time flag is used: it hangs headless Chromium on this VM.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const MAX_BYTES = 1048576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const pagePath = join(here, "page.html");
const assetsDir = join(here, "assets");
const outputPath = join(assetsDir, "entry-final.png");

function findOnPath(command) {
  const result = spawnSync("which", [command], { encoding: "utf8" });
  if (result.status === 0) {
    const found = result.stdout.trim().split("\n")[0].trim();
    if (found) return found;
  }
  return null;
}

function resolveChromium() {
  if (process.env.CHROMIUM_BIN) {
    if (!existsSync(process.env.CHROMIUM_BIN)) {
      fail(`CHROMIUM_BIN does not exist: ${process.env.CHROMIUM_BIN}`);
    }
    return process.env.CHROMIUM_BIN;
  }
  for (const candidate of ["chromium", "chromium-browser", "google-chrome"]) {
    const found = findOnPath(candidate);
    if (found) return found;
  }
  return null;
}

function fail(message) {
  console.error(`render.mjs: ${message}`);
  process.exit(1);
}

if (!existsSync(pagePath)) {
  fail(`page.html not found at ${pagePath}`);
}

const chromium = resolveChromium();
if (!chromium) {
  fail(
    "no Chromium binary found; set CHROMIUM_BIN or install chromium, " +
      "chromium-browser, or google-chrome",
  );
}

mkdirSync(assetsDir, { recursive: true });

const args = [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "--window-size=1024,1024",
  "--timeout=15000",
  `--screenshot=${outputPath}`,
  pathToFileURL(pagePath).href,
];

const run = spawnSync(chromium, args, { encoding: "utf8" });
if (run.stdout) process.stdout.write(run.stdout);
if (run.stderr) process.stderr.write(run.stderr);
if (run.error) {
  fail(`failed to launch ${chromium}: ${run.error.message}`);
}
if (run.status !== 0) {
  fail(`Chromium exited with status ${run.status}`);
}
if (!existsSync(outputPath)) {
  fail(`screenshot was not created at ${outputPath}`);
}

const bytes = readFileSync(outputPath);
const size = statSync(outputPath).size;

// PNG signature is 8 bytes; the IHDR chunk then holds width and height
// as big-endian uint32 at byte offsets 16 and 20.
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng =
  bytes.length >= 24 && pngSignature.every((value, i) => bytes[i] === value);
if (!isPng) {
  fail(`${outputPath} is not a valid PNG file`);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail(
    `expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}, got ${width}x${height}`,
  );
}
if (size > MAX_BYTES) {
  fail(`PNG is ${size} bytes, over the ${MAX_BYTES} byte limit`);
}

const sha256 = createHash("sha256").update(bytes).digest("hex");
console.log(`Wrote ${outputPath}`);
console.log(`Dimensions: ${width}x${height}`);
console.log(`Bytes: ${size}`);
console.log(`SHA256: ${sha256}`);
