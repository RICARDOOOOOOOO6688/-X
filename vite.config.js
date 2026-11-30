import net from "node:net";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

function isPortInUse(port) {
  return new Promise((resolve) => {
    const socket = net.connect(port, "127.0.0.1");
    const finish = (value) => {
      socket.destroy();
      resolve(value);
    };
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
    socket.setTimeout(400, () => finish(false));
  });
}

// 开发时在 Vite 进程内直接启动 Express，避免另开进程、关闭窗口后残留端口。
function embeddedApi() {
  return {
    name: "zhihutongxin-api",
    apply: "serve",
    async configureServer() {
      const root = process.cwd();
      const { PORT } = await import(
        pathToFileURL(path.resolve(root, "server/config.js")).href
      );

      if (await isPortInUse(PORT)) {
        console.log(`[api] 端口 ${PORT} 已在运行，复用已有后端`);
        return;
      }

      const { createApp } = await import(
        pathToFileURL(path.resolve(root, "server/app.js")).href
      );
      try {
        createApp().listen(PORT, () => {
          console.log(`[api] http://localhost:${PORT}`);
        });
      } catch (error) {
        console.error("[api] 后端启动失败：", error);
      }
    },
  };
}

export default defineConfig({
  plugins: [vue(), embeddedApi()],
  server: {
    proxy: {
      "/api": "http://localhost:3001",
      "/uploads": "http://localhost:3001",
    },
  },
});
