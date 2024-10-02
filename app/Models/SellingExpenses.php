<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SellingExpenses extends Model
{
    use HasFactory;

    protected $table = 'selling_expenses';

    protected $fillable = [
        'name',
        'amount',
        'description',
    ];

    protected $date = [
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'created_at' => 'datetime:d-m-Y H:i:s',
        'updated_at' => 'datetime:d-m-Y H:i:s',
    ];
}
