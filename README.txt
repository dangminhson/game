BẢNG XẾP HẠNG KRYPTON 180 — HƯỚNG DẪN BẬT CHẾ ĐỘ THỜI GIAN THỰC (khoảng 3 phút)

File mới/đã sửa: leaderboard.js (mới), index.html, game.js, styles.css, database.rules.json (mới).
Các file còn lại (arcade.js, data.js, logos.ico) giữ nguyên.

Khi chưa cấu hình Firebase, web vẫn chạy ở "CHẾ ĐỘ CỤC BỘ" (chỉ lưu trên trình duyệt đó) để thử.
Để có bảng xếp hạng chung cho mọi người:

1. Vào https://console.firebase.google.com -> Add project (tắt Google Analytics cũng được).
2. Build -> Realtime Database -> Create Database -> chọn vùng gần nhất -> Start in locked mode.
3. Tab "Rules": xoá nội dung cũ, dán toàn bộ database.rules.json -> Publish.
4. Project settings (bánh răng) -> Your apps -> biểu tượng </> (Web) -> đặt tên -> Register app.
   Copy các giá trị apiKey, authDomain, databaseURL, projectId, appId.
5. Mở leaderboard.js, điền vào FIREBASE_CONFIG ở đầu file -> lưu và upload lại web.

Quy tắc:
- Mỗi người 1 dòng/ bảng (thành tích tốt nhất). Tên không phân biệt hoa/thường và dấu ("An" = "Ân").
- Đua Tốc Độ: chỉ tính lượt hoàn thành đủ 36 nguyên tố, thời gian càng thấp càng cao.
- Các game còn lại: điểm càng cao càng tốt.
