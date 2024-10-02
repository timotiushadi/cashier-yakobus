<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class SellingTransaction extends Model
{
    use HasFactory;

    protected $table = 'selling_transaction';

    protected $fillable = [
        'created_by',
        'session_id',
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
     * Get the user that owns the SellingTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the selling_payment associated with the SellingTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasOne
     */
    public function selling_payment(): HasOne
    {
        return $this->hasOne(SellingPayment::class, 'selling_transaction_id', 'id');
    }

    /**
     * Get all of the product_selling_transaction for the SellingTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function product_selling_transaction(): HasMany
    {
        return $this->hasMany(ProductSellingTransaction::class, 'selling_transaction_id', 'id');
    }

    /**
     * Get the selling_session that owns the SellingTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function selling_session(): BelongsTo
    {
        return $this->belongsTo(SellingSession::class, 'session_id');
    }

    /**
     * The product that belong to the SellingTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsToMany
     */
    public function product(): BelongsToMany
    {
        return $this->belongsToMany(Product::class);
    }
}
