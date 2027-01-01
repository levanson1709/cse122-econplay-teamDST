# Báo cáo tích hợp hai phiên bản EconPlay

- **Nhánh làm việc:** `tich-hop-econplay`
- **Bản khôi phục (cơ sở):** `7f10e9e` (`dev` / `khoi-phuc-code`)
- **Bản GitHub:** `be40151` (`origin/dev` / `backup-code-cu`)
- **Merge base chung:** `b60977b` (`main`)
- **Nguyên tắc an toàn Git:** Các nhánh `backup-code-cu`, `khoi-phuc-code`, `dev`, `main`, `origin/dev` được giữ nguyên vẹn; không dùng lệnh phá hủy lịch sử và chưa push/merge.

---

## 1. Những gì đã giữ lại từ bản khôi phục (`7f10e9e`)

- **Toàn bộ không gian Học tương tác (`student-studio.html`):**
  - Economics Lab (`js/studio.js`, `js/studio-models.js`, `js/iso-scene.js`)
  - Real-life Cases (`js/case-library.js`)
  - Predict & Discover (`js/discovery.js`)
  - Market Game (`playMarket` trong `js/studio-models.js`)
  - Economic Roleplay (Doanh nghiệp, Người tiêu dùng, Nhà sản xuất, Chính phủ)
  - Data Storytelling (`js/story-data.js`)
  - Knowledge Map (`js/knowledge-map.js`)
  - Personalized Learning (`js/learning-recommendations.js` — mở rộng nhận mọi điểm `0–100` để tương thích bài 2 câu kiểm tra)
  - Policy Simulator (mô hình AD–AS vĩ mô + tính chỉ số vĩ mô)
  - Tutor theo quy tắc (kèm tùy chọn bật/tắt `tutorEnabled` trong `admin-config.html` và `js/admin.js`)
- **Hệ thống Lớp học (`student-classroom.html`, `teacher-classroom.html`, `js/classroom.js`):**
  - Tạo lớp, chọn sinh viên, giao nhiệm vụ từ ngân hàng câu hỏi, sinh viên nộp bài, giảng viên lọc bài nộp theo lớp và xem chi tiết câu trả lời trong `teacher-grading.html`.
- **Trang Biểu đồ & Mô phỏng chính sách nâng cấp (`student-graph.html`, `js/graph.js`, `student-market-sim.html`, `js/simulation.js`):**
  - Đường tham chiếu nét đứt, 4 tình huống mẫu, độ co giãn cung/cầu tại điểm cân bằng.
  - Đồ thị SVG 800×500 cho thuế, trợ cấp, giá trần, giá sàn, vùng thu/chi ngân sách, tổn thất vô ích (DWL), hộp dự đoán trước khi xem kết quả.
- **Bảo mật tài khoản PBKDF2-SHA256 (`js/auth.js`, `js/passwords.js`, `js/profile.js`):**
  - Mã hóa mật khẩu 600.000 vòng, tự chuyển đổi mật khẩu cũ, kiểm tra trạng thái `active` ở `getCurrentUser()`.
- **Tính năng Dự đoán & Mô phỏng mở rộng của bài học (`data/extended-lessons.json`, `js/extended-models.js`, `js/lesson-journey.js`):**
  - Không xóa dữ liệu hay module cũ; gắn khối *Dự đoán trước khi khám phá* và khối `<details>` *Mô phỏng mở rộng (so sánh Ban đầu – Hiện tại)* vào bài học tương ứng trong trang chương mà không tạo trùng ID.
- **Bộ câu hỏi mẫu và chọn ngân hàng trong `student-exercise.html` (`js/exercise.js`):**
  - Giữ dropdown chọn `Cung cầu cơ bản` / `Ngân hàng giảng viên`, hỗ trợ 4 dạng câu hỏi và ghi nhận `topicScores` phục vụ *Lộ trình cá nhân*.
- **Kiểm thử gốc:** `tests/auth.test.mjs`, `tests/economics.test.mjs` và tài liệu `docs/econplay-implementation.md`.

---

## 2. Những gì đã tiếp nhận từ bản GitHub (`origin/dev`)

