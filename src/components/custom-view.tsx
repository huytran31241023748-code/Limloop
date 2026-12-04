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
export function Custom() {
  const products = useStore().catalog;
  const { user, notice } = useStore();
  const [model, setModel] = useState("tote"),
    [material, setMaterial] = useState("nylon-ep"),
    [color, setColor] = useState("ocean"),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [request, setRequest] = useState("");
  const m = customModels.find((m) => m.id === model)!;
  const p =
    products.find((p) => p.id === m.image) ??
    seedProducts.find((p) => p.id === m.image)!;
  const colors = {
    ocean: "Xanh đại dương",
    earth: "Sắc đất",
    mono: "Đen & trắng",
  };
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api("custom", { model, material, color, note });
      setRequest(r.id);
      notice("Đã lưu yêu cầu. Bạn có thể theo dõi trong tài khoản.");
    } catch (e: any) {
      notice(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="container section">
      <div className="page-heading">
        <span className="eyebrow">MAKE IT PERSONAL</span>
        <h1>Dấu ấn riêng</h1>
        <p>
          Một thiết kế dành cho nhịp sống của bạn, bắt đầu từ những lựa chọn
          nhỏ.
        </p>
      </div>
      {request ? (
        <div className="empty panel">
          <CheckCircle2 size={44} />
          <h2>Đã nhận ý tưởng của bạn</h2>
          <p>
            Mã yêu cầu <strong>{request}</strong>. Cấu hình, giá và thời gian
            hoàn thiện sẽ được xác nhận trước khi tạo đơn.
          </p>
          <Link className="button" href="/tai-khoan">
            Theo dõi yêu cầu
          </Link>
        </div>
      ) : (
        <div className="custom-grid">
          <div className="custom-preview">
            <Img src={p.images[0]} alt={"Ảnh tham khảo mẫu " + m.name} />
            <div>
              <span className="eyebrow">YOUR OWN COMBINATION</span>
              <h2>{m.name}</h2>
              <p>
                Ảnh tham khảo mẫu nền. Chưa phải ảnh sản phẩm hoàn thiện theo
                cấu hình bạn chọn.
              </p>
            </div>
          </div>
          <div className="custom-config">
            <div className="step-label">01 / CHỌN THIẾT KẾ</div>
            <div className="option-grid">
              {customModels.map((item) => (
                <button
                  className={model === item.id ? "option chosen" : "option"}
                  key={item.id}
                  onClick={() => {
                    setModel(item.id);
                    setMaterial("nylon-ep");
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="step-label">02 / CHỌN VẬT LIỆU</div>
            <div className="option-grid">
              {m.materials.map((value) => (
                <button
                  className={material === value ? "option chosen" : "option"}
                  key={value}
                  onClick={() => setMaterial(value)}
                >
                  {materials[value]}
                </button>
              ))}
            </div>
            <p className="hint">
              Các tổ hợp này là phạm vi thiết kế đề xuất; từng yêu cầu cần được
              xác nhận khả năng đáp ứng.
            </p>
            <div className="step-label">03 / CHỌN TÔNG MÀU</div>
            <div className="swatches">
              {Object.entries(colors).map(([value, label]) => (
                <button
                  aria-pressed={color === value}
                  key={value}
                  onClick={() => setColor(value)}
                  className={color === value ? "swatch chosen" : "swatch"}
                >
                  <span className={value} />
                  {label}
                </button>
              ))}
            </div>
            <p className="hint">
              Màu và họa tiết phụ thuộc nguồn vật liệu. Không cam kết trùng hoàn
              toàn với ảnh tham khảo.
            </p>
            <label>
              Mong muốn thêm của bạn
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={1000}
                placeholder="Bạn muốn chiếc túi đồng hành trong những dịp nào?"
              />
            </label>
            <div className="custom-total">
              <span>Giá dự kiến theo cấu hình</span>
              <strong>{money(customPrice(model, material))}</strong>
              <small>
                Chưa thu tiền. Giá cuối cùng và thời gian hoàn thiện cần được
                xác nhận.
              </small>
            </div>
            {user ? (
              <button className="full" disabled={busy} onClick={submit}>
                {busy ? "Đang gửi…" : "Gửi yêu cầu thiết kế"}
              </button>
            ) : (
              <Link className="button full" href="/tai-khoan">
                Đăng nhập để lưu thiết kế
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
