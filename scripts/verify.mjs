import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import path from "node:path";
const base = "http://127.0.0.1:3107";
const password = randomBytes(24).toString("hex");
const env = {
  ...process.env,
  DATABASE_URL: "",
  LOCAL_DB_PATH: path.resolve(
    ".data",
    "verify-" + Date.now(),
    "fresh-install",
    "postgres",
  ),
  APP_ORIGIN: base,
  DEMO_PAYMENTS: process.env.DEMO_PAYMENTS ?? "false",
  ADMIN_EMAIL: "verification-admin@example.test",
  ADMIN_INITIAL_PASSWORD: password,
  TEST_BASE_URL: base,
  TEST_ADMIN_EMAIL: "verification-admin@example.test",
  TEST_ADMIN_PASSWORD: password,
};
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3107"],
  { env, stdio: ["ignore", "pipe", "pipe"] },
);
let logs = "";
server.stdout.on("data", (c) => (logs += c));
server.stderr.on("data", (c) => (logs += c));
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base + "/api/catalog")).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!ready) throw Error("Verification server failed to start. " + logs);
  const code = await new Promise((resolve) => {
    const p = spawn(process.execPath, ["scripts/smoke.mjs"], {
      env,
      stdio: "inherit",
    });
    p.on("exit", resolve);
    p.on("error", () => resolve(1));
  });
  if (code !== 0) throw Error("Application smoke checks failed.");
  console.log(
    "PASS: production build served successfully; application smoke checks complete.",
  );
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  server.kill();
}
