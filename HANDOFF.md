# Dự án: Web MVP Bán Vé Bóng Đá

## 1. Tech Stack & Môi trường đã cấu hình sẵn
- **Backend:** Laravel 13 RESTful API (`backend/`, chạy cổng `8000`) + MySQL (`football_tickets`). File `routes/api.php` đã được kích hoạt sẵn.
- **Frontend:** React + TypeScript (`.tsx`) + Vite + Tailwind CSS v4 (`frontend/`, chạy cổng `5173`).
- **Cấu hình đã sẵn sàng (KHÔNG tự ý sửa `.env`):**
  - `backend/.env` đã có đủ thông tin MySQL, `GEMINI_API_KEY`, `GEMINI_MODEL`, Gmail SMTP (`MAIL_*`), và SePay (`SEPAY_WEBHOOK_API_KEY`, `SEPAY_BANK_ACC`, `SEPAY_BANK_CODE`).
  - `backend/config/services.php` đã khai báo `services.gemini.api_key`, `services.gemini.model`, `services.sepay.webhook_api_key`, `services.sepay.bank_acc`, `services.sepay.bank_code`.
  - `backend/config/cors.php` đã mở cho `http://localhost:5173` và `http://127.0.0.1:5173`.
  - `frontend/.env` đã có `VITE_API_BASE_URL=http://127.0.0.1:8000/api`.

## 2. Thiết kế Cơ sở dữ liệu (MySQL — Tiền tệ VNĐ lưu số nguyên)
1. **`matches`**:
   - `id`, `home_team` (string), `away_team` (string), `stadium` (string), `match_time` (dateTime), `status` (enum/string: `upcoming`, `sold_out`, mặc định `upcoming`), `timestamps`.
2. **`ticket_tiers`**:
   - `id`, `match_id` (foreignId cascadeOnDelete), `name` (string: VIP, Khán đài A, Khán đài B), `price` (unsignedBigInteger — VNĐ), `available_quantity` (unsignedInteger), `timestamps`.
3. **`orders`**:
   - `id`, `order_code` (string, unique — sinh tự động dạng `VE` + `(1000 + id)`, ví dụ `VE1001`), `ticket_tier_id` (foreignId), `customer_name` (string), `customer_email` (string), `quantity` (unsignedInteger), `total_amount` (unsignedBigInteger — VNĐ), `transaction_id` (string, nullable, unique — lưu `id` giao dịch từ SePay), `status` (enum/string: `pending`, `paid`, `cancelled`, mặc định `pending`), `timestamps`.

## 3. Đặc tả chi tiết 3 chức năng cốt lõi (Không mở rộng ngoài phạm vi)

### Chức năng 1: Danh sách trận đấu & Chatbot Gemini đọc CSDL thời gian thực
- **`GET /api/matches`**: Trả về danh sách trận đấu kèm quan hệ `ticketTiers` (giá, số lượng còn lại).
- **`POST /api/chat`**:
  - Request JSON: `{ "message": "...", "history": [{ "role": "user"|"assistant", "content": "..." }] }` (React chỉ lưu state tạm, reset khi F5, gửi tối đa 6 tin nhắn gần nhất).
  - Backend truy vấn dữ liệu trận đấu, hạng vé, giá vé và số vé còn trống từ MySQL đưa vào `system_instruction` để AI tư vấn chính xác theo tồn kho thực tế.
  - Chuẩn hóa `history`: chuyển `role: "assistant"` thành `role: "model"` theo đúng chuẩn Gemini REST API.
  - Gọi endpoint: `https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent?alt=sse&key={apiKey}` với `generationConfig: { thinkingConfig: { thinkingBudget: 0 } }`.
  - Trả về `StreamedResponse` (`Content-Type: text/event-stream`, `Cache-Control: no-cache`, `X-Accel-Buffering: no`), tắt output buffering (`ob_flush`/`flush`) để đẩy từng chunk text về React. Frontend dùng `fetch()` + `ReadableStream` để hiển thị streaming mượt mà.

### Chức năng 2: Đặt vé & Thanh toán QR tự động qua SePay Webhook
- **`POST /api/orders`**:
  - Validate `ticket_tier_id`, `customer_name`, `customer_email`, `quantity` (từ 1 đến 10). Kiểm tra `available_quantity >= quantity`.
  - Tạo đơn hàng `pending`, cập nhật `order_code = 'VE' . (1000 + $order->id)`.
  - Trả về JSON gồm thông tin đơn hàng và `qr_url`:
    `https://qr.sepay.vn/img?acc={bank_acc}&bank={bank_code}&amount={total_amount}&des={order_code}`
- **`GET /api/orders/{order_code}/status`**:
  - Trả về trạng thái hiện tại của đơn (`status`, `order_code`, thông tin trận đấu & hạng vé). React dùng `axios` polling endpoint này mỗi `1.5s` khi modal QR đang mở.
- **`POST /api/webhooks/payment`**:
  - **Xác thực bảo mật:** Kiểm tra header `Authorization` phải khớp `Apikey {services.sepay.webhook_api_key}` (nếu sai trả về `401 Unauthorized`).
  - **Payload JSON thực tế từ SePay gửi sang:**
    ```json
    {
      "id": 92704,
      "gateway": "MBBank",
      "transactionDate": "2026-12-04 14:00:00",
      "accountNumber": "9815032006",
      "code": "VE1001",
      "content": "MBVCB.123456.VE1001.CT tu...",
      "transferType": "in",
      "transferAmount": 500000
    }
    ```
  - **Xử lý giao dịch an toàn:**
    1. Chỉ xử lý khi `transferType === 'in'`.
    2. Trích xuất `order_code` bằng regex `/VE\d+/i` từ trường `content` (hoặc lấy từ `code` nếu có, viết hoa).
    3. Mở `DB::transaction`: kiểm tra `Order::where('transaction_id', (string)$payload['id'])->exists()` — nếu đã tồn tại thì thoát ngay và trả về `200 OK` (chống SePay gửi lặp).
    4. Khóa dòng `Order` (`lockForUpdate()`) khớp `order_code` đang ở trạng thái `pending` và kiểm tra `(int)$payload['transferAmount'] >= $order->total_amount`.
    5. Khóa dòng `TicketTier` (`lockForUpdate()`), trừ `available_quantity` (không để âm), cập nhật `order->status = 'paid'` và `order->transaction_id = (string)$payload['id']`.
    6. Trả về HTTP `200` với JSON `{"success": true}`.

### Chức năng 3: Gửi Email SMTP tự động sau thanh toán
- Ngay sau khi `DB::transaction` cập nhật đơn sang `paid` thành công, kích hoạt `dispatch(function () use ($order) { ... })->afterResponse()` sử dụng Laravel `Mail` (HTML Mailable đẹp, rõ ràng) gửi vé điện tử gồm: Mã vé (`order_code`), Tên khách hàng, Trận đấu, Sân vận động, Thời gian thi đấu, Hạng vé, Số lượng và Tổng tiền tới `customer_email`.
- Việc dùng `->afterResponse()` đảm bảo SePay nhận phản hồi `200 OK` tức thì mà không phải chờ kết nối SMTP Gmail.