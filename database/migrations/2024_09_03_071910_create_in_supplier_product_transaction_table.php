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
        Schema::create('in_supplier_product_transaction', function (Blueprint $table) {
            $table->id();
            $table->date('supply_date');
            $table->foreignId('supplier_id')->constrained('supplier')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->foreignId('product_id')->constrained('product')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->string('supply_quantity');
            $table->decimal('base_price', 20, 0, true);
            $table->decimal('total_amount', 20, 0, true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('in_supplier_product_transaction');
    }
};
