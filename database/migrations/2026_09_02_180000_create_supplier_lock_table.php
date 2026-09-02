<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * The vendor lock replaces the client-side `useState({})` that
     * existed in OutSupplierProduct/Index.tsx (issue #87). A browser-state
     * lock is invisible to other sessions: Cashier 2 could keep selling a
     * locked vendor's products because the lock never reached the server.
     *
     * Two statuses:
     *
     *   counting   Petugas has selected the vendor and is counting stock.
     *              Sales for that vendor's products are blocked here.
     *
     *   submitted  The return row has been saved. The vendor's goods have
     *              physically left the display case, so the lock becomes
     *              permanent until the next deposit cycle (InSupplier clears
     *              it). Without permanent locking, a product scanned after
     *              submit would decrement stock that no longer exists.
     *
     * One row per supplier per day — the UNIQUE constraint prevents two
     * petugas from locking the same vendor simultaneously. The constraint
     * is on (supplier_id, lock_date) not (supplier_id) alone so last
     * week's lock does not block this week's counting.
     */
    public function up(): void
    {
        Schema::create('supplier_lock', function (Blueprint $table) {
            $table->id();

            $table->foreignId('supplier_id')
                ->constrained('supplier')
                ->cascadeOnDelete();

            $table->date('lock_date')
                ->comment('The cycle date this lock covers (today for a normal lock)');

            $table->string('status', 16)
                ->comment('counting | submitted');

            // nullOnDelete: the person may be removed later, but the lock
            // record must survive so the audit trail is intact.
            $table->foreignId('locked_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->comment('User who initiated the lock');

            $table->timestamps();

            // One active lock per supplier per day. A second POST for the
            // same supplier on the same day is rejected at the DB level,
            // not just by application code.
            $table->unique(['supplier_id', 'lock_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('supplier_lock');
    }
};
