<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\TicketTier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'ticket_tier_id' => ['required', 'integer', 'exists:ticket_tiers,id'],
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_email' => ['required', 'email', 'max:255'],
            'quantity' => ['required', 'integer', 'min:1', 'max:10'],
        ], [
            'ticket_tier_id.required' => 'Vui lòng chọn hạng vé.',
            'ticket_tier_id.exists' => 'Hạng vé không tồn tại.',
            'customer_name.required' => 'Vui lòng nhập họ tên.',
            'customer_email.required' => 'Vui lòng nhập email.',
            'customer_email.email' => 'Email không hợp lệ.',
            'quantity.required' => 'Vui lòng nhập số lượng vé.',
            'quantity.integer' => 'Số lượng vé phải là số nguyên.',
            'quantity.min' => 'Số lượng vé tối thiểu là 1.',
            'quantity.max' => 'Mỗi đơn chỉ được đặt tối đa 10 vé.',
        ]);

        $order = DB::transaction(function () use ($data) {
            $tier = TicketTier::with('match')->findOrFail($data['ticket_tier_id']);

            if ($tier->match->match_time->isPast()) {
                throw ValidationException::withMessages([
                    'ticket_tier_id' => ['Trận đấu này đã diễn ra, không thể đặt vé.'],
                ]);
            }

            if ($tier->available_quantity < $data['quantity']) {
                throw ValidationException::withMessages([
                    'quantity' => [
                        $tier->available_quantity > 0
                            ? "Hạng vé {$tier->name} chỉ còn {$tier->available_quantity} vé, không đủ số lượng bạn yêu cầu."
                            : "Hạng vé {$tier->name} đã hết vé.",
                    ],
                ]);
            }

            $order = Order::create([
                'order_code' => null,
                'ticket_tier_id' => $tier->id,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'],
                'quantity' => $data['quantity'],
                'total_amount' => $tier->price * $data['quantity'],
                'status' => 'pending',
            ]);

            $order->order_code = 'VE'.(1000 + $order->id);
            $order->save();

            return $order->load('ticketTier.match');
        });

        $payload = $this->format($order);
        $payload['qr_url'] = 'https://qr.sepay.vn/img?'.http_build_query([
            'acc' => config('services.sepay.bank_acc'),
            'bank' => config('services.sepay.bank_code'),
            'amount' => $order->total_amount,
            'des' => $order->order_code,
        ]);

        return response()->json(['data' => $payload], 201);
    }

    public function status(string $orderCode): JsonResponse
    {
        $order = Order::with('ticketTier.match')->where('order_code', strtoupper($orderCode))->first();

        if (! $order) {
            return response()->json(['message' => 'Không tìm thấy đơn hàng.'], 404);
        }

        // Lazy auto-expire: đơn pending quá hạn giữ chỗ thì chuyển sang expired ngay khi truy vấn
        if ($order->status === 'pending' && $order->isExpired()) {
            $order->status = 'expired';
            $order->save();
        }

        $payload = $this->format($order);
        unset($payload['customer_name'], $payload['customer_email']);

        return response()->json(['data' => $payload]);
    }

    private function format(Order $order): array
    {
        $tier = $order->ticketTier;
        $match = $tier->match;

        return [
            'order_code' => $order->order_code,
            'status' => $order->status,
            'customer_name' => $order->customer_name,
            'customer_email' => $order->customer_email,
            'quantity' => $order->quantity,
            'total_amount' => $order->total_amount,
            'expires_at' => $order->expiresAt()->toIso8601String(),
            'remaining_seconds' => $order->status === 'pending' ? $order->remainingSeconds() : 0,
            'match' => [
                'id' => $match->id,
                'home_team' => $match->home_team,
                'away_team' => $match->away_team,
                'stadium' => $match->stadium,
                'match_time' => $match->match_time->toIso8601String(),
            ],
            'ticket_tier' => [
                'id' => $tier->id,
                'name' => $tier->name,
                'price' => $tier->price,
            ],
        ];
    }
}
