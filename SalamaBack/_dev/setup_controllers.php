<?php

$controllersPath = __DIR__ . '/app/Http/Controllers/';

$controllers = [
    'DepartmentController.php' => <<<PHP
<?php

namespace App\Http\Controllers;

use App\Models\Department;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index()
    {
        return response()->json(Department::with('doctors')->get());
    }

    public function store(Request \$request)
    {
        \$validated = \$request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'head_doctor_id' => 'nullable|exists:doctors,id',
            'is_active' => 'boolean',
        ]);

        \$department = Department::create(\$validated);
        return response()->json(\$department, 201);
    }

    public function show(Department \$department)
    {
        return response()->json(\$department->load('doctors', 'admissions'));
    }

    public function update(Request \$request, Department \$department)
    {
        \$validated = \$request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'head_doctor_id' => 'nullable|exists:doctors,id',
            'is_active' => 'boolean',
        ]);

        \$department->update(\$validated);
        return response()->json(\$department);
    }

    public function destroy(Department \$department)
    {
        \$department->delete();
        return response()->json(null, 204);
    }
}
PHP,

    'InsuranceController.php' => <<<PHP
<?php

namespace App\Http\Controllers;

use App\Models\Insurance;
use Illuminate\Http\Request;

class InsuranceController extends Controller
{
    public function index()
    {
        return response()->json(Insurance::all());
    }

    public function store(Request \$request)
    {
        \$validated = \$request->validate([
            'name' => 'required|string|max:255',
            'contact_email' => 'nullable|email',
            'contact_phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'coverage_percentage' => 'required|numeric|min:0|max:100',
            'is_active' => 'boolean',
        ]);

        \$insurance = Insurance::create(\$validated);
        return response()->json(\$insurance, 201);
    }

    public function show(Insurance \$insurance)
    {
        return response()->json(\$insurance->load('patients'));
    }

    public function update(Request \$request, Insurance \$insurance)
    {
        \$validated = \$request->validate([
            'name' => 'sometimes|required|string|max:255',
            'contact_email' => 'nullable|email',
            'contact_phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'coverage_percentage' => 'sometimes|required|numeric|min:0|max:100',
            'is_active' => 'boolean',
        ]);

        \$insurance->update(\$validated);
        return response()->json(\$insurance);
    }

    public function destroy(Insurance \$insurance)
    {
        \$insurance->delete();
        return response()->json(null, 204);
    }
}
PHP,

    'PaymentController.php' => <<<PHP
<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index()
    {
        return response()->json(Payment::with(['invoice', 'patient'])->get());
    }

    public function store(Request \$request)
    {
        \$validated = \$request->validate([
            'invoice_id' => 'required|exists:invoices,id',
            'patient_id' => 'required|exists:patients,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_date' => 'required|date',
            'payment_method' => 'required|in:cash,credit_card,bank_transfer,insurance,mobile_money',
            'transaction_reference' => 'nullable|string|max:255',
            'status' => 'in:pending,completed,failed,refunded',
            'notes' => 'nullable|string',
        ]);

        DB::beginTransaction();
        try {
            \$payment = Payment::create(\$validated);

            if (\$payment->status === 'completed') {
                \$invoice = Invoice::findOrFail(\$payment->invoice_id);
                \$invoice->paid_amount += \$payment->amount;
                
                // Mettre à jour le statut de la facture si le montant total est atteint
                if (\$invoice->paid_amount >= \$invoice->total_amount) {
                    \$invoice->status = 'paid';
                } else {
                    \$invoice->status = 'sent'; // Partiellement payée
                }
                \$invoice->save();
            }

            DB::commit();
            return response()->json(\$payment->load('invoice'), 201);
        } catch (\Exception \$e) {
            DB::rollBack();
            return response()->json(['error' => 'Erreur lors du paiement: ' . \$e->getMessage()], 500);
        }
    }

    public function show(Payment \$payment)
    {
        return response()->json(\$payment->load('invoice', 'patient'));
    }

    public function destroy(Payment \$payment)
    {
        DB::beginTransaction();
        try {
            if (\$payment->status === 'completed') {
                \$invoice = Invoice::findOrFail(\$payment->invoice_id);
                \$invoice->paid_amount -= \$payment->amount;
                
                if (\$invoice->paid_amount <= 0) {
                    \$invoice->status = 'sent';
                } elseif (\$invoice->paid_amount < \$invoice->total_amount) {
                    \$invoice->status = 'sent';
                }
                \$invoice->save();
            }
            \$payment->delete();
            
            DB::commit();
            return response()->json(null, 204);
        } catch (\Exception \$e) {
            DB::rollBack();
            return response()->json(['error' => 'Erreur lors de la suppression du paiement.'], 500);
        }
    }
}
PHP,

    'MedicalDocumentController.php' => <<<PHP
