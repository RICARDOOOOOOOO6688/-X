import fs from "node:fs";

// 本地生产预览可读取 .env；Render 等平台直接用环境变量，无 .env 也正常。
if (fs.existsSync(".env") && typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(".env");
  } catch (error) {
    console.warn("[env] .env 读取失败：", error.message);
  }
}

const { createApp } = await import("./app.js");
const { PORT } = await import("./config.js");

const app = createApp();
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`[server] listening on 0.0.0.0:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
