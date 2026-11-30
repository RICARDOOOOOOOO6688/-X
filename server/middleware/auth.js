import { COOKIE_NAME, getSession } from "../services/authService.js";

export function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      return part.slice(index + 1).trim();
    }
  }
  return null;
}

export function currentSession(req) {
  return getSession(readCookie(req, COOKIE_NAME));
}

export function requireAuth(req, res, next) {
  const session = currentSession(req);
  if (!session) {
    return res.status(401).json({ error: "未登录" });
  }
  req.admin = session;
  next();
}

export function requireSuper(req, res, next) {
  if (req.admin?.role !== "super") {
    return res.status(403).json({ error: "权限不足" });
  }
  next();
}