<?php

namespace App\Http\Controllers;

use App\Models\MedicalDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MedicalDocumentController extends Controller
{
    public function index()
    {
        return response()->json(MedicalDocument::with(['patient', 'doctor'])->get());
    }

    public function store(Request \$request)
    {
        \$validated = \$request->validate([
            'patient_id' => 'required|exists:patients,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'doctor_id' => 'nullable|exists:doctors,id',
            'title' => 'required|string|max:255',
            'document_type' => 'required|in:xray,mri,lab_result,prescription,other',
            'file' => 'required|file|max:10240', // Max 10MB
            'notes' => 'nullable|string',
        ]);

        if (\$request->hasFile('file')) {
            \$path = \$request->file('file')->store('medical_documents', 'public');
            
            \$document = MedicalDocument::create([
                'patient_id' => \$validated['patient_id'],
                'consultation_id' => \$validated['consultation_id'] ?? null,
                'doctor_id' => \$validated['doctor_id'] ?? null,
                'title' => \$validated['title'],
                'document_type' => \$validated['document_type'],
                'file_path' => \$path,
                'notes' => \$validated['notes'] ?? null,
            ]);

            return response()->json(\$document, 201);
        }

        return response()->json(['error' => 'Fichier non trouvé.'], 400);
    }

    public function show(MedicalDocument \$medicalDocument)
    {
        return response()->json(\$medicalDocument->load('patient', 'doctor', 'consultation'));
    }

    public function destroy(MedicalDocument \$medicalDocument)
    {
        // Supprimer le fichier physiquement
        if (Storage::disk('public')->exists(\$medicalDocument->file_path)) {
            Storage::disk('public')->delete(\$medicalDocument->file_path);
        }
        
        \$medicalDocument->delete();
        return response()->json(null, 204);
    }
}
PHP,

    'AdmissionController.php' => <<<PHP
<?php

namespace App\Http\Controllers;

use App\Models\Admission;
use Illuminate\Http\Request;

class AdmissionController extends Controller
{
    public function index()
    {
        return response()->json(Admission::with(['patient', 'doctor', 'department'])->get());
    }

    public function store(Request \$request)
    {
        \$validated = \$request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:doctors,id',
            'department_id' => 'nullable|exists:departments,id',
            'admission_date' => 'required|date',
            'discharge_date' => 'nullable|date|after_or_equal:admission_date',
            'room_number' => 'nullable|string|max:50',
            'bed_number' => 'nullable|string|max:50',
            'reason' => 'required|string',
            'status' => 'in:admitted,discharged,transferred',
            'notes' => 'nullable|string',
        ]);

        \$admission = Admission::create(\$validated);
        return response()->json(\$admission, 201);
    }

    public function show(Admission \$admission)
    {
        return response()->json(\$admission->load('patient', 'doctor', 'department'));
    }

    public function update(Request \$request, Admission \$admission)
    {
        \$validated = \$request->validate([
            'discharge_date' => 'nullable|date|after_or_equal:admission_date',
            'room_number' => 'nullable|string|max:50',
            'bed_number' => 'nullable|string|max:50',
            'status' => 'sometimes|in:admitted,discharged,transferred',
            'notes' => 'nullable|string',
        ]);

        \$admission->update(\$validated);
        return response()->json(\$admission);
    }

    public function destroy(Admission \$admission)
    {
        \$admission->delete();
        return response()->json(null, 204);
    }
}
PHP,
];

foreach ($controllers as $file => $content) {
    file_put_contents($controllersPath . $file, $content);
}

echo "Controllers created and filled successfully.\n";

