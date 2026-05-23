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

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'doctor_id' => 'nullable|exists:doctors,id',
            'title' => 'required|string|max:255',
            'document_type' => 'required|in:xray,mri,lab_result,prescription,other',
            'file' => 'required|file|max:10240', // Max 10MB
            'notes' => 'nullable|string',
        ]);

        if ($request->hasFile('file')) {
            $path = $request->file('file')->store('medical_documents', 'public');
            
            $document = MedicalDocument::create([
                'patient_id' => $validated['patient_id'],
                'consultation_id' => $validated['consultation_id'] ?? null,
                'doctor_id' => $validated['doctor_id'] ?? null,
                'title' => $validated['title'],
                'document_type' => $validated['document_type'],
                'file_path' => $path,
                'notes' => $validated['notes'] ?? null,
            ]);

            return response()->json($document, 201);
        }

        return response()->json(['error' => 'Fichier non trouvé.'], 400);
    }

    public function show(MedicalDocument $medicalDocument)
    {
        return response()->json($medicalDocument->load('patient', 'doctor', 'consultation'));
    }

    public function destroy(MedicalDocument $medicalDocument)
    {
        // Supprimer le fichier physiquement
        if (Storage::disk('public')->exists($medicalDocument->file_path)) {
            Storage::disk('public')->delete($medicalDocument->file_path);
        }
        
        $medicalDocument->delete();
        return response()->json(null, 204);
    }
}