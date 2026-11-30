import { spawn } from "node:child_process";

const children = [];

function start(command, args, options = {}) {
  const child = spawn(command, args, { stdio: "inherit", ...options });
  children.push(child);
  return child;
}

function shutdown(code = 0) {
  for (const child of children) {
    try {
      child.kill();
    } catch {
      /* ignore */
    }
  }
  process.exit(code);
}

const server = start(process.execPath, ["server/index.js"]);
const vite = start("npm run dev -- --port 5180 --strictPort --open", {
  shell: true,
});

server.on("exit", (code) => {
  if (code && code !== 0) {
    console.error(`[dev] 后端退出（code ${code}），已停止前端`);
    shutdown(code);
  }
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
