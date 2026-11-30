import db from "./database.js";
import { hashPassword } from "../services/authService.js";

export function seedAdmin() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM admins").get();
  if (count > 0) return;

  const username = process.env.ADMIN_USERNAME || "admin";
  const password =
    process.env.ADMIN_PASSWORD ||
    (process.env.NODE_ENV === "production" ? null : "admin12345");

  if (!password) {
    throw new Error("生产环境必须通过 ADMIN_PASSWORD 环境变量设置初始管理员密码");
  }

  db.prepare(
    "INSERT INTO admins (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)"
  ).run(username, hashPassword(password), "管理员", "super");

  console.log(
    `[auth] 已创建初始管理员「${username}」` +
      (process.env.ADMIN_PASSWORD ? "" : "，开发默认密码 admin12345，请尽快修改")
  );
}
