import { randomUUID } from "node:crypto";
import { transaction, query, type Executor } from "./db";
export function shippingFor(region: string, subtotal: number) {
  return subtotal >= 500000 ? 0 : region === "hcm" ? 25000 : 35000;
}
export async function expireOrders(db: Executor) {
  const { rows } = await db.query(
    "SELECT * FROM orders WHERE status='pending' AND payment='unpaid' AND expires_at<=clock_timestamp() FOR UPDATE",
  );
  for (const o of rows) await releaseOrder(db, o, "expired");
}
export async function releaseOrder(db: Executor, o: any, status: string) {
  for (const item of o.items)
    if (item.variantId)
      await db.query("UPDATE variants SET stock=stock+$1 WHERE id=$2", [
        item.quantity,
        item.variantId,
      ]);
  await db.query(
    "UPDATE orders SET status=$1,expires_at=NULL,payment=CASE WHEN payment='demo_paid' THEN 'demo_refunded' ELSE payment END WHERE id=$2",
    [status, o.id],
  );
}
export async function confirmQrOrder(userId: string, id: string) {
  return transaction(async (db) => {
    const { rows } = await db.query(
      "SELECT * FROM orders WHERE id=$1 AND user_id=$2 FOR UPDATE",
      [id, userId],
    );
    const order = rows[0];
    if (!order || order.payment_method !== "qr") return false;
    if (order.payment === "demo_paid") return true;
    if (order.status !== "pending" || order.payment !== "unpaid") return false;
    const updated = await db.query(
      "UPDATE orders SET payment='demo_paid',status='confirmed',expires_at=NULL WHERE id=$1 AND expires_at>clock_timestamp() RETURNING id",
      [id],
    );
    if (updated.rows.length) return true;
    await releaseOrder(db, order, "expired");
    return false;
  });
}
export async function createOrder(
  userId: string,
  input: {
    key: string;
    items: { variantId: string; quantity: number }[];
    address: any;
    paymentMethod?: "qr" | "card" | "cod";
  },
) {
  return transaction(async (db) => {
    await expireOrders(db);
    await db.query("SELECT id FROM users WHERE id=$1 FOR UPDATE", [userId]);
    const existing = await db.query(
      "SELECT * FROM orders WHERE idempotency=$1",
      [userId + ":" + input.key],
    );
    if (existing.rows[0]) return existing.rows[0];
    const merged = new Map<string, number>();
    for (const item of input.items)
      merged.set(
        item.variantId,
        (merged.get(item.variantId) || 0) + item.quantity,
      );
    if (!merged.size || merged.size > 20) throw Error("Giỏ hàng không hợp lệ.");
    const items = [];
    let subtotal = 0;
    for (const [id, quantity] of [...merged].sort()) {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10)
        throw Error("Số lượng phải từ 1 đến 10.");
      const { rows } = await db.query(
        "SELECT v.*,p.name,p.price,p.active FROM variants v JOIN products p ON p.id=v.product_id WHERE v.id=$1 FOR UPDATE OF v",
        [id],
      );
      const v = rows[0];
      if (!v || !v.active || v.stock < quantity)
        throw Error("Sản phẩm không còn đủ hàng. Vui lòng cập nhật giỏ hàng.");
      await db.query("UPDATE variants SET stock=stock-$1 WHERE id=$2", [
        quantity,
        id,
      ]);
      subtotal += v.price * quantity;
      items.push({
        variantId: id,
        productId: v.product_id,
        name: v.name,
        label: v.label,
        image: v.image,
        price: v.price,
        quantity,
      });
    }
    const shipping = shippingFor(input.address.region, subtotal);
    const id = "LL-" + randomUUID().slice(0, 8).toUpperCase();
    const method = input.paymentMethod || "qr";
    const cod = method === "cod";
    const { rows } = await db.query(
      "INSERT INTO orders(id,user_id,idempotency,items,subtotal,shipping,total,address,expires_at,payment_method,status,payment) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *",
      [
        id,
        userId,
        userId + ":" + input.key,
        JSON.stringify(items),
        subtotal,
        shipping,
        subtotal + shipping,
        JSON.stringify(input.address),
        cod ? null : new Date(Date.now() + (method === "qr" ? 10 : 30) * 60000),
        method,
        cod ? "confirmed" : "pending",
        cod ? "cod_due" : "unpaid",
      ],
    );
    return rows[0];
  });
}
export async function listCatalog() {
  await transaction(expireOrders);
  const { rows } = await query(
    "SELECT p.*,COALESCE(jsonb_agg(jsonb_build_object('id',v.id,'label',v.label,'image',v.image,'stock',v.stock)) FILTER (WHERE v.id IS NOT NULL),'[]') AS variants FROM products p LEFT JOIN variants v ON v.product_id=p.id WHERE p.active=true GROUP BY p.id",
  );
  return rows;
}
