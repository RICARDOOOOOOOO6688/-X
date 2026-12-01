import db from "../db/database.js";
import { hashPassword } from "./authService.js";

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  error.expose = true;
  return error;
}

function mapAdmin(row) {
  return {
    id: Number(row.id),
    username: row.username,
    displayName: row.display_name || row.username,
    role: row.role,
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getAdmin(id) {
  const row = db.prepare("SELECT * FROM admins WHERE id = ?").get(id);
  return row ? mapAdmin(row) : null;
}

function activeSuperCountExcluding(id) {
  return db
    .prepare("SELECT COUNT(*) AS count FROM admins WHERE role = 'super' AND active = 1 AND id <> ?")
    .get(id).count;
}

function deleteSessionsFor(id) {
  db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(id);
}

export function listAdmins() {
  return db.prepare("SELECT * FROM admins ORDER BY id").all().map(mapAdmin);
}

export function createAdmin(data) {
  const username = typeof data.username === "string" ? data.username.trim() : "";
  if (!username) throw httpError(400, "用户名不能为空");
  if (typeof data.password !== "string" || data.password.length < 6) {
    throw httpError(400, "密码至少 6 位");
  }
  if (data.role !== undefined && !["super", "admin"].includes(data.role)) {
    throw httpError(400, "角色无效");
  }
  if (db.prepare("SELECT id FROM admins WHERE username = ?").get(username)) {
    throw httpError(400, "用户名已存在");
  }

  const role = data.role === "super" ? "super" : "admin";
  const displayName =
    (typeof data.displayName === "string" && data.displayName.trim()) || username;
  const info = db
    .prepare(
      "INSERT INTO admins (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)"
    )
    .run(username, hashPassword(data.password), displayName, role);

  return getAdmin(Number(info.lastInsertRowid));
}

export function updateAdmin(id, data, actor) {
  const target = db.prepare("SELECT * FROM admins WHERE id = ?").get(id);
  if (!target) throw httpError(404, "管理员不存在");

  const role = data.role === undefined ? target.role : data.role;
  if (!["super", "admin"].includes(role)) throw httpError(400, "角色无效");
  const active = data.active === undefined ? Boolean(target.active) : Boolean(data.active);

  if (Number(target.id) === Number(actor.id)) {
    if (!active) throw httpError(400, "不能停用当前登录的账号");
    if (role !== target.role) throw httpError(400, "不能修改自己的角色");
  }

  if (target.role === "super" && (role !== "super" || !active)) {
    if (activeSuperCountExcluding(id) === 0) {
      throw httpError(400, "至少保留一名启用中的超级管理员");
    }
  }

  let passwordHash = target.password_hash;
  if (data.password !== undefined) {
    if (typeof data.password !== "string" || data.password.length < 6) {
      throw httpError(400, "密码至少 6 位");
    }
    passwordHash = hashPassword(data.password);
  }

  const displayName =
    data.displayName === undefined
      ? target.display_name
      : String(data.displayName).trim() || target.username;

  db.prepare(
    `UPDATE admins SET display_name = ?, role = ?, active = ?, password_hash = ?,
       updated_at = datetime('now')
     WHERE id = ?`
  ).run(displayName, role, active ? 1 : 0, passwordHash, id);

  if ((data.password !== undefined || !active) && Number(target.id) !== Number(actor.id)) {
    deleteSessionsFor(id);
  }

  return getAdmin(id);
}

export function deleteAdmin(id, actor) {
  const target = db.prepare("SELECT * FROM admins WHERE id = ?").get(id);
  if (!target) throw httpError(404, "管理员不存在");
  if (Number(target.id) === Number(actor.id)) {
    throw httpError(400, "不能删除当前登录的账号");
  }
  if (target.role === "super" && target.active && activeSuperCountExcluding(id) === 0) {
    throw httpError(400, "至少保留一名启用中的超级管理员");
  }
  db.prepare("DELETE FROM admins WHERE id = ?").run(id);
  return true;
}
