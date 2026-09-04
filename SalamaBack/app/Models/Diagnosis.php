<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Diagnosis extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    protected $fillable = [
        'patient_id',
        'doctor_id',
        'consultation_id',
        'diagnosis_code',
        'diagnosis_name',
        'description',
        'severity',
        'status',
        'diagnosis_date',
        'treatment_plan',
        'notes'
    ];

    protected $casts = [
        'diagnosis_date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }

    public function consultation(): BelongsTo
    {
        return $this->belongsTo(Consultation::class);
    }
}

