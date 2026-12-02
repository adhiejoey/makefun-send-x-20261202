// Entry for the make.fun bounty "Send X to @hammsyyh_".
// This script copies POST.json (the URL of the submitted X post)
// from the repository root into the output directory.
//
// Environment variables:
//   MAKEFUN_BOT_DIR     - repository root (default: /bot)
//   MAKEFUN_OUTPUT_DIR  - output directory (default: /output)

import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(botDir, "POST.json");
const destination = join(outputDir, "POST.json");

try {
  await mkdir(outputDir, { recursive: true });
} catch (error) {
  console.error(`Failed to create output directory ${outputDir}: ${error}`);
  process.exit(1);
}

try {
  await copyFile(source, destination);
} catch (error) {
  console.error(`Failed to copy ${source} to ${destination}: ${error}`);
  process.exit(1);
}

console.log(`Copied ${source} to ${destination}`);
