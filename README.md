# EconPlay — Phase 1–3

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
- `js/api.js` cung cấp mock API async CRUD để có thể thay bằng backend mà ít sửa phần giao diện.
- Phân hệ giáo trình có hai lộ trình vi mô/vĩ mô, mỗi lộ trình gồm 10 chương được mô tả trong `data/curriculum.json`; chương 2 vi mô hiện có 4 bài mẫu đầy đủ, quiz, bài tập và lưu tiến độ.
- Tài liệu kiến trúc: `FILE_MAP.md`, `DATA_MODEL.md`, `ROUTES_AND_ROLES.md`, `DESIGN_SYSTEM.md`.

## Chạy local

Mở thư mục `econplay/` bằng VS Code, cài extension Live Server (nếu cần), sau đó mở `index.html` bằng Live Server. Vì dùng JavaScript module, nên chạy qua local server thay vì mở trực tiếp bằng `file://`.

## Tài khoản demo

| Role | Email | Password |
|---|---|---|
| Student | student@econplay.vn | 123456 |
| Teacher | teacher@econplay.vn | 123456 |
| Admin | admin@econplay.vn | 123456 |

## Cấu trúc

`css/style.css` chứa quy tắc dùng chung và giới hạn theo class trang; `css/responsive.css` chứa media queries. `js/` chứa component UI, authentication, storage abstraction, graph/simulation/exercise engine và module giảng viên. `data/` chứa mock data ban đầu và danh mục giáo trình. Các chương ngoài chương 2 vi mô hiện là lộ trình, chưa có bài học chi tiết.

## Lưu ý bảo mật

Authentication hiện chỉ là demo frontend bằng localStorage. Production cần authentication phía server, password hashing và authorization phía backend.
