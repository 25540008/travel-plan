# Travelplan v1.0

Bản nộp đồ án môn Internet và Công nghệ Web. Ứng dụng lập kế hoạch du lịch trong nước: tạo chuyến, xếp lịch trình theo ngày, theo dõi ngân sách, xem thời tiết, khám phá điểm đến và lịch trình mẫu.

- Frontend: https://travel-plan-web.onrender.com
- API: https://travel-plan-api.onrender.com/api (kiểm tra: `/api/health`)
- Tài khoản demo: `demo@travelplan.vn` / `Demo@123`

## Tính năng

### Tài khoản
- Đăng ký, đăng nhập JWT 24 giờ, đăng xuất, chặn trang riêng tư khi chưa đăng nhập (Screen 10, 11 · TP-09, 10, 13, 14, 15).
- Quên mật khẩu và đặt mật khẩu mới: token 15 phút, dùng một lần, gửi email qua SMTP (TP-11, 12).
- Giới hạn số lần đăng nhập sai và gửi yêu cầu quên mật khẩu (MSG 9).

### Chuyến đi
- Danh sách chuyến của tôi, tạo / sửa / xoá chuyến có xác nhận (Screen 5, 6 · TP-19, 22, 23).
- Ảnh bìa: tải lên JPG/PNG/WebP tối đa 5 MB (TP-20, 24).
- Chia sẻ công khai bằng đường dẫn (TP-21).
- Chỉ chủ chuyến xem / sửa / xoá được chuyến của mình (CBR 8).

### Lịch trình
- Lịch trình theo ngày, thêm / sửa / xoá hoạt động, sắp theo giờ, cảnh báo trùng giờ (Screen 7, 8 · TP-26, 28, 29, 30).
- Tìm địa điểm và bản đồ cho hoạt động.
- Dự báo thời tiết từng ngày từ Open-Meteo, cache 30 phút (TP-27, 35).

### Ngân sách
- Ngân sách chuyến, thêm / sửa / xoá khoản chi theo danh mục, cảnh báo vượt ngân sách (Screen 9, 14 · TP-32, 34).

### Khám phá
- Trang chủ với điểm đến nổi bật và ô tìm kiếm lịch trình (Screen 1 · TP-38, 60).
- Lịch trình mẫu công khai có bộ lọc theo điểm đến, tag, số ngày, ngân sách (Screen 2 · TP-36, 39).
- Dùng lại lịch trình mẫu thành chuyến của mình, lưu / bỏ lưu (TP-37, 40, 60).

### Điểm đến
- Dữ liệu điểm đến kèm địa điểm nên ghé và chi phí tham khảo (TP-42, 43).
- Chi tiết điểm đến với thời tiết 7 ngày, thêm địa điểm gợi ý vào chuyến (Screen 4 · TP-46, 47).

### Hạ tầng
- Backend Node.js (Express 5, Prisma, PostgreSQL trên Neon), frontend HTML/CSS/JS tĩnh.
- CI GitHub Actions (lint, migrate, Jest), tự deploy Render khi merge `main` (TP-01, 02, 03, 59).
- Docker Compose cho môi trường local và dữ liệu mẫu (TP-04).
- Bảo mật: helmet, CORS theo `CORS_ORIGINS`, bcrypt, giới hạn body 1 MB.

## Giới hạn đã biết
- Ảnh bìa lưu trên ổ đĩa của Render (gói free), mất sau mỗi lần deploy hoặc khởi động lại.
- Gói free của Render ngủ sau 15 phút không dùng, lần mở đầu mất khoảng 30–60 giây.
