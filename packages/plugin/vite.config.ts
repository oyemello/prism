import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import fs from "fs";

export default defineConfig({
  plugins: [
    react(),
    {
      // Emit dist/ui/index.html that references the built JS with a relative path
      name: "figma-ui-html",
      closeBundle() {
        // Figma's plugin iframe blocks external <script src> from file:// URLs.
        // The only reliable approach is to inline the JS directly into the HTML.
        const uiJs = fs.readFileSync(resolve(__dirname, "dist/ui/ui.js"), "utf-8");
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Prism</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; font-size: 12px; background: #1e1e2e; color: #cdd6f4; height: 100vh; overflow: hidden; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script>${uiJs}</script>
</body>
</html>`;
        fs.mkdirSync(resolve(__dirname, "dist/ui"), { recursive: true });
        fs.writeFileSync(resolve(__dirname, "dist/ui/index.html"), html);
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        // Plugin sandbox (runs in Figma's JS engine, no DOM)
        plugin: resolve(__dirname, "src/plugin/code.ts"),
        // UI iframe — build main.tsx directly so HTML lands at the right path
        ui: resolve(__dirname, "src/ui/main.tsx"),
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === "plugin") return "plugin/code.js";
          return "ui/ui.js";
        },
        chunkFileNames: "ui/[name]-[hash].js",
        assetFileNames: "ui/assets/[name]-[hash][extname]",
      },
    },
    outDir: "dist",
    emptyOutDir: true,
    // Figma's plugin sandbox doesn't support ??, ?., private class fields, etc.
    // Target es2017 so ESBuild downcompiles them to compatible syntax.
    target: "es2017",
  },
  // Per-file ESBuild transforms — downcompile ?? and ?. for Figma sandbox
  esbuild: {
    target: "es2017",
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
});
