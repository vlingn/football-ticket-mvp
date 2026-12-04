<?php

namespace App\Http\Controllers;

use App\Models\FootballMatch;
use Illuminate\Http\JsonResponse;

class MatchController extends Controller
{
    public function index(): JsonResponse
    {
        $matches = FootballMatch::with(['ticketTiers' => fn ($q) => $q->orderByDesc('price')])
            ->where('match_time', '>', now())
            ->where('status', '!=', 'cancelled')
            ->orderBy('match_time')
            ->get();

        return response()->json([
            'data' => $matches->map(fn ($m) => [
                'id' => $m->id,
                'home_team' => $m->home_team,
                'away_team' => $m->away_team,
                'stadium' => $m->stadium,
                'match_time' => $m->match_time->toIso8601String(),
                'status' => $m->status,
                'ticket_tiers' => $m->ticketTiers->map(fn ($t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'price' => $t->price,
                    'available_quantity' => $t->available_quantity,
                ])->values(),
            ])->values(),
        ]);
    }
}
