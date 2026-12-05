# Limloop — B2C storefront

Next.js + TypeScript + PostgreSQL, giao diện tiếng Việt, chuẩn bị cho Vercel. Chưa triển khai hosting.

## Chạy trên máy

Yêu cầu Node.js 22 hoặc 24 LTS. Chạy `npm ci`, sao chép `.env.example` thành `.env.local`, sau đó `npm run dev`. Mở http://localhost:3000.

Giữ DATABASE_URL trống để dùng PostgreSQL nhúng trong `.data/postgres`. Chỉ chạy một server trên cùng thư mục DB nhúng; dữ liệu không mất khi khởi động lại. Không đưa `.data` hoặc `.env.local` lên Git. Trang thanh toán có COD và QR Code. DEMO_PAYMENTS chỉ điều khiển API kiểm thử thẻ và mặc định tắt.

## Quản trị

Không có tài khoản/mật khẩu mặc định. Trên DB mới, đặt ADMIN_EMAIL và ADMIN_INITIAL_PASSWORD (ít nhất 12 ký tự) trong `.env.local`, khởi động rồi mở website để khởi tạo. Sau lần đầu, xóa hai biến này và khởi động lại; tài khoản được lưu trong DB.

Với tài khoản đã đăng ký, dừng server khi dùng DB nhúng rồi chạy:

```sh
node --env-file-if-exists=.env.local --import tsx scripts/create-admin.ts
```

Nhập email tài khoản cần cấp quyền. Công cụ sử dụng quyền DB của người vận hành, không có endpoint cấp quyền công khai. Đăng nhập rồi mở `/quan-tri`.

## Chức năng

- Trang chủ, Bộ sưu tập, Dấu ấn riêng, Câu chuyện, Liên hệ; tài khoản và giỏ hàng bên phải menu.
- 12 mẫu ban đầu, bộ lọc/tìm kiếm/sắp xếp, gợi ý theo nhu cầu và ngân sách, so sánh tối đa ba mẫu.
- Tài khoản, địa chỉ, lịch sử và chi tiết đơn; kiểm tra quyền sở hữu phía máy chủ.
- Giỏ hàng lưu trên trình duyệt; giá, tồn và tổng tiền được xác nhận lại ở server; snapshot sản phẩm được lưu theo đơn.
- QR chứa URL HTTPS của trang đơn hàng trên hosting. Người mua xác nhận trên website để hoàn tất luồng đồ án. Không tích hợp chuyển tiền. Thẻ chỉ dành cho kiểm thử API khi DEMO_PAYMENTS=true và không nhận số thẻ thật.
- COD chuyển sang đã xác nhận, chờ thu tiền; ghi nhận thu COD khi quản trị xác nhận giao hoàn tất. Chưa có tích hợp vận chuyển thật.
- Đơn QR giữ hàng 10 phút, còn đơn thẻ kiểm thử giữ hàng 30 phút. Trạng thái hết hạn được xử lý khi đọc danh mục hoặc đơn, khi tạo đơn hoặc khi xác nhận mã QR. Hủy hoặc hết hạn trả hàng về kho một lần. COD không áp hạn thanh toán trực tuyến.
- Hai mẫu đặt làm, vật liệu tương thích, tông màu, lưu yêu cầu; quản trị báo giá/thời hạn, khách đồng ý tạo đơn. Cần địa chỉ đã lưu trước khi duyệt báo giá. Cấu hình là đề xuất của dự án, chưa phải dịch vụ được thương hiệu xác nhận.
- Hỗ trợ/đổi trả, phản hồi trong tài khoản; lưu đánh giá theo đơn hoàn tất. Đánh giá chưa xuất bản công khai.
- Quản trị thêm sản phẩm/biến thể, sửa giá/ảnh/tồn, ẩn sản phẩm, xử lý đơn đúng thứ tự, báo giá và hỗ trợ. Ẩn thay vì xóa để giữ lịch sử đơn.

## Ảnh và dữ liệu

Theo thống nhất với chủ dự án, xây chức năng trước và bổ sung ảnh chính thức sau vì nguồn limloop.com trả lỗi truy cập. Ảnh hiện là SVG có chữ **Ảnh sản phẩm đang cập nhật**. Tồn 5/mẫu là dữ liệu thử, không phải tồn doanh nghiệp. Giá, phí giao và cấu hình đặt làm cần được nhóm duyệt lại.

Đặt ảnh JPG/WebP trong `public/products`, rồi sửa đường dẫn biến thể trong quản trị. Với DB mới, có thể sửa `src/data/products.json` trước lần khởi tạo. Ảnh đơn đã tạo được giữ dạng snapshot; không dùng lại một tên file cho ảnh sản phẩm khác.

## Kiểm tra

```sh
npm run typecheck
npm test
npm run build
npm run verify
```

Unit test dùng DB trong bộ nhớ riêng, không dùng DATABASE_URL thật. Verify cần build trước đó; tự mở server production ở cổng 3107, tạo DB và tài khoản thử riêng, kiểm tra HTTP rồi dừng server. GitHub Actions chạy các bước trên. Kết quả trên máy không thay thế kiểm tra hosting.

## Vercel — làm sau

1. Chọn repo/nhánh, framework Next.js, lệnh build `npm run build`.
2. Cấp PostgreSQL riêng và đặt DATABASE_URL. Ứng dụng từ chối dùng DB nhúng khi chạy trên Vercel.
3. Đặt APP_ORIGIN đúng URL HTTPS của môi trường; không để localhost. Cấu hình riêng cho preview nếu dùng.
4. Giữ DEMO_PAYMENTS=false trên môi trường triển khai. Khởi tạo quản trị qua biến môi trường riêng rồi xóa mật khẩu khởi tạo.
5. Schema và danh mục được khởi tạo lặp an toàn khi kết nối. Thay đổi schema lớn về sau cần migration có phiên bản và sao lưu.
6. Ảnh đi cùng mã nguồn được phục vụ từ public. Quản trị hiện nhập đường dẫn ảnh; nếu cần upload ảnh qua giao diện thì bổ sung object storage.
7. Kiểm tra lại tài khoản, quyền đơn, tồn đồng thời và luồng thanh toán khi nhận hàng sau triển khai.

Không dùng GitHub Pages vì ứng dụng cần máy chủ và DB. Phiên bản này không nhắm Somee. Không lưu đơn hoặc tài khoản bằng file tạm trên hosting.

## Cấu trúc

`src/app`: trang và API. `src/components`: các nhóm giao diện và context. `src/lib`: DB, xác thực, danh mục, nghiệp vụ đơn. `src/data`: danh mục khởi tạo. `scripts`, `tests`: công cụ và kiểm tra. `.agents` và AGENTS.md: hướng dẫn Codex chọn lọc từ ECC.
