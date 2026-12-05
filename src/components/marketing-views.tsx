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
export function Story() {
  return (
    <div className="container section retail-page craft-page">
      <section className="craft-layout">
        <Img src="/editorial/limloop-loom.webp" alt="Nghệ nhân Limloop dệt sợi nylon trên khung dệt" />
        <div>
          <h1>Một vòng đời mới cho vật liệu</h1>
          <p>Limloop tạo ra túi và phụ kiện từ vật liệu đã qua sử dụng. Nylon có thể được ép nhiệt hoặc cắt, phối màu, se sợi và dệt thành bề mặt mới.</p>
          <p>Đội ngũ sản xuất có sự tham gia của người khiếm thính. Từng đường dệt, đường may và khâu hoàn thiện đòi hỏi tay nghề, sự tập trung và thời gian.</p>
          <Link className="text-link" href="/bo-suu-tap">Khám phá bộ sưu tập</Link>
        </div>
      </section>
      <ol className="craft-steps" aria-label="Quy trình" data-reveal>
        <li><Leaf size={24} /> Thu gom</li>
        <li><Recycle size={24} /> Xử lý</li>
        <li><ShoppingBag size={24} /> Hoàn thiện</li>
      </ol>
    </div>
  );
}

export function Contact() {
  const { user, notice } = useStore();
  const [kind, setKind] = useState("question"),
    [order, setOrder] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(
    () => setOrder(new URLSearchParams(location.search).get("order") || ""),
    [],
  );
  return (
    <div className="container section retail-page contact-page">
      <div className="contact-layout">
        <div className="contact-photos" aria-hidden="true">
          <Img src="/editorial/limloop-pressed.webp" alt="" />
          <Img src="/editorial/limloop-woven.webp" alt="" />
        </div>
        <div className="contact-content">
          <h1>Bạn cần hỗ trợ gì?</h1>
          <p>Gửi thông tin về sản phẩm hoặc đơn hàng để Limloop hỗ trợ bạn.</p>
          <form
            className="contact-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!user) return;
              setBusy(true);
              try {
                const r = await api("support", {
                  kind,
                  message,
                  orderId: order || undefined,
                });
                notice("Đã tiếp nhận yêu cầu " + r.id);
                setMessage("");
              } catch (e: any) {
                notice(e.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Loại yêu cầu
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="question">Tư vấn / Hỗ trợ</option>
                <option value="return">Đổi trả sản phẩm</option>
              </select>
            </label>
            <label>
              Mã đơn hàng (nếu có)
              <input
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                placeholder="LL-…"
              />
            </label>
            <label>
              Nội dung
              <textarea
                required
                minLength={5}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Chia sẻ để chúng mình hiểu rõ hơn nhé…"
              />
            </label>
            {user ? (
              <button className="full" disabled={busy}>
                {busy ? "Đang gửi…" : "Gửi yêu cầu hỗ trợ"}
              </button>
            ) : (
              <Link className="button full" href="/tai-khoan">Đăng nhập để gửi yêu cầu</Link>
            )}
          </form>
          <Link className="text-link" href="/tai-khoan#don-cua-toi">Tra cứu đơn hàng của bạn</Link>
        </div>
      </div>
    </div>
  );
}

export function Policies() {
  return (
    <div className="container section policy retail-page">
      <h1>Hướng dẫn & điều kiện mua hàng</h1>
      <p>
        Kiểm tra thông tin sản phẩm, cấu hình và tổng tiền trước khi xác nhận.
      </p>
      <details open>
        <summary>Đặt hàng và thanh toán</summary>
        <p>
          Chọn mẫu, thêm vào giỏ và nhập địa chỉ. Hệ thống kiểm tra hàng khả
          dụng trước khi lưu đơn. Bạn có thể chọn QR Code hoặc thanh toán khi
          nhận hàng. Đơn QR được giữ trong 10 phút để xác nhận. Sau thời hạn
          này, đơn hết hiệu lực và sản phẩm được trả về kho.
        </p>
      </details>
      <details>
        <summary>Phí và thời gian giao hàng</summary>
        <p>
          Bảng phí trong ứng dụng: 25.000đ tại TP.HCM, 35.000đ tại tỉnh thành
          khác; miễn phí với giá trị sản phẩm từ 500.000đ. Đây là cấu hình của
          dự án, chưa tích hợp báo giá hoặc vận đơn thực tế. Thời gian nhận cần
          được xác nhận theo từng đơn.
        </p>
      </details>
      <details>
        <summary>Hủy đơn và yêu cầu đổi trả</summary>
        <p>
          Có thể hủy đơn đang chờ hoặc đã xác nhận, trước khi chuyển sang chuẩn
          bị. Yêu cầu đổi trả được gửi trong mục Liên hệ, gắn với mã đơn thuộc
          tài khoản. Việc tiếp nhận yêu cầu không đồng nghĩa đã phê duyệt đổi
          trả hoặc hoàn tiền.
        </p>
      </details>
      <details>
        <summary>Sản phẩm đặt theo lựa chọn</summary>
        <p>
          Yêu cầu thiết kế cần xác nhận vật liệu, khả năng thực hiện, giá và
          thời hạn. Chỉ sau khi khách đồng ý báo giá mới tạo đơn. Tông màu và
          ảnh tham khảo không cam kết họa tiết tái chế giống hoàn toàn.
        </p>
      </details>
      <details id="bao-mat" open>
        <summary>Tài khoản và bảo mật thông tin</summary>
        <p>
          Thông tin tài khoản, địa chỉ và yêu cầu hỗ trợ được lưu để phục vụ
          chức năng mua hàng. Tài khoản chỉ được truy cập đơn của chính mình.
          Không nhập thông tin ngân hàng hoặc giấy tờ nhạy cảm vào biểu mẫu.
          Không dùng mật khẩu quan trọng trên môi trường học tập này.
        </p>
      </details>
      <details>
        <summary>Bảo quản</summary>
        <p>{care}</p>
      </details>
    </div>
  );
}
