import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

/** GitHub Pages project site: BASE_PATH=/pulse-perch-everywhere/ npm run build */
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("@reown") || id.includes("@walletconnect")) {
            return "wc";
          }
          if (id.includes("@trezor")) return "trezor";
          if (id.includes("viem") || id.includes("ox") || id.includes("abitype")) {
            return "viem";
          }
          if (id.includes("react-dom") || id.includes("/react/")) return "react";
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5174,
    strictPort: true,
    // Windows locks (Chrome Cookies, open brand images) kill Vite watchers (EBUSY).
    watch: {
      ignored: [
        "**/tmp-chrome-*/**",
        "**/tmp-wc-*.json",
        "**/tmp-wc-*.txt",
        "**/tmp-ext-*.json",
        "**/public/sw-brands/**",
      ],
    },
  },
});
