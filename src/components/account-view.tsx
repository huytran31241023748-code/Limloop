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
  OrderProgress,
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
import { blankAddress } from "./store-context";
export function Account() {
  const { user, setUser, notice } = useStore();
  const [register, setRegister] = useState(false),
    [busy, setBusy] = useState(false),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [address, setAddress] = useState(blankAddress);
  const { data: orders, load: loadOrders } = useData("orders", !!user);
  const { data: requests, load: loadRequests } = useData("custom", !!user);
  const { data: tickets } = useData("support", !!user);
  const router = useRouter();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      setUser(
        await api("auth/" + (register ? "register" : "login"), {
          email,
          password,
          ...(register ? { name } : {}),
        }),
      );
      setPassword("");
      notice(
        register ? "Chào mừng bạn đến với Limloop." : "Đăng nhập thành công.",
      );
      const next = new URLSearchParams(window.location.search).get("next");
      if (next && /^\/don-hang\/LL-[A-Z0-9]+(?:\/cam-on)?$/.test(next))
        router.replace(next);
    } catch (e: any) {
      notice(e.message);
    } finally {
      setBusy(false);
    }
  };
  if (!user)
    return (
      <div className="container account-section">
        <div className="account-intro">
          <span className="eyebrow">WELCOME TO THE LOOP</span>
          <h1>
            Mỗi chiếc túi
            <br />
            một hành trình.
            <br />
            <em>Của riêng bạn.</em>
          </h1>
          <p>
            Lưu lựa chọn, theo dõi đơn hàng và tiếp tục câu chuyện cùng Limloop.
          </p>
          <Recycle size={64} />
        </div>
        <form className="auth-form panel" onSubmit={submit}>
          <div className="tabs">
            <button
              type="button"
              className={!register ? "selected" : ""}
              onClick={() => setRegister(false)}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              className={register ? "selected" : ""}
              onClick={() => setRegister(true)}
            >
              Đăng ký
            </button>
          </div>
          <h2>
            {register ? "Bắt đầu hành trình mới" : "Chào mừng bạn trở lại"}
          </h2>
          {register && (
            <label>
              Họ và tên
              <input
                required
                minLength={2}
                value={name}
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}
          <label>
            Email
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Mật khẩu
            <input
              required
              type="password"
              minLength={8}
              maxLength={72}
              autoComplete={register ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <small>
            Tối thiểu 8 ký tự. Không sử dụng mật khẩu của tài khoản quan trọng
            khác.
          </small>
          <button className="full" disabled={busy}>
            {busy ? "Đang xử lý…" : register ? "Tạo tài khoản" : "Đăng nhập"}
          </button>
          <p className="hint">
            Bằng việc tiếp tục, bạn đồng ý với{" "}
            <Link href="/chinh-sach#bao-mat">
              chính sách tài khoản và bảo mật
            </Link>
            .
          </p>
        </form>
      </div>
    );
  return (
    <div className="container section retail-page">
      <div className="section-heading">
        <div>
          <h1>Tài khoản của tôi</h1>
          <p>{user.email}</p>
        </div>
        <div className="button-row">
          {user.role === "admin" && (
            <Link className="button secondary" href="/quan-tri">
              Quản trị
            </Link>
          )}
          <button
            className="secondary"
            onClick={async () => {
              await api("auth/logout", {});
              setUser(null);
              notice("Đã đăng xuất.");
            }}
          >
            <LogOut size={17} />
            Đăng xuất
          </button>
        </div>
      </div>
      <div className="account-shell">
      <nav className="account-jump" aria-label="Mục trong tài khoản">
        <a href="#don-cua-toi">Đơn hàng</a>
        <a href="#yeu-cau-dat-lam">Yêu cầu đặt làm</a>
        <a href="#thong-tin-tai-khoan">Hồ sơ</a>
        <a href="#dia-chi-giao-hang">Địa chỉ</a>
      </nav>
      <div className="account-grid">
        <div>
          <section className="panel" id="don-cua-toi">
            <h2>Đơn hàng gần đây</h2>
            {orders === null ? (
              <Busy />
            ) : orders.length ? (
              orders.map((o: any) => (
                <Link
                  className="account-order-card"
                  href={"/don-hang/" + o.id}
                  key={o.id}
                >
                  <div className="account-order-top">
                    <strong>{o.id}</strong>
                    <p>
                      {new Date(o.created_at).toLocaleDateString("vi-VN")} ·{" "}
                      {o.items.length} sản phẩm
                    </p>
                  </div>
                  {o.items[0] && (
                    <div className="account-order-item">
                      <Img src={o.items[0].image} alt="" />
                      <strong>{o.items[0].name}</strong>
                    </div>
                  )}
                  <OrderProgress state={o.status} />
                  <div className="account-order-total">
                    <span>{status[o.status]}</span><strong>{money(o.total)}</strong>
                  </div>
                </Link>
              ))
            ) : (
              <p>
                Bạn chưa có đơn hàng.{" "}
                <Link href="/bo-suu-tap">Khám phá bộ sưu tập</Link>.
              </p>
            )}
          </section>
          <section className="panel" id="yeu-cau-dat-lam">
            <h2>Dấu ấn riêng của bạn</h2>
            {requests?.length ? (
              requests.map((r: any) => (
                <div className="request-row" key={r.id}>
                  <strong>
                    {r.id} ·{" "}
                    {customModels.find((m) => m.id === r.config.model)?.name}
                  </strong>
                  <p>
                    {materials[r.config.material]} ·{" "}
                    {r.config.color === "ocean"
                      ? "Xanh đại dương"
                      : r.config.color === "earth"
                        ? "Sắc đất"
                        : "Đen trắng"}
                  </p>
                  <span className="badge">{r.status === "pending" ? "Chờ xem xét" : status[r.status]}</span>
                  <p>
                    {r.reply ||
                      "Đang chờ xác nhận cấu hình, giá và thời gian hoàn thiện."}
                  </p>
                  <strong>
                    {r.quote ? "Báo giá" : "Giá cấu hình"} ·{" "}
                    {money(r.quote || r.estimate)}
                  </strong>
                  {r.status === "quoted" && (
                    <button
                      onClick={async () => {
                        try {
                          const result = await api("custom/" + r.id, {
                            action: "accept",
                          });
                          await loadRequests();
                          if (result.orderId)
                            router.push("/don-hang/" + result.orderId);
                          else notice("Đã xác nhận yêu cầu.");
                        } catch (e: any) {
                          notice(e.message);
                        }
                      }}
                    >
                      Đồng ý báo giá và tạo đơn
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p>
                Chưa có yêu cầu thiết kế.{" "}
                <Link href="/dau-an-rieng">Tạo dấu ấn riêng</Link>.
              </p>
            )}
          </section>
          <section className="panel">
            <h2>Yêu cầu hỗ trợ</h2>
            {tickets?.length ? (
              tickets.map((t: any) => (
                <div className="request-row" key={t.id}>
                  <strong>{t.id}</strong>
                  <span className="badge">{t.status === "pending" ? "Chờ phản hồi" : status[t.status]}</span>
                  <p>{t.message}</p>
                  {t.reply && <p className="reply">Phản hồi: {t.reply}</p>}
                </div>
              ))
            ) : (
              <p>Chưa có yêu cầu hỗ trợ.</p>
            )}
          </section>
        </div>
        <aside>
          <form
            className="panel"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const form = e.currentTarget;
                const n = String(new FormData(form).get("name"));
                setUser(
                  await api("account", {
                    name: n,
                    addresses: user.addresses || [],
                  }),
                );
                notice("Đã cập nhật tên.");
              } catch (e: any) {
                notice(e.message);
              }
            }}
          >
            <h2 id="thong-tin-tai-khoan">Thông tin tài khoản</h2>
            <label>
              Họ và tên
              <input
                name="name"
                required
                minLength={2}
                defaultValue={user.name}
              />
            </label>
            <button className="secondary">Lưu thông tin</button>
          </form>
          <form
            className="panel"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                if ((user.addresses?.length || 0) >= 5)
                  throw Error("Bạn có thể lưu tối đa 5 địa chỉ.");
                setUser(
                  await api("account", {
                    name: user.name,
                    addresses: [...(user.addresses || []), address],
                  }),
                );
                setAddress(blankAddress);
                notice("Đã lưu địa chỉ.");
              } catch (e: any) {
                notice(e.message);
              }
            }}
          >
            <h2 id="dia-chi-giao-hang">Sổ địa chỉ</h2>
            {user.addresses?.map((a: any, i: number) => (
              <div className="address-item" key={i}>
                <strong>{a.name}</strong>
                <p>
                  {a.phone} · {a.street}
                </p>
                <button
                  className="text-button"
                  type="button"
                  onClick={async () => {
                    setUser(
                      await api("account", {
                        name: user.name,
                        addresses: user.addresses.filter(
                          (_: any, j: number) => j !== i,
                        ),
                      }),
                    );
                  }}
                >
                  Xóa địa chỉ
                </button>
              </div>
            ))}
            <AddressFields address={address} setAddress={setAddress} />
            <button className="secondary">Lưu địa chỉ mới</button>
          </form>
        </aside>
      </div>
      </div>
    </div>
  );
}
