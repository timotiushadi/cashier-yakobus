<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FutureSupplier extends Model
{
    use HasFactory;

    protected $table = 'future_supplier';

    protected $fillable = [
        'no',
        'year',
        'name',
        'contact',
        'address',
        'charity_rate',
        'bca_account_number',
        'bca_account_name',
    ];

    protected $date = [
        'created_at',
        'updated_at'
    ];

    public function product(): HasMany
    {
        return $this->hasMany(FutureProduct::class, 'supplier_id', 'id');
    }
}
