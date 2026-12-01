import { Router } from "express";
import authRouter from "./auth.js";
import articlesRouter from "./articles.js";
import adminArticlesRouter from "./adminArticles.js";
import adminsRouter from "./admins.js";
import uploadsRouter from "./uploads.js";
import importDocxRouter from "./importDocx.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "zhihutongxin",
    time: new Date().toISOString(),
  });
});

router.use("/auth", authRouter);
router.use("/articles", articlesRouter);
router.use("/admin/articles", adminArticlesRouter);
router.use("/admin/admins", adminsRouter);
router.use("/admin/import/docx", importDocxRouter);
router.use("/upload", uploadsRouter);

export default router;
