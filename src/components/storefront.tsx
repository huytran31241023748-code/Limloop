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
import { Home, Collection, Detail, Comparison } from "./catalog-views";
import { Custom } from "./custom-view";
import { Cart, Checkout, Order } from "./purchase-views";
import { Account } from "./account-view";
import { Story, Contact, Policies } from "./marketing-views";
import { Admin } from "./admin-view";
export default function Storefront({ route }: { route: string[] }) {
  const [user, setUser] = useState<User | null>(null),
    [cart, setCart] = useState<CartItem[]>([]),
    [stock, setStock] = useState<StockProduct[]>([]),
    [compare, setCompare] = useState<string[]>([]),
    [toast, setToast] = useState(""),
    [ready, setReady] = useState(false),
    [catalogLoaded, setCatalogLoaded] = useState(false),
    [error, setError] = useState("");
  const refresh = async () => {
    try {
      const [s, u] = await Promise.all([api("catalog"), api("auth")]);
      setStock(s);
      setCatalogLoaded(true);
      setUser(u);
      setError("");
    } catch (e: any) {
      setError(e.message);
    }
  };
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("limloop-cart") || "[]");
      if (Array.isArray(saved))
        setCart(
          saved.filter(
            (i) =>
              typeof i.variantId === "string" &&
              Number.isInteger(i.quantity) &&
              i.quantity > 0,
          ),
        );
      const cmp = JSON.parse(localStorage.getItem("limloop-compare") || "[]");
      if (Array.isArray(cmp))
        setCompare(cmp.filter((i) => typeof i === "string").slice(0, 3));
    } catch {}
    setReady(true);
    refresh();
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem("limloop-cart", JSON.stringify(cart));
  }, [cart, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem("limloop-compare", JSON.stringify(compare));
  }, [compare, ready]);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(""), 4000);
      return () => clearTimeout(id);
    }
  }, [toast]);
  const add = (p: Product, v: any) => {
    if (!v || v.stock < 1) {
      setToast("Mẫu này hiện chưa có hàng.");
      return;
    }
    const old = cart.find((i) => i.variantId === v.id);
    if ((old?.quantity || 0) >= Math.min(v.stock, 10)) {
      setToast("Đã đạt số lượng khả dụng.");
      return;
    }
    setCart(
      old
        ? cart.map((i) =>
            i.variantId === v.id ? { ...i, quantity: i.quantity + 1 } : i,
          )
        : [
            ...cart,
            {
              variantId: v.id,
              productId: p.id,
              name: p.name,
              label: v.label,
              image: v.image,
              price: stock.find((s) => s.id === p.id)?.price || p.price,
              quantity: 1,
            },
          ],
    );
    setToast("Đã thêm chiếc túi vào giỏ hàng.");
  };
  const catalog: Product[] = catalogLoaded
    ? stock.map(
        (s) =>
          ({
            ...seedProducts.find((p) => p.id === s.id),
            ...s.details,
            id: s.id,
            slug: s.id,
            name: s.name,
            price: s.price,
            images: s.variants.length
              ? s.variants.map((v) => v.image)
              : s.details?.images || [],
          }) as Product,
      )
    : seedProducts;
  let content: ReactNode;
  const page = route[0] || "home";
  if (page === "home") content = <Home />;
  else if (page === "bo-suu-tap") content = <Collection />;
  else if (page === "san-pham") content = <Detail slug={route[1]} />;
  else if (page === "dau-an-rieng") content = <Custom />;
  else if (page === "cau-chuyen") content = <Story />;
  else if (page === "lien-he") content = <Contact />;
  else if (page === "gio-hang") content = <Cart />;
  else if (page === "thanh-toan") content = <Checkout />;
  else if (page === "tai-khoan") content = <Account />;
  else if (page === "don-hang") content = <Order id={route[1]} />;
  else if (page === "so-sanh") content = <Comparison />;
  else if (page === "quan-tri") content = <Admin />;
  else if (page === "chinh-sach") content = <Policies />;
  else
    content = (
      <div className="empty">
        <h1>Không tìm thấy trang</h1>
        <Link href="/">Về trang chủ</Link>
      </div>
    );
  return (
    <Ctx.Provider
      value={{
        catalog,
        user,
        cart,
        stock,
        notice: setToast,
        setUser,
        add,
        setCart,
        compare,
        setCompare,
        refresh,
      }}
    >
      <Header page={page} />
      {error && (
        <div role="alert" className="connection container">
          {error}{" "}
          <button className="text-button" onClick={refresh}>
            Thử kết nối lại
          </button>
        </div>
      )}
      <main id="main">
        <RevealOnScroll route={page} />
        {content}
      </main>
      <Footer />
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          {toast}
          <button aria-label="Đóng thông báo" onClick={() => setToast("")}>
            <X size={16} />
          </button>
        </div>
      )}
    </Ctx.Provider>
  );
}

