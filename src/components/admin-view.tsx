"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useState,
  useEffect,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import {
  ShoppingBag,
  UserRound,
  Menu,
  X,
  Plus,
  Minus,
  Leaf,
  Heart,
  Package,
  Check,
  SlidersHorizontal,
  Search,
  ShieldCheck,
  Truck,
  Recycle,
  ChevronDown,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  Phone,
  CheckCircle2,
  Clock,
  Star,
} from "lucide-react";
import {
  products as seedProducts,
  categories,
  materials,
  money,
  care,
  customModels,
  customPrice,
  type Product,
} from "@/lib/catalog";
import {
  Ctx,
  useStore,
  api,
  status,
  Busy,
  Img,
  AuthGate,
  AddressFields,
  useData,
  type CartItem,
  type StockProduct,
  type User,
  type Context,
} from "./store-context";
export function NewProduct({
  save,
  busy,
}: {
  save: (path: string, body: any) => Promise<void>;
  busy: boolean;
}) {
  return (
    <details className="panel">
      <summary>Thêm sản phẩm mới</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save("new-product", {
            name: String(f.get("name")),
            price: Number(f.get("price")),
            stock: Number(f.get("stock")),
            category: String(f.get("category")),
            material: String(f.get("material")),
            size: String(f.get("size")),
            description: String(f.get("description")),
            image: String(f.get("image")),
          });
        }}
      >
        <div className="form-grid">
          <label>
            Tên sản phẩm
            <input name="name" required />
          </label>
          <label>
            Giá bán
            <input name="price" required type="number" min="1000" />
          </label>
          <label>
            Loại sản phẩm
            <select name="category">
              {Object.entries(categories).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Vật liệu
            <select name="material">
              {Object.entries(materials).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Kích thước
            <input name="size" placeholder="Thông tin đã xác nhận" />
          </label>
          <label>
            Tồn khả dụng ban đầu
            <input
              name="stock"
              required
              type="number"
              min="0"
              defaultValue="0"
            />
          </label>
          <label className="span-two">
            Đường dẫn ảnh
            <input
              name="image"
              required
              defaultValue="/products/tote-true-colors-bird-placeholder.svg"
            />
          </label>
          <label className="span-two">
            Mô tả
            <textarea name="description" required />
          </label>
        </div>
        <button disabled={busy}>Tạo sản phẩm</button>
      </form>
    </details>
  );
}

export function NewVariant({
  productId,
  save,
  busy,
}: {
  productId: string;
  save: (path: string, body: any) => Promise<void>;
  busy: boolean;
}) {
  return (
    <details>
      <summary>Thêm mẫu / biến thể</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save("new-variant", {
            productId,
            label: String(f.get("label")),
            image: String(f.get("image")),
            stock: Number(f.get("stock")),
          });
        }}
      >
        <label>
          Tên mẫu
          <input name="label" required />
        </label>
        <label>
          Đường dẫn ảnh
          <input name="image" required placeholder="/products/ten-anh.jpg" />
        </label>
        <label>
          Tồn khả dụng
          <input name="stock" required type="number" min="0" defaultValue="0" />
        </label>
        <button disabled={busy}>Thêm mẫu</button>
      </form>
    </details>
  );
}