- **Hệ thống giáo trình 20 chương / 69 bài học hoàn chỉnh:**
  - 20 file nguồn `data/lessons-src/*.json` (Vi mô: 10 chương / 33 bài; Vĩ mô: 10 chương / 36 bài).
  - `data/lessons.json`, `data/chapters.json`, `data/courses.json`, `data/curriculum.json`.
  - Công cụ build và kiểm định dữ liệu: `tools/build-lessons.mjs`, `tools/verify-learning.mjs`, `docs/source-alignment.md`.
- **Kiến trúc học theo chương (`student-chapter.html`) & 32 loại mô phỏng chuyên sâu (`js/lesson-simulations.js`, `js/learning-calculations.js`):**
  - Một trang cho mỗi chương kèm Mục lục sticky (TOC), tổng kết cuối chương (tóm tắt, thuật ngữ, công thức, câu hỏi ôn tập), thanh tiến độ theo bài/theo chương, nút hoàn thành chương, điều hướng Chương trước/Chương tiếp.
  - `student-lesson.html?id=<lessonId>` tự chuyển hướng mượt sang `student-chapter.html?course=...&chapter=...#<lessonId>`, đảm bảo mọi liên kết cũ từ Studio/Bản đồ kiến thức/Tình huống đời sống hoạt động liền mạch.
  - Panel *Tiến độ học theo khóa* trên `student-dashboard.html`.
- **3 Video 3D 20 giây + 3 ảnh poster (`video/*`)** và mục video trên `index.html`, chương 1 & 2 Vi mô, chương 1 Vĩ mô.
- **Tích hợp MockAPI.io theo mô hình Hybrid (`js/api.js`, `data/mock-api.json`, `docs/mock-api.md`, `tests/mock-api.test.mjs`):**
  - Kết nối MockAPI.io cho `concepts` và `exercises` khi trực tuyến; tự động dự phòng (fallback) sang LocalStorage khi mất mạng/lỗi API để không làm gián đoạn Giảng viên, Sinh viên hay Lớp học.
  - Trường `Tiêu đề` (`#exercise-title`) trong `teacher-exercise-build.html` và guard chống va chạm `#exercise-form` giữa trang sinh viên và trang giảng viên.
- **Chuẩn hóa Unicode NFC liên tục (`js/text-normalization.js`), `hasData()` trong `js/storage.js`, font `Lora` hỗ trợ tiếng Việt và `.nojekyll`.**

---

## 3. Cách xử lý 12 + 11 bài bản khôi phục và 69 bài GitHub

Qua phân tích tự động ID giữa hai nhánh:

- Bản khôi phục có **12 bài** trong `data/lessons.json` và **11 bài** trong `data/extended-lessons.json` (tổng 23 bài phủ 20 chương).
- **23/23 ID** của bản khôi phục đều đã tồn tại trong **69 bài** của GitHub (**0 ID** chỉ tồn tại ở bản khôi phục; **46 ID** mới của GitHub mở rộng mỗi chương lên 3–4 bài chi tiết hơn kèm nguồn trích giáo trình).
- Nếu gộp mảng `data/lessons.json` (69 bài) với `data/extended-lessons.json` (11 bài) như cơ chế cũ sẽ gây trùng 11 ID.

**Phương án đã triển khai:**
1. Dùng **69 bài học trong `data/lessons.json`** (build từ `data/lessons-src/`) làm nguồn bài học duy nhất (không trùng ID, đạt 100% `tools/verify-learning.mjs`).
2. Giữ lại `data/extended-lessons.json` làm **kho bổ trợ theo `lessonId`** (không chèn thành bài học trùng lặp): `js/learning.js` đọc `extended-lessons.json` để gắn thêm câu hỏi *Dự đoán trước khi khám phá* (`mountLessonPrediction`) và mô phỏng so sánh chỉ số *Ban đầu – Hiện tại* (`mountExtendedModelPanel` trong `<details>`) ngay cạnh mô phỏng chính của bài tương ứng.

---

## 4. Cấu trúc dữ liệu bài học cuối cùng

Mỗi phần tử trong `data/lessons.json` (69 bài, 20 chương) tuân thủ schema thống nhất được kiểm định bởi `tools/verify-learning.mjs`:

