<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $table = 'product';

    protected $fillable = [
        'year',
        'product_no',
        'supplier_id',
        'category_id',
        'name',
        'barcode_quota',
        'selling_price',
        'next_selling_price',
        'initial_quantity',
        'stock_quantity',
        'barcode',
        'return_price',
        'is_selling',
        'pending_activation',
    ];

    protected $date = [
        'created_at',
        'updated_at'
    ];



    /**
     * Get the product_category that owns the Product
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function product_category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'category_id', 'id');
    }

    /**
     * Get all of the in_supplier_product_transaction for the Product
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function in_supplier_product_transaction(): HasMany
    {
        return $this->hasMany(InSupplierProductTransaction::class, 'product_id', 'id');
    }

    /**
     * Get all of the out_supplier_product_transaction for the Product
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function out_supplier_product_transaction(): HasMany
    {
        return $this->hasMany(OutSupplierProductTransaction::class, 'product_id', 'id');
    }

    /**
     * Get the supplier that owns the Product
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class, 'supplier_id')->withTrashed();
    }

    /**
     * The session_transaction that belong to the Product
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsToMany
     */
    public function selling_transaction(): BelongsToMany
    {
        return $this->belongsToMany(SellingTransaction::class);
    }

    /**
     * Get all of the product_selling_transaction for the Product
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function product_selling_transaction(): HasMany
    {
        return $this->hasMany(ProductSellingTransaction::class, 'product_id');
    }

    // function to set is_selling true or false with default is true
    public function setIsSelling($value)
    {
        $this->is_selling = $value;
    }
}
