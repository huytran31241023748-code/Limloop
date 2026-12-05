import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
const base = process.env.TEST_BASE_URL || "http://localhost:3000";
function client() {
  let cookie = "";
  return async (path, body, origin = base) => {
    const r = await fetch(base + "/api/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        ...(cookie ? { cookie } : {}),
        ...(body === undefined
          ? {}
          : { origin, "content-type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = r.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    return { status: r.status, data: await r.json() };
  };
}
const a = client(),
  b = client();
const password = randomBytes(20).toString("hex");
for (const [c, n] of [
  [a, "A"],
  [b, "B"],
])
  assert.equal(
    (
      await c("auth/register", {
        name: "Khách kiểm thử " + n,
        email: randomUUID() + "@example.test",
        password,
      })
    ).status,
    200,
  );
assert.equal((await a("admin")).status, 403);
assert.equal(
  (
    await a(
      "support",
      { kind: "question", message: "CSRF should fail" },
      "https://example.invalid",
    )
  ).status,
  403,
);
const catalog = (await a("catalog")).data;
assert.equal(catalog.length, 12);
const v = catalog.find((p) => p.variants[0]?.stock > 0).variants[0];
const address = {
  name: "Khách kiểm thử",
  phone: "0900000000",
  street: "Địa chỉ kiểm thử nội bộ",
  region: "hcm",
};
const order = (
  await a("orders", {
    key: randomUUID(),
    paymentMethod: "qr",
    items: [{ variantId: v.id, quantity: 1 }],
    address,
  })
).data;
assert.ok(order.id);
assert.equal((await b("orders/" + order.id)).status, 404);
const detail = await a("orders/" + order.id);
assert.ok(detail.data.qr?.startsWith("data:image/png;base64,"));
assert.equal(detail.data.qrUrl, `${base}/don-hang/${order.id}`);
const remaining = new Date(detail.data.expires_at).getTime() - detail.data.serverTime;
assert.ok(remaining > 590_000 && remaining <= 600_000, `QR remaining: ${remaining}`);
assert.equal(
  (await b("orders/" + order.id, { action: "confirm-qr" })).status,
  409,
);
assert.equal(
  (await a("orders/" + order.id, { action: "confirm-qr" })).status,
  200,
);
assert.equal(
  (await a("orders/" + order.id, { action: "confirm-qr" })).status,
  200,
);
assert.equal((await a("orders/" + order.id)).data.payment, "demo_paid");
assert.equal(
  (
    await a("reviews", {
      orderId: order.id,
      productId: v.product_id || v.id.replace(/-01$/, ""),
      rating: 5,
      body: "Không được đánh giá trước khi hoàn tất.",
    })
  ).status,
  400,
);
assert.equal((await a("orders/" + order.id, { action: "cancel" })).status, 200);
assert.equal(
  (await a("orders/" + order.id, { action: "confirm-qr" })).status,
  409,
);
assert.equal(
  (await a("account", { name: address.name, addresses: [address] })).status,
  200,
);
const request = (
  await a("custom", {
    model: "tote",
    material: "nylon-ep",
    color: "ocean",
    note: "Yêu cầu kiểm thử",
  })
).data;
assert.ok(request.id);
assert.equal(
  (await a("custom/" + request.id, { action: "accept" })).status,
  400,
);
assert.equal(
  (
    await b("support", {
      kind: "return",
      orderId: order.id,
      message: "Không sở hữu đơn này",
    })
  ).status,
  400,
);
assert.equal(
  (
    await a("support", {
      kind: "question",
      orderId: order.id,
      message: "Yêu cầu hỗ trợ kiểm thử.",
    })
  ).status,
  200,
);
const card = await a("orders", {
    key: randomUUID(),
    paymentMethod: "card",
    items: [{ variantId: v.id, quantity: 1 }],
    address,
});
if (process.env.DEMO_PAYMENTS === "true") {
  assert.equal(card.status, 200);
  assert.equal((await a("orders/" + card.data.id)).data.qr, null);
  assert.equal((await a("orders/" + card.data.id, { action: "demo-pay" })).status, 200);
  await a("orders/" + card.data.id, { action: "cancel" });
} else {
  assert.equal(card.status, 400);
}
const cod = (
  await a("orders", {
    key: randomUUID(),
    paymentMethod: "cod",
    items: [{ variantId: v.id, quantity: 1 }],
    address,
  })
).data;
assert.equal(cod.status, "confirmed");
assert.equal(cod.payment, "cod_due");
assert.equal(cod.expires_at, null);
assert.equal((await a("orders/" + cod.id, { action: "confirm-qr" })).status, 409);
assert.equal((await a("orders/" + cod.id, { action: "demo-pay" })).status, 400);
console.log(
  "PASS: đăng ký, phiên đăng nhập, phân quyền, CSRF, tạo đơn, QR, thanh toán demo, hủy, đánh giá, địa chỉ, đặt làm và hỗ trợ.",
);
if (process.env.TEST_ADMIN_EMAIL && process.env.TEST_ADMIN_PASSWORD) {
  const admin = client();
  assert.equal(
    (
      await admin("auth/login", {
        email: process.env.TEST_ADMIN_EMAIL,
        password: process.env.TEST_ADMIN_PASSWORD,
      })
    ).status,
    200,
  );
  assert.equal((await admin("admin")).status, 200);
  assert.equal(
    (
      await admin("admin/custom", {
        id: request.id,
        status: "quoted",
        quote: 350000,
        reply: "Hoàn thiện trong 7 ngày sau xác nhận.",
      })
    ).status,
    200,
  );
  const accepted = await a("custom/" + request.id, { action: "accept" });
  assert.ok(accepted.data.orderId);
  assert.equal(
    (await a("custom/" + request.id, { action: "accept" })).data.orderId,
    accepted.data.orderId,
  );
  const customOrder = (await a("orders/" + accepted.data.orderId)).data;
  assert.equal(customOrder.payment, "cod_due");
  assert.equal(customOrder.status, "confirmed");
  assert.match(customOrder.items[0].image, /^\/editorial\/custom-.+\.webp$/);
  assert.equal(
    (
      await admin("admin/order", {
        id: accepted.data.orderId,
        status: "completed",
      })
    ).status,
    400,
  );
  for (const status of ["processing", "shipping", "completed"])
    assert.equal(
      (await admin("admin/order", { id: accepted.data.orderId, status }))
        .status,
      200,
    );
  assert.equal(
    (await a("orders/" + accepted.data.orderId, { action: "cancel" })).status,
    400,
  );
  for (const status of ["processing", "shipping", "completed"])
    assert.equal(
      (await admin("admin/order", { id: cod.id, status })).status,
      200,
    );
  assert.equal((await a("orders/" + cod.id)).data.payment, "cod_paid");
  console.log(
    "PASS: quản trị, báo giá, khách duyệt thành đơn một lần, chặn nhảy trạng thái và hoàn tất đơn đặt làm.",
  );
}
