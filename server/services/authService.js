import crypto from "node:crypto";
import db from "../db/database.js";

const SCRYPT_KEYLEN = 64;
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const COOKIE_NAME = "sid";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  const [algo, salt, hash] = stored.split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
  const expected = Buffer.from(hash, "hex");
  return (
    expected.length === derived.length &&
    crypto.timingSafeEqual(expected, derived)
  );
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function findAdminByUsername(username) {
  return db
    .prepare("SELECT * FROM admins WHERE username = ? AND active = 1")
    .get(username);
}

export function createSession(adminId) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());
  db.prepare(
    "INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)"
  ).run(hashToken(token), adminId, expiresAt);
  return { token, expiresAt };
}

export function getSession(token) {
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT s.expires_at, a.id, a.username, a.display_name, a.role, a.active
       FROM sessions s JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ?`
    )
    .get(hashToken(token));
  if (!row) return null;
  if (!row.active || new Date(row.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }
  return row;
}

export function deleteSession(token) {
  if (!token) return;
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}
