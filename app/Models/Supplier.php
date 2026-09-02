<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Supplier extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $table = 'supplier';

    protected $fillable = [
        'year',
        'no',
        'name',
        'contact',
        'address',
        'charity_rate',
        'bca_account_number',
        'bca_account_name',
        'is_special',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    protected $date = [
        'created_at',
        'updated_at'
    ];


    public function isSpecial($id)
    {
        return Supplier::where('id', $id)->pluck('is_special');
    }

    // Relationship
    /**
     * Get all of the in_supplier_product_transaction for the Supplier
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function in_supplier_product_transaction(): HasMany
    {
        return $this->hasMany(InSupplierProductTransaction::class, 'supplier_id', 'id');
    }

    /**
     * Get all of the out_supplier_product_transaction for the Supplier
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function out_supplier_product_transaction(): HasMany
    {
        return $this->hasMany(OutSupplierProductTransaction::class, 'supplier_id', 'id');
    }

    /**
     * Get all of the product for the Supplier
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function product(): HasMany
    {
        return $this->hasMany(Product::class, 'supplier_id', 'id');
    }
}
