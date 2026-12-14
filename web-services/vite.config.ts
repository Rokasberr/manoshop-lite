import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { seo } from "./build/seo";

export default defineConfig({
  plugins: [react(), seo()],
  build: {
    sourcemap: false
  }
});
