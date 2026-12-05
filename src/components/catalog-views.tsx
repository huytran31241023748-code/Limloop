"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useState,
  useEffect,
  useRef,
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
export function ProductCard({ product: p }: { product: Product }) {
  const { stock, compare, setCompare, notice } = useStore();
  const live = stock.find((s) => s.id === p.id);
  const available = live?.variants.reduce((s, v) => s + v.stock, 0) || 0;
  const selected = compare.includes(p.id);
  return (
    <article className="product-card">
      <Link href={"/san-pham/" + p.slug} className="product-picture">
        <Img src={live?.variants[0]?.image || p.images[0]} alt={p.name} />
        <span className="material-label">
          {p.imageStatus === "illustration"
            ? "Ảnh tham khảo"
            : materials[p.material]}
        </span>
        {p.images[1] && (
          <Img className="product-alternate" src={p.images[1]} alt="" />
        )}
        <span className="view-product">Xem chi tiết</span>
      </Link>
      <div className="product-info">
        <p>{categories[p.category]}</p>
        <Link href={"/san-pham/" + p.slug}>
          <h3>{live?.name || p.name}</h3>
        </Link>
        <div className="product-bottom">
          <strong>{money(live?.price ?? p.price)}</strong>
          <button
            aria-pressed={selected}
            className={"compare-toggle " + (selected ? "selected" : "")}
            onClick={() => {
              if (selected) setCompare(compare.filter((i) => i !== p.id));
              else if (compare.length < 3) setCompare([...compare, p.id]);
              else notice("Bạn có thể so sánh tối đa 3 mẫu.");
            }}
          >
            {selected ? <Check size={14} /> : <Plus size={14} />} So sánh
          </button>
        </div>
        <small>
          {live
            ? available
              ? "Có mẫu sẵn trong cửa hàng"
              : "Tạm hết hàng"
            : "Đang cập nhật tồn kho"}
        </small>
      </div>
    </article>
  );
}

function EditorialHero() {
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = stage.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
      element.style.setProperty("--hero-scroll", String(progress));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section className="editorial-hero" ref={stage}>
      <div className="editorial-stage">
        <h1>
          <span>Mang</span>
          <span>chất</span>
          <span>riêng.</span>
        </h1>
        <div className="editorial-type-outline" aria-hidden="true">
          <span>Mang</span>
          <span>chất</span>
          <span>riêng.</span>
        </div>
        <img
          src="/editorial/hero-tote-cutout.webp"
          alt="Túi tote Limloop từ nylon ép nhiều màu"
          fetchPriority="high"
        />
      </div>
      <div className="editorial-actions">
        <Link className="button" href="/bo-suu-tap">
          Khám phá bộ sưu tập
        </Link>
        <a className="text-link" href="#chat-lieu">
          Khám phá chất liệu
        </a>
      </div>
    </section>
  );
}

