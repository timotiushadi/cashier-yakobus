<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OutSupplierProductTransaction extends Model
{
    use HasFactory;

    protected $table = 'out_supplier_product_transaction';

    protected $fillable = [
        'return_date',
        'supplier_id',
        'product_id',
        'deposited_quantity',
        'selling_price',
        'sold_quantity',
        'real_quantity',
        'differences_quantity',
        'recorded_gross',
        'real_gross',
        'vendor_payable',
        'variance_amount',
        'declaration',
    ];

    protected $date = [
        'created_at',
        'updated_at',
    ];

    /**
     * Get the product that owns the InSupplierProductTransaction
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id', 'id')->withTrashed();
    }

    /**
     * Get the supplier that owns the InSupplierProductTransaction
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class, 'supplier_id', 'id')->withTrashed();
    }
}
