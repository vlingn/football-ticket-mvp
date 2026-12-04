<?php

namespace App\Providers;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\ServiceProvider;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\MessageConverter;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Mail::extend('gas', function () {
            return new class ((string) config('services.gas.url'), (string) config('services.gas.secret')) extends AbstractTransport {
                public function __construct(
                protected string $url,
                protected string $secret
                ) {
                    parent::__construct();
                }

                protected function doSend(SentMessage $message): void
                {
                    $email = MessageConverter::toEmail($message->getOriginalMessage());
                    $to = collect($email->getTo())->map->getAddress()->implode(',');

                    $inlineImages = [];
                    foreach ($email->getAttachments() as $attachment) {
                        if ($attachment->getDisposition() === 'inline' && $attachment->getContentId()) {
                            $inlineImages[$attachment->getContentId()] = [
                            'mime' => $attachment->getMediaType() . '/' . $attachment->getMediaSubtype(),
                            'data' => base64_encode($attachment->bodyToString()),
                            ];
                        }
                    }

                    $payload = [
                    'secret' => $this->secret,
                    'to' => $to,
                    'subject' => (string) $email->getSubject(),
                    'html' => (string) ($email->getHtmlBody() ?? nl2br((string) $email->getTextBody())),
                    ];

                    if (!empty($inlineImages)) {
                        $payload['inlineImages'] = $inlineImages;
                    }

                    Http::timeout(15)->post($this->url, $payload)->throw();
                }

                public function __toString(): string
                {
                    return 'gas';
                }
            };
        });
    }
}