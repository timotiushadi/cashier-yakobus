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
        Schema::table('out_supplier_product_transaction', function (Blueprint $table) {
            $table->dropUnique('unique_daily_entry');
        });
    }
};
