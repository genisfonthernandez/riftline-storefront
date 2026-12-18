import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const clips = JSON.parse(readFileSync(join(root, "video-clips.json"), "utf8"));
const output = join(root, "dist", "demo");

for (const name of clips) {
  const file = join(output, "video-study", `${name}.mp4`);
  if (!existsSync(file) || statSync(file).size === 0) {
    throw new Error(`Demo video missing: ${name}`);
  }
}

const scenes = readdirSync(join(output, "assets")).filter((file) => /^RiftScene-.*\.js$/.test(file));
if (!scenes.some((file) => readFileSync(join(output, "assets", file), "utf8").includes("video-study/"))) {
  throw new Error("Demo build does not enable video inside the RIFTLINE letters");
}

console.log(`Demo media ready: ${clips.length} video clips`);
