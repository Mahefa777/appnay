<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use App\Traits\BelongsToEtablissement;

class BillingItem extends Model
{
    use HasFactory, SoftDeletes, BelongsToEtablissement;

    protected $table = 'billing_items';

    protected $fillable = [
        'etablissement_id',
        'session_id',
        'patient_id',
        'service_id',
        'source_type',
        'source_id',
        'source_event',
        'label',
        'quantity',
        'unit_price',
        'total_amount',
        'status',
        'is_free',
        'free_reason',
        'free_authorized_by',
        'created_by',
        'cancelled_by',
        'cancelled_at',
        'cancellation_reason',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'unit_price' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'is_free' => 'boolean',
        'cancelled_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function careSession(): BelongsTo
    {
        return $this->belongsTo(CareSession::class, 'session_id');
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class, 'service_id');
    }

    public function source(): MorphTo
    {
        return $this->morphTo();
    }

    public function invoiceItems(): HasMany
    {
        return $this->hasMany(InvoiceItem::class, 'billing_item_id');
    }

    public function createdByPersonnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'created_by');
    }

    public function cancelledByPersonnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'cancelled_by');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeInvoiced($query)
    {
        return $query->where('status', 'invoiced');
    }
}
