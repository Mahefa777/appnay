<?php

namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\Pivot;

class PatientInsurance extends Pivot
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;

    protected $table = 'patient_insurances';

    protected $fillable = [
        'patient_id', 'insurance_id', 'policy_number', 'valid_from', 'valid_until', 'is_primary'
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function insurance()
    {
        return $this->belongsTo(Insurance::class);
    }
}
