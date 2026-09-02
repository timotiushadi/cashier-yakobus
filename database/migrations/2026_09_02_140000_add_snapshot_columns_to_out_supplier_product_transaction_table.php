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
        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            // Snapshot the numbers this row was calculated from (issue #83).
            //
            // Stock is reset to 0 every week and prices change between
            // periods, so reading them back off `product` reconstructs the
            // CURRENT values, not the ones that produced this row. Without
            // these two columns a past return can never be recomputed or
            // audited.
            //
            // Nullable on purpose: rows written before this migration have no
            // recoverable value, and guessing one would look like real data.
            $table->unsignedInteger('deposited_quantity')
                ->nullable()
                ->after('product_id')
                ->comment('Qty the vendor deposited, snapshotted at return time');

            $table->decimal('selling_price', 20, 0)
                ->nullable()
                ->after('deposited_quantity')
                ->comment('Unit selling price, snapshotted at return time');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->dropColumn(['deposited_quantity', 'selling_price']);
        });
    }
};
