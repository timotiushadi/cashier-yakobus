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
        Schema::table('supplier', function (Blueprint $table) {
            // Replaces the hardcoded `whereNotIn('id', [72, 73])` exclusion
            // in SupplierController::printAllProductBarcode (issue #46).
            // Defaults to true so every existing supplier - including 72/73,
            // which are real suppliers with real products, not test data -
            // starts active and visible in the report/print, with the flag
            // available for a genuinely inactive supplier going forward.
            $table->boolean('is_active')->default(true)->after('is_special');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('supplier', function (Blueprint $table) {
            $table->dropColumn('is_active');
        });
    }
};
