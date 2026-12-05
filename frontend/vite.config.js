import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          whitespace: "preserve",
          comments: true,
        },
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:3000", changeOrigin: true },
      "/healthz": { target: "http://localhost:3000", changeOrigin: true },
      "/assets": { target: "http://localhost:3000", changeOrigin: true },
      "/nav-auth.js": { target: "http://localhost:3000", changeOrigin: true },
      "/assistant.js": { target: "http://localhost:3000", changeOrigin: true },
      "/pets-widget.js": { target: "http://localhost:3000", changeOrigin: true },
      "/favicon.ico": { target: "http://localhost:3000", changeOrigin: true },
      "/favicon.svg": { target: "http://localhost:3000", changeOrigin: true },
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
