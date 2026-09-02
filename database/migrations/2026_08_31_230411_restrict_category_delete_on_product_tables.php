<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Changes product.category_id and future_product.category_id FKs from
     * ON DELETE CASCADE to ON DELETE RESTRICT (issue #20). Previously,
     * deleting a product_category row would silently hard-delete every
     * product in that category at the DB level, bypassing Eloquent
     * SoftDeletes entirely, and cascading further into transaction history.
     *
     * Written defensively (checks existing constraint state) so it is safe
     * to re-run after a partial failure.
     */
    public function up(): void
    {
        $this->dropForeignIfExists('product', 'product_category_id_foreign');
        $this->addRestrictForeignIfMissing('product', 'product_category_id_foreign');

        $this->dropForeignIfExists('future_product', 'future_product_category_id_foreign');
        $this->addRestrictForeignIfMissing('future_product', 'future_product_category_id_foreign');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $this->dropForeignIfExists('product', 'product_category_id_foreign');
        Schema::table('product', function (Blueprint $table) {
            $table->foreign('category_id')
                ->references('id')->on('product_category')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
        });

        $this->dropForeignIfExists('future_product', 'future_product_category_id_foreign');
        Schema::table('future_product', function (Blueprint $table) {
            $table->foreign('category_id')
                ->references('id')->on('product_category')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
        });
    }

    private function foreignKeyExists(string $table, string $constraint): bool
    {
        // Guard for SQLite in-memory test environments (issue #90). SQLite does
        // not have `information_schema`, so querying it fails the migration
        // run during RefreshDatabase. On non-MySQL drivers return false:
        // skip the dropForeign (a freshly created test DB has nothing to
        // drop) and let addRestrictForeign create the constraint.
        if (DB::getDriverName() !== 'mysql') {
            return false;
        }

        $result = DB::selectOne(
            'SELECT COUNT(*) AS total FROM information_schema.TABLE_CONSTRAINTS
             WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ? AND CONSTRAINT_TYPE = "FOREIGN KEY"',
            [$table, $constraint]
        );

        return $result->total > 0;
    }

    private function dropForeignIfExists(string $table, string $constraint): void
    {
        if ($this->foreignKeyExists($table, $constraint)) {
            Schema::table($table, function (Blueprint $blueprint) use ($constraint) {
                $blueprint->dropForeign($constraint);
            });
        }
    }

    private function addRestrictForeignIfMissing(string $table, string $constraint): void
    {
        if (! $this->foreignKeyExists($table, $constraint)) {
            Schema::table($table, function (Blueprint $blueprint) {
                $blueprint->foreign('category_id')
                    ->references('id')->on('product_category')
                    ->cascadeOnUpdate()
                    ->restrictOnDelete();
            });
        }
    }
};
