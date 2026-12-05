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
  customPreviewImage,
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
  const { user, notice } = useStore();
  const [model, setModel] = useState("tote"),
    [material, setMaterial] = useState("nylon-ep"),
    [color, setColor] = useState("ocean"),
    [closeup, setCloseup] = useState(false),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [request, setRequest] = useState("");
  const m = customModels.find((m) => m.id === model)!;
  const colors = {
    ocean: "Xanh đại dương",
    earth: "Sắc đất",
    mono: "Đen & trắng",
  };
  const preview = customPreviewImage(model, material, color);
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
    <div className="container section custom-page retail-page">
      <div className="page-heading">
        <h1>Dấu ấn riêng</h1>
        <p>Phối một chiếc túi theo cách của bạn.</p>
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
            <div className="custom-photo-frame"><img
              key={preview}
              className={closeup ? "custom-model-photo is-closeup" : "custom-model-photo"}
              src={preview}
              alt={
                m.name +
                ", " +
                materials[material] +
                ", " +
                colors[color as keyof typeof colors]
              }
            /></div>
            <div className="custom-gallery">
              <button type="button" aria-label="Xem toàn bộ sản phẩm" aria-pressed={!closeup} onClick={() => setCloseup(false)}><Img src={preview} alt="" /></button>
              <button type="button" aria-label="Xem cận chất liệu" aria-pressed={closeup} onClick={() => setCloseup(true)}><Img src={preview} alt="" /></button>
              <p>Họa tiết thay đổi theo từng mẻ vật liệu.</p>
            </div>
          </div>
          <div className="custom-config">
            <h2>Phối túi của bạn</h2>
            <div className="step-label">Kiểu túi</div>
            <div className="option-grid">
              {customModels.map((item) => (
                <button
                  className={model === item.id ? "option chosen" : "option"}
                  aria-pressed={model === item.id}
                  key={item.id}
                  onClick={() => {
                    setModel(item.id);
                    setMaterial("nylon-ep");
                    setCloseup(false);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="step-label">Vật liệu</div>
            <div className="option-grid">
              {m.materials.map((value) => (
                <button
                  className={material === value ? "option chosen" : "option"}
                  key={value}
                  aria-pressed={material === value}
                  onClick={() => setMaterial(value)}
                >
                  {materials[value]}
                </button>
              ))}
            </div>
            <div className="step-label">Tông màu</div>
            <div className="swatches">
              {Object.entries(colors).map(([value, label]) => (
                <button
                  aria-pressed={color === value}
                  key={value}
                  onClick={() => setColor(value)}
                  className={color === value ? "swatch chosen" : "swatch"}
                >
                  <span className="swatch-sample"><Img src={customPreviewImage(model, material, value)} alt="" /></span>
                  {label}
                </button>
              ))}
            </div>
            <details className="custom-note"><summary>Thêm yêu cầu cho thiết kế</summary><label>
              Mong muốn thêm của bạn
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={1000}
                placeholder="Bạn muốn chiếc túi đồng hành trong những dịp nào?"
              />
            </label></details>
            <p className="custom-summary" aria-live="polite">
              {m.name} · {materials[material]} ·{" "}
              {colors[color as keyof typeof colors]}
            </p>
            <div className="custom-total">
              <span>Giá cấu hình</span>
              <strong>{money(customPrice(model, material))}</strong>
              <small>
                Bạn xác nhận báo giá và thời gian hoàn thiện trước khi đặt hàng.
              </small>
            </div>
            {user ? (
              <button className="full" disabled={busy} onClick={submit}>
                {busy ? "Đang gửi…" : "Gửi yêu cầu đặt làm"}
              </button>
            ) : (
              <Link className="button full" href="/tai-khoan">
                Đăng nhập để lưu thiết kế
              </Link>
            )}
          </div>
        </div>
      )}
      <ol className="custom-process">
        <li><span aria-hidden="true">1</span> Chọn cấu hình</li>
        <li><span aria-hidden="true">2</span> Duyệt báo giá</li>
        <li><span aria-hidden="true">3</span> Theo dõi đơn hàng</li>
      </ol>
    </div>
  );
}
