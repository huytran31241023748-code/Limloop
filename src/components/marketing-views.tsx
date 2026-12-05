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
    <>
      <section className="container story-hero section story-editorial">
        <Img
          className="story-material"
          src="/editorial/material-story.webp"
          alt="Hoạt động tái chế nylon của Limloop và TokyoLife"
        />
        <h1>
          Điều bị bỏ lại,
          <br />
          <em>vẫn có thể bắt đầu lại.</em>
        </h1>
        <p>
          Limloop nhìn vật liệu đã qua sử dụng như một điểm khởi đầu. Qua thiết
          kế và đôi bàn tay, chúng tiếp tục đồng hành cùng cuộc sống dưới một
          hình dáng khác.
        </p>
      </section>
      <div className="story-band">
        <div className="container">
          <Recycle size={110} />
          <h2>
            Vòng đời tiếp nối.
            <br />
            Giá trị được giữ lại.
          </h2>
        </div>
      </div>
      <section className="container section story-columns" data-reveal>
        <article>
          <span className="eyebrow">MATERIAL</span>
          <h2>Từ nylon đến chất liệu</h2>
          <p>
            Nylon có thể được cắt, phối màu, se sợi rồi dệt thành bề mặt mới.
            Một hướng xử lý khác sử dụng ép nhiệt. Những kỹ thuật khác nhau tạo
            ra đặc trưng và yêu cầu bảo quản riêng.
          </p>
        </article>
        <article>
          <span className="eyebrow">PEOPLE</span>
          <h2>Giá trị từ đôi bàn tay</h2>
          <p>
            Đội ngũ sản xuất có sự tham gia của người khiếm thính. Từng đường
            dệt, đường may và khâu hoàn thiện là kết quả của tay nghề, sự tập
            trung và thời gian.
          </p>
        </article>
        <article>
          <span className="eyebrow">EVERYDAY</span>
          <h2>Câu chuyện tiếp tục cùng bạn</h2>
          <p>
            Giá trị của một chiếc túi còn nằm trong cách nó được sử dụng. Chọn
            đúng nhu cầu, chăm sóc phù hợp và giữ lâu hơn là cách bạn tiếp tục
            câu chuyện ấy.
          </p>
        </article>
      </section>
      <section className="container discovery">
        <div>
          <span className="eyebrow">YOUR NEXT CHAPTER</span>
          <h2>
            Chọn một chiếc túi.
            <br />
            Mang theo một câu chuyện.
          </h2>
        </div>
        <Link className="button" href="/bo-suu-tap">
          Khám phá bộ sưu tập
        </Link>
      </section>
    </>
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
    <div className="container section">
      <div className="page-heading">
        <span className="eyebrow">WE'RE HERE FOR YOU</span>
        <h1>Bạn cần hỗ trợ gì?</h1>
        <p>
          Về một chiếc túi bạn đang cân nhắc, hay một đơn hàng cần được hỗ trợ.
        </p>
      </div>
      <div className="contact-grid editorial-contact">
        <div>
          <h2>Mỗi câu hỏi đều đáng được lắng nghe.</h2>
          <p>
            Thông tin sản phẩm chưa rõ? Bạn muốn hỏi về vật liệu hoặc cách bảo
            quản? Gửi yêu cầu để cuộc trò chuyện được lưu lại và theo dõi.
          </p>
          <div className="contact-item">
            <Mail />
            <div>
              <strong>Hỗ trợ trong tài khoản</strong>
              <p>Theo dõi phản hồi cùng lịch sử yêu cầu.</p>
            </div>
          </div>
          <div className="contact-item">
            <Package />
            <div>
              <strong>Đã có đơn hàng?</strong>
              <p>Thêm mã đơn để xác định đúng sản phẩm và tình huống.</p>
            </div>
          </div>
          <Link className="text-link" href="/chinh-sach">
            Xem hướng dẫn và chính sách
          </Link>
        </div>
        <AuthGate>
          <form
            className="panel"
            onSubmit={async (e) => {
              e.preventDefault();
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
            <h2>Bạn cần hỗ trợ điều gì?</h2>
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
            <button className="full" disabled={busy}>
              {busy ? "Đang gửi…" : "Gửi yêu cầu hỗ trợ"}
            </button>
          </form>
        </AuthGate>
      </div>
    </div>
  );
}

export function Policies() {
  return (
    <div className="container section policy">
      <span className="eyebrow">CLEAR BEFORE YOU CHOOSE</span>
      <h1>Hướng dẫn & điều kiện mua hàng</h1>
      <p>
        Kiểm tra thông tin sản phẩm, cấu hình và tổng tiền trước khi xác nhận.
      </p>
      <details open>
        <summary>Đặt hàng và thanh toán</summary>
        <p>
          Chọn mẫu, thêm vào giỏ và nhập địa chỉ. Hệ thống kiểm tra hàng khả
          dụng trước khi lưu đơn. Thanh toán khi nhận hàng. Đơn chờ thanh toán
          được giữ hàng 30 phút, sau đó tự hết hạn khi hệ thống kiểm tra.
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
