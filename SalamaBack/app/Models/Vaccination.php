<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Vaccination extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    protected $fillable = [
        'patient_id',
        'doctor_id',
        'vaccine_name',
        'vaccine_type',
        'vaccination_date',
        'next_dose_date',
        'dose_number',
        'total_doses',
        'batch_number',
        'notes',
        'status'
    ];

    protected $casts = [
        'vaccination_date' => 'date',
        'next_dose_date' => 'date',
        'dose_number' => 'integer',
        'total_doses' => 'integer',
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
}

