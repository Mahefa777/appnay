<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LaboratoryTest extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    protected $fillable = [
        'patient_id',
        'doctor_id',
        'consultation_id',
        'test_name',
        'description',
        'test_date',
        'result_date',
        'status',
        'results',
        'notes'
    ];

    protected $casts = [
        'test_date' => 'datetime',
        'result_date' => 'datetime',
        'results' => 'array',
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