export function Home() {
  const products = useStore().catalog;
  return (
    <>
      <EditorialHero />
      <section
        className="container material-editorial"
        id="chat-lieu"
        data-reveal
      >
        <div className="material-editorial-image">
          <Img
            src="/editorial/nylon-detail.webp"
            alt="Ảnh cận bề mặt nylon ép"
          />
        </div>
        <div className="material-editorial-copy">
          <span className="eyebrow">Từ vật liệu đến chiếc túi</span>
          <h2>Nhìn gần hơn.</h2>
          <p>
            Những mảng màu từ nylon đã qua sử dụng tạo nên họa tiết riêng cho
            từng chiếc túi.
          </p>
          <Link className="text-link" href="/cau-chuyen">
            Câu chuyện Limloop
          </Link>
        </div>
      </section>
      <section className="values-strip">
        <div className="container">
          {[
            [Recycle, "Vật liệu có vòng đời mới"],
            [Heart, "Giá trị từ đôi bàn tay"],
            [Package, "Chọn đúng mẫu bạn yêu"],
            [ShieldCheck, "Thông tin mua hàng rõ ràng"],
          ].map(([Icon, title]: any) => (
            <div key={title}>
              <Icon size={22} />
              <span>{title}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="container section featured-edit" data-reveal>
        <div className="section-heading">
          <div>
            <h2>Thiết kế cho mỗi ngày</h2>
          </div>
          <Link className="text-link" href="/bo-suu-tap">
            Xem tất cả sản phẩm
          </Link>
        </div>
        <div className="products-grid">
          {products
            .filter((p) => p.imageStatus === "verified-source")
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
      <section className="container personal-edit" data-reveal>
        <div className="personal-material">
          <Img
            src="/editorial/nylon-detail.webp"
            alt="Bề mặt nylon ép tái chế của túi Limloop"
          />
        </div>
        <div className="personal-copy">
          <span className="eyebrow">Dấu ấn riêng</span>
          <h2>
            Bạn chọn.
            <br />
            Túi kể.
          </h2>
          <p>Chọn kiểu túi, vật liệu và tông màu.</p>
          <Link className="button" href="/dau-an-rieng">
            Tạo dấu ấn của bạn
          </Link>
        </div>
      </section>
      <section className="container discovery" data-reveal>
        <div>
          <span className="eyebrow">A LITTLE MORE YOU</span>
          <h2>
            Chiếc túi nào
            <br />
            hợp nhịp sống của bạn?
          </h2>
          <p>
            Đi học, đi làm hay một buổi dạo phố? Bắt đầu từ điều bạn cần mang
            theo.
          </p>
        </div>
        <Recommender />
      </section>
      <section className="container story-teaser section" data-reveal>
        <div className="story-graphic">
          <span>RE</span>
          <Recycle size={100} />
          <span>IMAGINE</span>
        </div>
        <div>
          <span className="eyebrow">BEHIND EVERY BAG</span>
          <h2>
            Không chỉ đổi hình dáng.
            <br />
            Còn mở ra cơ hội.
          </h2>
          <p>
            Nylon được cắt, se sợi và dệt. Những mảnh vật liệu được ghép lại để
            tiếp tục hành trình. Cùng bàn tay của người khiếm thính, từng thiết
            kế mang theo sự kiên nhẫn và một góc nhìn mới.
          </p>
          <Link className="button secondary" href="/cau-chuyen">
            Gặp câu chuyện Limloop
          </Link>
        </div>
      </section>
    </>
  );
}

export function Recommender() {
  const products = useStore().catalog;
  const [use, setUse] = useState("work"),
    [carry, setCarry] = useState("personal"),
    [budget, setBudget] = useState("600000"),
    [result, setResult] = useState(false);
  const suggestions = products
    .filter(
      (p) =>
        p.uses.includes(use) &&
        p.price <= Number(budget) &&
        (carry === "laptop"
          ? p.category === "laptop" || p.id === "neverfull"
          : carry === "documents"
            ? p.category === "tote" || p.category === "laptop"
            : true),
    )
    .slice(0, 3);
  return (
    <div className="finder">
      <h3>Bắt đầu từ bạn</h3>
      <label>
        Bạn thường mang túi khi nào?
        <select
          value={use}
          onChange={(e) => {
            setUse(e.target.value);
            setResult(false);
          }}
        >
          <option value="work">Đi làm</option>
          <option value="school">Đi học</option>
          <option value="daily">Dạo phố, sinh hoạt hằng ngày</option>
          <option value="laptop">Mang laptop</option>
          <option value="gift">Tặng một người đặc biệt</option>
        </select>
      </label>
      <label>
        Bạn cần mang theo gì?
        <select
          value={carry}
          onChange={(e) => {
            setCarry(e.target.value);
            setResult(false);
          }}
        >
          <option value="personal">Vật dụng cá nhân gọn nhẹ</option>
          <option value="documents">Tài liệu và đồ dùng hằng ngày</option>
          <option value="laptop">Laptop và phụ kiện</option>
        </select>
      </label>
      <label>
        Ngân sách của bạn
        <select
          value={budget}
          onChange={(e) => {
            setBudget(e.target.value);
            setResult(false);
          }}
        >
          <option value="200000">Đến 200.000đ</option>
          <option value="350000">Đến 350.000đ</option>
          <option value="600000">Đến 600.000đ</option>
        </select>
      </label>
      <button onClick={() => setResult(true)}>Xem gợi ý cho tôi</button>
      {result && (
        <div className="finder-results">
          {suggestions.length ? (
            suggestions.map((p) => (
              <Link key={p.id} href={"/san-pham/" + p.id}>
                <strong>{p.name}</strong>
                <span>
                  {money(p.price)} · Phù hợp nhu cầu và ngân sách đã chọn
                </span>
              </Link>
            ))
          ) : (
            <p>
              Chưa có mẫu phù hợp ngân sách này. Bạn có thể đổi ngân sách hoặc
              xem toàn bộ bộ sưu tập.
            </p>
          )}
          <small>Kiểm tra kích thước và vật dụng thực tế trước khi chọn.</small>
        </div>
      )}
    </div>
  );
}

export function Collection() {
  const products = useStore().catalog;
  const { compare } = useStore();
  const [cat, setCat] = useState("all"),
    [mat, setMat] = useState("all"),
    [search, setSearch] = useState(""),
    [sort, setSort] = useState("featured"),
    [find, setFind] = useState(false),
    [max, setMax] = useState(1000000);
  const { stock } = useStore();
  const list = products
    .filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (mat === "all" || p.material === mat) &&
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (stock.find((s) => s.id === p.id)?.price ?? p.price) <= max,
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : 0,
    );
  return (
    <div className="container section">
      <div className="page-heading">
        <h1>Bộ sưu tập</h1>
        <p>Túi và phụ kiện từ vật liệu tái chế.</p>
      </div>
      <div className="catalog-toolbar">
        <div className="search-field">
          <Search size={20} />
          <input
            aria-label="Tìm sản phẩm"
            placeholder="Tìm tên sản phẩm…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="secondary" onClick={() => setFind(!find)}>
          Giúp tôi chọn túi
        </button>
      </div>
      {find && (
        <div className="finder-inline">
          <Recommender />
        </div>
      )}
      <div
        className="collection-categories"
        role="group"
        aria-label="Loại sản phẩm"
      >
        {[["all", "Tất cả"], ...Object.entries(categories)].map(
          ([id, name]) => (
            <button
              key={id}
              className="secondary"
              aria-pressed={cat === id}
              onClick={() => setCat(id)}
            >
              {name}
            </button>
          ),
        )}
      </div>
      <div className="catalog-layout catalog-editorial">
        <aside className="filters">
          <h3>
            <SlidersHorizontal size={18} /> Lọc sản phẩm
          </h3>
          <label>
            Vật liệu
            <select value={mat} onChange={(e) => setMat(e.target.value)}>
              <option value="all">Tất cả vật liệu</option>
              {Object.entries(materials).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Giá tối đa: {money(max)}
            <input
              type="range"
              min={100000}
              max={1000000}
              step={50000}
              value={max}
              onChange={(e) => setMax(Number(e.target.value))}
            />
          </label>
          <button
            className="text-button"
            onClick={() => {
              setCat("all");
              setMat("all");
              setSearch("");
              setMax(1000000);
            }}
          >
            Xóa bộ lọc
          </button>
          <div className="filter-note">
            <Leaf size={24} />
            <p>
              Chọn chiếc túi vì điều bạn cần. Giữ chiếc túi vì điều bạn yêu.
            </p>
          </div>
        </aside>
        <div>
          <div className="results-bar">
            <span>{list.length} thiết kế</span>
            <select
              aria-label="Sắp xếp sản phẩm"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">Nổi bật</option>
              <option value="low">Giá tăng dần</option>
              <option value="high">Giá giảm dần</option>
            </select>
          </div>
          <div className="products-grid catalog-grid">
            {list.map((p) => (
              <ProductCard product={p} key={p.id} />
            ))}
          </div>
          {!list.length && (
            <div className="empty">
              <h3>Chưa tìm thấy chiếc túi phù hợp.</h3>
              <p>Thử điều chỉnh bộ lọc để khám phá thêm.</p>
            </div>
          )}
        </div>
      </div>
      {compare.length > 0 && (
        <Link className="compare-bar" href="/so-sanh">
          So sánh {compare.length} sản phẩm
        </Link>
      )}
    </div>
  );
}

export function Detail({ slug }: { slug: string }) {
  const products = useStore().catalog;
  const p = products.find((p) => p.slug === slug);
  const { stock, add, compare, setCompare, notice } = useStore();
  const [selected, setSelected] = useState(""),
    [image, setImage] = useState("");
  if (!p)
    return (
      <div className="empty">
        <h1>Chưa tìm thấy sản phẩm</h1>
        <Link href="/bo-suu-tap">Về bộ sưu tập</Link>
      </div>
    );
  const live = stock.find((s) => s.id === p.id);
  const variants = live?.variants || [];
  const v = variants.find((v) => v.id === selected) || variants[0];
  return (
    <div className="container section">
      <div className="breadcrumbs">
        <Link href="/bo-suu-tap">Bộ sưu tập</Link> / {p.name}
      </div>
      <div className="detail-grid detail-editorial">
        <div>
          <div className="detail-image">
            <Img
              key={image || v?.image || p.images[0]}
              src={image || v?.image || p.images[0]}
              alt={p.name}
            />
          </div>
          <div className="thumbnails">
            {[...new Set([...p.images, ...variants.map((v) => v.image)])].map(
              (src) => (
                <button
                  key={src}
                  onClick={() => setImage(src)}
                  aria-label="Xem ảnh sản phẩm"
                >
                  <Img src={src} alt={p.name} />
                </button>
              ),
            )}
          </div>
        </div>
        <div className="detail-copy">
          <span className="eyebrow">
            {materials[p.material]} / {categories[p.category]}
          </span>
          <h1>{live?.name || p.name}</h1>
          <div className="price">{money(live?.price ?? p.price)}</div>
          <p>{p.description}</p>
          {p.imageStatus === "illustration" && (
            <p>
              <small>
                Ảnh tham khảo kiểu dáng và chất liệu. Màu sắc và họa tiết thực
                tế có thể khác.
              </small>
            </p>
          )}
          <div className="detail-specs">
            <div>
              <span>Kích thước</span>
              <strong>{p.size}</strong>
            </div>
            <div>
              <span>Vật liệu</span>
              <strong>{materials[p.material]}</strong>
            </div>
          </div>
          <h4>
            {p.imageStatus === "illustration"
              ? "Chọn phiên bản"
              : "Chọn mẫu sẽ nhận"}
          </h4>
          <div className="variant-options">
            {variants.map((item) => (
              <button
                className={v?.id === item.id ? "chosen" : ""}
                key={item.id}
                onClick={() => {
                  setSelected(item.id);
                  setImage(item.image);
                }}
              >
                {item.label}
                <small>
                  {item.stock > 0 ? `Còn ${item.stock}` : "Hết hàng"}
                </small>
              </button>
            ))}
          </div>
          <small>
            Kiểm tra ảnh và mã mẫu trước khi đặt. Ảnh chính thức sẽ được bổ sung
            khi nguồn mở lại.
          </small>
          <button
            className="full add-to-cart"
            disabled={!v || v.stock < 1}
            onClick={() => add(p, v)}
          >
            <ShoppingBag size={19} />
            {!live
              ? "Đang tải tồn kho"
              : v?.stock
                ? "Thêm vào giỏ hàng"
                : "Tạm hết hàng"}
          </button>
          <Link className="text-link" href="/gio-hang">
            Xem giỏ hàng
          </Link>
          <div className="product-promises">
            <span>
              <Truck size={18} /> Phí giao hàng hiển thị trước khi đặt
            </span>
            <span>
              <ShieldCheck size={18} /> Kiểm tra đơn trước khi xác nhận
            </span>
          </div>
          <details open>
            <summary>Công năng & lựa chọn</summary>
            <p>
              {p.category === "laptop"
                ? "Đối chiếu kích thước máy và kích thước hữu dụng của túi. Chưa xác nhận tương thích theo từng model laptop."
                : p.category === "tote"
                  ? "Tham khảo kích thước để lựa chọn theo đồ dùng thường mang. Sức chứa cụ thể cần được kiểm chứng bằng ảnh thực tế."
                  : "Phù hợp sắp xếp vật dụng cá nhân gọn nhẹ; đối chiếu kích thước trước khi mua."}
            </p>
          </details>
          <details>
            <summary>Chăm sóc chiếc túi</summary>
            <p>{care}</p>
          </details>
          <details>
            <summary>Giao hàng & đổi trả</summary>
            <p>
              Phí giao hàng 25.000đ tại TP.HCM, 35.000đ tại tỉnh thành khác;
              miễn phí từ 500.000đ trong cấu hình hiện tại.{" "}
              <Link href="/chinh-sach">Xem điều kiện chi tiết</Link>.
            </p>
          </details>
        </div>
      </div>
      <section className="section">
        <div className="section-heading">
          <h2>Có thể bạn cũng yêu thích</h2>
        </div>
        <div className="products-grid">
          {products
            .filter((i) => i.id !== p.id)
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
    </div>
  );
}

export function Comparison() {
  const products = useStore().catalog;
  const { compare, setCompare, stock } = useStore();
  const selected = products.filter((p) => compare.includes(p.id));
  return (
    <div className="container section">
      <div className="page-heading">
        <span className="eyebrow">SIDE BY SIDE</span>
        <h1>Đặt cạnh nhau, chọn dễ hơn</h1>
        <p>So sánh những điều quan trọng với nhu cầu của bạn.</p>
      </div>
      {!selected.length ? (
        <div className="empty">
          <p>Chọn tối đa ba mẫu trong Bộ sưu tập để bắt đầu.</p>
          <Link className="button" href="/bo-suu-tap">
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="comparison">
          {selected.map((p) => (
            <article className="panel" key={p.id}>
              <Img src={p.images[0]} alt={p.name} />
              <h2>{p.name}</h2>
              <strong>
                {money(stock.find((s) => s.id === p.id)?.price ?? p.price)}
              </strong>
              <dl>
                <dt>Loại túi</dt>
                <dd>{categories[p.category]}</dd>
                <dt>Vật liệu</dt>
                <dd>{materials[p.material]}</dd>
                <dt>Kích thước</dt>
                <dd>{p.size}</dd>
                <dt>Bảo quản</dt>
                <dd>{care}</dd>
              </dl>
              <Link className="button full" href={"/san-pham/" + p.id}>
                Xem sản phẩm
              </Link>
              <button
                className="text-button"
                onClick={() => setCompare(compare.filter((id) => id !== p.id))}
              >
                Bỏ khỏi so sánh
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
