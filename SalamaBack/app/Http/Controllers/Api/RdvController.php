<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rdv;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class RdvController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Rdv::with(['patient', 'utilisateur']);

            // ── Isolation par établissement ──
            $personnel = auth()->user() ?? $request->user();
            if ($personnel && !empty($personnel->etablissement_id)) {
                $query->where('etablissement_id', $personnel->etablissement_id);
            }

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('motif', 'LIKE', "%{$search}%")
                      ->orWhere('notes', 'LIKE', "%{$search}%")
                      ->orWhereHas('patient', function ($pq) use ($search) {
                          $pq->where('nom', 'LIKE', "%{$search}%")
                             ->orWhere('prenom', 'LIKE', "%{$search}%");
                      });
                });
            }

            if ($request->filled('statut')) {
                $query->where('statut', $request->statut);
            }

            if ($request->filled('date_from')) {
                $query->whereDate('date_rdv', '>=', $request->date_from);
            }

            if ($request->filled('date_to')) {
                $query->whereDate('date_rdv', '<=', $request->date_to);
            }

            if ($request->filled('patient_id')) {
                $query->where('id_patient', $request->patient_id);
            }

            if ($request->filled('medecin_id')) {
                $query->where('id_utilisateur', $request->medecin_id);
            }

            $sortBy = in_array($request->get('sort_by'), ['date_rdv', 'heure_rdv', 'created_at', 'statut']) ? $request->get('sort_by') : 'date_rdv';
            $sortOrder = $request->get('sort_order', 'desc') === 'asc' ? 'asc' : 'desc';
            $query->orderBy($sortBy, $sortOrder);

            $perPage = min((int) $request->get('per_page', 20), 100);
            $data = $query->paginate($perPage);

            return response()->json(['success' => true, 'data' => $data]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate(Rdv::validationRules());
            $validated['statut'] = $validated['statut'] ?? 'planifié';

            $rdv = Rdv::create($validated);
            $rdv->load(['patient', 'utilisateur']);

            return response()->json([
                'success' => true,
                'data' => $rdv,
                'message' => 'Rendez-vous créé avec succès'
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function show($id): JsonResponse
    {
        try {
            $rdv = Rdv::with(['patient', 'utilisateur'])->findOrFail($id);
            return response()->json(['success' => true, 'data' => $rdv]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Rendez-vous non trouvé'], 404);
        }
    }

    public function update(Request $request, $id): JsonResponse
    {
        try {
            $rdv = Rdv::findOrFail($id);
            $validated = $request->validate(Rdv::validationRulesUpdate());

            $rdv->update($validated);
            $rdv->load(['patient', 'utilisateur']);

            return response()->json([
                'success' => true,
                'data' => $rdv,
                'message' => 'Rendez-vous mis à jour avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function destroy($id): JsonResponse
    {
        try {
            $rdv = Rdv::findOrFail($id);
            $rdv->delete();

            return response()->json([
                'success' => true,
                'message' => 'Rendez-vous supprimé avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function getAgenda(Request $request): JsonResponse
    {
        try {
            $date = $request->get('date', Carbon::today()->format('Y-m-d'));

            $rdvs = Rdv::with(['patient', 'utilisateur'])
                ->whereDate('date_rdv', $date)
                ->orderBy('heure_rdv')
                ->get();

            return response()->json(['success' => true, 'data' => $rdvs]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function getToday(): JsonResponse
    {
        try {
            $rdvs = Rdv::with(['patient', 'utilisateur'])
                ->whereDate('date_rdv', Carbon::today())
                ->orderBy('heure_rdv')
                ->get();

            return response()->json(['success' => true, 'data' => $rdvs]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function getWeek(): JsonResponse
    {
        try {
            $rdvs = Rdv::with(['patient', 'utilisateur'])
                ->whereBetween('date_rdv', [Carbon::today(), Carbon::today()->addDays(7)])
                ->orderBy('date_rdv')
                ->orderBy('heure_rdv')
                ->get();

            return response()->json(['success' => true, 'data' => $rdvs]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function confirm($id): JsonResponse
    {
        try {
            $rdv = Rdv::findOrFail($id);
            $rdv->confirmer();
            $rdv->load(['patient', 'utilisateur']);

            return response()->json([
                'success' => true,
                'data' => $rdv,
                'message' => 'Rendez-vous confirmé'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function cancel($id): JsonResponse
    {
        try {
            $rdv = Rdv::findOrFail($id);
            $rdv->annuler();
            $rdv->load(['patient', 'utilisateur']);

            return response()->json([
                'success' => true,
                'data' => $rdv,
                'message' => 'Rendez-vous annulé'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function complete($id): JsonResponse
    {
        try {
            $rdv = Rdv::findOrFail($id);
            $rdv->effectuer();
            $rdv->load(['patient', 'utilisateur']);

            return response()->json([
                'success' => true,
                'data' => $rdv,
                'message' => 'Rendez-vous marqué comme effectué'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function getByPatient(Request $request, $patientId): JsonResponse
    {
        try {
            $perPage = min((int) $request->get('per_page', 50), 200);
            $rdvs = Rdv::with(['utilisateur'])
                ->where('id_patient', $patientId)
                ->orderBy('date_rdv', 'desc')
                ->orderBy('heure_rdv', 'desc')
                ->paginate($perPage);

            return response()->json(['success' => true, 'data' => $rdvs]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function getByMedecin(Request $request, $medecinId): JsonResponse
    {
        try {
            $perPage = min((int) $request->get('per_page', 50), 200);
            $rdvs = Rdv::with(['patient'])
                ->where('id_utilisateur', $medecinId)
                ->orderBy('date_rdv', 'desc')
                ->orderBy('heure_rdv', 'desc')
                ->paginate($perPage);

            return response()->json(['success' => true, 'data' => $rdvs]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }
}
