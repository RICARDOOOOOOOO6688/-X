import { createApp } from "./app.js";
import { PORT } from "./config.js";

const app = createApp();
const server = app.listen(PORT, () => {
  console.log(`[server] http://localhost:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
