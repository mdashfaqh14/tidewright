import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
// Source lives in src/. `npm run build` writes one self-contained index.html to the repo root,
// so GitHub Pages can serve it straight from the main branch.
export default defineConfig({
  root: "src",
  plugins: [viteSingleFile()],
  build: { outDir: "..", emptyOutDir: false },
});
