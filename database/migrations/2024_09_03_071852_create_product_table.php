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
        Schema::create('product', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('product_category')->cascadeOnUpdate()->cascadeOnDelete();
            $table->string('name', 255);
            $table->unsignedSmallInteger('stock_quantity')->default(0);
            $table->unsignedSmallInteger('initial_quantity')->default(0);
            $table->string('barcode', 32)->unique()->index();
            $table->decimal('selling_price', 20, 0, true);
            $table->decimal('return_price', 20, 0, true);
            $table->boolean('is_selling')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product');
    }
};
