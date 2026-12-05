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
export function Cart() {
  const { cart, setCart, stock } = useStore();
  const subtotal = cart.reduce(
    (s, i) =>
      s +
      (stock.find((p) => p.id === i.productId)?.price ?? i.price) * i.quantity,
    0,
  );
  const update = (id: string, n: number) =>
    setCart(
      cart.map((i) =>
        i.variantId === id
          ? { ...i, quantity: Math.max(1, Math.min(10, n)) }
          : i,
      ),
    );
  return (
    <div className="container section retail-page">
      <div className="page-heading checkout-heading">
        <h1>Giỏ hàng của bạn</h1>
        <PurchaseSteps current={0} />
      </div>
      {!cart.length ? (
        <div className="empty">
          <ShoppingBag size={48} />
          <h2>Giỏ hàng đang đợi một lựa chọn mới.</h2>
          <Link className="button" href="/bo-suu-tap">
            Khám phá bộ sưu tập
          </Link>
        </div>
      ) : (
        <div className="checkout-grid">
          <div>
            {cart.map((i) => (
              <div className="cart-row" key={i.variantId}>
                <Link href={"/san-pham/" + i.productId}>
                  <Img src={i.image} alt={i.name} />
                </Link>
                <div>
                  <h3>{i.name}</h3>
                  <p>{i.label}</p>
                  <strong>
                    {money(
                      stock.find((p) => p.id === i.productId)?.price ?? i.price,
                    )}
                  </strong>
                  <div className="quantity">
                    <button
                      aria-label={"Giảm số lượng " + i.name}
                      onClick={() => update(i.variantId, i.quantity - 1)}
                    >
                      <Minus size={15} />
                    </button>
                    <span>{i.quantity}</span>
                    <button
                      aria-label={"Tăng số lượng " + i.name}
                      onClick={() => update(i.variantId, i.quantity + 1)}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
                <button
                  className="icon-button"
                  aria-label={"Xóa " + i.name}
                  onClick={() =>
                    setCart(cart.filter((c) => c.variantId !== i.variantId))
                  }
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
          <aside className="order-summary">
            <h2>Tóm tắt giỏ hàng</h2>
            <div className="summary-row">
              <span>Tạm tính</span>
              <strong>{money(subtotal)}</strong>
            </div>
            <p>Phí giao hàng được tính theo địa chỉ ở bước tiếp theo.</p>
            <Link className="button full" href="/thanh-toan">
              Tiến hành đặt hàng
            </Link>
            <Link className="text-link" href="/bo-suu-tap">
              Tiếp tục khám phá
            </Link>
            <small>Số lượng và giá sẽ được kiểm tra lại khi tạo đơn.</small>
          </aside>
        </div>
      )}
    </div>
  );
}

function PurchaseSteps({ current }: { current: number }) {
  return (
    <ol className="purchase-steps" aria-label="Tiến trình đặt hàng">
      {["Giỏ hàng", "Thanh toán", "Xác nhận"].map((step, index) => (
        <li key={step} aria-current={index === current ? "step" : undefined}>
          {step}
        </li>
      ))}
    </ol>
  );
}

export function Checkout() {
  const { user, cart, stock, setCart, notice, refresh } = useStore();
  const router = useRouter();
  const [address, setAddress] = useState({
      ...blankAddress,
      name: user?.name || "",
    }),
    [agree, setAgree] = useState(false),
    [paymentMethod, setPaymentMethod] = useState<"cod" | "qr">("cod"),
    [busy, setBusy] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  const subtotal = cart.reduce(
      (s, i) =>
        s +
        (stock.find((p) => p.id === i.productId)?.price ?? i.price) *
          i.quantity,
      0,
    ),
    shipping =
      subtotal >= 500000 ? 0 : address.region === "hcm" ? 25000 : 35000;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agree) return;
    setBusy(true);
    try {
      const o = await api("orders", {
        key,
        paymentMethod,
        items: cart.map((i) => ({
          variantId: i.variantId,
          quantity: i.quantity,
        })),
        address,
      });
      setCart([]);
      await refresh();
      router.push("/don-hang/" + o.id);
    } catch (e: any) {
      notice(e.message);
      await refresh();
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="container section retail-page">
      <div className="page-heading">
        <h1>Hoàn tất thông tin đặt hàng</h1>
        <PurchaseSteps current={1} />
      </div>
      <AuthGate>
        {!cart.length ? (
          <div className="empty">
            <p>Chưa có sản phẩm để đặt mua.</p>
            <Link href="/bo-suu-tap">Khám phá bộ sưu tập</Link>
          </div>
        ) : (
          <form className="checkout-grid" onSubmit={submit}>
            <div className="panel">
              <h2>Địa chỉ nhận hàng</h2>
              {!!user?.addresses?.length && (
                <label>
                  Địa chỉ đã lưu
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value)
                        setAddress(user.addresses[Number(e.target.value)]);
                    }}
                  >
                    <option value="">Nhập địa chỉ mới</option>
                    {user.addresses.map((a: any, i: number) => (
                      <option value={i} key={i}>
                        {a.name} — {a.street}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <AddressFields address={address} setAddress={setAddress} />
              <h3>Phương thức thanh toán</h3>
              <div className="payment-methods" role="radiogroup" aria-label="Phương thức thanh toán">
                <label className={"payment-option" + (paymentMethod === "cod" ? " chosen" : "")}>
                  <input type="radio" name="payment-method" value="cod" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
                  <span><strong>Thanh toán khi nhận hàng (COD)</strong><small>Thanh toán khi đơn được giao thành công.</small></span>
                </label>
                <label className={"payment-option" + (paymentMethod === "qr" ? " chosen" : "")}>
                  <input type="radio" name="payment-method" value="qr" checked={paymentMethod === "qr"} onChange={() => setPaymentMethod("qr")} />
                  <span><strong>QR Code để thanh toán</strong><small>Mã QR được giữ trong 10 phút sau khi tạo đơn.</small></span>
                </label>
              </div>
              <label className="checkbox">
                <input
                  type="checkbox"
                  required
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                />
                <span>
                  Tôi đã kiểm tra mẫu, thông tin nhận hàng và đồng ý với{" "}
                  <Link href="/chinh-sach">điều kiện đặt hàng</Link>.
                </span>
              </label>
            </div>
            <aside className="order-summary">
              <h2>Đơn hàng của bạn</h2>
              {cart.map((i) => (
                <div className="summary-row" key={i.variantId}>
                  <span>
                    {i.name} × {i.quantity}
                  </span>
                  <strong>
                    {money(
                      (stock.find((p) => p.id === i.productId)?.price ??
                        i.price) * i.quantity,
                    )}
                  </strong>
                </div>
              ))}
              <div className="summary-row">
                <span>Giao hàng</span>
                <strong>{shipping ? money(shipping) : "Miễn phí"}</strong>
              </div>
              <div className="summary-row total">
                <span>Tổng cộng</span>
                <strong>{money(subtotal + shipping)}</strong>
              </div>
              <button className="full" disabled={busy || !agree}>
                {busy ? "Đang kiểm tra và tạo đơn…" : paymentMethod === "qr" ? "Tạo mã QR" : "Xác nhận đặt hàng"}
              </button>
              <small>
                {paymentMethod === "qr"
                  ? "Sau khi tạo mã, bạn có 10 phút để xác nhận thanh toán."
                  : "Đơn COD được xác nhận sau khi kiểm tra hàng khả dụng."}
              </small>
            </aside>
          </form>
        )}
      </AuthGate>
    </div>
  );
}

function QrCheckout({ order, onRefresh }: {
  order: { id: string; total: number; expires_at: string; serverTime: number; qr: string; qrUrl: string };
  onRefresh: () => Promise<void>;
}) {
  const { notice, refresh } = useStore();
  const router = useRouter();
  const expires = new Date(order.expires_at).getTime();
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((expires - order.serverTime) / 1000)));
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const deadline = Date.now() + expires - order.serverTime;
    const tick = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [expires, order.serverTime]);
  useEffect(() => {
    if (seconds === 0) void onRefresh();
  }, [seconds]);
  const confirmPayment = async () => {
    if (!seconds || busy) return;
    setBusy(true);
    try {
      await api("orders/" + order.id, { action: "confirm-qr" });
      router.replace(`/don-hang/${order.id}/cam-on`);
    } catch (e: any) {
      notice(e.message);
      await onRefresh();
      await refresh();
    } finally {
      setBusy(false);
    }
  };
  const clock = [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
  return (
    <section className="qr-checkout" aria-label="QR Code để thanh toán">
      <h2>QR Code để thanh toán</h2>
      <div className="qr-countdown">
        <Clock size={17} aria-hidden="true" />
        {seconds > 0 ? <><span>Còn lại</span> <strong role="timer">{clock}</strong></> : <strong role="status">Mã QR đã hết hạn</strong>}
      </div>
      {seconds > 0 && (
        <>
          <a className="qr-checkout-code" href={order.qrUrl} aria-label="Mở trang đơn hàng từ mã QR">
            <img src={order.qr} width={218} height={218} alt={`Mã QR của đơn hàng ${order.id}`} />
          </a>
          <p>Quét mã để mở đơn hàng trên điện thoại.</p>
        </>
      )}
      <p><strong>{money(order.total)}</strong></p>
      <button type="button" className="full" onClick={confirmPayment} disabled={!seconds || busy}>
        {busy ? "Đang xác nhận…" : "Xác nhận thanh toán"}
      </button>
    </section>
  );
}

export function Order({ id, thanks = false }: { id: string; thanks?: boolean }) {
  const { user, notice, refresh } = useStore();
  const { data: o, error, load } = useData("orders/" + id, !!user);
  const [busy, setBusy] = useState(false),
    [rating, setRating] = useState(5),
    [review, setReview] = useState(""),
    [reviewProduct, setReviewProduct] = useState("");
  const action = async (action: string) => {
    setBusy(true);
    try {
      await api("orders/" + id, { action });
      await load();
      await refresh();
      notice("Đã hủy đơn và trả lại hàng khả dụng.");
    } catch (e: any) {
      notice(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="container section retail-page">
      <AuthGate returnTo={`/don-hang/${id}${thanks ? "/cam-on" : ""}`}>
        {error ? (
          <div className="empty">
            <p>{error}</p>
          </div>
        ) : !o ? (
          <Busy />
        ) : thanks && o.payment === "demo_paid" && o.payment_method === "qr" ? (
          <section className="panel order-thanks">
            <CheckCircle2 size={48} aria-hidden="true" />
            <h1>Cảm ơn bạn đã đặt hàng!</h1>
            <p>Đơn hàng <strong>{o.id}</strong> đã được xác nhận.</p>
            <PurchaseSteps current={2} />
            <div className="button-row">
              <Link className="button" href={`/don-hang/${o.id}`}>Xem chi tiết đơn hàng</Link>
              <Link className="button secondary" href="/bo-suu-tap">Tiếp tục mua sắm</Link>
            </div>
          </section>
        ) : (
          <>
            <div className="page-heading">
              <h1>Đơn hàng {o.id}</h1>
              <p>
                <span className="badge">{status[o.status]}</span>{" "}
                <span>{status[o.payment]}</span>
              </p>
            </div>
            <OrderProgress state={o.status} />
            <div className="checkout-grid">
              <div>
                <div className="panel">
                  <h2>Những chiếc túi của bạn</h2>
                  {o.items.map((i: any) => (
                    <div className="cart-row" key={i.variantId || i.productId}>
                      <Img src={i.image} alt={i.name} />
                      <div>
                        <h3>{i.name}</h3>
                        <p>
                          {i.label} · Số lượng {i.quantity}
                        </p>
                        <strong>{money(i.price * i.quantity)}</strong>
                      </div>
                    </div>
                  ))}
                  <div className="summary-row">
                    <span>Giao hàng</span>
                    <strong>{money(o.shipping)}</strong>
                  </div>
                  <div className="summary-row total">
                    <span>Tổng cộng</span>
                    <strong>{money(o.total)}</strong>
                  </div>
                </div>
                <div className="panel">
                  <h3>Thông tin nhận hàng</h3>
                  <p>
                    {o.address.name} · {o.address.phone}
                  </p>
                  <p>{o.address.street}</p>
                  <Link href={"/lien-he?order=" + o.id} className="text-link">
                    Cần hỗ trợ với đơn này?
                  </Link>
                  <details>
                    <summary>Chăm sóc chiếc túi</summary>
                    <p>{care}</p>
                  </details>
                </div>
              </div>
              <aside className="order-summary">
                {o.status === "pending" && o.qr ? (
                  <QrCheckout key={o.id} order={o} onRefresh={load} />
                ) : o.status === "expired" && o.payment_method === "qr" ? (
                  <div>
                    <h2>Mã QR đã hết hạn</h2>
                    <p>Đơn đã hết thời gian xác nhận.</p>
                    <Link className="button secondary" href="/bo-suu-tap">Chọn lại sản phẩm</Link>
                  </div>
                ) : o.status === "pending" ? (
                  <div>
                    <h2>Đơn đang chờ xử lý</h2>
                    <p>
                      Phương thức thanh toán của đơn này hiện không khả dụng.
                      Bạn có thể hủy đơn và đặt lại với COD hoặc liên hệ hỗ trợ.
                    </p>
                  </div>
                ) : (
                  <>
                    <CheckCircle2 size={38} />
                    <h2>{status[o.status]}</h2>
                    <p>
                      {o.payment_method === "cod"
                        ? "Đơn COD: thanh toán khi nhận hàng."
                        : "Trạng thái được cập nhật trong quá trình xử lý đơn."}
                    </p>
                  </>
                )}
                {["pending", "confirmed"].includes(o.status) && (
                  <button
                    disabled={busy}
                    className="text-button danger"
                    onClick={() => {
                      if (confirm("Bạn muốn hủy đơn này?")) action("cancel");
                    }}
                  >
                    Hủy đơn hàng
                  </button>
                )}
                <Link className="text-link" href="/tai-khoan">
                  Về đơn hàng của tôi
                </Link>
              </aside>
            </div>
            {o.status === "completed" &&
              o.items.some((i: any) => i.productId) && (
                <form
                  className="panel"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api("reviews", {
                        orderId: id,
                        productId:
                          reviewProduct ||
                          o.items.find((i: any) => i.productId).productId,
                        rating,
                        body: review,
                      });
                      notice("Cảm ơn bạn đã chia sẻ trải nghiệm.");
                      setReview("");
                    } catch (e: any) {
                      notice(e.message);
                    }
                  }}
                >
                  <h2>Chia sẻ trải nghiệm của bạn</h2>
                  <select
                    aria-label="Sản phẩm đánh giá"
                    value={reviewProduct}
                    onChange={(e) => setReviewProduct(e.target.value)}
                  >
                    <option value="">Chọn sản phẩm</option>
                    {o.items
                      .filter((i: any) => i.productId)
                      .map((i: any) => (
                        <option key={i.productId} value={i.productId}>
                          {i.name}
                        </option>
                      ))}
                  </select>
                  <label>
                    Mức đánh giá
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5
                        </option>
                      ))}
                    </select>
                  </label>
                  <textarea
                    required
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Công năng, chất liệu hay điều bạn muốn cải thiện…"
                  />
                  <button>Gửi đánh giá</button>
                </form>
              )}
          </>
        )}
      </AuthGate>
    </div>
  );
}
