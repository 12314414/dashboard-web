import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages 部署时，仓库名作为 base 路径
// 例：https://<user>.github.io/dashboard-web/ → base: "/dashboard-web/"
// 本地开发保持 "/"
export default defineConfig({
  plugins: [react()],
  // 部署到 GitHub Pages 时必须设置（仓库名）
  base: process.env.GITHUB_PAGES_BASE || "/",
  build: {
    outDir: "dist",
    sourcemap: false,
  },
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
