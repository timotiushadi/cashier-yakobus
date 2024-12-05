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
        Schema::create('future_product', function (Blueprint $table) {
            $table->id();
            $table->foreignId('supplier_id')->constrained('future_supplier')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->foreignId('category_id')->constrained('product_category')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->string('name', 255);
            $table->unsignedTinyInteger('barcode_quota')->default(0)->nullable();
            $table->decimal('selling_price', 20, 0, true)->nullable();
            $table->unsignedSmallInteger('stock_quantity')->default(0)->nullable();
            $table->unsignedSmallInteger('initial_quantity')->default(0)->nullable();
            $table->string('barcode', 8)->startingValue('10000000')->unique()->nullable();
            $table->decimal('return_price', 20, 0, true)->nullable();
            $table->boolean('is_selling')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('future_product');
    }
};
