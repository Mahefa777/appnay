<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WaitingQueue;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class WaitingQueueController extends Controller
{
    /**
     * Obtenir la file d'attente du jour.
     */
    public function index(Request $request): JsonResponse
    {
        $today = Carbon::today()->toDateString();
        $query = WaitingQueue::with(['patient', 'department'])
            ->where('date_queue', $today);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('department_id')) {
            $query->where('department_id', $request->department_id);
        }

        $queues = $query->orderByRaw("FIELD(priority, 'urgence', 'normal')")
                        ->orderBy('created_at', 'asc')
                        ->get();

        return response()->json([
            'success' => true,
            'data' => $queues
        ]);
    }

    /**
     * Ajouter un patient à la file d'attente
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'patient_id' => 'nullable|required_without:visitor_name|exists:patients,id',
            'visitor_name' => 'nullable|required_without:patient_id|string|max:255',
            'department_id' => 'nullable|exists:departments,id',
            'priority' => 'nullable|in:normal,urgence',
            'notes' => 'nullable|string'
        ]);

        $today = Carbon::today()->toDateString();

        if ($request->patient_id) {
            // Vérifier si le patient est déjà dans la file d'attente aujourd'hui (et non annulé/terminé)
            $existing = WaitingQueue::where('patient_id', $request->patient_id)
                ->where('date_queue', $today)
                ->whereIn('status', ['en_attente', 'en_consultation'])
                ->first();

            if ($existing) {
                return response()->json([
                    'success' => false,
                    'message' => 'Le patient est déjà dans la file d\'attente.'
                ], 400);
            }
        }

        // Générer le numéro de ticket (ex: A-001, A-002 ou simplement 1, 2, 3)
        // On compte le nombre de tickets créés aujourd'hui pour cet établissement
        $countToday = WaitingQueue::where('date_queue', $today)->count();
        $nextNumber = $countToday + 1;
        
        $ticketNumber = 'T-' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);

        $queue = WaitingQueue::create([
            'patient_id' => $request->patient_id,
            'visitor_name' => $request->visitor_name,
            'department_id' => $request->department_id,
            'ticket_number' => $ticketNumber,
            'priority' => $request->priority ?? 'normal',
            'status' => 'en_attente',
            'notes' => $request->notes,
            'date_queue' => $today
        ]);

        $queue->load('patient', 'department');

        return response()->json([
            'success' => true,
            'message' => 'Personne ajoutée à la file d\'attente.',
            'data' => $queue
        ], 201);
    }

    /**
     * Changer le statut dans la file d'attente
     */
    public function updateStatus(Request $request, $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:en_attente,en_consultation,termine,annule'
        ]);

        $queue = WaitingQueue::findOrFail($id);
        $queue->status = $request->status;
        $queue->save();

        return response()->json([
            'success' => true,
            'message' => 'Statut mis à jour.',
            'data' => $queue
        ]);
    }
    
    /**
     * Supprimer de la file d'attente
     */
    public function destroy($id): JsonResponse
    {
        $queue = WaitingQueue::findOrFail($id);
        $queue->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Retiré de la file d\'attente.'
        ]);
    }
}
