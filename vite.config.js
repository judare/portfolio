import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// A named process in Activity Monitor / ps instead of a bare "node"
const processName = {
  name: "process-name",
  configureServer() {
    process.title = "juan-web";
  },
  configurePreviewServer() {
    process.title = "juan-preview";
  },
};

export default defineConfig({
  plugins: [react(), processName],
  server: { port: 4173, host: "127.0.0.1" },
  preview: { port: 4174, host: "127.0.0.1" },
  build: {
    rollupOptions: {
      input: { main: "index.html", classic: "classic/index.html" },
    },
  },
});
