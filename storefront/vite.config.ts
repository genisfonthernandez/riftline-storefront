import { reactRouter } from "@react-router/dev/vite";
import { localHttps } from "@shopify/hydrogen/vite";
import { oxygen } from "@shopify/mini-oxygen/vite";
import tailwindcss from "@tailwindcss/vite";
import { createReadStream, statSync } from "node:fs";
import { basename, resolve } from "node:path";
import { defineConfig } from "vite";
import clips from "./video-clips.json" with { type: "json" };

const oxygenPlugins = oxygen();
const oxygenPlugin = oxygenPlugins.find((plugin) => plugin.name === "oxygen:main");
const enabled = process.env.npm_lifecycle_event === "dev:https";
const httpsOptions = { enabled };
const studyClips = new Set(clips.map((clip) => `${clip}.mp4`));

if (!oxygenPlugin?.api) {
  throw new Error("MiniOxygen plugin API is unavailable.");
}

// MiniOxygen infers the compatibility date 2026-10-01 from Hydrogen 2026.10.x, but its
// runtime doesn't support that date yet. Remove this override after MiniOxygen handles
// inferred dates that its runtime doesn't support.
oxygenPlugin.api.registerPluginOptions({ compatibilityDate: "2026-04-01" });

export default defineConfig({
  plugins: [
    localHttps(httpsOptions),
    tailwindcss(),
    ...oxygenPlugins,
    reactRouter(),
    {
      name: "local-lettering-video-study",
      apply: "serve",
      configureServer(server) {
        server.middlewares.use("/video-study", (request, response, next) => {
          const file = basename(request.url?.split("?")[0] ?? "");
          if (!studyClips.has(file)) return next();
          try {
            const path = resolve("video-study", "web", file);
            const total = statSync(path).size;
            const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
            const start = range ? Number(range[1]) : 0;
            const end = range?.[2] ? Math.min(Number(range[2]), total - 1) : total - 1;
            if (start >= total || end < start) {
              response.writeHead(416, { "Content-Range": `bytes */${total}` });
              response.end();
              return;
            }
            response.writeHead(range ? 206 : 200, {
              "Accept-Ranges": "bytes",
              "Content-Type": "video/mp4",
              "Content-Length": end - start + 1,
              ...(range ? { "Content-Range": `bytes ${start}-${end}/${total}` } : {}),
            });
            createReadStream(path, { start, end }).pipe(response);
          } catch {
            next();
          }
        });
      },
    },
  ],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    // Allow a strict Content-Security-Policy
    // without inlining assets as base64:
    assetsInlineLimit: 0,
  },
  ssr: {
    optimizeDeps: {
      /**
       * Include dependencies here if they throw CJS<>ESM errors.
       * For example, for the following error:
       *
       * > ReferenceError: module is not defined
       * >   at /Users/.../node_modules/example-dep/index.js:1:1
       *
       * Include 'example-dep' in the array below.
       * @see https://vitejs.dev/config/dep-optimization-options
       */
      include: [
        "react",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "react-dom",
        "react-dom/server",
        "react-router > set-cookie-parser",
        "react-router > cookie",
        "react-router",
      ],
    },
  },
  server: {
    allowedHosts: [".tryhydrogen.dev"],
  },
});
