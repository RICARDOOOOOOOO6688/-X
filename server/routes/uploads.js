import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { UPLOAD_DIR } from "../config.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  defParamCharset: "utf8",
});

const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_DOCX = 15 * 1024 * 1024;
const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function detectImage(buffer) {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { kind: "image", ext: "png", mime: "image/png" };
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { kind: "image", ext: "jpg", mime: "image/jpeg" };
  }
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { kind: "image", ext: "webp", mime: "image/webp" };
  }
  if (buffer.toString("ascii", 0, 4) === "GIF8") {
    return { kind: "image", ext: "gif", mime: "image/gif" };
  }
  return null;
}

function isZip(buffer) {
  return (
    buffer.length > 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  );
}

router.post("/", requireAuth, (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err) return next(err);

    const file = req.file;
    if (!file) return res.status(400).json({ error: "未收到文件" });

    const name = file.originalname || "file";
    let info = detectImage(file.buffer);

    if (!info) {
      const looksDocx =
        isZip(file.buffer) &&
        (/\.docx$/i.test(name) || /wordprocessingml/i.test(file.mimetype || ""));
      if (!looksDocx) {
        return res.status(415).json({ error: "仅支持图片（png/jpg/webp/gif）或 docx 文件" });
      }
      info = { kind: "docx", ext: "docx", mime: DOCX_MIME };
    }

    const limit = info.kind === "image" ? MAX_IMAGE : MAX_DOCX;
    if (file.size > limit) {
      return res.status(413).json({ error: "文件过大" });
    }
    if (!file.buffer.length) {
      return res.status(400).json({ error: "文件为空" });
    }

    const storedName = `${crypto.randomUUID()}.${info.ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, storedName), file.buffer);

    res.json({
      file: {
        url: `/uploads/${storedName}`,
        name,
        mime: info.mime,
        size: file.size,
        kind: info.kind,
      },
    });
  });
});

export default router;
