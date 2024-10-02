<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Permission extends Model
{
    use HasFactory;

    protected $table = 'permission';

    protected $fillable = [
        'title',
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
     * Get all of the permission_role for the Permission
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function permission_role(): HasMany
    {
        return $this->hasMany(PermissionRole::class, 'permission_id', 'id');
    }
}
