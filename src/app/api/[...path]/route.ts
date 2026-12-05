import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { hash, compare } from "bcryptjs";
import QRCode from "qrcode";
import { z } from "zod";
import { currentUser, newSession, logout, rateLimit } from "@/lib/auth";
import { query, transaction } from "@/lib/db";
import {
  createOrder,
  confirmQrOrder,
  listCatalog,
  expireOrders,
  releaseOrder,
} from "@/lib/commerce";
import { customModels, customPrice, customPreviewImage } from "@/lib/catalog";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const addressSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().regex(/^[+\d\s()-]{9,20}$/),
  street: z.string().trim().min(8).max(400),
  region: z.enum(["hcm", "other"]),
});
const text = z.string().trim().min(1).max(2000);
async function run(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const path = (await params).path;
    const resource = path[0],
      id = path[1];
    const method = req.method;
    if (method !== "GET") {
      const origin = req.headers.get("origin");
      const expected = process.env.APP_ORIGIN || new URL(req.url).origin;
      if (!origin || origin !== expected)
        return NextResponse.json(
          { error: "Yêu cầu không hợp lệ." },
          { status: 403 },
        );
    }
    const body =
      method === "GET"
        ? {}
        : await req.json().catch(() => {
            throw Error("Dữ liệu không hợp lệ.");
          });
    if (resource === "catalog" && method === "GET")
      return NextResponse.json(await listCatalog());
    if (resource === "auth") {
      if (method === "GET") return NextResponse.json(await currentUser());
      if (id === "logout") {
        await logout();
        return NextResponse.json({ ok: true });
      }
      const credentials = z
        .object({
          email: z.email().max(200),
          password: z.string().min(8).max(72),
          name: z.string().trim().min(2).max(100).optional(),
        })
        .parse(body);
      const email = credentials.email.toLowerCase();
      await rateLimit("auth:" + email);
      if (id === "register") {
        if (!credentials.name) throw Error("Vui lòng nhập họ tên.");
        const userId = randomUUID();
        const password = await hash(credentials.password, 12);
        try {
          await query(
            "INSERT INTO users(id,name,email,password) VALUES($1,$2,$3,$4)",
            [userId, credentials.name, email, password],
          );
        } catch (e: any) {
          if (e.code === "23505") throw Error("Email này đã được sử dụng.");
          throw e;
        }
        await newSession(userId);
        return NextResponse.json(await currentUser());
      }
      if (id === "login") {
        const { rows } = await query("SELECT * FROM users WHERE email=$1", [
          email,
        ]);
        const user = rows[0];
        const valid = await compare(
          credentials.password,
          user?.password ||
            "$2b$12$h8cxA2Wy72cYGZ6LbP2xhu4pG18pVZ5Go8WzW0hu4QBYa0eUgBlxG",
        );
        if (!user || !valid) throw Error("Email hoặc mật khẩu chưa đúng.");
        await newSession(user.id);
        return NextResponse.json(await currentUser());
      }
    }
    const user = await currentUser();
    if (!user)
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để tiếp tục." },
        { status: 401 },
      );
    if (method !== "GET") await rateLimit("write:" + user.id, 150);
    if (resource === "account") {
      const profile = z
        .object({
          name: z.string().trim().min(2).max(100),
          addresses: z.array(addressSchema).max(5),
        })
        .parse(body);
      await query("UPDATE users SET name=$1,addresses=$2 WHERE id=$3", [
        profile.name,
        JSON.stringify(profile.addresses),
        user.id,
      ]);
      return NextResponse.json(await currentUser());
    }
    if (resource === "orders") {
      if (method === "GET") {
        await transaction(expireOrders);
        const { rows } = await query(
          id
            ? "SELECT * FROM orders WHERE user_id=$1 AND id=$2"
            : "SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC",
          id ? [user.id, id] : [user.id],
        );
        if (id && !rows[0])
          return NextResponse.json(
            { error: "Không tìm thấy đơn hàng." },
            { status: 404 },
          );
        if (id) {
          const order = rows[0];
          const qrUrl =
            order.status === "pending" && order.payment_method === "qr"
              ? new URL(
                  `/don-hang/${encodeURIComponent(order.id)}`,
                  process.env.APP_ORIGIN || new URL(req.url).origin,
                ).href
              : null;
          const qr = qrUrl
            ? await QRCode.toDataURL(qrUrl, { width: 320, margin: 4 })
            : null;
          return NextResponse.json(
            { ...order, qr, qrUrl, serverTime: Date.now() },
            { headers: { "Cache-Control": "private, no-store" } },
          );
        }
        return NextResponse.json(rows);
      }
      if (!id) {
        const input = z
          .object({
            key: z.uuid(),
            paymentMethod: z
              .enum(["qr", "card", "cod"])
              .default(process.env.DEMO_PAYMENTS === "true" ? "qr" : "cod"),
            items: z
              .array(
                z.object({
                  variantId: text,
                  quantity: z.number().int().min(1).max(10),
                }),
              )
              .min(1)
              .max(20),
            address: addressSchema,
          })
          .parse(body);
        if (
          input.paymentMethod === "card" &&
          process.env.DEMO_PAYMENTS !== "true"
        )
          throw Error("Vui lòng chọn QR Code hoặc thanh toán khi nhận hàng.");
        return NextResponse.json(await createOrder(user.id, input));
      }
      if (body.action === "confirm-qr") {
        const confirmed = await confirmQrOrder(user.id, id);
        return confirmed
          ? NextResponse.json({ ok: true })
          : NextResponse.json(
              { error: "Đơn đã hết hạn hoặc không thể thanh toán." },
              { status: 409 },
            );
      }
      return NextResponse.json(
        await transaction(async (db) => {
          await expireOrders(db);
          const { rows } = await db.query(
            "SELECT * FROM orders WHERE id=$1 AND user_id=$2 FOR UPDATE",
            [id, user.id],
          );
          const o = rows[0];
          if (!o) throw Error("Không tìm thấy đơn hàng.");
          if (body.action === "cancel") {
            if (!["pending", "confirmed"].includes(o.status))
              throw Error("Đơn không còn trong thời gian cho phép hủy.");
            await releaseOrder(db, o, "cancelled");
            return { ok: true };
          }
          if (body.action === "demo-pay") {
            if (process.env.DEMO_PAYMENTS !== "true")
              throw Error("Phương thức thanh toán này không khả dụng.");
            if (o.payment_method !== "card")
              throw Error("Thao tác này chỉ áp dụng cho đơn thanh toán thẻ.");
            if (o.payment === "demo_paid" && o.status !== "cancelled")
              return { ok: true };
            if (o.status !== "pending")
              throw Error("Đơn đã hết hạn hoặc không thể thanh toán.");
            await db.query(
              "UPDATE orders SET payment='demo_paid',status='confirmed',expires_at=NULL WHERE id=$1",
              [id],
            );
            return { ok: true };
          }
          throw Error("Thao tác không hợp lệ.");
        }),
      );
    }
    if (resource === "custom") {
      if (method === "GET")
        return NextResponse.json(
          (
            await query(
              "SELECT * FROM custom_requests WHERE user_id=$1 ORDER BY created_at DESC",
              [user.id],
            )
          ).rows,
        );
      if (id) {
        if (body.action !== "accept") throw Error("Thao tác không hợp lệ.");
        return NextResponse.json(
          await transaction(async (db) => {
            const prior = await db.query(
              "SELECT id FROM orders WHERE idempotency=$1 AND user_id=$2",
              ["custom:" + id, user.id],
            );
            if (prior.rows[0]) return { orderId: prior.rows[0].id };
            const { rows } = await db.query(
              "SELECT * FROM custom_requests WHERE id=$1 AND user_id=$2 FOR UPDATE",
              [id, user.id],
            );
            const request = rows[0];
            if (!request || request.status !== "quoted" || !request.quote)
              throw Error("Yêu cầu chưa có báo giá để xác nhận.");
            const address = user.addresses?.[0];
            if (!address)
              throw Error(
                "Vui lòng lưu một địa chỉ nhận hàng trong tài khoản trước khi duyệt báo giá.",
              );
            const model = customModels.find(
              (m) => m.id === request.config.model,
            )!;
            const orderId = "LL-" + randomUUID().slice(0, 8).toUpperCase();
            const shipping =
              request.quote >= 500000
                ? 0
                : address.region === "hcm"
                  ? 25000
                  : 35000;
            const items = [
              {
                variantId: null,
                productId: null,
                name: model.name + " · Dấu ấn riêng",
                label: request.config.material + " / " + request.config.color,
                image: customPreviewImage(
                  model.id,
                  request.config.material,
                  request.config.color,
                ),
                price: request.quote,
                quantity: 1,
                customRequestId: id,
              },
            ];
            await db.query(
              "INSERT INTO orders(id,user_id,idempotency,items,subtotal,shipping,total,address,expires_at,payment_method,status,payment) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)",
              [
                orderId,
                user.id,
                "custom:" + id,
                JSON.stringify(items),
                request.quote,
                shipping,
                request.quote + shipping,
                JSON.stringify(address),
                null,
                "cod",
                "confirmed",
                "cod_due",
              ],
            );
            await db.query(
              "UPDATE custom_requests SET status='accepted' WHERE id=$1",
              [id],
            );
            return { orderId };
          }),
        );
      }
      const input = z
        .object({
          model: z.string(),
          material: z.string(),
          color: z.enum(["ocean", "earth", "mono"]),
          note: z.string().max(1000),
        })
        .parse(body);
      const estimate = customPrice(input.model, input.material);
      const requestId = "DS-" + randomUUID().slice(0, 8).toUpperCase();
      await query(
        "INSERT INTO custom_requests(id,user_id,config,estimate) VALUES($1,$2,$3,$4)",
        [requestId, user.id, JSON.stringify(input), estimate],
      );
      return NextResponse.json({ id: requestId, estimate });
    }
    if (resource === "support") {
      if (method === "GET")
        return NextResponse.json(
          (
            await query(
              "SELECT * FROM tickets WHERE user_id=$1 ORDER BY created_at DESC",
              [user.id],
            )
          ).rows,
        );
      const input = z
        .object({
          orderId: z.string().max(50).optional(),
          kind: z.enum(["question", "return"]),
          message: text,
        })
        .parse(body);
      if (input.orderId) {
        const { rows } = await query(
          "SELECT id FROM orders WHERE id=$1 AND user_id=$2",
          [input.orderId, user.id],
        );
        if (!rows[0]) throw Error("Mã đơn không thuộc tài khoản của bạn.");
      }
      const ticketId = "HT-" + randomUUID().slice(0, 8).toUpperCase();
      await query(
        "INSERT INTO tickets(id,user_id,order_id,kind,message) VALUES($1,$2,$3,$4,$5)",
        [ticketId, user.id, input.orderId || null, input.kind, input.message],
      );
      return NextResponse.json({ id: ticketId });
    }
    if (resource === "reviews") {
      const input = z
        .object({
          orderId: text,
          productId: text,
          rating: z.number().int().min(1).max(5),
          body: text,
        })
        .parse(body);
      const { rows } = await query(
        "SELECT * FROM orders WHERE id=$1 AND user_id=$2 AND status='completed'",
        [input.orderId, user.id],
      );
      if (!rows[0]?.items.some((i: any) => i.productId === input.productId))
        throw Error("Chỉ đánh giá sản phẩm trong đơn đã hoàn tất.");
      await query(
        "INSERT INTO reviews(id,user_id,order_id,product_id,rating,body) VALUES($1,$2,$3,$4,$5,$6)",
        [
          randomUUID(),
          user.id,
          input.orderId,
          input.productId,
          input.rating,
          input.body,
        ],
      );
      return NextResponse.json({ ok: true });
    }
    if (resource === "admin") {
      if (user.role !== "admin")
        return NextResponse.json(
          { error: "Không có quyền quản trị." },
          { status: 403 },
        );
      if (method === "GET") {
        await transaction(expireOrders);
        return NextResponse.json({
          products: (
            await query(
              "SELECT p.*,COALESCE(jsonb_agg(v) FILTER(WHERE v.id IS NOT NULL),'[]') AS variants FROM products p LEFT JOIN variants v ON v.product_id=p.id GROUP BY p.id",
            )
          ).rows,
          orders: (await query("SELECT * FROM orders ORDER BY created_at DESC"))
            .rows,
          custom: (
            await query(
              "SELECT * FROM custom_requests ORDER BY created_at DESC",
            )
          ).rows,
          tickets: (
            await query("SELECT * FROM tickets ORDER BY created_at DESC")
          ).rows,
        });
      }
      if (id === "new-product") {
        const input = z
          .object({
            name: z.string().trim().min(2).max(150),
            price: z.number().int().min(1000).max(100000000),
            category: z.enum(["tote", "crossbody", "laptop", "accessory"]),
            material: z.enum(["nylon-ep", "nylon-det", "banner"]),
            size: z.string().max(100),
            description: z.string().max(1500),
            image: z.string().max(1000),
            stock: z.number().int().min(0).max(10000),
          })
          .parse(body);
        if (
          !input.image.startsWith("/products/") &&
          !input.image.startsWith("https://limloop.com/")
        )
          throw Error("Đường dẫn ảnh không được hỗ trợ.");
        const productId = "design-" + randomUUID().slice(0, 8);
        const details = {
          ...input,
          id: productId,
          slug: productId,
          images: [input.image],
          source: "",
          featured: false,
          uses:
            input.category === "laptop"
              ? ["work", "laptop"]
              : input.category === "tote"
                ? ["work", "school"]
                : ["daily", "gift"],
        };
        await transaction(async (db) => {
          await db.query(
            "INSERT INTO products(id,name,price,details) VALUES($1,$2,$3,$4)",
            [productId, input.name, input.price, JSON.stringify(details)],
          );
          await db.query(
            "INSERT INTO variants(id,product_id,label,image,stock) VALUES($1,$2,$3,$4,$5)",
            [productId + "-01", productId, "Mẫu 01", input.image, input.stock],
          );
        });
        return NextResponse.json({ id: productId });
      }
      if (id === "new-variant") {
        const input = z
          .object({
            productId: text,
            label: z.string().trim().min(1).max(100),
            image: z.string().max(1000),
            stock: z.number().int().min(0).max(10000),
          })
          .parse(body);
        if (
          !input.image.startsWith("/products/") &&
          !input.image.startsWith("https://limloop.com/")
        )
          throw Error("Đường dẫn ảnh không được hỗ trợ.");
        await query(
          "INSERT INTO variants(id,product_id,label,image,stock) VALUES($1,$2,$3,$4,$5)",
          [
            randomUUID(),
            input.productId,
            input.label,
            input.image,
            input.stock,
          ],
        );
        return NextResponse.json({ ok: true });
      }
      if (id === "product") {
        const input = z
          .object({
            id: text,
            price: z.number().int().min(1000).max(100000000),
            active: z.boolean(),
            name: z.string().min(2).max(200),
          })
          .parse(body);
        await query(
          "UPDATE products SET price=$1,active=$2,name=$3 WHERE id=$4",
          [input.price, input.active, input.name, input.id],
        );
        return NextResponse.json({ ok: true });
      }
      if (id === "variant") {
        const input = z
          .object({
            id: text,
            stock: z.number().int().min(0).max(100000),
            label: z.string().min(1).max(100),
            image: z.string().max(1000),
          })
          .parse(body);
        if (
          !input.image.startsWith("/products/") &&
          !input.image.startsWith("https://limloop.com/")
        )
          throw Error("Ảnh phải thuộc thư mục sản phẩm hoặc nguồn Limloop.");
        await query(
          "UPDATE variants SET stock=$1,label=$2,image=$3 WHERE id=$4",
          [input.stock, input.label, input.image, input.id],
        );
        return NextResponse.json({ ok: true });
      }
      if (id === "order") {
        const input = z
          .object({
            id: text,
            status: z.enum(["processing", "shipping", "completed"]),
          })
          .parse(body);
        return NextResponse.json(
          await transaction(async (db) => {
            const { rows } = await db.query(
              "SELECT * FROM orders WHERE id=$1 FOR UPDATE",
              [input.id],
            );
            const o = rows[0];
            const next: Record<string, string> = {
              confirmed: "processing",
              processing: "shipping",
              shipping: "completed",
            };
            if (
              !o ||
              next[o.status] !== input.status ||
              !["demo_paid", "cod_due"].includes(o.payment)
            )
              throw Error("Chuyển trạng thái không hợp lệ.");
            await db.query(
              "UPDATE orders SET status=$1,payment=CASE WHEN payment_method='cod' AND $1='completed' THEN 'cod_paid' ELSE payment END WHERE id=$2",
              [input.status, input.id],
            );
            return { ok: true };
          }),
        );
      }
      if (id === "custom") {
        const input = z
          .object({
            id: text,
            status: z.enum(["quoted", "rejected"]),
            quote: z.number().int().min(1000).max(100000000),
            reply: text,
          })
          .parse(body);
        await query(
          "UPDATE custom_requests SET status=$1,quote=$2,reply=$3 WHERE id=$4 AND status IN ('pending','quoted')",
          [input.status, input.quote, input.reply, input.id],
        );
        return NextResponse.json({ ok: true });
      }
      if (id === "ticket") {
        const input = z
          .object({
            id: text,
            status: z.enum(["open", "resolved"]),
            reply: text,
          })
          .parse(body);
        await query("UPDATE tickets SET status=$1,reply=$2 WHERE id=$3", [
          input.status,
          input.reply,
          input.id,
        ]);
        return NextResponse.json({ ok: true });
      }
    }
    return NextResponse.json(
      { error: "Không tìm thấy chức năng." },
      { status: 404 },
    );
  } catch (e: any) {
    const known =
      e instanceof z.ZodError
        ? "Vui lòng kiểm tra lại các trường thông tin."
        : e.code === "23505"
          ? "Nội dung đã được ghi nhận trước đó."
          : e.code
            ? "Không thể xử lý lúc này. Vui lòng thử lại."
            : e.message || "Có lỗi xảy ra.";
    return NextResponse.json({ error: known }, { status: 400 });
  }
}
export const GET = run;
export const POST = run;
