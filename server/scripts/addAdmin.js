import db from "../db/database.js";
import { hashPassword } from "../services/authService.js";

const [username, password, role = "admin"] = process.argv.slice(2);

if (!username || !password) {
  console.error("用法: npm run add-admin -- <用户名> <密码> [super|admin]");
  process.exit(1);
}
if (!["super", "admin"].includes(role)) {
  console.error("角色只能是 super 或 admin");
  process.exit(1);
}

const existing = db
  .prepare("SELECT id FROM admins WHERE username = ?")
  .get(username);

if (existing) {
  db.prepare(
    "UPDATE admins SET password_hash = ?, role = ?, active = 1, updated_at = datetime('now') WHERE id = ?"
  ).run(hashPassword(password), role, existing.id);
  console.log(`已更新管理员「${username}」的密码与角色`);
} else {
  db.prepare(
    "INSERT INTO admins (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)"
  ).run(username, hashPassword(password), username, role);
  console.log(`已创建管理员「${username}」（${role}）`);
}
