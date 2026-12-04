<?php

use App\Http\Controllers\ChatController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PaymentWebhookController;
use Illuminate\Support\Facades\Route;

Route::get('/matches', [MatchController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{order_code}/status', [OrderController::class, 'status']);
Route::post('/webhooks/payment', [PaymentWebhookController::class, 'handle']);
Route::post('/chat', [ChatController::class, 'stream']);
