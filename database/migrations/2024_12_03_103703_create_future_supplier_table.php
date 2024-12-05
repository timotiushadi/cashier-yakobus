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
        Schema::create('future_supplier', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('no')->from(1)->unique();
            $table->unsignedSmallInteger('year')->nullable();
            $table->string('name', 255)->nullable();
            $table->string('contact', 255)->nullable();
            $table->text('address')->nullable();
            $table->unsignedTinyInteger('charity_rate')->default(10);
            $table->string('bca_account_number', 10)->nullable();
            $table->string('bca_account_name', 120)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('future_supplier');
    }
};
