# KRYPTON 180 — đăng nhập và leaderboard realtime

## Thay đổi
- Khi mở website, người chơi bắt buộc nhập tên và lớp một lần cho phiên truy cập.
- Danh tính đó được dùng trong cả bốn mini-game.
- Mỗi game có leaderboard riêng; mỗi tên + lớp giữ thành tích tốt nhất.
- Firestore onSnapshot cập nhật bảng ngay trên các trình duyệt đang mở.
- Chưa cấu hình Firebase thì game dùng localStorage, không chia sẻ giữa các thiết bị.

## Bật đồng bộ realtime
1. Tạo project tại https://console.firebase.google.com/ và thêm Web App.
2. Sao chép Firebase config vào `firebase-config.js`, thay các giá trị mẫu.
3. Tạo Firestore Database.
4. Dán `firestore.rules` vào Firestore Rules và Publish.
5. Deploy toàn bộ file trong thư mục này lên hosting HTTPS.

## Lưu ý
- Không mở bằng `file://`; chạy qua local server hoặc hosting.
- Rules mẫu cho phép đọc/ghi công khai để dùng trong lớp học. Điểm số gửi từ trình duyệt có thể bị giả mạo; cuộc thi chính thức nên thêm Firebase Authentication, App Check và xác thực điểm ở Cloud Functions/backend.
- Điểm cũ trong localStorage không tự chuyển lên Firestore.
