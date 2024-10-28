<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('selling_payment', function (Blueprint $table) {
            $table->id();
            $table->foreignId('selling_transaction_id')->constrained('selling_transaction')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->decimal('amount', 20, 0, true);
            $table->enum('payment_method', ['Cash/Tunai', 'Transfer via BCA', 'QRIS']);
            $table->decimal(
                'amount_received',
                20,
                2,
                true
            );
            $table->decimal('refund', 20, 0, true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('selling_payment');
    }
};
