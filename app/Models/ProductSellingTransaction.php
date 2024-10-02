<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ProductSellingTransaction extends Model
{
    use HasFactory;

    protected $table = 'product_selling_transaction';

    protected $fillable = [
        'product_id',
        'selling_transaction_id',
        'quantity',
        'price',
    ];

    protected $date = [
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'created_at' => 'datetime:d-m-Y H:i:s',
        'updated_at' => 'datetime:d-m-Y H:i:s',
    ];

    /**
     * Get the product that owns the ProductSellingTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }

    /**
     * Get the selling_transaction that owns the ProductSellingTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function selling_transaction(): BelongsTo
    {
        return $this->belongsTo(SellingTransaction::class, 'selling_transaction_id');
    }
}
