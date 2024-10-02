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
        Schema::create('out_supplier_product_transaction', function (Blueprint $table) {
            $table->id();
            $table->date('return_date');
            $table->foreignId('supplier_id')->constrained('supplier')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->foreignId('product_id')->constrained('product')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->unsignedTinyInteger('sold_quantity');
            $table->decimal('total_amount', 20, 2, true);
            $table->decimal('profit_amount', 20, 2, true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('out_supplier_product_transaction');
    }
};
