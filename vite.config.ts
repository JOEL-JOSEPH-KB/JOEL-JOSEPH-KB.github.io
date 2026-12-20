import path from "path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), {
    name: "local-letterboxd",
    configureServer(server) {
      const refresh = () => execFile(process.platform === "win32" ? "python" : "python3",
        ["scripts/letterboxd.py"], { windowsHide: true }, error => {
          if (error) server.config.logger.warn("Letterboxd unavailable. Using saved watches.");
        });
      refresh();
      const timer = setInterval(refresh, 3600000);
      server.httpServer?.once("close", () => clearInterval(timer));
    },
  }],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
