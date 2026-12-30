# Bệnh viện Đa khoa Thủy Nguyên

Web đặt lịch khám, quản lý bệnh viện và trợ lý AI. Giao diện React, máy chủ Express, database SQLite.

## Chạy trên VS Code

1. Cài Node.js bản LTS mới (từ 22.13 trở lên): https://nodejs.org
2. Giải nén, mở VS Code, chọn **File > Open Folder** và mở đúng thư mục có file `package.json`.
3. Mở **Terminal > New Terminal** rồi gõ:

   ```
   npm install
   npm run dev
   ```

4. Mở trình duyệt: http://localhost:3000

Những lần sau chỉ cần `npm run dev`, hoặc bấm **F5**. Dừng web bằng **Ctrl + C**.

Nếu PowerShell báo "running scripts is disabled", bấm mũi tên cạnh dấu + ở Terminal, chọn **Command Prompt** rồi gõ lại lệnh.

## Bật trợ lý AI Gemini

1. Vào https://aistudio.google.com/apikey, đăng nhập Google và tạo khóa.
2. Chép file `.env.example` thành file mới tên `.env`, dán khóa vào: `GEMINI_API_KEY="khóa-của-bạn"`
3. Tắt web (Ctrl + C) rồi chạy lại `npm run dev`.

Khi chưa có khóa, hoặc khi Gemini quá tải, trợ lý trả lời ở chế độ cơ bản theo từ khóa. Cả hai chế độ đều lấy khoa, bác sĩ và lịch trống từ database. Khi bật Gemini, câu hỏi, họ tên và lịch khám gần đây của bệnh nhân đang đăng nhập được gửi tới Google để trả lời. Không đưa file `.env` có khóa lên GitHub.

## Đưa lên Vercel với database online

Trên máy, web dùng file SQLite. Vercel không giữ được file này, nên bản trên Vercel dùng **TiDB Cloud**, một database online kiểu MySQL có gói miễn phí. Code tự chọn: có `TIDB_HOST` thì dùng TiDB, không có thì dùng file trên máy.

1. Đẩy code lên GitHub. Không đẩy `node_modules`, `.env` và file `.db`.
2. Mở https://tidbcloud.com, chọn cluster, bấm **Connect** ở góc trên bên phải. Để **Connection Type** là `Public`, **Connect With** là `General`.
3. Trong project trên Vercel, vào **Settings > Environment Variables** và thêm:

   | Tên | Giá trị |
   | --- | --- |
   | `TIDB_HOST` | dòng HOST trong bảng Connect |
   | `TIDB_PORT` | `4000` |
   | `TIDB_USER` | dòng USERNAME, chép cả phần trước dấu chấm |
   | `TIDB_PASSWORD` | mật khẩu của cluster |
   | `TIDB_DATABASE` | `benhvien_thuynguyen` |
   | `GEMINI_API_KEY` | khóa tạo tại https://aistudio.google.com/apikey |

4. Vào **Deployments**, bấm dấu ba chấm ở bản mới nhất, chọn **Redeploy**. Biến mới chỉ có tác dụng với bản triển khai sau đó.
5. Mở `https://địa-chỉ-web/api/health`. Kết quả đúng là `"database":"tidb"` và `"aiConfigured":true`.

Lần mở đầu tiên, web tự tạo database `benhvien_thuynguyen`, tạo bảng và nạp dữ liệu mẫu. Web không ghi vào database đang có bảng của web khác. Xem dữ liệu online trong **SQL Editor** của TiDB Cloud.

Web trên Vercel ai cũng mở được, nên khung đăng nhập nhanh bị ẩn. Muốn hiện lại để chấm bài thì thêm biến `SHOW_DEMO_LOGIN` với giá trị `true`. Mật khẩu mẫu nằm ngay trong file này, vì vậy hãy đăng nhập bằng `admin` và đổi mật khẩu các tài khoản nhân viên sau khi triển khai.

## Tài khoản mẫu

| Vai trò | Tên đăng nhập | Mật khẩu |
| --- | --- | --- |
| Quản trị | `admin` | `Admin@1102` |
| Lễ tân | `letan` | `Letan@123` |
| Bác sĩ | `dr-hoai` | `Doctor@123` |
| Bệnh nhân | `0912345678` | `Benhnhan@123` |

Mỗi tab trình duyệt đăng nhập riêng, nên có thể mở nhiều tab với nhiều vai trò cùng lúc.

## Database

- Dữ liệu nằm trong file `database/benhvien.db`, tự tạo ở lần chạy đầu tiên và còn nguyên sau khi tắt máy.
- Cấu trúc các bảng: `database/schema.sql` (trên máy) và `database/schema.tidb.sql` (online).
- Mở bằng **DB Browser for SQLite** (miễn phí): tải tại https://sqlitebrowser.org/dl, chọn **Open Database**, mở file `database/benhvien.db`, vào thẻ **Browse Data** và chọn bảng. Nếu sửa dữ liệu ở đây, bấm **Write Changes** để lưu.
- Hoặc xem ngay trong VS Code: cài extension **SQLite Viewer** rồi bấm vào file `benhvien.db`.
- Dữ liệu mẫu: 11 khoa, 29 bác sĩ, 147 loại thuốc, hơn 250 bệnh nhân, hơn 750 phiếu khám, khoảng 900 ca trực, 92 phiếu xét nghiệm, 15 bài viết. Tất cả bệnh nhân đều là dữ liệu giả lập.
- Xóa hết và nạp lại dữ liệu mẫu: tắt web rồi chạy `npm run db:reset`. Lệnh này xóa cả dữ liệu bạn đã nhập. Nếu `.env` trỏ tới TiDB, lệnh chỉ chạy khi thêm `-- --online`.
- Lịch trực mẫu có sẵn cho 14 ngày kể từ lần chạy đầu. Hết lịch thì quản trị viên thêm ca mới, hoặc chạy `npm run db:reset`.

## Cấu trúc thư mục

| Thư mục | Nội dung |
| --- | --- |
| `src/` | Giao diện React |
| `src/context/AppContext.tsx` | Nơi giao diện gọi API |
| `server/api.ts` | Các API và phân quyền |
| `server/db.ts` | Kết nối database trên máy hoặc TiDB Cloud |
| `api/index.ts`, `vercel.json` | Điểm vào và cấu hình khi chạy trên Vercel |
| `server/bookings.ts` | Đặt lịch, khám bệnh, trừ kho thuốc |
| `server/chat.ts`, `chatAssistant.ts`, `basicAssistant.ts` | Trợ lý AI |
| `database/` | Cấu trúc bảng và file dữ liệu |

## Lưu ý

- Thanh toán online của bệnh nhân là mô phỏng, chưa nối cổng thanh toán.
- Tra cứu kết quả chỉ cần số điện thoại hoặc CCCD. Nếu dùng cho bệnh viện thật, cần thêm bước xác minh OTP, đổi mọi mật khẩu mẫu và đặt `SHOW_DEMO_LOGIN=false`.
