<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
    /** Thời hạn giữ chỗ thanh toán (phút) tính từ created_at */
    public const PAYMENT_TTL_MINUTES = 5;

    protected $fillable = [
        'order_code', 'ticket_tier_id', 'customer_name', 'customer_email',
        'quantity', 'total_amount', 'transaction_id', 'status',
    ];

    protected $casts = [
        'ticket_tier_id' => 'integer',
        'quantity' => 'integer',
        'total_amount' => 'integer',
    ];

    public function ticketTier(): BelongsTo
    {
        return $this->belongsTo(TicketTier::class);
    }

    /** Tính động từ created_at nên không ảnh hưởng dữ liệu cũ. */
    public function expiresAt(): Carbon
    {
        return $this->created_at->copy()->addMinutes(self::PAYMENT_TTL_MINUTES);
    }

    public function isExpired(): bool
    {
        return now()->greaterThanOrEqualTo($this->expiresAt());
    }

    public function remainingSeconds(): int
    {
        return max(0, (int) now()->diffInSeconds($this->expiresAt(), false));
    }
}