function RevealOnScroll({ route }: { route: string }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sections = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("reveal-in");
          observer.unobserve(target);
        }
      },
      { threshold: 0.14 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [route]);
  return null;
}

function Header({ page }: { page: string }) {
  const { cart, user, setUser, notice } = useStore();
  const [open, setOpen] = useState(false);
  const nav = [
    ["", "Trang chủ"],
    ["bo-suu-tap", "Bộ sưu tập"],
    ["dau-an-rieng", "Dấu ấn riêng"],
    ["cau-chuyen", "Câu chuyện Limloop"],
    ["lien-he", "Liên hệ"],
  ];
  return (
    <>
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>
      <div className="announcement">
        Một vòng đời mới cho vật liệu. Một dấu ấn riêng cho bạn.
      </div>
      <header className="header">
        <div className="container header-inner">
          <Link href="/" className="brand" aria-label="Limloop trang chủ">
            limloop<span>YOU MATTER.</span>
          </Link>
          <nav className={open ? "nav open" : "nav"} aria-label="Menu chính">
            {nav.map(([url, label]) => (
              <Link
                onClick={() => setOpen(false)}
                className={(url || "home") === page ? "active" : ""}
                key={label}
                href={"/" + url}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <Link
              href="/tai-khoan"
              className="icon-button"
              aria-label={
                user ? "Tài khoản của " + user.name : "Đăng nhập hoặc đăng ký"
              }
            >
              <UserRound size={21} />
            </Link>
            <Link
              href="/gio-hang"
              className="icon-button cart-icon"
              aria-label={
                "Giỏ hàng, " +
                cart.reduce((s, i) => s + i.quantity, 0) +
                " sản phẩm"
              }
            >
              <ShoppingBag size={21} />
              {cart.length > 0 && (
                <span key={cart.reduce((s, i) => s + i.quantity, 0)}>
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </Link>
            <button
              className="icon-button mobile-menu"
              aria-label="Mở menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

function Footer() {
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Link href="/" className="brand">
            limloop<span>YOU MATTER.</span>
          </Link>
          <p>
            Vật liệu có thêm vòng đời.
            <br />
            Bạn có thêm một người bạn đồng hành.
          </p>
        </div>
        <div>
          <h4>Khám phá</h4>
          <Link href="/bo-suu-tap">Bộ sưu tập</Link>
          <Link href="/dau-an-rieng">Dấu ấn riêng</Link>
          <Link href="/cau-chuyen">Câu chuyện Limloop</Link>
        </div>
        <div>
          <h4>Đồng hành cùng bạn</h4>
          <Link href="/tai-khoan">Tài khoản & đơn hàng</Link>
          <Link href="/chinh-sach">Giao hàng & đổi trả</Link>
          <Link href="/chinh-sach#bao-mat">Chính sách bảo mật</Link>
          <Link href="/lien-he">Liên hệ</Link>
        </div>
        <div>
          <h4>Mỗi lựa chọn đều có ý nghĩa</h4>
          <p>
            Chọn vì công năng.
            <br />
            Yêu vì câu chuyện.
            <br />
            Giữ lâu vì sự gắn bó.
          </p>
          <span className="footer-symbol">
            <Recycle size={32} />
            <Heart size={28} />
          </span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Limloop</span>
        <span>Thiết kế để dùng lâu hơn.</span>
      </div>
    </footer>
  );
}
