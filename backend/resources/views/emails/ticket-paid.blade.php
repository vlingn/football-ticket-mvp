<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"><title>Vé điện tử {{ $order->order_code }}</title></head>
<body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;">
    <tr><td style="background:#16a34a;color:#fff;padding:24px;text-align:center;">
        <div style="font-size:14px;">⚽ VÉ ĐIỆN TỬ</div>
        <div style="font-size:28px;font-weight:bold;letter-spacing:2px;margin-top:6px;">{{ $order->order_code }}</div>
    </td></tr>
    <tr><td style="padding:24px;">
        <p>Xin chào <strong>{{ $order->customer_name }}</strong>,</p>
        <p>Cảm ơn bạn đã thanh toán. Dưới đây là thông tin vé của bạn:</p>
        <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:15px;">
            <tr style="border-bottom:1px solid #e5e7eb;"><td style="color:#6b7280;">Mã vé</td><td><strong>{{ $order->order_code }}</strong></td></tr>
            <tr style="border-bottom:1px solid #e5e7eb;"><td style="color:#6b7280;">Khách hàng</td><td>{{ $order->customer_name }}</td></tr>
            <tr style="border-bottom:1px solid #e5e7eb;"><td style="color:#6b7280;">Trận đấu</td><td>{{ $order->ticketTier->match->home_team }} vs {{ $order->ticketTier->match->away_team }}</td></tr>
            <tr style="border-bottom:1px solid #e5e7eb;"><td style="color:#6b7280;">Sân vận động</td><td>{{ $order->ticketTier->match->stadium }}</td></tr>
            <tr style="border-bottom:1px solid #e5e7eb;"><td style="color:#6b7280;">Thời gian</td><td>{{ $order->ticketTier->match->match_time->format('H:i d/m/Y') }}</td></tr>
            <tr style="border-bottom:1px solid #e5e7eb;"><td style="color:#6b7280;">Hạng vé</td><td>{{ $order->ticketTier->name }}</td></tr>
            <tr style="border-bottom:1px solid #e5e7eb;"><td style="color:#6b7280;">Số lượng</td><td>{{ $order->quantity }}</td></tr>
            <tr><td style="color:#6b7280;">Tổng tiền</td><td><strong style="color:#16a34a;">{{ number_format($order->total_amount, 0, ',', '.') }}đ</strong></td></tr>
        </table>
        <p style="margin-top:24px;font-size:13px;color:#6b7280;">Vui lòng xuất trình mã vé này tại cổng soát vé. Chúc bạn có một trận đấu thật vui!</p>
    </td></tr>
</table>
</body>
</html>
