# Báo cáo triển khai EconPlay

## Phạm vi

EconPlay sử dụng HTML, CSS và JavaScript modules. Dữ liệu cá nhân và lớp học được lưu bằng localStorage trong cùng trình duyệt và cùng địa chỉ website. Các mô hình và chuỗi dữ liệu trong phòng khám phá là ví dụ giáo dục.

## Các chức năng

| Hướng phát triển | Điểm truy cập và cách sử dụng |
| --- | --- |
| Economics Lab | Khám phá → Phòng thí nghiệm để thay đổi thu nhập, giá hàng liên quan và chi phí. Trang mô phỏng thị trường hỗ trợ thuế, trợ cấp và kiểm soát giá. |
| Market Game | Chọn vai người mua hoặc người bán, gửi lệnh theo giá và lượng qua sáu vòng. Lệnh được khớp theo giá, có tổng kết và lưu kết quả theo sinh viên. |
| Real-life Cases | Chọn trong bảy tình huống, lọc theo chủ đề và xem kết quả mô hình trước và sau khi dự đoán. |
| Predict & Discover | Dự đoán bằng lựa chọn hoặc số, sau đó thay đổi biến để kiểm tra tám mô hình cơ bản và nâng cao. |
| Economic Roleplay | Thử quyết định của doanh nghiệp, người tiêu dùng, nhà sản xuất và chính phủ. |
| Data Storytelling | Chọn một trong bảy câu chuyện minh họa, khoảng tháng, xem biểu đồ chỉ số và dữ liệu gốc, sau đó trả lời câu hỏi phân tích. |
| Knowledge Map | Khám phá liên kết giữa 14 khái niệm, xem trạng thái bài học và mở bài liên quan. |
| Personalized Learning | Tổng hợp câu trả lời theo chủ đề, lịch sử và tiến độ để gợi ý bài ôn tập. |
| Policy Simulator | Chọn bối cảnh, điều chỉnh chính sách, lưu phương án và so sánh GDP, mức giá. |
| Tutor | Tra cứu giải thích theo từ khóa. Quản trị viên có thể bật hoặc tắt trong cấu hình. |

Bài học kết nối phần lý thuyết, dự đoán, mô phỏng, giải thích và bài tập. Giáo trình có 23 bài thuộc 20 chương. Giảng viên có thể tạo lớp, chọn thành viên, giao câu hỏi và chấm bài nộp.

## Công thức và giả định

- Cung cầu tuyến tính dùng Qd = a − 2P và Qs = c + 2P trong phòng thí nghiệm. Mô phỏng thuế và trợ cấp tách giá người mua trả khỏi giá người bán nhận.
- GDP theo chi tiêu bằng C + I + G + X − M. Lạm phát dùng tỷ lệ thay đổi CPI. Thất nghiệp bằng số người thất nghiệp chia lực lượng lao động.
- Mô hình sản xuất dùng Q = 10√(LK). Mô hình chính sách dùng hệ số cố định cho phản ứng của tiêu dùng và đầu tư.
- Số nhân tài khóa và tiền tệ trong bài học dùng các giả định đơn giản nêu tại từng bài.
- Dữ liệu trong phần kể chuyện là dữ liệu giả định. Kết quả chính sách, lạm phát và thất nghiệp trong mô phỏng không phải dự báo thực tế.

## Kiểm tra

Chạy `node --test tests/*.test.mjs` để kiểm tra công thức mẫu, trường hợp biên, dữ liệu giáo trình, liên kết HTML, gợi ý học tập và luồng tài khoản. Chạy `node --check` cho các tệp JavaScript để kiểm tra cú pháp. Mở website qua localhost hoặc HTTPS để dùng modules, JSON và Web Crypto.

## Giới hạn

- Phân quyền hiện tại diễn ra ở phía trình duyệt. Người dùng có thể sửa localStorage. Bản demo không phù hợp để lưu dữ liệu học tập thật.
- Mật khẩu được băm bằng PBKDF2-SHA-256 với salt riêng trước khi lưu. Dữ liệu mật khẩu cũ được chuyển đổi khi mở trang qua HTTPS hoặc localhost. Khi triển khai thật vẫn cần xác thực và kiểm tra quyền phía máy chủ.
- Lớp học, bài nộp và điểm chỉ hoạt động trong cùng vùng lưu trữ trình duyệt. Cần cơ sở dữ liệu và API để đồng bộ nhiều thiết bị.
- Trợ giảng dùng quy tắc từ khóa và chưa kết nối mô hình AI bên ngoài.
- Kiểm thử tự động hiện tập trung vào logic và tài nguyên tĩnh. Cần kiểm thử trực quan trên trình duyệt và nhiều kích thước màn hình trước khi phát hành.
