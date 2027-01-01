# EconPlay

EconPlay là frontend web application học kinh tế tương tác, được xây dựng bằng HTML semantic, CSS variables và JavaScript modules thuần. Các phase đầu tập trung vào trải nghiệm khách, học tập sinh viên và công cụ giảng viên.

## Đã hoàn thành

- Trang chủ với hero, biểu đồ cung cầu minh họa, feature cards, chủ đề và CTA.
- Trang giới thiệu học thuật, tối giản.
- Trang preview có slider giá và cập nhật lượng cầu/lượng cung, trạng thái cân bằng, thiếu hụt hoặc dư thừa.
- Đăng ký có validation và lưu user mới vào localStorage.
- Đăng nhập với 3 tài khoản demo và chuyển role về dashboard tương ứng (các dashboard sẽ được bổ sung ở Phase 2–4).
- Header/footer dùng render function chung; responsive desktop/tablet/mobile.
- Sinh viên có biểu đồ cung cầu, mô phỏng thuế/trợ cấp/giá trần/giá sàn, bài tập có lời giải và trang lịch sử.
- Giảng viên có dashboard, CRUD khái niệm/mô phỏng/bài tập và màn hình ghi điểm/nhận xét.
- Admin có dashboard thống kê, quản lý tài khoản theo role/trạng thái và cấu hình hệ thống.
- Chuỗi text được chuẩn hóa Unicode NFC ở tầng storage và trước khi render DOM.
- Dashboard sinh viên tổng hợp chủ đề, số bài hoàn thành, điểm trung bình và hoạt động gần đây.
- Profile có menu tài khoản, avatar chữ cái/ảnh, cập nhật tên/email/số điện thoại và lưu trên trình duyệt; đăng ký cho chọn Sinh viên hoặc gửi yêu cầu Giảng viên chờ admin duyệt.
- Dashboard là trang đích sinh viên duy nhất; menu không còn mục “Tổng quan” trùng với Dashboard.
- Mô phỏng Khám phá cập nhật đường giá, lượng cầu/lượng cung, phần thiếu hụt/dư thừa và điểm cân bằng theo thanh trượt.
- Ảnh học tập, thị trường, tài chính và thương mại dùng URL ảnh Unsplash được tối ưu kích thước; các ảnh tải dưới màn hình dùng lazy loading.
- Danh sách tác giả và nguồn ảnh: `IMAGE_SOURCES.md`.
- `js/api.js` cung cấp mock API async CRUD để có thể thay bằng backend mà ít sửa phần giao diện.
- Giáo trình vi mô và vĩ mô có nội dung cho cả 20 chương, tổng cộng 23 bài. Bài học có câu hỏi dự đoán, mô phỏng và kiểm tra kiến thức.
- Không gian khám phá có phòng thí nghiệm, tình huống, trò chơi thị trường, nhập vai, dữ liệu minh họa, bản đồ kiến thức, lộ trình cá nhân, chính sách và trợ giảng theo quy tắc.
- Giảng viên có thể tạo lớp và giao câu hỏi. Sinh viên nộp bài, xem điểm và nhận xét trên cùng trình duyệt.
- Mô phỏng cung cầu có đồ thị SVG tương tác; module tính toán riêng kiểm tra các công thức thị trường, CPI, lạm phát, thất nghiệp và GDP.
- Báo cáo triển khai và giới hạn nằm trong `docs/econplay-implementation.md`.

## Chạy local

Mở thư mục `econplay/` bằng VS Code, sau đó mở `index.html` bằng Live Server. Dùng địa chỉ localhost hoặc HTTPS để JavaScript có thể sử dụng Web Crypto cho tài khoản.

## Tài khoản demo

| Role | Email | Password |
|---|---|---|
| Student | student@econplay.vn | 123456 |
| Teacher | teacher@econplay.vn | 123456 |
| Admin | admin@econplay.vn | 123456 |

## Cấu trúc

`css/style.css` chứa quy tắc dùng chung và giới hạn theo class trang; `css/responsive.css` chứa media queries. `js/` chứa component UI, authentication, storage abstraction, graph/simulation/exercise engine và module giảng viên. `data/` chứa danh mục và nội dung giáo trình. Xem `docs/econplay-implementation.md` để biết phạm vi và giới hạn.

## Kiểm thử

Chạy `node --test tests/*.test.mjs` từ thư mục dự án với Node.js 24. Các bài kiểm thử kiểm tra mô hình, dữ liệu giáo trình và liên kết HTML.

## Lưu ý bảo mật

Mật khẩu được băm bằng PBKDF2-SHA256 với salt riêng. Dữ liệu mật khẩu cũ được chuyển đổi khi mở qua localhost hoặc HTTPS. Phân quyền và phê duyệt vẫn chạy trong trình duyệt, nơi người dùng có thể sửa localStorage. Khi phát hành thật cần API xác thực, kiểm tra quyền theo từng yêu cầu và lưu luồng phê duyệt phía máy chủ.
