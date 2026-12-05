<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TicketPaidMail extends Mailable
{
    public function __construct(public Order $order)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Vé điện tử '.$this->order->order_code.' - Xác nhận thanh toán thành công');
    }

    public function content(): Content
    {
        $match = $this->order->ticketTier->match;

        // Nội dung QR check-in: mã vé | trận đấu | hạng vé | số lượng
        $qrData = implode('|', [
            $this->order->order_code,
            $match->home_team.' vs '.$match->away_team,
            $this->order->ticketTier->name,
            'x'.$this->order->quantity,
        ]);

        $qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?'.http_build_query([
            'size' => '220x220',
            'margin' => 10,
            'data' => $qrData,
        ]);

        // Tải ảnh PNG để nhúng inline (CID) - Gmail không hiển thị data: URI.
        // Nếu tải lỗi thì dùng trực tiếp URL ảnh công khai làm phương án dự phòng.
        $qrPng = null;
        try {
            $res = Http::timeout(8)
                ->withOptions(['verify' => ! app()->environment('local')])
                ->get($qrUrl);
            if ($res->successful() && str_starts_with($res->body(), "\x89PNG")) {
                $qrPng = $res->body();
            }
        } catch (\Throwable $e) {
            Log::warning('Không tải được ảnh QR check-in, dùng URL dự phòng: '.$e->getMessage(), [
                'order_code' => $this->order->order_code,
            ]);
        }

        return new Content(
            view: 'emails.ticket-paid',
            with: ['order' => $this->order, 'qrPng' => $qrPng, 'qrUrl' => $qrUrl],
        );
    }
}
