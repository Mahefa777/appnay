<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Inventory extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    protected $table = 'inventory';

    protected $fillable = [
        'item_name',
        'category',
        'description',
        'quantity',
        'min_threshold',
        'max_threshold',
        'unit',
        'unit_price',
        'supplier',
        'sku',
        'last_restocked',
        'status'
    ];

    protected $casts = [
        'quantity' => 'integer',
        'min_threshold' => 'integer',
        'max_threshold' => 'integer',
        'unit_price' => 'decimal:2',
        'last_restocked' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    public function isLowStock()
    {
        return $this->quantity <= $this->min_threshold;
    }

    public function isOutOfStock()
    {
        return $this->quantity === 0;
    }
}

