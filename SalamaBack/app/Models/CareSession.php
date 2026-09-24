<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\BelongsToEtablissement;

class CareSession extends Model
{
    use HasFactory, SoftDeletes, BelongsToEtablissement;

    protected $table = 'care_sessions';

    protected $fillable = [
        'session_number',
        'etablissement_id',
        'patient_id',
        'opened_by',
        'status',
        'opened_at',
        'ready_to_bill_at',
        'closed_at',
        'cancelled_at',
        'notes',
        'metadata',
    ];

    protected $casts = [
        'opened_at' => 'datetime',
        'ready_to_bill_at' => 'datetime',
        'closed_at' => 'datetime',
        'cancelled_at' => 'datetime',
        'metadata' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    public function openedBy(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'opened_by');
    }

    public function billingItems(): HasMany
    {
        return $this->hasMany(BillingItem::class, 'session_id');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class, 'session_id');
    }

    public function consultations(): HasMany
    {
        return $this->hasMany(Consultation::class, 'session_id');
    }

    public function analysesRegistre(): HasMany
    {
        return $this->hasMany(AnalyseRegistre::class, 'session_id');
    }

    public function traitementsPatients(): HasMany
    {
        return $this->hasMany(TraitementPatient::class, 'session_id');
    }

    public function scopeOpen($query)
    {
        return $query->where('status', 'open');
    }

    public function scopeReadyToBill($query)
    {
        return $query->where('status', 'ready_to_bill');
    }

    public function scopeClosed($query)
    {
        return $query->where('status', 'closed');
    }
}
