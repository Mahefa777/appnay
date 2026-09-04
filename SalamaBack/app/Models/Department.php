<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Department extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;

    protected $fillable = [
        'name', 'description', 'head_doctor_id', 'is_active'
    ];

    public function doctors()
    {
        return $this->hasMany(Doctor::class);
    }

    public function admissions()
    {
        return $this->hasMany(Admission::class);
    }
}
