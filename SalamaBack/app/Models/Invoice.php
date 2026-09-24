<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\BelongsToEtablissement;

class Invoice extends Model
{
    use SoftDeletes, BelongsToEtablissement;

    protected $fillable = [
        'invoice_number',
        'etablissement_id',
        'patient_id',
        'session_id',
        'consultation_id',
        'invoice_date',
        'due_date',
        'issued_at',
        'issued_by',
        'subtotal',
        'discount_amount',
        'total_amount',
        'paid_amount',
        'status',
        'legacy',
        'items',
        'notes',
    ];

    protected $casts = [
        'invoice_date' => 'date',
        'due_date' => 'date',
        'issued_at' => 'datetime',
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'legacy' => 'boolean',
        'items' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function careSession(): BelongsTo
    {
        return $this->belongsTo(CareSession::class, 'session_id');
    }

    public function consultation(): BelongsTo
    {
        return $this->belongsTo(Consultation::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function invoiceItems(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function issuedByPersonnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'issued_by');
    }
}
