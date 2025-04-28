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
        Schema::table('selling_payment', function (Blueprint $table) {
            // Adding a new column 'status' to the selling_payment table
            $table->enum('status', ['pending', 'completed', 'failed'])->default('pending')->after('payment_method');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('selling_payment', function (Blueprint $table) {
            // Dropping the 'status' column from the selling_payment table
            $table->dropColumn('status');
        });
    }
};
