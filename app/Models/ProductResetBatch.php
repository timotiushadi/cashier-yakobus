<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * One run of the weekly stock reset (issue #86).
 *
 * Exists so a batch is a single identifiable event: who ran it, when, and
 * against which return cycle the carry-over quantities were read.
 */
class ProductResetBatch extends Model
{
    use HasFactory;

    protected $table = 'product_reset_batch';

    protected $fillable = [
        'year',
        'source_return_date',
        'triggered_by',
        'product_count',
    ];

    protected $casts = [
        'source_return_date' => 'date',
    ];

    /**
     * Get all of the lines for the batch
     */
    public function line(): HasMany
    {
        return $this->hasMany(ProductResetLine::class, 'batch_id', 'id');
    }

    /**
     * Get the user that triggered the batch
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'triggered_by', 'id');
    }
}
