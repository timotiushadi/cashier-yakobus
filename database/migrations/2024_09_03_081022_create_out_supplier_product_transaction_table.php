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
            $table->unsignedTinyInteger('real_quantity');
            $table->tinyInteger('differences_quantity');
            $table->decimal('sold_bruto', 20, 0);
            $table->decimal('real_bruto', 20, 0);
            $table->decimal('differences_bruto', 20, 0);
            $table->string('declaration', 32)->default('-');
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
