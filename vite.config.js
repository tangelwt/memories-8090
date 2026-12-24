import { defineConfig } from "vite";

export default defineConfig({
  appType: "spa",
  define: {
    __GOOGLE_REWARDED_AD_UNIT__: JSON.stringify(process.env.GOOGLE_REWARDED_AD_UNIT || ""),
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
});
