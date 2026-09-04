<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->unique(
                ['supplier_id', 'product_id', 'return_date'],
                'unique_daily_entry'
            );
        });
    }

    public function down()
    {
        // MySQL/InnoDB was using unique_daily_entry as supplier_id's sole
        // supporting index (it leads the composite), so dropping it outright
        // fails with error 1553 "needed in a foreign key constraint". Drop
        // the FK first, drop the index, then restore the FK exactly as it
        // was immediately before this migration's up() ran (cascadeOnDelete
        // - restrictOnDelete wasn't introduced until a later migration,
        // which will already have reverted to cascade by the time this
        // down() runs in a full rollback).
        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->dropForeign(['supplier_id']);
        });

        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->dropUnique('unique_daily_entry');
        });

        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->foreign('supplier_id')
                ->references('id')->on('supplier')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
        });
    }
};
