<?php

$migrationsPath = __DIR__ . '/database/migrations/';
$modelsPath = __DIR__ . '/app/Models/';
$controllersPath = __DIR__ . '/app/Http/Controllers/';

// 1. Update Migrations
$migrations = [
    '2026_05_01_095502_create_departments_table.php' => <<<PHP
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint \$table) {
            \$table->id();
            \$table->string('name');
            \$table->text('description')->nullable();
            \$table->unsignedBigInteger('head_doctor_id')->nullable();
            \$table->boolean('is_active')->default(true);
            \$table->timestamps();

            // Note: head_doctor_id is a foreign key to doctors, but since doctors is already created,
            // we will need a separate migration or just add it if doctors exist.
            // \$table->foreign('head_doctor_id')->references('id')->on('doctors')->nullOnDelete();
        });

        // Add department_id to doctors table
        Schema::table('doctors', function (Blueprint \$table) {
            \$table->unsignedBigInteger('department_id')->nullable()->after('specialty');
            // \$table->foreign('department_id')->references('id')->on('departments')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('doctors', function (Blueprint \$table) {
            // \$table->dropForeign(['department_id']);
            \$table->dropColumn('department_id');
        });
        Schema::dropIfExists('departments');
    }
};
PHP,

    '2026_05_01_095503_create_insurances_table.php' => <<<PHP
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('insurances', function (Blueprint \$table) {
            \$table->id();
            \$table->string('name');
            \$table->string('contact_email')->nullable();
            \$table->string('contact_phone', 20)->nullable();
            \$table->text('address')->nullable();
            \$table->decimal('coverage_percentage', 5, 2)->default(0);
            \$table->boolean('is_active')->default(true);
            \$table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('insurances');
    }
};
PHP,

    '2026_05_01_095504_create_patient_insurances_table.php' => <<<PHP
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('patient_insurances', function (Blueprint \$table) {
            \$table->id();
            \$table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            \$table->foreignId('insurance_id')->constrained('insurances')->cascadeOnDelete();
            \$table->string('policy_number');
            \$table->date('valid_from')->nullable();
            \$table->date('valid_until')->nullable();
            \$table->boolean('is_primary')->default(true);
            \$table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('patient_insurances');
    }
};
PHP,

    '2026_05_01_095505_create_payments_table.php' => <<<PHP
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint \$table) {
            \$table->id();
            \$table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            \$table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            \$table->decimal('amount', 10, 2);
            \$table->dateTime('payment_date');
            \$table->enum('payment_method', ['cash', 'credit_card', 'bank_transfer', 'insurance', 'mobile_money']);
            \$table->string('transaction_reference')->nullable();
            \$table->enum('status', ['pending', 'completed', 'failed', 'refunded'])->default('completed');
            \$table->text('notes')->nullable();
            \$table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
PHP,

    '2026_05_01_095506_create_medical_documents_table.php' => <<<PHP
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medical_documents', function (Blueprint \$table) {
            \$table->id();
            \$table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            \$table->unsignedBigInteger('consultation_id')->nullable();
            \$table->unsignedBigInteger('doctor_id')->nullable();
            \$table->string('title');
            \$table->enum('document_type', ['xray', 'mri', 'lab_result', 'prescription', 'other']);
            \$table->string('file_path');
            \$table->text('notes')->nullable();
            \$table->timestamp('uploaded_at')->useCurrent();
            \$table->timestamps();

            // Foreign keys
            // \$table->foreign('consultation_id')->references('id')->on('consultations')->nullOnDelete();
            // \$table->foreign('doctor_id')->references('id')->on('doctors')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medical_documents');
    }
};
PHP,

    '2026_05_01_095507_create_admissions_table.php' => <<<PHP
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admissions', function (Blueprint \$table) {
            \$table->id();
            \$table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            \$table->foreignId('doctor_id')->constrained('doctors')->cascadeOnDelete();
            \$table->unsignedBigInteger('department_id')->nullable();
            \$table->dateTime('admission_date');
            \$table->dateTime('discharge_date')->nullable();
            \$table->string('room_number', 50)->nullable();
            \$table->string('bed_number', 50)->nullable();
            \$table->text('reason');
            \$table->enum('status', ['admitted', 'discharged', 'transferred'])->default('admitted');
            \$table->text('notes')->nullable();
            \$table->timestamps();

            // Foreign key
            // \$table->foreign('department_id')->references('id')->on('departments')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admissions');
    }
};
PHP,
];

