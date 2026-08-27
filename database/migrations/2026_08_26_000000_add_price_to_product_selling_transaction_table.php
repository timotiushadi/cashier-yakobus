<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('product_selling_transaction', function (Blueprint $table) {
            // Snapshot of Product.selling_price at the moment of sale, so
            // historical revenue no longer has to be estimated from the
            // product's current price.
            $table->decimal('price', 20, 0, true)->nullable()->after('quantity');
        });

        // Best-effort backfill for existing rows: the exact historical price
        // was never recorded, so this approximates it with the product's
        // current selling_price.
        DB::table('product_selling_transaction')->whereNull('price')->orderBy('id')
            ->chunkById(500, function ($rows) {
                foreach ($rows as $row) {
                    $price = DB::table('product')->where('id', $row->product_id)->value('selling_price');

                    DB::table('product_selling_transaction')
                        ->where('id', $row->id)
                        ->update(['price' => $price]);
                }
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('product_selling_transaction', function (Blueprint $table) {
            $table->dropColumn('price');
        });
    }
};
