# Ảnh và danh mục chờ bổ sung

limloop.com đang trả HTTP 401 khi tải trực tiếp. Chủ dự án đã đồng ý xây trước, lấy ảnh sau. Không dùng ảnh khác mẫu để thay thế.

Danh mục thử gồm 12 mẫu: 4 tote, 3 đeo chéo/mini, 1 laptop, 4 ví/phụ kiện. Cơ cấu được điều chỉnh để không tự tạo mẫu laptop thứ hai khi chưa có căn cứ.

Nguồn tham chiếu: https://limloop.com/shop/ . Mỗi bản ghi trong src/data/products.json có nguồn cần rà lại. Những trang ít thông tin hoặc slug chưa xác nhận phải đối chiếu lại khi nguồn mở. Tên hiển thị có thể rút gọn; kích thước chưa có ghi Chưa xác nhận.

- Chuẩn bị 3–4 ảnh mỗi mẫu nếu nguồn có: ảnh chính, góc khác, cận chất liệu/công năng.
- Mẫu họa tiết riêng cần ảnh đúng mã sẽ giao.
- Dấu ấn riêng tách ảnh mẫu nền và vật liệu; không giả lập ảnh hoàn thiện như sản phẩm thật.
- Tối ưu WebP/JPG và kiểm tra trên điện thoại.
- Không công bố độ bền, sức chứa laptop hoặc số liệu tác động chưa xác nhận.

scripts/prepare-placeholders.mjs chỉ dựng khung ảnh có nhãn. Không chạy lại sau khi đã thay ảnh chính thức nếu chưa lưu cấu hình danh mục.

## Ảnh dùng trong bản giao diện mới

- Ảnh chủ đạo và ảnh cận vật liệu lấy từ [danh mục túi nylon ép của Limloop](https://limloop.com/tui-nylon-ep/).
- Đường dẫn ảnh gốc và trang sản phẩm được lưu tại src/data/image-sources.json. Các mẫu chưa có ảnh thật đã xác minh sử dụng ảnh studio minh họa được tạo bằng ImageGen. Các ảnh này được đánh dấu `illustration` trong danh mục và hiển thị nhãn “Ảnh minh họa” trên trang. Thay chúng bằng ảnh đúng phiên bản khi có ảnh gốc.
- Hai phối cảnh Dấu ấn riêng được tạo bằng ImageGen dựa trên chất liệu và phong cách ảnh chủ đạo. Đây là ảnh tham khảo kiểu dáng, không mô tả chính xác màu hoặc họa tiết của cấu hình đặt làm.

## Ảnh cho giao diện mới

- Danh mục ưu tiên ảnh gốc sắc nét, có nguồn trong src/data/image-sources.json. Ảnh Laptop Carry màu sáng vẫn là ảnh tham khảo.
- Ảnh chủ đạo tách nền từ ảnh tote Limloop. Dấu ấn riêng sử dụng 12 ảnh xem trước theo kiểu dáng, chất liệu và tông màu.
- Ảnh câu chuyện từ [TokyoLife và Limloop](https://tokyolife.vn/blog/post/limloop-hoi-sinh-tui-nylon-cho-vong-doi-moi).
- Ảnh tư liệu mới trong `public/editorial/limloop-*.webp` được chuyển sang WebP từ ảnh gốc của Limloop. [Khung dệt tại xưởng](https://limloop.com/wp-content/uploads/2024/08/IMG_8603.jpg), [nylon dệt](https://limloop.com/wp-content/uploads/2024/08/C1509T01.jpg), [nylon ép](https://limloop.com/wp-content/uploads/2024/08/IMG_7948.jpg), [túi và ví thành phẩm](https://limloop.com/wp-content/uploads/2024/08/TUITAICHE.jpg).