- Định danh & điều hướng: `id`, `courseId`, `chapterId`, `title`, `slug`, `description`, `previousLessonId`, `nextLessonId`.
- Siêu dữ liệu học tập: `learningObjectives` (2–4 mục), `prerequisites`, `estimatedMinutes` (10–20), `difficulty`.
- Nội dung học tập: `scenario`, `sections[]` (`heading`, `explanation`, `keyPoints[]`), `formulas[]` (`name`, `expression`, `variables[]`), `examples[]` (`title`, `context`, `calculation`, `interpretation`), `summary[]`, `source` (`textbook`, `section`, `printPages`, `pdfPages`, `note`).
- Tương tác & đánh giá: `simulation` (`type`, `question`, `assumptions`, `config`), `knowledgeCheck` + `knowledgeChecks[]` (4 lựa chọn, `answerIndex`, `explanation`), `exercises[]` (`question`, `answer`, `steps[]`).
- Lớp phụ trợ tùy chọn (từ bản khôi phục): `data/extended-lessons.json` + `js/lesson-journey.js` cung cấp `prediction` và `extendedModels[type]` ánh xạ theo `lesson.id`.

---

## 5. Danh sách file đã thêm, sửa và xóa

- **Không xóa file nào của bản khôi phục.**
- **Đã thêm (từ GitHub + báo cáo tích hợp):**
  - `.nojekyll`
  - `student-chapter.html`
  - `data/lessons-src/micro-ch01.json` … `micro-ch10.json` và `macro-ch01.json` … `macro-ch10.json` (20 file)
  - `data/mock-api.json`
  - `js/lesson-simulations.js`, `js/text-normalization.js`
  - `tools/build-lessons.mjs`, `tools/verify-learning.mjs`
  - `tests/mock-api.test.mjs`
  - `video/chi-phi-co-hoi-20s.mp4`, `video/chi-phi-co-hoi-poster.webp`, `video/cung-cau-20s.mp4`, `video/giam-chi-tieu-20s.mp4`, `video/giam-chi-tieu-poster.webp`, `video/poster.webp`
  - `docs/source-alignment.md`, `docs/mock-api.md`, `docs/integration-report.md`
- **Đã cập nhật / hợp nhất:**
  - Dữ liệu: `data/lessons.json`, `data/chapters.json`, `data/courses.json`, `data/curriculum.json`
  - HTML: `index.html`, `student-courses.html`, `student-dashboard.html`, `teacher-exercise-build.html`
  - CSS: `css/style.css`, `css/responsive.css` (bao gồm sửa lỗi chồng lấn menu mobile khi sinh viên có 7 liên kết)
  - JS: `js/learning.js`, `js/lesson-journey.js`, `js/learning-calculations.js`, `js/learning-recommendations.js`, `js/storage.js`, `js/api.js`, `js/exercise.js`, `js/teacher.js`, `js/classroom.js`, `js/admin.js`, `js/main.js`
  - Test: `tests/economics.test.mjs`, `tests/mock-api.test.mjs`

---

## 6. Những chức năng đã kiểm thử

- **Kiểm thử tự động (Node.js):**
  - `tests/auth.test.mjs`: PBKDF2 hash, migrate mật khẩu cũ, khóa tài khoản, đăng ký sinh viên & chờ duyệt giảng viên.
  - `tests/economics.test.mjs`: Công thức vi mô/vĩ mô, chính sách thuế/trợ cấp/giá trần/giá sàn, Studio models, Case library, Data Storytelling, Knowledge Map, Personalized Learning, Discovery, 69 bài / 20 chương, 11 mô hình mở rộng, toàn bộ đường dẫn HTML/tài sản.
  - `tests/mock-api.test.mjs`: CRUD MockAPI.io (GET/POST/PUT/DELETE, ID dạng chuỗi, `options` chuỗi JSON) và chế độ dự phòng LocalStorage khi mất mạng.
  - `tools/verify-learning.mjs`: Kiểm định toàn bộ 69 bài, 20 chương, 32 loại mô phỏng, nguồn trích dẫn và chuỗi `previousLessonId`/`nextLessonId`.
