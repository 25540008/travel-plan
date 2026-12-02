# Deploy Travelplan lên Render + Neon

Backend chạy dạng Node web service, frontend dạng Static Site, database PostgreSQL trên Neon. Cấu hình nằm trong `render.yaml` ở gốc repo. Merge vào `main` là Render tự deploy lại cả hai.

## 1. Tạo database trên Neon

1. Vào https://neon.tech, đăng nhập bằng GitHub, **New Project** tên `travelplan`, region Singapore.
2. Nếu đã có project của bản Java: tạo **branch mới** cho bản Node, không dùng chung dữ liệu cũ (TP-03).
3. Bấm **Connect**, chọn **Prisma**, chép chuỗi `postgresql://...?sslmode=require`. Đây là `DATABASE_URL`.

## 2. Tạo service trên Render

1. Vào https://dashboard.render.com, **New > Blueprint**, chọn repo `25540008/travel-plan`, nhánh `main`. Render đọc `render.yaml` và tạo 2 service: `travel-plan-api` và `travel-plan-web`.
2. Render hỏi các biến `sync: false`, điền:
   | Biến | Giá trị |
   |---|---|
   | `DATABASE_URL` | Chuỗi Neon ở bước 1 |
   | `CORS_ORIGINS` | Địa chỉ frontend, ví dụ `https://travel-plan-web.onrender.com` |
   | `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` | Để trống tới Sprint 4 (quên mật khẩu). Gmail: `smtp.gmail.com` + App Password |
   | `GEMINI_API_KEY` | Không bắt buộc |
   `JWT_SECRET` do Render tự sinh.
3. Bấm **Apply**. Lần build đầu chạy `npm ci && npx prisma migrate deploy` nên tạo đủ bảng trên Neon.
4. Mở `https://travel-plan-api.onrender.com/api/health` phải thấy `{"status":"ok"}`.
5. Nếu tên service khác `travel-plan-api`, sửa `API_PROD` trong `frontend/js/config.js` cho đúng địa chỉ backend rồi commit.

Nếu đã có sẵn service backend Java trên Render: vào service đó **Settings**, đổi Runtime sang Node, Root Directory `Backend`, Build Command `npm ci && npx prisma migrate deploy`, Start Command `node src/server.js`, Health Check Path `/api/health`, Auto-Deploy `On Commit`, nhánh `main`; rồi thêm các biến ở bảng trên trong **Environment**.

## 3. Dữ liệu mẫu trên production (tuỳ chọn)

Trên máy cá nhân: `cd Backend && DATABASE_URL="<chuỗi Neon>" npm run db:seed`. Lưu ý seed tạo tài khoản demo với mật khẩu công khai trong README.

## Ghi chú

- Gói free của Render ngủ sau 15 phút không có request, lần gọi đầu mất khoảng 30–50 giây.
- Không commit `.env` hay secret. Muốn đổi secret thì sửa trong **Environment** của service trên Render.

## 4. Phát hành bản v1.0 (TP-58)

Hai service trên Render là `travel-plan-api` (backend) và `travel-plan-web` (frontend), trùng tên trong `render.yaml` và `API_PROD` của `frontend/js/config.js`. Nếu service còn là bản Java cũ thì chuyển cấu hình như ghi chú ở mục 2 trước khi phát hành:

- `travel-plan-api`: nếu đang **Suspended** thì bấm **Resume Service**; Runtime Node, Root Directory `Backend`, Build `npm ci && npx prisma migrate deploy`, Start `node src/server.js`, Health Check `/api/health`, nhánh `main`.
- `travel-plan-web` (Static Site): Root Directory `frontend`, Build Command để trống, Publish Directory `.`, nhánh `main`.
- `CORS_ORIGINS` của backend = `https://travel-plan-web.onrender.com`.

Các bước:

1. Mở PR `dev` → `main`, chờ CI xanh rồi merge. Render tự deploy cả hai service; chờ trạng thái **Live**.
2. Nạp dữ liệu điểm đến nếu Neon còn trống (mục 3).
3. Chạy thử API trên bản live (đăng ký, đăng nhập, tạo chuyến, thêm hoạt động, thêm khoản chi, xem điểm đến):
   ```bash
   cd Backend && npm run smoke -- https://travel-plan-api.onrender.com/api
   ```
   Script tạo một tài khoản `smoke+<số>@example.com` và một chuyến thử rồi xoá chuyến đó. Lần gọi đầu có thể chậm vì Render đang ngủ.
4. Mở `https://travel-plan-web.onrender.com`, đăng nhập bằng tài khoản demo và bấm qua các màn hình chính.
5. Gắn tag và tạo Release từ `main`, nội dung lấy ở [docs/RELEASE-v1.0.md](RELEASE-v1.0.md):
   ```bash
   git checkout main && git pull
   git tag -a v1.0 -m "Travelplan v1.0"
   git push origin v1.0
   gh release create v1.0 --title "Travelplan v1.0" --notes-file docs/RELEASE-v1.0.md
   ```

Lưu ý: ổ đĩa của gói free Render không bền, ảnh bìa tải lên (`UPLOAD_DIR`) mất sau mỗi lần deploy hoặc khởi động lại.
