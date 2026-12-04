<?php

namespace App\Http\Controllers;

use App\Models\FootballMatch;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ChatController extends Controller
{
    public function stream(Request $request): StreamedResponse
    {
        $data = $request->validate([
            'message' => ['required', 'string', 'max:2000'],
            'history' => ['nullable', 'array'],
        ], [
            'message.required' => 'Vui lòng nhập tin nhắn.',
        ]);

        $apiKey = (string) config('services.gemini.api_key');
        $model = (string) config('services.gemini.model');
        $contents = $this->buildContents($data['history'] ?? [], $data['message']);

        // Gemini 2.5 dùng thinkingBudget; Gemini 3.x+ không hỗ trợ thinkingBudget (400) mà dùng thinkingLevel.
        $thinkingConfig = str_starts_with($model, 'gemini-2.5')
            ? ['thinkingBudget' => 0]
            : ['thinkingLevel' => 'minimal'];

        $body = json_encode([
            'system_instruction' => ['parts' => [['text' => $this->systemPrompt()]]],
            'contents' => $contents,
            'generationConfig' => ['thinkingConfig' => $thinkingConfig],
        ], JSON_UNESCAPED_UNICODE);

        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:streamGenerateContent?alt=sse&key={$apiKey}";
        $isLocal = app()->environment('local');

        return new StreamedResponse(function () use ($url, $body, $isLocal) {
            while (ob_get_level() > 0) {
                ob_end_clean();
            }
            set_time_limit(0);

            $emit = function (string $s) {
                echo $s;
                flush();
            };

            $httpCode = 0;
            $errorBody = '';

            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $body,
                CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: text/event-stream'],
                CURLOPT_TIMEOUT => 120,
                CURLOPT_CONNECTTIMEOUT => 15,
                CURLOPT_SSL_VERIFYPEER => ! $isLocal,
                CURLOPT_SSL_VERIFYHOST => $isLocal ? 0 : 2,
                CURLOPT_WRITEFUNCTION => function ($ch, $chunk) use (&$httpCode, &$errorBody, $emit) {
                    $httpCode = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
                    if ($httpCode >= 400) {
                        $errorBody .= $chunk;
                    } else {
                        $emit($chunk);
                    }

                    return strlen($chunk);
                },
            ]);

            $ok = curl_exec($ch);
            $curlError = curl_error($ch);
            curl_close($ch);

            if ($ok === false || $httpCode >= 400) {
                \Log::error('Gemini chat lỗi', ['http' => $httpCode, 'curl' => $curlError, 'body' => $errorBody]);
                $emit('data: '.json_encode(
                    ['error' => 'Trợ lý AI tạm thời không khả dụng, vui lòng thử lại sau.'],
                    JSON_UNESCAPED_UNICODE
                )."\n\n");
            }
        }, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache',
            'X-Accel-Buffering' => 'no',
            'Connection' => 'keep-alive',
        ]);
    }

    private function buildContents(array $history, string $message): array
    {
        $history = array_slice(array_values($history), -6);

        $items = [];
        foreach ($history as $h) {
            if (! is_array($h)) {
                continue;
            }
            $text = trim((string) ($h['content'] ?? ''));
            if ($text === '') {
                continue;
            }
            $role = ($h['role'] ?? '') === 'assistant' ? 'model' : 'user';

            // Gộp tin liên tiếp cùng role để giữ luân phiên user/model
            if ($items && end($items)['role'] === $role) {
                $items[count($items) - 1]['parts'][0]['text'] .= "\n".$text;
            } else {
                $items[] = ['role' => $role, 'parts' => [['text' => $text]]];
            }
        }

        // Gemini yêu cầu bắt đầu bằng user
        while ($items && $items[0]['role'] !== 'user') {
            array_shift($items);
        }
        // Tin cuối trước tin mới phải là model
        if ($items && end($items)['role'] === 'user') {
            array_pop($items);
        }

        $items[] = ['role' => 'user', 'parts' => [['text' => trim($message)]]];

        return $items;
    }

    private function systemPrompt(): string
    {
        $matches = FootballMatch::with('ticketTiers')
            ->where('match_time', '>', now())
            ->orderBy('match_time')
            ->get();

        $lines = [];
        foreach ($matches as $m) {
            $lines[] = "- {$m->home_team} vs {$m->away_team} | Sân: {$m->stadium} | Giờ: {$m->match_time->format('H:i d/m/Y')}";
            foreach ($m->ticketTiers as $t) {
                $price = number_format($t->price, 0, ',', '.');
                $left = $t->available_quantity > 0 ? "còn {$t->available_quantity} vé" : 'HẾT VÉ';
                $lines[] = "    + {$t->name}: {$price}đ ({$left})";
            }
        }
        $data = $lines ? implode("\n", $lines) : '(Hiện chưa có trận đấu nào sắp diễn ra)';

        return "Bạn là trợ lý tư vấn bán vé bóng đá thân thiện của website. Luôn trả lời bằng tiếng Việt, ngắn gọn, dễ hiểu.\n"
            ."Chỉ dùng đúng dữ liệu giá và số vé còn trống dưới đây, không bịa thêm thông tin. Nếu hết vé hãy gợi ý hạng vé/trận khác. "
            ."Hướng dẫn khách chọn trận trên trang web để đặt vé và thanh toán bằng mã QR.\n\n"
            ."DỮ LIỆU HIỆN TẠI:\n{$data}";
    }
}
