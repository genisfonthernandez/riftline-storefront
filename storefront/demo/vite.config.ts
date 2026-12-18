import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

const demoRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: demoRoot,
  base: "/riftline-storefront/",
  publicDir: fileURLToPath(new URL("../public", import.meta.url)),
  plugins: [tailwindcss()],
  define: {
    "import.meta.env.VITE_RIFTLINE_VIDEO_PREVIEW": JSON.stringify("1"),
  },
  resolve: {
    alias: { "~": fileURLToPath(new URL("../app", import.meta.url)) },
  },
  build: {
    outDir: fileURLToPath(new URL("../dist/demo", import.meta.url)),
    emptyOutDir: true,
  },
});
