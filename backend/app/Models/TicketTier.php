<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TicketTier extends Model
{
    protected $fillable = ['match_id', 'name', 'price', 'available_quantity'];

    protected $casts = [
        'match_id' => 'integer',
        'price' => 'integer',
        'available_quantity' => 'integer',
    ];

    public function match(): BelongsTo
    {
        return $this->belongsTo(FootballMatch::class, 'match_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
