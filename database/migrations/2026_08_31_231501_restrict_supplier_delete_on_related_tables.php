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
     * Changes supplier_id FKs from ON DELETE CASCADE to ON DELETE RESTRICT
     * (issue #22). Previously, deleting a supplier row would hard-delete
     * every product it supplied (and, for in/out supplier transactions,
     * directly hard-delete their historical records too, independent of
     * the product cascade path) - all at the DB level, bypassing Eloquent
     * SoftDeletes entirely.
     *
     * Written defensively (checks constraint existence before drop/add) so
     * it is safe to re-run after a partial failure (see #20).
     */
    private array $foreignKeys = [
        ['table' => 'product', 'constraint' => 'product_supplier_id_foreign', 'column' => 'supplier_id', 'references' => 'supplier'],
        ['table' => 'in_supplier_product_transaction', 'constraint' => 'in_supplier_product_transaction_supplier_id_foreign', 'column' => 'supplier_id', 'references' => 'supplier'],
        ['table' => 'out_supplier_product_transaction', 'constraint' => 'out_supplier_product_transaction_supplier_id_foreign', 'column' => 'supplier_id', 'references' => 'supplier'],
        ['table' => 'future_product', 'constraint' => 'future_product_supplier_id_foreign', 'column' => 'supplier_id', 'references' => 'future_supplier'],
    ];

    public function up(): void
    {
        foreach ($this->foreignKeys as $fk) {
            $this->dropForeignIfExists($fk['table'], $fk['constraint']);
            $this->addForeignIfMissing($fk['table'], $fk['constraint'], $fk['column'], $fk['references'], 'restrictOnDelete');
        }
    }

    public function down(): void
    {
        foreach ($this->foreignKeys as $fk) {
            $this->dropForeignIfExists($fk['table'], $fk['constraint']);
            $this->addForeignIfMissing($fk['table'], $fk['constraint'], $fk['column'], $fk['references'], 'cascadeOnDelete');
        }
    }

    private function foreignKeyExists(string $table, string $constraint): bool
    {
        // Guard for SQLite in-memory test environments (issue #90). SQLite does
        // not have `information_schema`, so querying it fails the migration
        // run during RefreshDatabase. On non-MySQL drivers return false:
        // skip the dropForeign (a freshly created test DB has nothing to
        // drop) and let addForeign create the constraint.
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

    private function addForeignIfMissing(string $table, string $constraint, string $column, string $references, string $onDelete): void
    {
        if (! $this->foreignKeyExists($table, $constraint)) {
            Schema::table($table, function (Blueprint $blueprint) use ($column, $references, $onDelete) {
                $fk = $blueprint->foreign($column)
                    ->references('id')->on($references)
                    ->cascadeOnUpdate();
                $fk->{$onDelete}();
            });
        }
    }
};