export function Admin() {
  const { user, notice, refresh } = useStore();
  const { data, error, load } = useData("admin", user?.role === "admin");
  const [tab, setTab] = useState("orders"),
    [busy, setBusy] = useState(false);
  const mutate = async (path: string, body: any) => {
    setBusy(true);
    try {
      await api("admin/" + path, body);
      await load();
      await refresh();
      notice("Đã lưu thay đổi.");
    } catch (e: any) {
      notice(e.message);
    } finally {
      setBusy(false);
    }
  };
  if (!user)
    return (
      <div className="container section">
        <AuthGate>
          <></>
        </AuthGate>
      </div>
    );
  if (user.role !== "admin")
    return (
      <div className="container empty">
        <ShieldCheck size={40} />
        <h1>Khu vực quản trị</h1>
        <p>Tài khoản này không có quyền truy cập.</p>
      </div>
    );
  if (error)
    return (
      <div className="empty">
        <p>{error}</p>
        <button onClick={load}>Thử lại</button>
      </div>
    );
  if (!data) return <Busy />;
  const completed = data.orders.filter((o: any) => o.status === "completed"),
    revenue = completed.reduce((s: number, o: any) => s + o.subtotal, 0);
  return (
    <div className="container section admin">
      <div className="section-heading">
        <div>
          <span className="eyebrow">LIMLOOP / OPERATIONS</span>
          <h1>Không gian quản trị</h1>
        </div>
        <button className="secondary" onClick={load}>
          Làm mới dữ liệu
        </button>
      </div>
      <div className="stats-grid">
        <div>
          <span>Tổng đơn được tạo</span>
          <strong>{data.orders.length}</strong>
        </div>
        <div>
          <span>Đơn hoàn tất</span>
          <strong>{completed.length}</strong>
        </div>
        <div>
          <span>Giá trị sản phẩm đơn hoàn tất</span>
          <strong>{money(revenue)}</strong>
        </div>
        <div>
          <span>Yêu cầu thiết kế chờ xử lý</span>
          <strong>
            {data.custom.filter((r: any) => r.status === "pending").length}
          </strong>
        </div>
      </div>
      <p className="hint">
        Chỉ số trong hệ thống thử nghiệm; đơn tạo mới và thanh toán minh họa
        không phải doanh thu thực nhận.
      </p>
      <div className="tabs admin-tabs">
        {[
          ["orders", "Đơn hàng"],
          ["products", "Sản phẩm & tồn kho"],
          ["custom", "Dấu ấn riêng"],
          ["tickets", "Hỗ trợ"],
        ].map(([id, label]) => (
          <button
            className={tab === id ? "selected" : ""}
            key={id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "orders" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã đơn / khách</th>
                <th>Sản phẩm</th>
                <th>Tổng tiền</th>
                <th>Thanh toán</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {data.orders.map((o: any) => (
                <tr key={o.id}>
                  <td>
                    <strong>{o.id}</strong>
                    <p>
                      {o.address.name}
                      <br />
                      {o.address.phone}
                    </p>
                  </td>
                  <td>
                    {o.items.map((i: any) => (
                      <p key={i.variantId || i.productId}>
                        {i.name} × {i.quantity}
                        <small>{i.label}</small>
                      </p>
                    ))}
                  </td>
                  <td>{money(o.total)}</td>
                  <td>{status[o.payment]}</td>
                  <td>
                    <span className="badge">{status[o.status]}</span>
                  </td>
                  <td>
                    {(
                      {
                        confirmed: "processing",
                        processing: "shipping",
                        shipping: "completed",
                      } as any
                    )[o.status] && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          mutate("order", {
                            id: o.id,
                            status: (
                              {
                                confirmed: "processing",
                                processing: "shipping",
                                shipping: "completed",
                              } as any
                            )[o.status],
                          })
                        }
                      >
                        {
                          (
                            {
                              confirmed: "Bắt đầu chuẩn bị",
                              processing: "Bàn giao vận chuyển",
                              shipping: "Xác nhận hoàn tất",
                            } as any
                          )[o.status]
                        }
                      </button>
                    )}
                    <details>
                      <summary>Địa chỉ</summary>
                      <p>{o.address.street}</p>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.orders.length && <p className="empty">Chưa có đơn hàng.</p>}
        </div>
      )}
      {tab === "products" && <NewProduct save={mutate} busy={busy} />}
      {tab === "products" && (
        <div className="admin-products">
          {data.products.map((p: any) => (
            <div key={p.id} className="panel">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  mutate("product", {
                    id: p.id,
                    name: String(f.get("name")),
                    price: Number(f.get("price")),
                    active: f.get("active") === "on",
                  });
                }}
              >
                <div className="form-grid">
                  <label>
                    Tên sản phẩm
                    <input name="name" defaultValue={p.name} required />
                  </label>
                  <label>
                    Giá bán (VND)
                    <input
                      name="price"
                      type="number"
                      min="1000"
                      required
                      defaultValue={p.price}
                    />
                  </label>
                </div>
                <label className="checkbox">
                  <input
                    name="active"
                    type="checkbox"
                    defaultChecked={p.active}
                  />
                  Cho phép hiển thị và bán
                </label>
                <button disabled={busy}>Lưu sản phẩm</button>
              </form>
              {p.variants.map((v: any) => (
                <form
                  key={v.id}
                  className="variant-admin"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    mutate("variant", {
                      id: v.id,
                      stock: Number(f.get("stock")),
                      label: String(f.get("label")),
                      image: String(f.get("image")),
                    });
                  }}
                >
                  <Img src={v.image} alt={v.label} />
                  <div>
                    <small>{v.id}</small>
                    <div className="form-grid">
                      <label>
                        Tên mẫu
                        <input name="label" defaultValue={v.label} required />
                      </label>
                      <label>
                        Hàng còn khả dụng
                        <input
                          name="stock"
                          type="number"
                          min="0"
                          defaultValue={v.stock}
                          required
                        />
                      </label>
                      <label className="span-two">
                        Đường dẫn ảnh
                        <input name="image" defaultValue={v.image} required />
                      </label>
                    </div>
                    <button disabled={busy} className="secondary">
                      Lưu mẫu & tồn kho
                    </button>
                  </div>
                </form>
              ))}
              <NewVariant productId={p.id} save={mutate} busy={busy} />
            </div>
          ))}
        </div>
      )}
      {tab === "custom" && (
        <div className="admin-request-grid">
          {data.custom.map((r: any) => (
            <form
              key={r.id}
              className="panel"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                mutate("custom", {
                  id: r.id,
                  status: String(f.get("status")),
                  quote: Number(f.get("quote")),
                  reply: String(f.get("reply")),
                });
              }}
            >
              <h3>{r.id}</h3>
              <span className="badge">{status[r.status]}</span>
              <p>
                {customModels.find((m) => m.id === r.config.model)?.name} ·{" "}
                {materials[r.config.material]} · {r.config.color}
              </p>
              <p>{r.config.note || "Không có yêu cầu bổ sung."}</p>
              <p>Giá dự kiến: {money(r.estimate)}</p>
              <label>
                Giá xác nhận
                <input
                  name="quote"
                  type="number"
                  min="1000"
                  defaultValue={r.quote || r.estimate}
                  required
                />
              </label>
              <label>
                Phản hồi & thời gian hoàn thiện
                <textarea name="reply" required defaultValue={r.reply} />
              </label>
              <label>
                Kết quả
                <select
                  name="status"
                  defaultValue={r.status === "rejected" ? "rejected" : "quoted"}
                >
                  <option value="quoted">Gửi cấu hình và báo giá</option>
                  <option value="rejected">Chưa thể đáp ứng</option>
                </select>
              </label>
              <button
                disabled={busy || !["pending", "quoted"].includes(r.status)}
              >
                Gửi phản hồi
              </button>
            </form>
          ))}
          {!data.custom.length && <p>Chưa có yêu cầu thiết kế.</p>}
        </div>
      )}
      {tab === "tickets" && (
        <div className="admin-request-grid">
          {data.tickets.map((t: any) => (
            <form
              className="panel"
              key={t.id}
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                mutate("ticket", {
                  id: t.id,
                  reply: String(f.get("reply")),
                  status: String(f.get("status")),
                });
              }}
            >
              <h3>{t.id}</h3>
              <p>
                {t.order_id || "Tư vấn trước mua"} ·{" "}
                {t.kind === "return" ? "Đổi trả" : "Hỗ trợ"}
              </p>
              <p>{t.message}</p>
              <label>
                Phản hồi
                <textarea name="reply" required defaultValue={t.reply} />
              </label>
              <label>
                Trạng thái
                <select name="status" defaultValue={t.status}>
                  <option value="open">Đang xử lý</option>
                  <option value="resolved">Đã xử lý</option>
                </select>
              </label>
              <button disabled={busy}>Lưu phản hồi</button>
            </form>
          ))}
          {!data.tickets.length && <p>Chưa có yêu cầu hỗ trợ.</p>}
        </div>
      )}
    </div>
  );
}
