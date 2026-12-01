import { spawn } from "node:child_process";

// Render 会注入 RENDER / NODE_ENV=production / PORT：此时直接跑生产服务器。
// 本地（双击启动网站.bat）则拉起 Vite 开发服务器，行为不变。
const isProduction =
  Boolean(process.env.RENDER) || process.env.NODE_ENV === "production";

if (isProduction) {
  await import("../server/index.js");
} else {
  const child = spawn("npm run dev -- --port 5180 --open", {
    stdio: "inherit",
    shell: true,
  });
  child.on("exit", (code) => process.exit(code ?? 0));
  const stop = () => {
    try {
      child.kill();
    } catch {
      /* ignore */
    }
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
