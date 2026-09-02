<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Per-vendor counting lock (issue #87).
 *
 * Replaces the client-side useState({}) that was invisible to other
 * sessions. A DB row means Cashier 2's scan reaches the server, which
 * can reject it with a clear message rather than silently decrementing
 * stock that is mid-count.
 */
class SupplierLock extends Model
{
    use HasFactory;

    protected $table = 'supplier_lock';

    /** Petugas is counting; sales for this vendor are blocked. */
    public const STATUS_COUNTING = 'counting';

    /**
     * Return row saved; goods have left the display case.
     * Block is permanent until the next deposit clears it.
     */
    public const STATUS_SUBMITTED = 'submitted';

    protected $fillable = [
        'supplier_id',
        'lock_date',
        'status',
        'locked_by',
    ];

    protected $casts = [
        'lock_date' => 'date',
    ];

    /**
     * Get the supplier that owns the lock
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class, 'supplier_id', 'id')->withTrashed();
    }

    /**
     * Get the user who initiated the lock
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'locked_by', 'id');
    }

    /**
     * The active lock for a supplier on a given date (or today).
     *
     * "Active" means counting or submitted - both block sales. A submitted
     * lock from last week does NOT block this week: the UNIQUE constraint
     * is on (supplier_id, lock_date), so a new counting row can be inserted
     * for today even if last week's submitted row still exists.
     */
    public static function findActive(int $supplierId, ?string $date = null): ?self
    {
        return self::where('supplier_id', $supplierId)
            ->whereDate('lock_date', $date ?? today())
            ->first();
    }
}
