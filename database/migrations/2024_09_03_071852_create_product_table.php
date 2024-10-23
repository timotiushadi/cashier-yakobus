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
            $table->foreignId('category_id')->constrained('product_category')->onUpdate('CASCADE')->onDelete('CASCADE');
            $table->string('name', 255);
            $table->text('description');
            $table->decimal('selling_price', 20, 2, true);
            $table->unsignedSmallInteger('initial_quantity');
            $table->unsignedSmallInteger('stock_quantity');
            $table->string('barcode', 255)->startingValue('1000000000000')->unique();
            $table->decimal('return_price', 20, 2, true);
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
