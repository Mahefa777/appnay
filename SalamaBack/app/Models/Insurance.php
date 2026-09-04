<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Insurance extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;

    protected $fillable = [
        'name', 'contact_email', 'contact_phone', 'address', 'coverage_percentage', 'is_active'
    ];

    public function patients()
    {
        return $this->belongsToMany(Patient::class, 'patient_insurances')
            ->withPivot('policy_number', 'valid_from', 'valid_until', 'is_primary')
            ->withTimestamps();
    }
}
