<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * The weekly reset rewrites every product's stock and leaves no trace
     * (M7). Stock numbers change once a week with nothing to check them
     * against, so a wrong reset - or a reset that ran twice - is invisible
     * after the fact.
     *
     * Two tables rather than one: the batch answers "when, by whom, against
     * which return cycle", the lines answer "what happened to each product".
     * Keeping them apart is what makes a whole batch identifiable as one
     * event, which is the unit an auditor actually asks about.
     */
    public function up(): void
    {
        Schema::create('product_reset_batch', function (Blueprint $table) {
            $table->id();

            $table->year('year')
                ->comment('Period the reset covered');

            // The return cycle the carry-over quantities were read from.
            // Also the anti-double-run key: a second reset against the same
            // cycle would overwrite stock that has legitimately moved since
            // (the Wednesday freezer restock), so it is refused.
            $table->date('source_return_date')
                ->nullable()
                ->comment('return_date of the cycle carry-over values came from');

            // nullOnDelete, not cascade: the person may be removed from the
            // system later, but the reset still happened and the rest of the
            // record has to survive them.
            $table->foreignId('triggered_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->comment('User who pressed reset');

            $table->unsignedInteger('product_count')
                ->default(0)
                ->comment('Products touched by this batch');

            $table->timestamps();

            $table->index('source_return_date');
        });

        Schema::create('product_reset_line', function (Blueprint $table) {
            $table->id();

            $table->foreignId('batch_id')
                ->constrained('product_reset_batch')
                ->cascadeOnDelete();

            // Nullable + snapshotted name, so deleting a product does not
            // erase the history of what its stock did. Same reasoning as the
            // snapshot columns on the return rows (issue #83).
            $table->foreignId('product_id')
                ->nullable()
                ->constrained('product')
                ->nullOnDelete();

            $table->string('product_name')
                ->comment('Product name snapshotted at reset time');

            // Which rule decided the new value. Without this the numbers are
            // readable but the reason for them is not, and a carry-over that
            // silently fell back to zero would look identical to a normal one.
            $table->string('rule', 32)
                ->comment('reset_zero | carry_over | carry_over_no_count');

            $table->integer('stock_before');
            $table->integer('stock_after');
            $table->integer('initial_before');
            $table->integer('initial_after');

            $table->timestamps();

            $table->index(['batch_id', 'product_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_reset_line');
        Schema::dropIfExists('product_reset_batch');
    }
};
