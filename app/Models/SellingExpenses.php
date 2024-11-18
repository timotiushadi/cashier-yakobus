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
}
