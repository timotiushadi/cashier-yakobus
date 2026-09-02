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
            // Dead column (issue #80). It used to flag suppliers whose
            // charity cut was below the usual 10%, but `charity_rate`
            // stores that percentage directly and superseded it. Nothing
            // ever read `is_special` - the only accessor, Supplier::isSpecial(),
            // was never called - and no row in the table has it set to 1,
            // so dropping it loses no information.
            $table->dropColumn('is_special');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('supplier', function (Blueprint $table) {
            $table->boolean('is_special')->default(false)->after('charity_rate');
        });
    }
};
