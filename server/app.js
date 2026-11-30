import fs from "node:fs";
import path from "node:path";
import express from "express";
import { DIST_DIR, IS_PROD, UPLOAD_DIR } from "./config.js";
import "./db/database.js";
import { seedAdmin } from "./db/seed.js";
import apiRouter from "./routes/index.js";

export function createApp() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  seedAdmin();

  const app = express();
  app.disable("x-powered-by");
  if (IS_PROD) app.set("trust proxy", 1);
  app.use(express.json({ limit: "2mb" }));

  app.use("/api", apiRouter);
  app.use(
    "/uploads",
    express.static(UPLOAD_DIR, {
      index: false,
      fallthrough: true,
      setHeaders(res, filePath) {
        res.setHeader("X-Content-Type-Options", "nosniff");
        if (/\.(docx|doc|pdf)$/i.test(filePath)) {
          res.setHeader("Content-Disposition", "attachment");
        }
      },
    })
  );

  if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== "GET") return next();
      if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
        return next();
      }
      res.sendFile(path.join(DIST_DIR, "index.html"));
    });
  }

  app.use((req, res) => res.status(404).json({ error: "Not Found" }));

  app.use((err, req, res, next) => {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "文件过大" });
    }
    console.error("[server error]", err);
    res.status(err.status || 500).json({ error: err.expose ? err.message : "服务器错误" });
  });

  return app;
}
