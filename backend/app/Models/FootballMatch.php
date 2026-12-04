<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FootballMatch extends Model
{
    protected $table = 'matches';

    protected $fillable = ['home_team', 'away_team', 'stadium', 'match_time', 'status'];

    protected $casts = [
        'match_time' => 'datetime',
    ];

    public function ticketTiers(): HasMany
    {
        return $this->hasMany(TicketTier::class, 'match_id');
    }
}
