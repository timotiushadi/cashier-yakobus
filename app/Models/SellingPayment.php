<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class SellingPayment extends Model
{
    use HasFactory;

    protected $table = 'selling_payment';

    protected $fillable = [
        'selling_transaction_id',
        'amount',
        'payment_method',
        'amount_received',
        'refund',
    ];

    protected $date = [
        'payment_date',
        'created_at',
        'updated_at',
    ];

    protected $casts = [
        'payment_date' => 'datetime:d-m-Y H:i:s',
        'created_at' => 'datetime:d-m-Y H:i:s',
        'updated_at' => 'datetime:d-m-Y H:i:s',
    ];

    /**
     * Get the selling_transaction that owns the SellingPayment
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function selling_transaction(): BelongsTo
    {
        return $this->belongsTo(SellingTransaction::class, 'selling_transaction_id');
    }
}
