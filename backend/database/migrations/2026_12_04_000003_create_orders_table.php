<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            // nullable lúc INSERT, được cập nhật thành 'VE' . (1000 + id) trong cùng transaction
            $table->string('order_code')->nullable()->unique();
            $table->foreignId('ticket_tier_id')->constrained('ticket_tiers');
            $table->string('customer_name');
            $table->string('customer_email');
            $table->unsignedInteger('quantity');
            $table->unsignedBigInteger('total_amount');
            $table->string('transaction_id')->nullable()->unique();
            $table->string('status')->default('pending'); // pending, paid, cancelled
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
