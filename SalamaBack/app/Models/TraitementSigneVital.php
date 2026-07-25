<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TraitementSigneVital extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'traitement_signes_vitaux';

    protected $fillable = [
        'traitement_patient_id',
        'personnel_id',
        'ta',
        'temperature',
        'spo2',
        'fc',
        'glycemie',
        'measured_at'
    ];

    protected $casts = [
        'measured_at' => 'datetime',
    ];

    public function traitementPatient(): BelongsTo
    {
        return $this->belongsTo(TraitementPatient::class, 'traitement_patient_id');
    }

    public function personnel(): BelongsTo
    {
        return $this->belongsTo(Personnel::class, 'personnel_id');
    }
}
