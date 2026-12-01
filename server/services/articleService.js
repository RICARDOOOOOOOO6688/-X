import db from "../db/database.js";

function safeParseTags(value) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function rowToArticle(row, withContent) {
  const article = {
    id: Number(row.id),
    title: row.title,
    category: row.category || "",
    summary: row.summary || "",
    coverUrl: row.cover_url || "",
    coverAlt: row.cover_alt || "",
    status: row.status,
    tags: safeParseTags(row.tags),
    authorId: row.author_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at || null,
  };
  if (withContent) article.contentHtml = row.content_html || "";
  return article;
}

function attachmentsOf(articleId) {
  return db
    .prepare(
      "SELECT id, file_name, url, mime, size FROM article_attachments WHERE article_id = ? ORDER BY id"
    )
    .all(articleId)
    .map((row) => ({
      id: Number(row.id),
      name: row.file_name,
      url: row.url,
      mime: row.mime,
      size: row.size,
    }));
}

export function getArticleById(id, { withContent = true } = {}) {
  if (!Number.isInteger(id)) return null;
  const row = db.prepare("SELECT * FROM articles WHERE id = ?").get(id);
  if (!row) return null;
  const article = rowToArticle(row, withContent);
  article.attachments = attachmentsOf(id);
  return article;
}

export function listPublished() {
  return db
    .prepare(
      `SELECT * FROM articles WHERE status = 'published'
       ORDER BY COALESCE(published_at, updated_at) DESC`
    )
    .all()
    .map((row) => rowToArticle(row, false));
}

export function listAll({ status, q, page = 1, pageSize = 10 } = {}) {
  const clauses = [];
  const params = [];

  if (status === "draft" || status === "published") {
    clauses.push("status = ?");
    params.push(status);
  }

  const keyword = typeof q === "string" ? q.trim() : "";
  if (keyword) {
    clauses.push("(title LIKE ? OR summary LIKE ? OR category LIKE ?)");
    const like = `%${keyword}%`;
    params.push(like, like, like);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const total = db
    .prepare(`SELECT COUNT(*) AS total FROM articles ${where}`)
    .get(...params).total;

  const size = Math.min(100, Math.max(1, Number(pageSize) || 10));
  const current = Math.max(1, Number(page) || 1);
  const offset = (current - 1) * size;

  const rows = db
    .prepare(`SELECT * FROM articles ${where} ORDER BY updated_at DESC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);

  return {
    items: rows.map((row) => rowToArticle(row, false)),
    total: Number(total),
    page: current,
    pageSize: size,
  };
}

function saveAttachments(articleId, attachments) {
  db.prepare("DELETE FROM article_attachments WHERE article_id = ?").run(articleId);
  if (!Array.isArray(attachments)) return;
  const insert = db.prepare(
    `INSERT INTO article_attachments (article_id, file_name, stored_name, url, mime, size)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  for (const item of attachments) {
    if (!item || typeof item.url !== "string") continue;
    const url = item.url.trim();
    if (!url.startsWith("/uploads/")) continue;
    insert.run(
      articleId,
      String(item.name || "附件"),
      url.replace("/uploads/", ""),
      url,
      item.mime || null,
      Number(item.size) || 0
    );
  }
}

export function createArticle(data, authorId) {
  const status = data.status === "published" ? "published" : "draft";
  const publishedAt = status === "published" ? new Date().toISOString() : null;
  const info = db
    .prepare(
      `INSERT INTO articles
       (title, category, summary, cover_url, cover_alt, content_html, status, tags, author_id, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.title,
      data.category || null,
      data.summary || null,
      data.coverUrl || null,
      data.coverAlt || null,
      data.contentHtml || "",
      status,
      JSON.stringify(data.tags || []),
      authorId || null,
      publishedAt
    );
  const id = Number(info.lastInsertRowid);
  if (data.attachments !== undefined) saveAttachments(id, data.attachments);
  return getArticleById(id);
}

export function updateArticle(id, data) {
  const existing = db.prepare("SELECT * FROM articles WHERE id = ?").get(id);
  if (!existing) return null;

  const status =
    data.status === undefined
      ? existing.status
      : data.status === "published"
        ? "published"
        : "draft";
  let publishedAt = existing.published_at;
  if (status === "published" && !publishedAt) publishedAt = new Date().toISOString();
  if (status === "draft") publishedAt = null;

  db.prepare(
    `UPDATE articles SET
       title = ?, category = ?, summary = ?, cover_url = ?, cover_alt = ?,
       content_html = ?, tags = ?, status = ?, published_at = ?,
       updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    data.title ?? existing.title,
    data.category ?? existing.category,
    data.summary ?? existing.summary,
    data.coverUrl ?? existing.cover_url,
    data.coverAlt ?? existing.cover_alt,
    data.contentHtml ?? existing.content_html,
    data.tags !== undefined ? JSON.stringify(data.tags || []) : existing.tags,
    status,
    publishedAt,
    id
  );

  if (data.attachments !== undefined) saveAttachments(id, data.attachments);
  return getArticleById(id);
}

export function deleteArticle(id) {
  const info = db.prepare("DELETE FROM articles WHERE id = ?").run(id);
  return info.changes > 0;
}
