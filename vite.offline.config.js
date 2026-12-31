import { defineConfig } from "vite";

// A single classic script can run directly from file:// without a server.
export default defineConfig({
  build: {
    outDir: ".offline-build",
    emptyOutDir: true,
    lib: {
      entry: "src/main.js",
      name: "TajomstvoStarehoMesta",
      formats: ["iife"],
      fileName: () => "hra.js",
      cssFileName: "hra",
    },
    cssCodeSplit: false,
  },
});
