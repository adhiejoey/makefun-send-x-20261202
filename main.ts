// Send X to @hammsyyh_ — make.fun entry.
// This program takes POST.json, which holds the URL of the X post
// submitted for this bounty, and copies it unchanged into the output
// directory. The post itself is the entry: its link is what the judges
// check, so this script does nothing to the post — it only validates
// the POST.json link and delivers an identical copy of POST.json.
//
// Environment variables:
//   MAKEFUN_BOT_DIR     - repository root (default: /bot)
//   MAKEFUN_OUTPUT_DIR  - output directory (default: /output)

import { copyFile, mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(botDir, "POST.json");
const destination = join(outputDir, "POST.json");

// Validate POST.json before copying it: it must parse as JSON and its
// `url` field must be a string holding an X post URL such as
// https://x.com/<handle>/status/<digits> (twitter.com, www./mobile.
// prefixes and /i/web/status/<id> forms are accepted too).
let postUrl;
try {
  const parsed = JSON.parse(await readFile(source, "utf8"));
  postUrl = parsed?.url;
} catch (error) {
  console.error(`Invalid POST.json at ${source}: it does not parse as JSON: ${error}`);
  process.exit(1);
}
const postUrlPattern = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:i\/web\/status\/\d+|[A-Za-z0-9_]+\/status\/\d+)$/;
if (typeof postUrl !== "string" || !postUrlPattern.test(postUrl)) {
  console.error(
    `Invalid POST.json at ${source}: its "url" field must be a string like https://x.com/<handle>/status/<digits>, got: ${JSON.stringify(postUrl)}`,
  );
  process.exit(1);
}

try {
  await mkdir(outputDir, { recursive: true });
} catch (error) {
  console.error(`Failed to create output directory ${outputDir}: ${error}`);
  process.exit(1);
}

try {
  await copyFile(source, destination);
  const copied = await readFile(destination);
  const original = await readFile(source);
  if (!copied.equals(original)) {
    console.error(`Verification failed for ${destination}: copied POST.json differs from ${source}`);
    process.exit(1);
  }
} catch (error) {
  console.error(`Failed to copy ${source} to ${destination}: ${error}`);
  process.exit(1);
}

console.log(`Verified copy: ${destination} is byte-identical to ${source}`);