- **Kiểm thử thực tế trên trình duyệt (`http://127.0.0.1:4173`):**
  - Trang chủ (video 3D Cung–Cầu), Đăng nhập/Đăng xuất đủ 3 vai trò (`student@econplay.vn`, `teacher@econplay.vn`, `admin@econplay.vn`).
  - `student-dashboard.html` (tiến độ `0/33` & `0/36`), `student-courses.html`, `student-course.html`, `student-chapter.html` (video, TOC, dự đoán, mô phỏng chính, `<details>` mô phỏng mở rộng, kiểm tra đáp án, hoàn thành bài cập nhật tiến độ `1/3 · 33%`), redirect từ `student-lesson.html?id=micro-2-3`.
  - `student-graph.html`, `student-market-sim.html` (thuế = 10 → Pb = 25, Ps = 15, Q = 50).
  - Toàn bộ 10 tab trong `student-studio.html` (bao gồm *Lộ trình cá nhân* phản ánh bài `micro-1-1` vừa hoàn thành).
  - `student-exercise.html`, `teacher-concept-manage.html`, `teacher-exercise-build.html`, `teacher-classroom.html`, `teacher-grading.html`, `admin-dashboard.html`, `admin-config.html` (có `tutorEnabled`).
  - Responsive mobile (390×844) trên `student-chapter.html` và `student-studio.html`.

---

## 7. Kết quả kiểm thử & ghi chú còn tồn tại

- **Unit tests:** 12/12 **PASS**.
- **Curriculum verification (`tools/verify-learning.mjs`):** 69/69 bài, 20/20 chương, 32/32 loại mô phỏng **PASS**.
- **Static checks:** 32 file JS/MJS, 27 file JSON, 26 file HTML **0 lỗi cú pháp / import / link hỏng**.
- **Browser Console & Local Network:** **0 lỗi JavaScript runtime**, **0 lỗi HTTP 4xx/5xx** cục bộ.
- **Đã phát hiện và sửa ngay trong kiểm thử:**
  - Lỗi chồng lấn menu mobile (`.header-actions.open` đè lên các link cuối của `.main-nav.open` và dropdown tài khoản bị cắt mép trái) đã được sửa trong `css/responsive.css` bằng bố cục flex-wrap tự động thích ứng với mọi số lượng liên kết.
- **Điểm nhỏ còn lại (không ảnh hưởng chức năng):**
  - Hai ô checkbox ở `admin-config.html` có thể tinh chỉnh thêm căn lề trái trong `css/style.css` nếu muốn đồng bộ hơn về mặt thẩm mỹ.
  - 5 file đối chiếu chưa theo dõi do người dùng tạo trước đó (`danh-sach-khac-biet.txt`, `lessons-github.json`, `lessons-khoi-phuc.json`, `tai-lieu-ban-khoi-phuc.txt`, `tai-lieu-github.txt`) được giữ nguyên chưa đụng tới.

---

## 8. Cách chạy dự án để kiểm tra

Mở terminal tại thư mục `econplay`:

```bash
# 1. Chạy toàn bộ unit tests
node --test tests/auth.test.mjs tests/economics.test.mjs tests/mock-api.test.mjs

# 2. Kiểm tra dữ liệu 69 bài học, 20 chương và 32 loại mô phỏng
node tools/verify-learning.mjs

# 3. Chạy web cục bộ (bắt buộc qua HTTP/localhost để dùng ES Modules và PBKDF2 Web Crypto)
npx --yes serve .
# Hoặc dùng Live Server trong VS Code và mở http://localhost:5500/index.html
```

**Tài khoản mẫu (mật khẩu chung: `123456`):**
- Sinh viên: `student@econplay.vn`
- Giảng viên: `teacher@econplay.vn`
- Quản trị viên: `admin@econplay.vn`

---

## 9. Những việc cần làm tiếp theo

1. Tự mở thử trên trình duyệt qua Live Server để rà soát trải nghiệm thực tế và xác nhận đúng kỳ vọng.
2. Xóa hoặc chuyển ra ngoài 5 file tạm chưa theo dõi (`danh-sach-khac-biet.txt`, `lessons-github.json`, `lessons-khoi-phuc.json`, `tai-lieu-ban-khoi-phuc.txt`, `tai-lieu-github.txt`) nếu không còn cần đối chiếu.
3. Khi đã hoàn toàn hài lòng với nhánh `tich-hop-econplay`, mới thực hiện merge vào `dev` và push lên GitHub.
