<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Payment extends Model
{
    use SoftDeletes;
    use \App\Traits\BelongsToEtablissement;

    use HasFactory;

    protected $fillable = [
        'invoice_id', 'patient_id', 'amount', 'payment_date', 'payment_method', 
        'transaction_reference', 'status', 'notes'
    ];

    protected $casts = [
        'payment_date' => 'datetime',
    ];

    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }
}
