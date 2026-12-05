<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Vé điện tử {{ $order->order_code }}</title>
</head>
@php
    $match = $order->ticketTier->match;
    $isVip = $order->ticketTier->name === 'VIP';
    $qrSrc = $qrPng ? $message->embedData($qrPng, 'qrcode.png', 'image/png') : $qrUrl;
@endphp
<body style="margin:0;padding:0;background-color:#F4F3EE;font-family:Arial,Helvetica,sans-serif;color:#0B0E14;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F4F3EE;">
<tr><td align="center" style="padding:24px 12px;">

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #d6d3c8;">

    {{-- Header --}}
    <tr>
      <td style="background-color:#0B0E14;padding:22px 24px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="color:#C8F526;font-size:12px;font-weight:bold;letter-spacing:3px;text-transform:uppercase;">V.League Tickets</td>
            <td align="right">
              <span style="display:inline-block;background-color:#00994D;color:#ffffff;font-size:11px;font-weight:bold;letter-spacing:1px;padding:5px 10px;">ĐÃ THANH TOÁN</span>
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding-top:14px;color:#ffffff;font-size:26px;line-height:30px;font-weight:bold;text-transform:uppercase;">
              {{ $match->home_team }}
              <span style="color:#C8F526;font-size:15px;">&nbsp;VS&nbsp;</span>
              {{ $match->away_team }}
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding-top:6px;color:#a1a1aa;font-size:13px;">Vé điện tử · E-Ticket Boarding Pass</td>
          </tr>
        </table>
      </td>
    </tr>
    <tr><td style="background-color:#00994D;height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr>

    {{-- Lời chào --}}
    <tr>
      <td style="padding:22px 24px 6px 24px;font-size:15px;line-height:22px;">
        Xin chào <strong>{{ $order->customer_name }}</strong>, thanh toán của bạn đã được xác nhận. Dưới đây là vé điện tử của bạn.
      </td>
    </tr>

    {{-- Thông tin vé --}}
    <tr>
      <td style="padding:12px 24px 18px 24px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:14px;">
          <tr>
            <td colspan="2" style="padding:10px 0;border-bottom:1px solid #e5e5df;">
              <div style="font-size:10px;letter-spacing:2px;color:#71717a;text-transform:uppercase;">Sân vận động</div>
              <div style="font-size:16px;font-weight:bold;padding-top:3px;">{{ $match->stadium }}</div>
            </td>
          </tr>
          <tr>
            <td width="50%" valign="top" style="padding:10px 8px 10px 0;border-bottom:1px solid #e5e5df;">
              <div style="font-size:10px;letter-spacing:2px;color:#71717a;text-transform:uppercase;">Giờ bóng lăn</div>
              <div style="font-size:22px;font-weight:bold;font-family:'Courier New',monospace;padding-top:3px;">{{ $match->match_time->format('H:i') }}</div>
            </td>
            <td width="50%" valign="top" style="padding:10px 0;border-bottom:1px solid #e5e5df;">
              <div style="font-size:10px;letter-spacing:2px;color:#71717a;text-transform:uppercase;">Ngày thi đấu</div>
              <div style="font-size:16px;font-weight:bold;font-family:'Courier New',monospace;padding-top:6px;">{{ $match->match_time->format('d/m/Y') }}</div>
            </td>
          </tr>
          <tr>
            <td width="50%" valign="top" style="padding:10px 8px 10px 0;border-bottom:1px solid #e5e5df;">
              <div style="font-size:10px;letter-spacing:2px;color:#71717a;text-transform:uppercase;">Hạng vé / Khu vực</div>
              <div style="font-size:18px;font-weight:bold;padding-top:3px;color:{{ $isVip ? '#B45309' : '#0B0E14' }};">{{ $order->ticketTier->name }}</div>
            </td>
            <td width="50%" valign="top" style="padding:10px 0;border-bottom:1px solid #e5e5df;">
              <div style="font-size:10px;letter-spacing:2px;color:#71717a;text-transform:uppercase;">Số lượng vé</div>
              <div style="font-size:18px;font-weight:bold;font-family:'Courier New',monospace;padding-top:3px;">{{ $order->quantity }}</div>
            </td>
          </tr>
          <tr>
            <td width="50%" valign="top" style="padding:10px 8px 10px 0;">
              <div style="font-size:10px;letter-spacing:2px;color:#71717a;text-transform:uppercase;">Khách hàng</div>
              <div style="font-size:14px;font-weight:bold;padding-top:3px;">{{ $order->customer_name }}</div>
            </td>
            <td width="50%" valign="top" style="padding:10px 0;">
              <div style="font-size:10px;letter-spacing:2px;color:#71717a;text-transform:uppercase;">Tổng tiền đã thanh toán</div>
              <div style="font-size:18px;font-weight:bold;font-family:'Courier New',monospace;padding-top:3px;color:#00994D;">{{ number_format($order->total_amount, 0, ',', '.') }} đ</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    {{-- Đường đứt nét tách cuống vé --}}
    <tr>
      <td style="padding:0 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr><td style="border-top:2px dashed #9ca3af;font-size:0;line-height:0;height:0;">&nbsp;</td></tr>
        </table>
      </td>
    </tr>

    {{-- Cuống vé: QR check-in --}}
    <tr>
      <td align="center" style="padding:22px 24px 8px 24px;background-color:#fafaf7;">
        <div style="font-size:11px;letter-spacing:3px;color:#00994D;font-weight:bold;text-transform:uppercase;">QR Check-in · Quét tại cổng</div>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:14px auto 0 auto;">
          <tr>
            <td style="background-color:#ffffff;border:3px solid #0B0E14;padding:6px;">
              <img src="{{ $qrSrc }}" width="220" height="220" alt="Mã QR check-in {{ $order->order_code }}" style="display:block;width:220px;height:220px;border:0;">
            </td>
          </tr>
        </table>
        <div style="padding-top:14px;font-size:10px;letter-spacing:2px;color:#71717a;text-transform:uppercase;">Mã vé</div>
        <div style="font-size:34px;line-height:40px;font-weight:bold;letter-spacing:4px;font-family:'Courier New',monospace;color:#0B0E14;">{{ $order->order_code }}</div>
      </td>
    </tr>

    {{-- Lưu ý --}}
    <tr>
      <td style="padding:16px 24px 24px 24px;background-color:#fafaf7;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;border-left:4px solid #C8F526;">
          <tr>
            <td style="padding:12px 14px;font-size:13px;line-height:20px;color:#27272a;">
              <strong>Lưu ý khi vào sân</strong><br>
              • Mang theo mã QR (hoặc email này) để nhân viên soát vé quét tại cổng.<br>
              • Có mặt trước giờ bóng lăn <strong>30 phút</strong>.<br>
              • Mỗi mã vé chỉ được quét <strong>1 lần</strong>, vui lòng không chia sẻ mã cho người khác.
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td align="center" style="background-color:#0B0E14;padding:14px 24px;font-size:11px;color:#a1a1aa;">
        © {{ date('Y') }} V.League Tickets · Email này được gửi tự động, vui lòng không trả lời.
      </td>
    </tr>
  </table>

</td></tr>
</table>
</body>
</html>
