<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\BelongsToEtablissement;

class Payment extends Model
{
    use SoftDeletes, BelongsToEtablissement, HasFactory;

    protected $fillable = [
        'etablissement_id',
        'invoice_id',
        'patient_id',
        'amount',
        'payment_date',
        'payment_method',
        'transaction_reference',
        'status',
        'notes',
        'created_by',
        'cancelled_by',
        'cancelled_at',
        'cancellation_reason',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'payment_date' => 'datetime',
        'cancelled_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function createdByPersonnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'created_by');
    }

    public function cancelledByPersonnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'cancelled_by');
    }
}
