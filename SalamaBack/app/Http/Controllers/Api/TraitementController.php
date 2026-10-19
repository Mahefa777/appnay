<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\CleansPatientAttributes;
use App\Models\Patient;
use App\Models\TraitementPatient;
use App\Models\TraitementSigneVital;
use App\Models\TraitementLigne;
use App\Services\CareSessionService;
use App\Services\BillableItemService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TraitementController extends Controller
{
    use CleansPatientAttributes;

    public function __construct(
        protected CareSessionService $sessionService,
        protected BillableItemService $billableItemService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = TraitementPatient::with(['traitements', 'careSession', 'patient']);

        // ── Isolation par établissement ──
        $personnel = auth()->user() ?? $request->user();
        if ($personnel && !empty($personnel->etablissement_id)) {
            $query->where('etablissement_id', $personnel->etablissement_id);
        }

        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function($q) use ($search) {
                $q->where('nom', 'LIKE', "%{$search}%")
                  ->orWhere('prenom', 'LIKE', "%{$search}%")
                  ->orWhere('telephone', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->get('date_debut'));
        }

        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->get('date_fin'));
        }

        if ($request->filled('statut')) {
            $query->where('statut', $request->get('statut'));
        }

        $query->orderBy('created_at', 'desc');

        $perPage = $request->get('per_page', 15);
        $dossiers = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $dossiers
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        // `age` est un INT en base et le front l'envoie en int (parseInt) :
        // la règle `string` rejetait le payload en 422 et rien n'était inséré.
        $request->validate([
            'patient_id'   => 'nullable|integer|exists:patients,id',
            'nom'          => 'required|string|max:100',
            'prenom'       => 'required|string|max:100',
            'age'          => 'nullable|integer|min:0|max:150',
            'adresse'      => 'nullable|string|max:255',
            'profession'   => 'nullable|string|max:100',
            'telephone'    => 'nullable|string|max:100',
            'ta'           => 'nullable|string|max:20',
            'temperature'  => 'nullable|string|max:10',
            'spo2'         => 'nullable|string|max:10',
            'fc'           => 'nullable|string|max:10',
            'glycemie'     => 'nullable|string|max:20',
            'statut'       => 'nullable|string|in:traitement_continue,hospitalise,observation,echographie',
            'traitements'                   => 'nullable|array',
            'traitements.*.medicament'      => 'required|string|max:255',
            'traitements.*.date'            => 'required|date',
            'traitements.*.qte'            => 'nullable|integer',
            'traitements.*.heure_prise'     => 'nullable|string|max:100',
            'traitements.*.type_traitement' => 'nullable|string|max:50',
            'traitements.*.nbr_jours'       => 'nullable|integer',
            'traitements.*.fait'            => 'nullable|boolean',
            'traitements.*.actif'           => 'nullable|boolean',
        ]);

        try {
            $personnel = auth()->user() ?? $request->user();

            // 1. Find or create patient in the `patients` table (FK target)
            //    Si un patient_id est fourni (sélection d'un patient existant côté UI),
            //    on le réutilise tel quel au lieu de dupliquer la fiche.
            // Initialisée à null : sans patient_id, le test « if (!$patientMaster) »
            // portait sur une variable jamais définie — Laravel convertit ce
            // Warning en exception et toute création de dossier renvoyait 500.
            $patientMaster = null;

            if (!empty($request->patient_id)) {
                $patientMaster = Patient::find($request->patient_id);

                // La fiche du patient sélectionné reste modifiable dans le formulaire :
                // on repercute les corrections sur le dossier patient (les valeurs
                // vides sont ignorées afin de ne rien écraser).
                if ($patientMaster) {
                    $corrections = $this->cleanPatientAttributes([
                        'nom'         => $request->nom,
                        'prenom'      => $request->prenom,
                        'sexe'        => $request->sexe,
                        'age'         => $request->age,
                        'phone'       => $request->telephone,
                        'address'     => $request->adresse,
                        'profession'  => $request->profession,
                        'tension'     => $request->ta,
                        'temperature' => $request->temperature,
                        'spo2'        => $request->spo2,
                        'fc'          => $request->fc,
                    ]);

                    if (!empty($corrections)) {
                        try {
                            $patientMaster->update($corrections);
                        } catch (\Exception $e) {
                            // Une correction de fiche patient ne doit jamais bloquer
                            // l'enregistrement du traitement.
                            \Log::warning('Patient correction failed: ' . $e->getMessage());
                        }
                    }
                }
            }

            if (!$patientMaster) {
                $patientMaster = Patient::firstOrCreate(
                    ['nom' => $request->nom, 'prenom' => $request->prenom],
                    $this->cleanPatientAttributes([
                        'nom'        => $request->nom,
                        'prenom'     => $request->prenom,
                        'sexe'       => $request->sexe ?? 'M',
                        'age'        => $request->age,
                        'phone'      => $request->telephone,
                        'address'    => $request->adresse,
                        'profession' => $request->profession,
                        'tension'    => $request->ta,
                        'temperature'=> $request->temperature,
                        'spo2'       => $request->spo2,
                        'fc'         => $request->fc,
                    ])
                );
            }

            // 2. Create TraitementPatient (dossier de traitement)
            $patientData = $request->only([
                'nom','prenom','age','sexe','adresse','profession','telephone',
                'ta','temperature','spo2','fc','glycemie','statut'
            ]);

            // Dans `traitements_patients`, age/temperature/spo2/fc/glycemie sont
            // numériques (`ta` reste du texte, d'où "12/8" acceptable) : une saisie
            // non conforme est remise à null plutôt que de faire échouer la création.
            $patientData = $this->normalizeNumericAttributes($patientData, [
                'age', 'temperature', 'spo2', 'fc', 'glycemie',
            ]);

            if ($personnel) {
                $patientData['patient_id'] = $patientMaster->id;
                $patientData['personnel_id'] = $personnel->id;
                $patientData['etablissement_id'] = $personnel->etablissement_id
                    ?? $request->header('X-Etablissement-Id')
                    ?? $request->header('X-Etablissement');
            } else {
                // Sans agent authentifié, l'établissement de la requête fait foi :
                // sans cela le dossier et sa session de soins tombaient sur « 1 ».
                $patientData['etablissement_id'] = $request->header('X-Etablissement-Id')
                    ?? $request->header('X-Etablissement');
            }

            // Auto-rattachement ou création de la session de soins
            $session = $this->sessionService->getOrCreateActiveSession(
                $patientMaster->id,
                $personnel?->id,
                $patientData['etablissement_id'] ?? null
            );
            $patientData['session_id'] = $session->id;

            $patient = TraitementPatient::create($patientData);

            // Log initial vital signs if any is provided
            if ($request->filled('ta') || $request->filled('temperature') || $request->filled('spo2') || $request->filled('fc') || $request->filled('glycemie')) {
                TraitementSigneVital::create($this->normalizeNumericAttributes([
                    'traitement_patient_id' => $patient->id,
                    'personnel_id'          => $personnel ? $personnel->id : null,
                    'ta'                    => $request->ta,
                    'temperature'           => $request->temperature,
                    'spo2'                  => $request->spo2,
                    'fc'                    => $request->fc,
                    'glycemie'              => $request->glycemie,
                    'measured_at'           => now(),
                ], ['temperature', 'spo2', 'fc', 'glycemie']));
            }

            // ── Montant automatique : la journée de soins est une prestation facturable ──
            // Le dossier de traitement était créé sans acte : rien n'apparaissait
            // ni en session de soins ni dans les factures.
            try {
                $codeSoin = ($request->statut ?? '') === 'hospitalise' ? 'SOIN-JOUR' : 'SOIN-TRAIT';
                $this->billableItemService->registerAct(
                    $session,
                    $patient,
                    ($request->statut ?? '') === 'hospitalise'
                        ? 'Journée d\'hospitalisation'
                        : 'Journée de traitement',
                    $codeSoin,
                    1,
                    null,
                    null,
                    $personnel ? $personnel->id : null
                );
            } catch (\Exception $e) {
                \Log::warning('Billing item registration failed for treatment: ' . $e->getMessage());
            }

            // 3. Create medication lines (group administrations by medication)
            if ($request->filled('traitements')) {
                $grouped = [];
                foreach ($request->traitements as $ligne) {
                    $med = trim($ligne['medicament'] ?? '');
                    if ($med === '') continue;
                    $type = trim($ligne['type_traitement'] ?? '');
                    $notes = trim($ligne['notes'] ?? '');
                    $heure = trim($ligne['heure_prise'] ?? '');
                    $nbrJours = $ligne['nbr_jours'] ?? 1;
                    $key = implode('|', [$med, $type, $notes, $heure, $nbrJours]);

                    if (!isset($grouped[$key])) {
                        $grouped[$key] = [
                            'medicament' => $med,
                            'type' => $type !== '' ? $type : null,
                            'notes' => $notes !== '' ? $notes : null,
                            'heure_prise' => $heure !== '' ? $heure : null,
                            'nbr_jours' => $nbrJours,
                            'entries' => [],
                        ];
                    }

                    $grouped[$key]['entries'][] = [
                        'date' => $ligne['date'] ?? null,
                        'dose' => $ligne['qte'] ?? null,
                    ];
                }

                foreach ($grouped as $group) {
                    $data = [
                        'traitement_patient_id' => $patient->id,
                        'medicament' => $group['medicament'],
                        'type' => $group['type'],
                        'notes' => $group['notes'],
                        'heure_prise' => $group['heure_prise'],
                        'nbr_jours' => $group['nbr_jours'],
                        'ordre' => 0,
                    ];

                    // Fill up to 5 date/dose columns
                    for ($i = 0; $i < 5; $i++) {
                        $entry = $group['entries'][$i] ?? null;
                        $data['date_' . ($i + 1)] = $entry['date'] ?? null;
                        $data['dose_' . ($i + 1)] = isset($entry['dose']) ? (string)$entry['dose'] : null;
                    }

                    if ($personnel) {
                        $data['created_by'] = $personnel->id;
                        $data['personnel_id'] = $personnel->id;
                        $data['etablissement_id'] = $personnel->etablissement_id ?? $request->header('X-Etablissement');
                    }

                    TraitementLigne::create($data);
                }
            }

            return response()->json([
                'success' => true,
                'data'    => $patient->load('traitements'),
                'message' => 'Dossier créé avec succès'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id): JsonResponse
    {
        // L'historique des constantes est chargé avec le dossier : la page « Plan
        // de traitement » affiche les deux sans second aller-retour.
        $dossier = TraitementPatient::with([
            'traitements',
            'signesVitauxHistorique.personnel',
            'patient',
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $dossier
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $dossier = TraitementPatient::findOrFail($id);

        // `age` est un INT en base : accepter int + string numérique (serialiserPlanPourApi envoie une string).
        $request->validate([
            'patient_id'   => 'nullable|integer|exists:patients,id',
            'nom'          => 'required|string|max:100',
            'prenom'       => 'required|string|max:100',
            'age'          => 'nullable|integer|min:0|max:150',
            'adresse'      => 'nullable|string|max:255',
            'profession'   => 'nullable|string|max:100',
            'telephone'    => 'nullable|string|max:100',
            'ta'           => 'nullable|string|max:20',
            'temperature'  => 'nullable|string|max:10',
            'spo2'         => 'nullable|string|max:10',
            'fc'           => 'nullable|string|max:10',
            'glycemie'     => 'nullable|string|max:20',
            'statut'       => 'nullable|string|in:traitement_continue,hospitalise,observation,echographie',
            'traitements'                   => 'nullable|array',
            'traitements.*.medicament'      => 'required|string|max:255',
            'traitements.*.date'            => 'required|date',
            'traitements.*.qte'            => 'nullable|integer',
            'traitements.*.heure_prise'     => 'nullable|string|max:100',
            'traitements.*.type_traitement' => 'nullable|string|max:50',
            'traitements.*.nbr_jours'       => 'nullable|integer',
            'traitements.*.fait'            => 'nullable|boolean',
            'traitements.*.actif'           => 'nullable|boolean',
        ]);

        try {
            $dossier->update($this->normalizeNumericAttributes(
                $request->only([
                    'nom','prenom','age','sexe','adresse','profession','telephone',
                    'ta','temperature','spo2','fc','glycemie','statut'
                ]),
                ['age', 'temperature', 'spo2', 'fc', 'glycemie']
            ));

            // Rattacher le dossier à un patient existant s'il a été sélectionné
            if (!empty($request->patient_id)) {
                $patientMaster = Patient::find($request->patient_id);
                if ($patientMaster) {
                    $dossier->patient_id = $patientMaster->id;
                    $dossier->save();
                }
            }

            // Check if vital signs were updated/provided, and log them to history
            if ($request->filled('ta') || $request->filled('temperature') || $request->filled('spo2') || $request->filled('fc') || $request->filled('glycemie')) {
                // To avoid spamming history with identical values, we could check if they differ from the latest history.
                // But for simplicity and to follow the requirement "Chaque modification doit créer une nouvelle entrée", we just log it.
                // Or better, only log if it's different from the current dossier's values (wait, $dossier->update just ran, so they are the same now. We should have checked before update or just log the new ones if provided).
                // Let's log it if provided.
                TraitementSigneVital::create($this->normalizeNumericAttributes([
                    'traitement_patient_id' => $dossier->id,
                    'personnel_id'          => $request->user() ? $request->user()->id : null,
                    'ta'                    => $request->ta,
                    'temperature'           => $request->temperature,
                    'spo2'                  => $request->spo2,
                    'fc'                    => $request->fc,
                    'glycemie'              => $request->glycemie,
                    'measured_at'           => now(),
                ], ['temperature', 'spo2', 'fc', 'glycemie']));
            }

            // Delete old medication lines for this dossier
            TraitementLigne::where('traitement_patient_id', $dossier->id)->delete();

            if ($request->filled('traitements')) {
                $personnel = $request->user();
                $grouped = [];
                foreach ($request->traitements as $ligne) {
                    $med = trim($ligne['medicament'] ?? '');
                    if ($med === '') continue;
                    $type = trim($ligne['type_traitement'] ?? '');
                    $notes = trim($ligne['notes'] ?? '');
                    $heure = trim($ligne['heure_prise'] ?? '');
                    $nbrJours = $ligne['nbr_jours'] ?? 1;
                    $key = implode('|', [$med, $type, $notes, $heure, $nbrJours]);

                    if (!isset($grouped[$key])) {
                        $grouped[$key] = [
                            'medicament' => $med,
                            'type' => $type !== '' ? $type : null,
                            'notes' => $notes !== '' ? $notes : null,
                            'heure_prise' => $heure !== '' ? $heure : null,
                            'nbr_jours' => $nbrJours,
                            'entries' => [],
                        ];
                    }

                    $grouped[$key]['entries'][] = [
                        'date' => $ligne['date'] ?? null,
                        'dose' => $ligne['qte'] ?? null,
                    ];
                }

                foreach ($grouped as $group) {
                    $data = [
                        'traitement_patient_id' => $dossier->id,
                        'medicament' => $group['medicament'],
                        'type' => $group['type'],
                        'notes' => $group['notes'],
                        'heure_prise' => $group['heure_prise'],
                        'nbr_jours' => $group['nbr_jours'],
                        'ordre' => 0,
                    ];

                    for ($i = 0; $i < 5; $i++) {
                        $entry = $group['entries'][$i] ?? null;
                        $data['date_' . ($i + 1)] = $entry['date'] ?? null;
                        $data['dose_' . ($i + 1)] = isset($entry['dose']) ? (string)$entry['dose'] : null;
                    }

                    if ($personnel) {
                        $data['created_by'] = $personnel->id;
                        $data['personnel_id'] = $personnel->id;
                        $data['etablissement_id'] = $personnel->etablissement_id ?? $request->header('X-Etablissement');
                    }

                    TraitementLigne::create($data);
                }
            }

            return response()->json([
                'success' => true,
                'data'    => $dossier->load('traitements'),
                'message' => 'Modifié avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id): JsonResponse
    {
        $dossier = TraitementPatient::findOrFail($id);

        try {
            $dossier->delete();

            return response()->json([
                'success' => true,
                'message' => 'Dossier de traitement supprimé avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getSignesVitauxHistory($id)
    {
        $dossier = TraitementPatient::with(['signesVitauxHistorique.personnel'])->find($id);

        if (!$dossier) {
            return response()->json([
                'success' => false,
                'message' => 'Dossier non trouvé'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $dossier->signesVitauxHistorique
        ]);
    }

    public function addSignesVitaux(Request $request, $id)
    {
        $dossier = TraitementPatient::find($id);
        if (!$dossier) {
            return response()->json(['success' => false, 'message' => 'Dossier non trouvé'], 404);
        }

        $request->validate([
            'ta'          => 'nullable|string|max:20',
            'temperature' => 'nullable|string|max:10',
            'spo2'        => 'nullable|string|max:10',
            'fc'          => 'nullable|string|max:10',
            'glycemie'    => 'nullable|string|max:20',
            'measured_at' => 'nullable|date',
        ]);

        $personnel = $request->user();

        $signe = TraitementSigneVital::create($this->normalizeNumericAttributes([
            'traitement_patient_id' => $dossier->id,
            'personnel_id'          => $personnel ? $personnel->id : null,
            'ta'                    => $request->ta,
            'temperature'           => $request->temperature,
            'spo2'                  => $request->spo2,
            'fc'                    => $request->fc,
            'glycemie'              => $request->glycemie,
            'measured_at'           => $request->measured_at ?? now(),
        ], ['temperature', 'spo2', 'fc', 'glycemie']));

        // Also update the main dossier with the latest values
        $dossier->update($this->normalizeNumericAttributes([
            'ta'          => $request->ta ?? $dossier->ta,
            'temperature' => $request->temperature ?? $dossier->temperature,
            'spo2'        => $request->spo2 ?? $dossier->spo2,
            'fc'          => $request->fc ?? $dossier->fc,
            'glycemie'    => $request->glycemie ?? $dossier->glycemie,
        ], ['temperature', 'spo2', 'fc', 'glycemie']));

        return response()->json([
            'success' => true,
            'message' => 'Signes vitaux ajoutés avec succès',
            'data'    => $signe->load('personnel')
        ]);
    }

    /**
     * Corrige une prise de constantes déjà enregistrée.
     *
     * Chaque test correspond à une ligne datée par sa propre heure de mesure :
     * une erreur de saisie se corrige donc sur place, sans effacer l'historique.
     */
    public function updateSignesVitaux(Request $request, $id, $signeId): JsonResponse
    {
        $dossier = TraitementPatient::findOrFail($id);

        $request->validate([
            'ta'          => 'nullable|string|max:20',
            'temperature' => 'nullable|string|max:10',
            'spo2'        => 'nullable|string|max:10',
            'fc'          => 'nullable|string|max:10',
            'glycemie'    => 'nullable|string|max:20',
            'measured_at' => 'required|date',
        ]);

        // La prise doit appartenir au dossier : sans ce contrôle on pourrait
        // réécrire la mesure d'un autre patient.
        $signe = $dossier->signesVitauxHistorique()->whereKey($signeId)->first();
        if (!$signe) {
            return response()->json(['success' => false, 'message' => 'Relevé introuvable'], 404);
        }

        $signe->update($this->normalizeNumericAttributes([
            'ta'          => $request->ta,
            'temperature' => $request->temperature,
            'spo2'        => $request->spo2,
            'fc'          => $request->fc,
            'glycemie'    => $request->glycemie,
            'measured_at' => $request->measured_at,
        ], ['temperature', 'spo2', 'fc', 'glycemie']));

        $this->syncDernierePrise($dossier);

        return response()->json([
            'success' => true,
            'message' => 'Constantes mises à jour',
            'data'    => $signe->fresh(),
        ]);
    }

    /** Annule une prise de constantes (mauvais test, doublon de saisie). */
    public function destroySignesVitaux($id, $signeId): JsonResponse
    {
        $dossier = TraitementPatient::findOrFail($id);

        $signe = $dossier->signesVitauxHistorique()->whereKey($signeId)->first();
        if (!$signe) {
            return response()->json(['success' => false, 'message' => 'Relevé introuvable'], 404);
        }

        $signe->delete();

        // Les constantes affichées sur le dossier suivent toujours la prise la
        // plus récente : elle a pu changer après suppression.
        $this->syncDernierePrise($dossier);

        return response()->json([
            'success' => true,
            'message' => 'Relevé supprimé',
        ]);
    }

    /** Recale les constantes du dossier sur sa prise la plus récente. */
    private function syncDernierePrise(TraitementPatient $dossier): void
    {
        $derniere = TraitementSigneVital::where('traitement_patient_id', $dossier->id)
            ->orderByDesc('measured_at')
            ->orderByDesc('id')
            ->first();

        $dossier->update($this->normalizeNumericAttributes([
            'ta'          => $derniere?->ta,
            'temperature' => $derniere?->temperature,
            'spo2'        => $derniere?->spo2,
            'fc'          => $derniere?->fc,
            'glycemie'    => $derniere?->glycemie,
        ], ['temperature', 'spo2', 'fc', 'glycemie']));
    }

    public function statistiques(Request $request): JsonResponse
    {
        try {
            $personnel = auth()->user() ?? $request->user();
            $etabId = $personnel?->etablissement_id;

            $base = TraitementPatient::query();
            if ($etabId) $base->where('etablissement_id', $etabId);

            return response()->json([
                'success' => true,
                'data' => [
                    'total'          => (clone $base)->count(),
                    'ce_mois'        => (clone $base)->whereMonth('created_at', now()->month)->count(),
                    'cette_semaine'  => (clone $base)->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage(),
                'data' => [
                    'total' => 0,
                    'ce_mois' => 0,
                    'cette_semaine' => 0,
                ]
            ], 500);
        }
    }

    public function markAsFait($id): JsonResponse
    {
        try {
            $ligne = \App\Models\TraitementLigne::findOrFail($id);
            $ligne->fait = true;
            $ligne->save();
            
            return response()->json([
                'success' => true,
                'message' => 'Traitement marqué comme fait'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }
}
