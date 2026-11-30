import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import mammoth from "mammoth";
import { UPLOAD_DIR } from "../config.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  defParamCharset: "utf8",
});

const EXT_BY_MIME = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/bmp": "bmp",
};

function isDocx(buffer, name, mimetype) {
  return (
    buffer.length > 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04 &&
    (/\.docx$/i.test(name) || /wordprocessingml/i.test(mimetype || ""))
  );
}

router.post("/", requireAuth, (req, res, next) => {
  upload.single("file")(req, res, async (err) => {
    if (err) return next(err);

    const file = req.file;
    if (!file) return res.status(400).json({ error: "未收到文件" });

    const name = file.originalname || "document.docx";
    if (!isDocx(file.buffer, name, file.mimetype)) {
      return res.status(415).json({ error: "请上传 .docx 文件" });
    }

    try {
      const result = await mammoth.convertToHtml(
        { buffer: file.buffer },
        {
          convertImage: mammoth.images.imgElement(async (image) => {
            const data = await image.read();
            const ext = EXT_BY_MIME[image.contentType] || "png";
            const stored = `${crypto.randomUUID()}.${ext}`;
            fs.writeFileSync(path.join(UPLOAD_DIR, stored), data);
            return { src: `/uploads/${stored}` };
          }),
        }
      );
      res.json({
        html: result.value,
        messages: result.messages.map((message) => message.message),
      });
    } catch (error) {
      console.error("[docx import]", error);
      res.status(422).json({ error: "文档解析失败，请确认是有效的 .docx 文件" });
    }
  });
});

export default router;
