<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Split the return row into the three money lanes (issue #84).
     *
     * The old three `*_bruto` columns conflated two different bases. Two of
     * them held the right number under a misleading name, one held a number
     * that was simply wrong:
     *
     *   sold_bruto        (setor - sisa_sistem) x harga  -> money that actually
     *                     reached the till. Correct value, renamed to
     *                     `recorded_gross`.
     *   differences_bruto (sisa_real - sisa_sistem) x harga -> the cafe's
     *                     shortfall/surplus. Correct value, renamed to
     *                     `variance_amount`.
     *   real_bruto        harga x sisa_real -> the value of what was LEFT OVER,
     *                     not of what was sold. Nothing downstream wants that
     *                     number, and it cannot be converted into the one that
     *                     is wanted without `deposited_quantity`, which older
     *                     rows do not have. Dropped rather than renamed.
     *
     * Two columns are added for the vendor lane, which had no storage at all:
     * `real_gross` ((setor - sisa_real) x harga) and `vendor_payable`
     * (real_gross after the charity cut) - the amount actually transferred.
     *
     * Nullable, like the #83 snapshots: rows written before this migration
     * have no recoverable value for them, and a 0 would read as "vendor is
     * owed nothing", which is a claim about money we cannot make.
     */
    public function up(): void
    {
        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->renameColumn('sold_bruto', 'recorded_gross');
            $table->renameColumn('differences_bruto', 'variance_amount');
        });

        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->dropColumn('real_bruto');
        });

        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->decimal('real_gross', 20, 0)
                ->nullable()
                ->after('recorded_gross')
                ->comment('(deposited - real_quantity) x selling_price: value of goods that left the display case');

            $table->decimal('vendor_payable', 20, 0)
                ->nullable()
                ->after('real_gross')
                ->comment('real_gross after the charity cut: the amount transferred to the vendor');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->dropColumn(['real_gross', 'vendor_payable']);
        });

        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            // Restored as nullable: the value it used to hold is unrecoverable,
            // so re-adding it NOT NULL would force a fabricated 0 onto rows.
            $table->decimal('real_bruto', 20, 0)->nullable()->after('recorded_gross');
        });

        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->renameColumn('recorded_gross', 'sold_bruto');
            $table->renameColumn('variance_amount', 'differences_bruto');
        });
    }
};
