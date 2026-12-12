import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages 部署路径：https://12314414.github.io/today-eats/
export default defineConfig({
  base: "/today-eats/",
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      // 优先匹配：/api/industry/* → Python 8788
      "/api/industry":   { target: "http://localhost:8788", changeOrigin: true },
      // 其余 /api/* → Node 8787（含 /api/transfer POST）
      "/api":            { target: "http://localhost:8787", changeOrigin: true },
    },
  },
});
