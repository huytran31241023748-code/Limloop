import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import { query } from "./db";
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export async function currentUser() {
  const token = (await cookies()).get("limloop_session")?.value;
  if (!token) return null;
  const { rows } = await query(
    "SELECT u.id,u.name,u.email,u.role,u.addresses FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=$1 AND s.expires_at>now()",
    [digest(token)],
  );
  return rows[0] ?? null;
}
export async function newSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await query(
    "INSERT INTO sessions(token,user_id,expires_at) VALUES($1,$2,$3)",
    [digest(token), userId, new Date(Date.now() + 7 * 86400000)],
  );
  (await cookies()).set("limloop_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 86400,
  });
}
export async function logout() {
  const c = await cookies();
  const token = c.get("limloop_session")?.value;
  if (token)
    await query("DELETE FROM sessions WHERE token=$1", [digest(token)]);
  c.delete("limloop_session");
}
export async function rateLimit(key: string, max = 15) {
  const { rows } = await query(
    `INSERT INTO rate_limits(key,count,reset_at) VALUES($1,1,now()+interval '15 minutes') ON CONFLICT(key) DO UPDATE SET count=CASE WHEN rate_limits.reset_at<now() THEN 1 ELSE rate_limits.count+1 END,reset_at=CASE WHEN rate_limits.reset_at<now() THEN now()+interval '15 minutes' ELSE rate_limits.reset_at END RETURNING count`,
    [key],
  );
  if (rows[0].count > max)
    throw Error("Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.");
}