foreach ($migrations as $file => $content) {
    file_put_contents($migrationsPath . $file, $content);
}

// 2. Update Models
$models = [
    'Department.php' => <<<PHP
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    use HasFactory;

    protected \$fillable = [
        'name', 'description', 'head_doctor_id', 'is_active'
    ];

    public function doctors()
    {
        return \$this->hasMany(Doctor::class);
    }

    public function admissions()
    {
        return \$this->hasMany(Admission::class);
    }
}
PHP,

    'Insurance.php' => <<<PHP
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Insurance extends Model
{
    use HasFactory;

    protected \$fillable = [
        'name', 'contact_email', 'contact_phone', 'address', 'coverage_percentage', 'is_active'
    ];

    public function patients()
    {
        return \$this->belongsToMany(Patient::class, 'patient_insurances')
            ->withPivot('policy_number', 'valid_from', 'valid_until', 'is_primary')
            ->withTimestamps();
    }
}
PHP,

    'PatientInsurance.php' => <<<PHP
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\Pivot;

class PatientInsurance extends Pivot
{
    use HasFactory;

    protected \$table = 'patient_insurances';

    protected \$fillable = [
        'patient_id', 'insurance_id', 'policy_number', 'valid_from', 'valid_until', 'is_primary'
    ];

    public function patient()
    {
        return \$this->belongsTo(Patient::class);
    }

    public function insurance()
    {
        return \$this->belongsTo(Insurance::class);
    }
}
PHP,

    'Payment.php' => <<<PHP
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected \$fillable = [
        'invoice_id', 'patient_id', 'amount', 'payment_date', 'payment_method', 
        'transaction_reference', 'status', 'notes'
    ];

    protected \$casts = [
        'payment_date' => 'datetime',
    ];

    public function invoice()
    {
        return \$this->belongsTo(Invoice::class);
    }

    public function patient()
    {
        return \$this->belongsTo(Patient::class);
    }
}
PHP,

    'MedicalDocument.php' => <<<PHP
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MedicalDocument extends Model
{
    use HasFactory;

    protected \$fillable = [
        'patient_id', 'consultation_id', 'doctor_id', 'title', 'document_type', 
        'file_path', 'notes', 'uploaded_at'
    ];

    protected \$casts = [
        'uploaded_at' => 'datetime',
    ];

    public function patient()
    {
        return \$this->belongsTo(Patient::class);
    }

    public function consultation()
    {
        return \$this->belongsTo(Consultation::class);
    }

    public function doctor()
    {
        return \$this->belongsTo(Doctor::class);
    }
}
PHP,

    'Admission.php' => <<<PHP
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Admission extends Model
{
    use HasFactory;

    protected \$fillable = [
        'patient_id', 'doctor_id', 'department_id', 'admission_date', 'discharge_date', 
        'room_number', 'bed_number', 'reason', 'status', 'notes'
    ];

    protected \$casts = [
        'admission_date' => 'datetime',
        'discharge_date' => 'datetime',
    ];

    public function patient()
    {
        return \$this->belongsTo(Patient::class);
    }

    public function doctor()
    {
        return \$this->belongsTo(Doctor::class);
    }

    public function department()
    {
        return \$this->belongsTo(Department::class);
    }
}
PHP,
];

foreach ($models as $file => $content) {
    file_put_contents($modelsPath . $file, $content);
}

echo "Files updated successfully.\n";

// Update api.php routes
$apiRoutesPath = __DIR__ . '/routes/api.php';
$apiContent = file_get_contents($apiRoutesPath);

$routesToAdd = <<<PHP

// ---- Routes pour les nouvelles fonctionnalités (Centre Médical Complet) ----
Route::apiResource('departments', App\Http\Controllers\DepartmentController::class);
Route::apiResource('insurances', App\Http\Controllers\InsuranceController::class);
Route::apiResource('payments', App\Http\Controllers\PaymentController::class);
Route::apiResource('medical-documents', App\Http\Controllers\MedicalDocumentController::class);
Route::apiResource('admissions', App\Http\Controllers\AdmissionController::class);
PHP;

if (strpos($apiContent, 'DepartmentController::class') === false) {
    file_put_contents($apiRoutesPath, $routesToAdd, FILE_APPEND);
    echo "Routes added to api.php\n";
}

