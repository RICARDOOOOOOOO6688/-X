import { Router } from "express";
import { IS_PROD } from "../config.js";
import {
  COOKIE_NAME,
  SESSION_TTL_MS,
  createSession,
  deleteSession,
  findAdminByUsername,
  verifyPassword,
} from "../services/authService.js";
import { readCookie, requireAuth } from "../middleware/auth.js";

const router = Router();

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map();

function attemptState(ip) {
  const now = Date.now();
  const state = attempts.get(ip);
  if (!state || now - state.firstAt > WINDOW_MS) {
    const fresh = { count: 0, firstAt: now };
    attempts.set(ip, fresh);
    return fresh;
  }
  return state;
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: IS_PROD,
    path: "/",
    maxAge: SESSION_TTL_MS,
  };
}

function publicAdmin(admin) {
  return {
    id: admin.id,
    username: admin.username,
    displayName: admin.display_name || admin.username,
    role: admin.role,
  };
}

router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username ||
    !password
  ) {
    return res.status(400).json({ error: "请输入用户名和密码" });
  }

  const ip = req.ip || "unknown";
  if (attemptState(ip).count >= MAX_ATTEMPTS) {
    return res.status(429).json({ error: "尝试过于频繁，请稍后再试" });
  }

  const admin = findAdminByUsername(username.trim());
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    attemptState(ip).count += 1;
    return res.status(401).json({ error: "用户名或密码错误" });
  }

  attempts.delete(ip);
  const { token } = createSession(admin.id);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  res.json({ ok: true, admin: publicAdmin(admin) });
});

router.post("/logout", (req, res) => {
  deleteSession(readCookie(req, COOKIE_NAME));
  res.clearCookie(COOKIE_NAME, { path: "/" });
  res.json({ ok: true });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ admin: publicAdmin(req.admin) });
});

export default router;
