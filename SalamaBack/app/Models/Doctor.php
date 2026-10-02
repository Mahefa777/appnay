<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Doctor extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;
    use \App\Traits\NormalizesNames;

    /** Le champ `name` contient le nom complet du médecin : chaque mot en capitale. */
    protected $nameFields = ['name' => 'title'];


    protected $fillable = [
        'name',
        'email',
        'phone',
        'specialty',
        'license_number',
        'availability',
        'consultation_fee',
        'address',
        'gender',
    ];

    protected $casts = [
        'availability' => 'array',
        'consultation_fee' => 'decimal:2',
    ];

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function consultations(): HasMany
    {
        return $this->hasMany(Consultation::class);
    }

    public function prescriptions(): HasMany
    {
        return $this->hasMany(Prescription::class);
    }

    public function diagnoses(): HasMany
    {
        return $this->hasMany(Diagnosis::class);
    }

    public function laboratoryTests(): HasMany
    {
        return $this->hasMany(LaboratoryTest::class);
    }

    public function vaccinations(): HasMany
    {
        return $this->hasMany(Vaccination::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }
}


