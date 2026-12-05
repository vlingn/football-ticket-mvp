<?php

namespace App\Http\Controllers;

use App\Mail\TicketPaidMail;
use App\Models\Order;
use App\Models\TicketTier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class PaymentWebhookController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        $apiKey = (string) config('services.sepay.webhook_api_key');
        $header = trim((string) $request->header('Authorization', ''));

        // "Apikey <key>" - không phân biệt hoa thường chữ "Apikey"
        $provided = preg_match('/^Apikey\s+(.+)$/i', $header, $m) ? trim($m[1]) : '';

        if ($apiKey === '' || $provided === '' || ! hash_equals($apiKey, $provided)) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 401);
        }

        $payload = $request->all();
        $ignored = fn () => response()->json(['success' => true, 'message' => 'Ignored']);

        if (($payload['transferType'] ?? null) !== 'in' || ! isset($payload['id'])) {
            return $ignored();
        }

        $orderCode = null;
        foreach (['content', 'code'] as $field) {
            if (! empty($payload[$field]) && is_string($payload[$field])
                && preg_match('/VE\d+/i', $payload[$field], $m)) {
                $orderCode = strtoupper($m[0]);
                break;
            }
        }

        if (! $orderCode) {
            return $ignored();
        }

        $transactionId = (string) $payload['id'];
        $amount = (int) ($payload['transferAmount'] ?? 0);

        $paidOrder = DB::transaction(function () use ($transactionId, $orderCode, $amount) {
            if (Order::where('transaction_id', $transactionId)->exists()) {
                return null;
            }

            $order = Order::where('order_code', $orderCode)->lockForUpdate()->first();

            if (! $order || $order->status === 'paid' || $amount < $order->total_amount) {
                return null;
            }

            // Webhook trễ hạn (đơn đã hết hạn/hủy hoặc quá thời gian giữ chỗ): không xác nhận, không trừ vé
            if ($order->status !== 'pending' || $order->isExpired()) {
                if ($order->status === 'pending') {
                    $order->status = 'expired';
                    $order->save();
                }

                Log::warning('SePay webhook: thanh toán trễ hạn giữ chỗ, KHÔNG xác nhận đơn - cần đối soát/hoàn tiền thủ công.', [
                    'order_code' => $orderCode,
                    'order_status' => $order->status,
                    'expires_at' => $order->expiresAt()->toIso8601String(),
                    'transaction_id' => $transactionId,
                    'transfer_amount' => $amount,
                ]);

                return null;
            }

            $tier = TicketTier::lockForUpdate()->find($order->ticket_tier_id);

            if (! $tier || $tier->available_quantity < $order->quantity) {
                Log::warning('SePay webhook: không đủ vé để xác nhận đơn, cần xử lý thủ công/hoàn tiền.', [
                    'order_code' => $orderCode,
                    'transaction_id' => $transactionId,
                ]);

                return null;
            }

            $tier->decrement('available_quantity', $order->quantity);
            $order->status = 'paid';
            $order->transaction_id = $transactionId;
            $order->save();

            return $order;
        });

        if ($paidOrder) {
            $orderId = $paidOrder->id;

            dispatch(function () use ($orderId) {
                try {
                    $order = Order::with('ticketTier.match')->find($orderId);
                    if ($order) {
                        Mail::to($order->customer_email)->send(new TicketPaidMail($order));
                    }
                } catch (\Throwable $e) {
                    Log::error('Gửi email vé điện tử thất bại: '.$e->getMessage(), ['order_id' => $orderId]);
                }
            })->afterResponse();
        }

        return response()->json(['success' => true]);
    }
}
