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
export type CartItem = {
  variantId: string;
  productId: string;
  name: string;
  label: string;
  image: string;
  price: number;
  quantity: number;
};
export type StockProduct = {
  id: string;
  name: string;
  price: number;
  active: boolean;
  details?: Product;
  variants: { id: string; label: string; image: string; stock: number }[];
};
export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  addresses: any[];
};
export type Context = {
  catalog: Product[];
  user: User | null;
  cart: CartItem[];
  stock: StockProduct[];
  notice: (s: string) => void;
  setUser: (u: User | null) => void;
  add: (p: Product, v: any) => void;
  setCart: (c: CartItem[]) => void;
  compare: string[];
  setCompare: (c: string[]) => void;
  refresh: () => Promise<void>;
};
export const Ctx = createContext<Context>(null!);
export const useStore = () => useContext(Ctx);
export async function api(path: string, body?: unknown) {
  const res = await fetch("/api/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Không thể xử lý yêu cầu.");
  return data;
}
export const status: Record<string, string> = {
  pending: "Chờ thanh toán",
  confirmed: "Đã xác nhận",
  processing: "Đang chuẩn bị",
  shipping: "Đang giao",
  completed: "Hoàn tất",
  cancelled: "Đã hủy",
  expired: "Hết hạn",
  quoted: "Đã phản hồi",
  accepted: "Đã đồng ý",
  rejected: "Chưa thể đáp ứng",
  open: "Đã tiếp nhận",
  resolved: "Đã xử lý",
  unpaid: "Chưa thanh toán",
  demo_paid: "Đã xác nhận thanh toán",
  demo_refunded: "Đã hủy xác nhận thanh toán",
  cod_due: "Thu tiền khi nhận hàng",
  cod_paid: "Đã ghi nhận thu tiền COD",
};
export function OrderProgress({ state }: { state: string }) {
  const steps = [
    ["confirmed", "Đã xác nhận"],
    ["processing", "Đang chuẩn bị"],
    ["shipping", "Đang giao"],
    ["completed", "Hoàn tất"],
  ];
  const current = steps.findIndex(([key]) => key === state);
  if (current < 0) return null;
  return (
    <ol className="order-progress" aria-label="Trạng thái giao hàng">
      {steps.map(([key, label], index) => (
        <li key={key} data-reached={index <= current} aria-current={index === current ? "step" : undefined}>
          <span aria-hidden="true" />{label}
        </li>
      ))}
    </ol>
  );
}
export function Busy() {
  return (
    <div className="loading">
      <LoaderCircle className="spin" size={28} />
      <span>Đang tải dữ liệu…</span>
    </div>
  );
}

export function Img({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return <img className={className} src={src} alt={alt} loading="lazy" />;
}

export function AuthGate({ children, returnTo }: { children: ReactNode; returnTo?: string }) {
  const { user } = useStore();
  return user ? (
    <>{children}</>
  ) : (
    <div className="empty panel">
      <UserRound size={34} />
      <h2>Một tài khoản, mọi hành trình</h2>
      <p>
        Đăng nhập để lưu yêu cầu, thông tin nhận hàng và theo dõi đơn của bạn.
      </p>
      <Link className="button" href={returnTo ? `/tai-khoan?next=${encodeURIComponent(returnTo)}` : "/tai-khoan"}>
        Đăng nhập / Đăng ký
      </Link>
    </div>
  );
}

export function AddressFields({
  address,
  setAddress,
}: {
  address: any;
  setAddress: (a: any) => void;
}) {
  return (
    <div className="form-grid">
      <label>
        Họ và tên
        <input
          required
          value={address.name}
          autoComplete="name"
          onChange={(e) => setAddress({ ...address, name: e.target.value })}
        />
      </label>
      <label>
        Số điện thoại
        <input
          required
          type="tel"
          autoComplete="tel"
          value={address.phone}
          onChange={(e) => setAddress({ ...address, phone: e.target.value })}
        />
      </label>
      <label className="span-two">
        Địa chỉ nhận hàng
        <input
          required
          autoComplete="street-address"
          value={address.street}
          onChange={(e) => setAddress({ ...address, street: e.target.value })}
          placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
        />
      </label>
      <label className="span-two">
        Khu vực
        <select
          value={address.region}
          onChange={(e) => setAddress({ ...address, region: e.target.value })}
        >
          <option value="hcm">TP. Hồ Chí Minh</option>
          <option value="other">Tỉnh thành khác tại Việt Nam</option>
        </select>
      </label>
    </div>
  );
}

export function useData(path: string, enabled = true) {
  const [data, setData] = useState<any>(null),
    [error, setError] = useState("");
  const load = async () => {
    if (!enabled) return;
    try {
      setData(await api(path));
      setError("");
    } catch (e: any) {
      setError(e.message);
    }
  };
  useEffect(() => {
    setData(null);
    load();
  }, [path, enabled]);
  return { data, error, load };
}

export const blankAddress = { name: "", phone: "", street: "", region: "hcm" };
