<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Marks the products whose stock is allowed to sit across weeks
     * (issue #85).
     *
     * The house rule for consignment here is that nothing sits: the vendor
     * takes unsold goods home the same day and re-deposits next week, so the
     * weekly reset zeroing every product is correct for them. The exception is
     * church-owned stock (BGKP) kept in the freezer, which legitimately stays
     * put - and the current reset burns it along with everything else (M7).
     *
     * The flag lives on the product, not the supplier: not all BGKP goods may
     * sit, only the frozen ones, so a supplier-level flag would over-apply.
     *
     * `false` is the right default rather than a "not decided yet" null -
     * every existing product follows the return-it-all rule, and the exception
     * is opted into per product.
     */
    public function up(): void
    {
        Schema::table('product', function (Blueprint $table) {
            $table->boolean('is_carry_over')
                ->default(false)
                ->after('is_selling')
                ->comment('Stock may sit across weeks instead of being reset to 0 (BGKP freezer goods)');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('product', function (Blueprint $table) {
            $table->dropColumn('is_carry_over');
        });
    }
};
