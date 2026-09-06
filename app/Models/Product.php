<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Cache;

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
        'is_carry_over',
        'pending_activation',
    ];

    protected $casts = [
        // Without this the flag arrives at the frontend as 0/1 and a checkbox
        // bound to it reads 0 as a value, not as false.
        'is_carry_over' => 'boolean',
    ];

    protected $date = [
        'created_at',
        'updated_at',
    ];

    /**
     * Get the product_category that owns the Product
     */
    public function product_category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'category_id', 'id');
    }

    /**
     * Get all of the in_supplier_product_transaction for the Product
     */
    public function in_supplier_product_transaction(): HasMany
    {
        return $this->hasMany(InSupplierProductTransaction::class, 'product_id', 'id');
    }

    /**
     * Get all of the out_supplier_product_transaction for the Product
     */
    public function out_supplier_product_transaction(): HasMany
    {
        return $this->hasMany(OutSupplierProductTransaction::class, 'product_id', 'id');
    }

    /**
     * Get the supplier that owns the Product
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class, 'supplier_id')->withTrashed();
    }

    /**
     * The session_transaction that belong to the Product
     */
    public function selling_transaction(): BelongsToMany
    {
        return $this->belongsToMany(SellingTransaction::class);
    }

    /**
     * Get all of the product_selling_transaction for the Product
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

    /**
     * ProductController::apiGetItem caches this row (id, is_selling,
     * stock_quantity, etc.) for 10 minutes keyed by barcode, for the
     * barcode-scan lookup on the selling screen. Any single-record save
     * here - is_selling/stock/price changes from stock-in, revert, the
     * per-product edit forms - must invalidate that entry immediately,
     * otherwise a barcode cached just before the change (e.g. scanned right
     * before this morning's stock-in) can keep failing to scan for up to
     * 10 minutes after the DB is already correct.
     *
     * Bulk query-builder updates (Product::where(...)->update(...)) don't
     * fire this - those callers must forget the affected barcodes
     * themselves (see ProductController::sell_all, activateNewPeriod).
     */
    protected static function booted()
    {
        static::saved(function (Product $product) {
            if ($product->barcode) {
                Cache::forget("product_{$product->barcode}");
            }
        });
    }
}
