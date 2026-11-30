import { Router } from "express";
import { getArticleById, listPublished } from "../services/articleService.js";

const router = Router();

router.get("/", (req, res) => {
  res.json({ items: listPublished() });
});

router.get("/:id", (req, res) => {
  const article = getArticleById(Number(req.params.id));
  if (!article || article.status !== "published") {
    return res.status(404).json({ error: "文章不存在" });
  }
  res.json({ article });
});

export default router;
