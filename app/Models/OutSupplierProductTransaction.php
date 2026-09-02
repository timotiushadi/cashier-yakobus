<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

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
        'sold_bruto',
        'real_bruto',
        'differences_bruto',
        'declaration'
    ];

    protected $date = [
        'created_at',
        'updated_at'
    ];



    /**
     * Get the product that owns the InSupplierProductTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id', 'id')->withTrashed();
    }

    /**
     * Get the supplier that owns the InSupplierProductTransaction
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class, 'supplier_id', 'id')->withTrashed();
    }
}
