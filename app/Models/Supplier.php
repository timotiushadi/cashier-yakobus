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
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Maximum vendor number allowed for a given year (150 starting from 2027, 100 before).
     */
    public static function maxNoForYear(int $year): int
    {
        return $year >= 2027 ? 150 : 100;
    }

    protected $date = [
        'created_at',
        'updated_at'
    ];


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
