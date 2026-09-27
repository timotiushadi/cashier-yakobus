<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // SQLite (used in automated testing) uses dynamic typing where TINYINT
        // is already represented as a 64-bit INTEGER with no 255 limit.
        // SQLite also lacks native ALTER TABLE MODIFY syntax and would require Doctrine DBAL.
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        // Widen quantity columns on out_supplier_product_transaction.
        // Previously unsignedTinyInteger (max 255) / tinyInteger (-128..127).
        // For large inventory suppliers (such as BGKP freezer / ice cream),
        // quantities easily exceed 255, causing SQLSTATE[22003] Numeric value out of range (1264).
        DB::statement('ALTER TABLE `out_supplier_product_transaction` 
            MODIFY `sold_quantity` INT UNSIGNED NOT NULL,
            MODIFY `real_quantity` INT UNSIGNED NOT NULL,
            MODIFY `differences_quantity` INT NOT NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        DB::statement('ALTER TABLE `out_supplier_product_transaction` 
            MODIFY `sold_quantity` TINYINT UNSIGNED NOT NULL,
            MODIFY `real_quantity` TINYINT UNSIGNED NOT NULL,
            MODIFY `differences_quantity` TINYINT NOT NULL');
    }
};
