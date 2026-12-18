import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const clips = JSON.parse(readFileSync(join(root, "video-clips.json"), "utf8"));
const sources = clips.map((name) => {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid clip name: ${name}`);
  const source = join(root, "video-study", "web", `${name}.mp4`);
  if (!existsSync(source)) throw new Error(`Missing private preview clip: ${source}`);
  return { name, source };
});

const command = process.platform === "win32" ? "npm.cmd" : "npm";
const result = spawnSync(command, ["run", "build"], {
  cwd: root,
  env: { ...process.env, VITE_RIFTLINE_VIDEO_PREVIEW: "1" },
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);

const target = join(root, "dist", "client", "video-study");
mkdirSync(target, { recursive: true });
let bytes = 0;
for (const { name, source } of sources) {
  copyFileSync(source, join(target, `${name}.mp4`));
  bytes += statSync(source).size;
}
console.log(`Private preview ready: ${sources.length} clips, ${(bytes / 1024 / 1024).toFixed(1)} MiB in dist/client/video-study.`);
