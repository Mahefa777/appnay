<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\CleansPatientAttributes;
use App\Models\AnalyseRegistre;
use App\Models\AnalyseRegistreExamen;
use App\Models\Patient;
use App\Services\CareSessionService;
use App\Services\BillableItemService;
use App\Services\BillingCatalogService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AnalyseRegistreController extends Controller
{
    use CleansPatientAttributes;

    public function __construct(
        protected CareSessionService $sessionService,
        protected BillableItemService $billableItemService
    ) {}

    /**
     * Afficher la liste des analyses
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = AnalyseRegistre::with(['examens', 'careSession', 'patient']);

            // ── Isolation par établissement ──
            $personnel = auth()->user() ?? $request->user();
            if ($personnel && !empty($personnel->etablissement_id)) {
                $query->where('etablissement_id', $personnel->etablissement_id);
            }

            // Recherche par nom/prénom
            if ($request->has('search')) {
                $search = $request->get('search');
                $query->where(function($q) use ($search) {
                    $q->where('nom', 'LIKE', "%{$search}%")
                      ->orWhere('prenom', 'LIKE', "%{$search}%");
                });
            }

            // Filtrage par date
            if ($request->filled('date')) {
                $query->where('date_analyse', $request->get('date'));
            }

            // Filtrage par statut de paiement
            if ($request->filled('statut_paiement')) {
                $query->where('statut_paiement', $request->get('statut_paiement'));
            }

            // Tri
            $sortBy = $request->get('sort_by', 'date_analyse');
            $sortOrder = $request->get('sort_order', 'desc');
            $query->orderBy($sortBy, $sortOrder);

            // Pagination
            $perPage = $request->get('per_page', 15);
            $analyses = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $analyses
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des analyses: ' . $e->getMessage(),
                'data' => []
            ], 500);
        }
    }

    /**
     * Créer une nouvelle analyse avec examens unitaires
     */
    public function store(Request $request): JsonResponse
    {
        // Montant / âge saisis « à la française » ("1 500,50") : conversion avant
        // la validation `numeric`.
        $this->normalizeNumericRequestInput($request, ['age', 'montant']);

        $validated = $request->validate(AnalyseRegistre::validationRules());

        try {
            // Ajouter l'etablissement_id de l'utilisateur connecté
            $personnel = auth()->user() ?? $request->user();
            if ($personnel && !empty($personnel->etablissement_id)) {
                $validated['etablissement_id'] = $personnel->etablissement_id;
            }

            // Ajouter automatiquement la date si non fournie
            if (!isset($validated['date_analyse']) || empty($validated['date_analyse'])) {
                $validated['date_analyse'] = \Carbon\Carbon::today()->format('Y-m-d');
            }

            // Statut de paiement 'non_paye' et montant 0 par défaut : ces valeurs ne
            // sont appliquées que si le formulaire ne les a pas fournies (le modal
            // « AnalyseRegistreModal » envoie le montant et le statut saisis).
            if (!isset($validated['statut_paiement']) || $validated['statut_paiement'] === '') {
                $validated['statut_paiement'] = 'non_paye';
            }
            // Montant automatique : le formulaire laisse le champ vide lorsqu'il
            // souhaite une facturation au tarif du catalogue. Il était forcé à 0,
            // ce qui enregistrait une analyse « payée » à zéro.
            $examens = ($request->has('examens') && is_array($request->get('examens')))
                ? array_values(array_filter($request->get('examens'), fn ($e) => !empty($e['nom_examen'])))
                : [];

            if (!isset($validated['montant']) || $validated['montant'] === '') {
                $validated['montant'] = $examens
                    ? $this->montantAutomatique($examens, (int) ($validated['etablissement_id'] ?? 1))
                    : 0.00;

                // Si les examens saisis n'ont pas de tarif individuel au catalogue,
                // appliquer le tarif de base pour analyse de laboratoire (LABO-ANALYSE)
                if ((float) $validated['montant'] <= 0 && !empty($examens)) {
                    $baseLabo = app(BillingCatalogService::class)->findService('LABO-ANALYSE', (int) ($validated['etablissement_id'] ?? 1));
                    if ($baseLabo && (float) $baseLabo->price > 0) {
                        $validated['montant'] = (float) $baseLabo->price;
                    }
                }
            }

            // ── Résolution / Rattachement Patient & Session de soins ──
            $patient = null;
            if (!empty($validated['patient_id'])) {
                $patient = Patient::find($validated['patient_id']);

                // La fiche du patient sélectionné reste modifiable dans le formulaire :
                // on repercute les corrections sur le dossier patient (les valeurs
                // vides sont ignorées afin de ne rien écraser).
                if ($patient) {
                    $corrections = $this->cleanPatientAttributes([
                        'nom'    => $validated['nom']       ?? null,
                        'prenom' => $validated['prenom']    ?? null,
                        'age'    => $validated['age']       ?? null,
                        'sexe'   => $validated['sexe']      ?? null,
                        'phone'  => $validated['telephone'] ?? null,
                        'address'=> $validated['adresse']   ?? null,
                    ]);

                    if (!empty($corrections)) {
                        try {
                            $patient->update($corrections);
                        } catch (\Exception $e) {
                            // Une correction de fiche patient ne doit jamais bloquer
                            // l'enregistrement de l'analyse.
                            \Log::warning('Patient correction failed: ' . $e->getMessage());
                        }
                    }
                }
            }
            if (!$patient && !empty($validated['nom']) && !empty($validated['prenom'])) {
                $patient = Patient::where('nom', $validated['nom'])
                    ->where('prenom', $validated['prenom'])
                    ->first();

                if (!$patient) {
                    $patient = Patient::create($this->cleanPatientAttributes([
                        'nom' => $validated['nom'],
                        'prenom' => $validated['prenom'],
                        'age' => $validated['age'] ?? null,
                        'sexe' => $validated['sexe'] ?? null,
                        'address' => $validated['adresse'] ?? null,
                        'phone' => $validated['telephone'] ?? null,
                        'etablissement_id' => $validated['etablissement_id'] ?? 1,
                    ]));
                }
            }

            $session = null;
            if ($patient) {
                $validated['patient_id'] = $patient->id;
                $session = $this->sessionService->getOrCreateActiveSession(
                    $patient->id,
                    $personnel?->id,
                    $validated['etablissement_id'] ?? null
                );
                $validated['session_id'] = $session->id;
            }

            $analyse = AnalyseRegistre::create($this->normalizeNumericAttributes($validated, ['age', 'montant']));

            // Ajouter les examens
            if ($request->has('examens') && is_array($request->get('examens'))) {
                foreach ($request->get('examens') as $examenData) {
                    if (!empty($examenData['nom_examen'])) {
                        $examenData['analyse_registre_id'] = $analyse->id;
                        AnalyseRegistreExamen::create($examenData);
                    }
                }
            }

            // Enregistrer UN BillingItem global pour l'analyse entière
            // (utilise le montant de l'analyse plutôt que de chercher chaque examen
            //  dans le catalogue de services, ce qui donnait 0 Ar pour les examens libres)
            if ($session) {
                $montantAnalyse = (float) ($analyse->montant ?? 0.0);
                if ($montantAnalyse > 0) {
                    try {
                        $typeLabel = $analyse->type_analyse ?? 'Médicale';
                        $serviceCode = 'ANALYSE-' . strtoupper(preg_replace('/[^A-Z0-9]/i', '', substr($typeLabel, 0, 10)));
                        $this->billableItemService->registerAct(
                            $session,
                            $analyse,
                            'Analyse ' . $typeLabel,
                            $serviceCode,
                            1,
                            $montantAnalyse,
                            null,
                            $personnel?->id
                        );
                    } catch (\Exception $e) {
                        \Log::warning('Billing item registration failed for analyse: ' . $e->getMessage());
                    }
                }
            }

            // Recharger avec les examens et relations
            $analyse->load(['examens', 'patient', 'careSession']);

            return response()->json([
                'success' => true,
                'data' => $analyse,
                'session_id' => $session?->id,
                'session_number' => $session?->session_number,
                'message' => 'Analyse créée avec succès'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher une analyse spécifique
     */
    public function show($id): JsonResponse
    {
        try {
            $analyse = AnalyseRegistre::with('examens')->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $analyse
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Analyse non trouvée ou erreur: ' . $e->getMessage()
            ], 404);
        }
    }

    /**
     * Mettre à jour une analyse
     */
    public function update(Request $request, $id): JsonResponse
    {
        $analyse = AnalyseRegistre::findOrFail($id);
        
        // Montant / âge saisis « à la française » ("1 500,50") : conversion avant
        // la validation `numeric`.
        $this->normalizeNumericRequestInput($request, ['age', 'montant']);

        // Utiliser des règles de validation différentes selon les champs présents
        $hasResultFields = $request->hasAny(['medecin_prescripteur', 'renseignement_clinique', 'type_analyse', 'technicien', 'conclusion', 'examens']);
        $hasPatientFields = $request->hasAny(['date_analyse', 'nom', 'prenom', 'statut_paiement']);
        
        if ($hasResultFields && !$hasPatientFields) {
            // Mise à jour des résultats uniquement
            $validated = $request->validate(AnalyseRegistre::validationRulesResults());
        } else {
            // Mise à jour complète
            $validated = $request->validate(AnalyseRegistre::validationRulesUpdate());
        }

        try {
            $analyse->update($this->normalizeNumericAttributes($validated, ['age', 'montant']));

            // Gestion des examens (sync)
            $analyse->examens()->delete();

            if ($request->has('examens') && is_array($request->get('examens'))) {
                foreach ($request->get('examens') as $examenData) {
                    if (!empty($examenData['nom_examen'])) {
                        $examenData['analyse_registre_id'] = $analyse->id;
                        AnalyseRegistreExamen::create($examenData);
                    }
                }
            }

            // Recharger avec les examens
            $analyse->load('examens');

            return response()->json([
                'success' => true,
                'data' => $analyse,
                'message' => 'Analyse mise à jour avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une analyse
     */
    public function destroy($id): JsonResponse
    {
        $analyse = AnalyseRegistre::findOrFail($id);

        try {
            $analyse->delete();

            return response()->json([
                'success' => true,
                'message' => 'Analyse supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les statistiques
     */
    public function statistiques(Request $request): JsonResponse
    {
        try {
            $personnel = auth()->user() ?? $request->user();
            $etabId = $personnel?->etablissement_id;

            $base = AnalyseRegistre::query();
            if ($etabId) $base->where('etablissement_id', $etabId);

            $total        = (clone $base)->count();
            $paye         = (clone $base)->where('statut_paiement', 'paye')->count();
            $recu         = (clone $base)->where('statut_paiement', 'recu')->count();
            $nonPaye      = (clone $base)->where('statut_paiement', 'non_paye')->count();
            $montantTotal = (float) ((clone $base)->sum('montant') ?? 0);
            $montantPaye  = (float) ((clone $base)->where('statut_paiement', 'paye')->sum('montant') ?? 0);

            return response()->json([
                'success' => true,
                'data' => [
                    'total'         => $total,
                    'paye'          => $paye,
                    'recu'          => $recu,
                    'non_paye'      => $nonPaye,
                    'montant_total' => $montantTotal,
                    'montant_paye'  => $montantPaye,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage(),
                'data' => [
                    'total'         => 0,
                    'paye'          => 0,
                    'recu'          => 0,
                    'non_paye'      => 0,
                    'montant_total' => 0,
                    'montant_paye'  => 0,
                ]
            ], 500);
        }
    }
/**
     * Montant automatique d'une analyse : somme des tarifs du catalogue pour les
     * examens saisis. La résolution se fait par `service_code` lorsqu'il est
     * fourni, sinon par libellé (« NFS », « Glycémie »…), c'est-à-dire ce que le
     * praticien tape. Un examen sans tarif est journalisé et non facturé, plutôt
     * que d'être enregistré à 0.
     */
    private function montantAutomatique(array $examens, int $etabId): float
    {
        $catalogue = app(BillingCatalogService::class);
        $total = 0.0;

        foreach ($examens as $examen) {
            $libelle = trim((string) ($examen['service_code'] ?? $examen['nom_examen'] ?? ''));
            if ($libelle === '') {
                continue;
            }

            $service = $catalogue->findService($libelle, $etabId)
                ?: $catalogue->findServiceByLabel($libelle, $etabId);

            if ($service) {
                $total += (float) $service->price;
                continue;
            }

            \Log::warning(
                "Examen « {$examen['nom_examen']} » sans tarif au catalogue "
                . "(établissement #{$etabId}) : montant automatique ignoré."
            );
        }

        return round($total, 2);
    }
}
