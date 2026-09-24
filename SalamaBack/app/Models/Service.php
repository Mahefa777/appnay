<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\BelongsToEtablissement;

class Service extends Model
{
    use SoftDeletes, BelongsToEtablissement;

    protected $fillable = [
        'code',
        'etablissement_id',
        'name',
        'description',
        'price',
        'category',
        'duration_minutes',
        'is_active',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'duration_minutes' => 'integer',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function billingItems(): HasMany
    {
        return $this->hasMany(BillingItem::class, 'service_id');
    }
}
