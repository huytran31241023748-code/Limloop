import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import { products } from "./catalog";
import path from "node:path";
import { mkdir } from "node:fs/promises";
import { hash } from "bcryptjs";
import { randomUUID } from "node:crypto";
export type Executor = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: any[] }>;
};
const globalDB = globalThis as unknown as {
  limloopDb?: Promise<Executor>;
  limloopQueue?: Promise<void>;
};
async function initialize(): Promise<Executor> {
  if (process.env.VERCEL && !process.env.DATABASE_URL)
    throw Error("DATABASE_URL is required on Vercel.");
  const localPath =
    process.env.LOCAL_DB_PATH || path.join(process.cwd(), ".data", "postgres");
  if (!process.env.DATABASE_URL && localPath !== "memory://")
    await mkdir(localPath, { recursive: true });
  const db: Executor = process.env.DATABASE_URL
    ? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
    : new PGlite(localPath);
  for (const statement of schema
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean))
    await db.query(statement);
  await db.query(
    "ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method text NOT NULL DEFAULT 'qr'",
  );
  await db.query(
    "ALTER TABLE products ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}'",
  );
  for (const p of products) {
    await db.query(
      "INSERT INTO products(id,name,price,active,details) VALUES($1,$2,$3,true,$4) ON CONFLICT(id) DO NOTHING",
      [p.id, p.name, p.price, JSON.stringify(p)],
    );
    await db.query(
      "UPDATE products SET details=$1 WHERE id=$2 AND details='{}'",
      [JSON.stringify(p), p.id],
    );
    await db.query(
      "INSERT INTO variants(id,product_id,label,image,stock) VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO NOTHING",
      [p.id + "-01", p.id, "Mẫu 01", p.images[0], 5],
    );
    if (
      p.imageStatus === "verified-source" ||
      p.imageStatus === "illustration"
    ) {
      const placeholder = "/products/" + p.id + "-placeholder.svg";
      const previousGalleries = p.previousImages
        ? [[placeholder], p.previousImages]
        : [[placeholder]];
      for (const previous of previousGalleries) {
        await db.query(
          "UPDATE products SET details=jsonb_set(jsonb_set(details,'{images}',$1::jsonb),'{imageStatus}',to_jsonb($4::text)) WHERE id=$2 AND details->'images'=$3::jsonb",
          [
            JSON.stringify(p.images),
            p.id,
            JSON.stringify(previous),
            p.imageStatus,
          ],
        );
        await db.query(
          "UPDATE variants SET image=$1 WHERE id=$2 AND image=$3",
          [p.images[0], p.id + "-01", previous[0]],
        );
      }
    }
  }
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_INITIAL_PASSWORD) {
    if (process.env.ADMIN_INITIAL_PASSWORD.length < 12)
      throw Error("ADMIN_INITIAL_PASSWORD must have at least 12 characters.");
    await db.query(
      "INSERT INTO users(id,name,email,password,role) VALUES($1,$2,$3,$4,'admin') ON CONFLICT(email) DO NOTHING",
      [
        randomUUID(),
        "Quản trị Limloop",
        process.env.ADMIN_EMAIL.toLowerCase(),
        await hash(process.env.ADMIN_INITIAL_PASSWORD, 12),
      ],
    );
  }
  return db;
}
export function database() {
  return (globalDB.limloopDb ??= initialize());
}
export async function query(sql: string, params: unknown[] = []) {
  return (await database()).query(sql, params);
}
export async function transaction<T>(
  fn: (db: Executor) => Promise<T>,
): Promise<T> {
  const db = await database();
  if (db instanceof Pool) {
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const r = await fn(client);
      await client.query("COMMIT");
      return r;
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }
  const prior = globalDB.limloopQueue ?? Promise.resolve();
  let release!: () => void;
  globalDB.limloopQueue = new Promise<void>((r) => (release = r));
  await prior;
  try {
    await db.query("BEGIN");
    const r = await fn(db);
    await db.query("COMMIT");
    return r;
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  } finally {
    release();
  }
}
const schema = `
CREATE TABLE IF NOT EXISTS users(id text PRIMARY KEY,name text NOT NULL,email text UNIQUE NOT NULL,password text NOT NULL,role text NOT NULL DEFAULT 'customer',addresses jsonb NOT NULL DEFAULT '[]',created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS sessions(token text PRIMARY KEY,user_id text REFERENCES users(id) ON DELETE CASCADE,expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS products(id text PRIMARY KEY,name text NOT NULL,price integer NOT NULL CHECK(price>=0),active boolean NOT NULL DEFAULT true);
CREATE TABLE IF NOT EXISTS variants(id text PRIMARY KEY,product_id text REFERENCES products(id),label text NOT NULL,image text NOT NULL,stock integer NOT NULL CHECK(stock>=0));
CREATE TABLE IF NOT EXISTS orders(id text PRIMARY KEY,user_id text NOT NULL REFERENCES users(id),idempotency text UNIQUE NOT NULL,items jsonb NOT NULL,subtotal integer NOT NULL,shipping integer NOT NULL,total integer NOT NULL,address jsonb NOT NULL,status text NOT NULL DEFAULT 'pending',payment text NOT NULL DEFAULT 'unpaid',expires_at timestamptz,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS custom_requests(id text PRIMARY KEY,user_id text REFERENCES users(id),config jsonb NOT NULL,estimate integer NOT NULL,quote integer,reply text NOT NULL DEFAULT '',status text NOT NULL DEFAULT 'pending',created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS tickets(id text PRIMARY KEY,user_id text REFERENCES users(id),order_id text REFERENCES orders(id),kind text NOT NULL,message text NOT NULL,status text NOT NULL DEFAULT 'open',reply text NOT NULL DEFAULT '',created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS reviews(id text PRIMARY KEY,user_id text REFERENCES users(id),order_id text REFERENCES orders(id),product_id text REFERENCES products(id),rating integer NOT NULL CHECK(rating BETWEEN 1 AND 5),body text NOT NULL,UNIQUE(order_id,product_id));
CREATE TABLE IF NOT EXISTS events(id text PRIMARY KEY,kind text NOT NULL,product_id text,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS rate_limits(key text PRIMARY KEY,count integer NOT NULL,reset_at timestamptz NOT NULL);
`;
