import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
process.env.LOCAL_DB_PATH = "memory://";
process.env.DATABASE_URL = "";
const { query, transaction, database } = await import("../src/lib/db");
const { createOrder, confirmQrOrder, expireOrders, releaseOrder, shippingFor } =
  await import("../src/lib/commerce");
const { customPrice } = await import("../src/lib/catalog");
const uid = randomUUID();
await query("INSERT INTO users(id,name,email,password) VALUES($1,$2,$3,$4)", [
  uid,
  "Test",
  "test-" + uid + "@example.test",
  "not-a-real-password",
]);
const address = {
  name: "Test Customer",
  phone: "0900000000",
  street: "Example address for testing",
  region: "hcm",
};
const variant = "tote-true-colors-bird-01";
test("server calculates totals; repeated checkout returns the same order", async () => {
  await query("UPDATE variants SET stock=5 WHERE id=$1", [variant]);
  const input = {
    key: randomUUID(),
    items: [{ variantId: variant, quantity: 2 }],
    address,
  };
  const first = await createOrder(uid, input),
    second = await createOrder(uid, input);
  assert.equal(first.id, second.id);
  assert.equal(first.subtotal, 438000);
  assert.equal(first.total, 463000);
  assert.equal(
    (await query("SELECT stock FROM variants WHERE id=$1", [variant])).rows[0]
      .stock,
    3,
  );
});
test("concurrent requests cannot sell one remaining item twice", async () => {
  await query("UPDATE variants SET stock=1 WHERE id=$1", [variant]);
  const results = await Promise.allSettled(
    [1, 2].map(() =>
      createOrder(uid, {
        key: randomUUID(),
        items: [{ variantId: variant, quantity: 1 }],
        address,
      }),
    ),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(
    (await query("SELECT stock FROM variants WHERE id=$1", [variant])).rows[0]
      .stock,
    0,
  );
});
test("expired reservations release stock exactly once", async () => {
  await query(
    "UPDATE orders SET expires_at=now()+interval '1 day' WHERE status='pending'",
  );
  await query("UPDATE variants SET stock=2 WHERE id=$1", [variant]);
  const o = await createOrder(uid, {
    key: randomUUID(),
    items: [{ variantId: variant, quantity: 1 }],
    address,
  });
  await query(
    "UPDATE orders SET expires_at=now()-interval '1 minute' WHERE id=$1",
    [o.id],
  );
  assert.equal(await confirmQrOrder(uid, o.id), false);
  assert.equal(await confirmQrOrder(uid, o.id), false);
  await transaction(expireOrders);
  await transaction(expireOrders);
  assert.equal(
    (await query("SELECT stock FROM variants WHERE id=$1", [variant])).rows[0]
      .stock,
    2,
  );
  assert.equal(
    (await query("SELECT status FROM orders WHERE id=$1", [o.id])).rows[0]
      .status,
    "expired",
  );
});
test("invalid quantity and incompatible custom material are rejected", async () => {
  await assert.rejects(() =>
    createOrder(uid, {
      key: randomUUID(),
      items: [{ variantId: variant, quantity: -1 }],
      address,
    }),
  );
  assert.throws(() => customPrice("pouch", "banner"));
  assert.equal(customPrice("tote", "banner"), 380000);
  assert.equal(shippingFor("other", 500000), 0);
  assert.equal(shippingFor("hcm", 219000), 25000);
});
after(async () => {
  const db = await database();
  if ("close" in db) await (db as any).close();
});
