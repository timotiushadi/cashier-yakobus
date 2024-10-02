<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class SellingSession extends Model
{
    use HasFactory;

    protected $table = 'selling_session';

    protected $fillable = [
        'name',
    ];

    protected $date = [
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'created_at' => 'datetime:d-m-Y H:i:s',
        'updated_at' => 'datetime:d-m-Y H:i:s',
    ];

    /**
     * Get all of the selling_transaction for the SellingSession
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function selling_transaction(): HasMany
    {
        return $this->hasMany(SellingTransaction::class, 'session_id', 'id');
    }
}
