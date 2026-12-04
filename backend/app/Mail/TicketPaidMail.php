<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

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
        return new Content(view: 'emails.ticket-paid', with: ['order' => $this->order]);
    }
}
