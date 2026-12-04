<?php

namespace Database\Seeders;

use App\Models\FootballMatch;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $matches = [
            ['Hà Nội FC', 'Hoàng Anh Gia Lai', 'Sân vận động Hàng Đẫy', 5, 19, 15, [50, 300, 800]],
            ['Câu lạc bộ Công an Hà Nội', 'Thép Xanh Nam Định', 'Sân vận động Hàng Đẫy', 12, 19, 15, [40, 250, 700]],
            ['Becamex Bình Dương', 'Sông Lam Nghệ An', 'Sân vận động Gò Đậu', 20, 18, 0, [30, 200, 600]],
        ];

        foreach ($matches as [$home, $away, $stadium, $days, $hour, $minute, $qty]) {
            $match = FootballMatch::create([
                'home_team' => $home,
                'away_team' => $away,
                'stadium' => $stadium,
                'match_time' => now()->addDays($days)->setTime($hour, $minute),
                'status' => 'upcoming',
            ]);

            $match->ticketTiers()->createMany([
                ['name' => 'VIP', 'price' => 1500000, 'available_quantity' => $qty[0]],
                ['name' => 'Khán đài A', 'price' => 800000, 'available_quantity' => $qty[1]],
                ['name' => 'Khán đài B', 'price' => 400000, 'available_quantity' => $qty[2]],
            ]);
        }
    }
}
