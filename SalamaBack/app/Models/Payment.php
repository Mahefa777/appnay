<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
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
