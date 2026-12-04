<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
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
}
