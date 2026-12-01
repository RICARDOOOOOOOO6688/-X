import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  createArticle,
  deleteArticle,
  getArticleById,
  listAll,
  updateArticle,
} from "../services/articleService.js";

const router = Router();

router.use(requireAuth);

function validate(data, partial) {
  if (!data || typeof data !== "object") return "请求体无效";
  if (!partial || data.title !== undefined) {
    if (typeof data.title !== "string" || !data.title.trim()) return "标题不能为空";
  }
  if (data.status !== undefined && !["draft", "published"].includes(data.status)) {
    return "状态无效";
  }
  if (data.contentHtml !== undefined && typeof data.contentHtml !== "string") {
    return "正文格式无效";
  }
  if (data.tags !== undefined && !Array.isArray(data.tags)) return "标签格式无效";
  if (data.attachments !== undefined && !Array.isArray(data.attachments)) {
    return "附件格式无效";
  }
  return null;
}

router.get("/", (req, res) => {
  const { status, q, page, pageSize } = req.query;
  res.json(listAll({ status, q, page: Number(page), pageSize: Number(pageSize) }));
});

router.get("/:id", (req, res) => {
  const article = getArticleById(Number(req.params.id));
  if (!article) return res.status(404).json({ error: "文章不存在" });
  res.json({ article });
});

router.post("/", (req, res) => {
  const error = validate(req.body, false);
  if (error) return res.status(400).json({ error });
  const article = createArticle(req.body, req.admin.id);
  res.status(201).json({ article });
});

router.put("/:id", (req, res) => {
  const error = validate(req.body, true);
  if (error) return res.status(400).json({ error });
  const article = updateArticle(Number(req.params.id), req.body);
  if (!article) return res.status(404).json({ error: "文章不存在" });
  res.json({ article });
});

router.delete("/:id", (req, res) => {
  if (!deleteArticle(Number(req.params.id))) {
    return res.status(404).json({ error: "文章不存在" });
  }
  res.json({ ok: true });
});

export default router;
