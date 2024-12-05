<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FutureProduct extends Model
{
    use HasFactory;

    protected $table = 'future_product';

    protected $fillable = [
        'supplier_id',
        'category_id',
        'name',
        'barcode_quota',
        'selling_price',
        'initial_quantity',
        'stock_quantity',
        'barcode',
        'return_price',
    ];

    protected $date = [
        'created_at',
        'updated_at'
    ];

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(FutureSupplier::class, 'supplier_id');
    }
}
