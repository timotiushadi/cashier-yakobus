<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * What one reset did to one product (issue #86).
 *
 * `rule` records WHY the new value is what it is, not just what it is - a
 * carry-over product that fell back to zero for want of a hand count reads
 * identically to a normal vendor product otherwise.
 */
class ProductResetLine extends Model
{
    use HasFactory;

    protected $table = 'product_reset_line';

    /** Vendor product: the vendor takes it home, stock goes to 0. */
    public const RULE_RESET_ZERO = 'reset_zero';

    /** Carry-over product: stock keeps the hand-counted remainder. */
    public const RULE_CARRY_OVER = 'carry_over';

    /**
     * Carry-over product with no return row this cycle - the vendor never
     * came, so there is no hand count to keep. Falls back to zero, but is
     * recorded separately: a carry-over product hitting zero is the one
     * outcome worth being able to find later.
     */
    public const RULE_CARRY_OVER_NO_COUNT = 'carry_over_no_count';

    /** Vendor product manual reset when no return transaction was recorded (issue #116). */
    public const RULE_MANUAL_RESET_ZERO = 'manual_reset_zero';

    /** Carry-over product manual reset retaining system stock or manual count (issue #116). */
    public const RULE_MANUAL_CARRY_OVER = 'manual_carry_over';

    protected $fillable = [
        'batch_id',
        'product_id',
        'product_name',
        'rule',
        'stock_before',
        'stock_after',
        'initial_before',
        'initial_after',
    ];

    /**
     * Get the batch that owns the line
     */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(ProductResetBatch::class, 'batch_id', 'id');
    }

    /**
     * Get the product the line describes
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id', 'id')->withTrashed();
    }
}
