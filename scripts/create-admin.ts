import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { query } from "../src/lib/db";
const rl = createInterface({ input: stdin, output: stdout });
try {
  const email = (await rl.question("Email quản trị: ")).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw Error("Email không hợp lệ.");
  const { rows } = await query("SELECT id FROM users WHERE email=$1", [email]);
  if (rows[0]) {
    await query("UPDATE users SET role='admin' WHERE id=$1", [rows[0].id]);
    console.log("Đã cấp quyền quản trị cho tài khoản đã đăng ký.");
  } else {
    const password = process.env.ADMIN_INITIAL_PASSWORD;
    if (!password || password.length < 12)
      throw Error(
        "Đặt ADMIN_INITIAL_PASSWORD trong môi trường (ít nhất 12 ký tự), hoặc đăng ký tài khoản trước rồi chạy lại.",
      );
    await query(
      "INSERT INTO users(id,name,email,password,role) VALUES($1,$2,$3,$4,'admin')",
      [randomUUID(), "Quản trị Limloop", email, await hash(password, 12)],
    );
    console.log("Đã tạo quản trị. Không đưa mật khẩu vào Git.");
  }
} catch (e: any) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  rl.close();
  process.exit(process.exitCode || 0);
}
