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
        Schema::create('product_selling_transaction', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('product')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->foreignId('selling_transaction_id')->constrained('selling_transaction')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->unsignedTinyInteger('quantity');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_selling_transaction');
    }
};
