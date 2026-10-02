<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Models\User;
use App\Models\Consultation;
use App\Models\AnalyseRegistre;
use App\Models\Analyse;
use App\Models\TraitementPatient;
use App\Models\TraitementLigne;
use App\Models\RegistreCpnEcho;
use App\Models\EchoCpn;
use App\Models\RegistrePf;
use App\Models\Rdv;
use App\Models\WaitingQueue;
use App\Models\MedicalDocument;
use App\Models\Etablissement;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class PatientController extends Controller
{
    /**
     * Display a paginated listing of patients with filters
     */
    public function index(Request $request): JsonResponse
    {
        $query = Patient::withCount(['consultations'])
            ->with('personnel')
            ->with(['latestTraitementPatient' => function($q) {
                $q->select('id', 'patient_id', 'statut');
            }])
            ->select('patients.*');

        $etablissementId = $request->header('X-Etablissement-Id');
        if ($etablissementId) {
            $query->where('etablissement_id', $etablissementId);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('nom', 'like', "%{$s}%")
                  ->orWhere('prenom', 'like', "%{$s}%")
                  ->orWhere('phone', 'like', "%{$s}%")
                  ->orWhere('email', 'like', "%{$s}%");
            });
        }

        if ($request->filled('sexe') && $request->sexe !== 'all') {
            $query->where('sexe', $request->sexe);
        }
        if ($request->filled('blood_type') && $request->blood_type !== 'all') {
            $query->where('blood_type', $request->blood_type);
        }
        if ($request->filled('age_min')) {
            $query->where('age', '>=', $request->age_min);
        }
        if ($request->filled('age_max')) {
            $query->where('age', '<=', $request->age_max);
        }
        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->date_fin);
        }

        $allowedSort = ['nom', 'prenom', 'age', 'created_at'];
        $sortBy      = in_array($request->get('sort_by'), $allowedSort) ? $request->get('sort_by') : 'created_at';
        $sortOrder   = $request->get('sort_order', 'desc') === 'asc' ? 'asc' : 'desc';

        $perPage  = min((int) $request->get('per_page', 20), 100);
        $patients = $query->orderBy($sortBy, $sortOrder)->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => [
                'patients'   => $patients->items(),
                'pagination' => [
                    'current_page' => $patients->currentPage(),
                    'last_page'    => $patients->lastPage(),
                    'per_page'     => $patients->perPage(),
                    'total'        => $patients->total(),
                    'from'         => $patients->firstItem(),
                    'to'           => $patients->lastItem(),
                ]
            ]
        ]);
    }

    /**
     * Store a newly created patient
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), Patient::validationRules());

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $data = $validator->validated();

            // Générer automatiquement le numéro de dossier si non fourni
            if (empty($data['numero_dossier'])) {
                $data['numero_dossier'] = 'PAT-' . date('Y') . '-' . str_pad(Patient::count() + 1, 5, '0', STR_PAD_LEFT);
            }

            // Récupérer l'etablissement_id depuis différentes sources
            $etablissementId = null;

            // Essayer depuis l'utilisateur authentifié
            try {
                $personnel = auth()->user() ?? $request->user();
                if ($personnel && isset($personnel->etablissement_id)) {
                    $etablissementId = $personnel->etablissement_id;
                    // Ne pas écraser personnel_id s'il est déjà fourni dans la requête
                    if (!isset($data['personnel_id']) || empty($data['personnel_id'])) {
                        $data['personnel_id'] = $personnel->id;
                    }
                }
            } catch (\Exception $e) {
                \Log::error('Auth error: ' . $e->getMessage());
            }

            // Sinon, essayer depuis le token d'établissement
            if (!$etablissementId) {
                $token = $request->header('X-Etablissement-Token') ?? $request->bearerToken();
                if ($token) {
                    $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
                        ->where('is_active', true)
                        ->first();
                    if ($etablissement) {
                        $etablissementId = $etablissement->id;
                    }
                }
            }

            // Fallback depuis les headers
            if (!$etablissementId) {
                $etablissementId = $request->header('X-Etablissement-Id') ?? $request->header('X-Etablissement');
            }

            // Assigner l'etablissement_id si trouvé
            if ($etablissementId) {
                $data['etablissement_id'] = $etablissementId;
            }

            \Log::info('Creating patient with data: ' . json_encode($data));

            // Insert directly using DB to bypass model events and scopes
            try {
                $patientId = DB::table('patients')->insertGetId($data);
                \Log::info('Patient ID created: ' . $patientId);
                $patient = Patient::with('personnel')->find($patientId);
                \Log::info('Patient created successfully: ' . $patient->id);
            } catch (\Exception $e) {
                \Log::error('DB Insert error: ' . $e->getMessage());
                throw $e;
            }

            DB::commit();

            $subscription = \App\Models\Etablissement::find($patient->etablissement_id)?->activeSubscription;
            if ($subscription) {
                $subscription->incrementUsage('patients');
            }

            return response()->json([
                'success' => true,
                'message' => 'Patient créé avec succès',
                'data'    => $patient
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du patient',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified patient with complete medical history and all activities
     */
    public function show($id): JsonResponse
    {
        $patient = Patient::with('personnel')->find($id);
        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $activities = $this->getPatientCompleteActivities($patient);
        $data = array_merge($patient->toArray(), $activities);

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }

    /**
     * Récupère l'ensemble complet des activités d'un patient à travers tous les modules du centre
     */
    private function getPatientCompleteActivities(Patient $patient): array
    {
        $nom = trim($patient->nom ?? '');
        $prenom = trim($patient->prenom ?? '');
        $phone = trim($patient->phone ?? '');

        // 1. Consultations
        $consultationsQuery = Consultation::with(['doctor', 'personnel', 'createdBy'])
            ->where(function ($q) use ($patient, $nom, $prenom) {
                $q->where('patient_id', $patient->id);
                if ($nom !== '' && $prenom !== '') {
                    $q->orWhere(function ($q2) use ($nom, $prenom) {
                        $q2->where('nom', $nom)->where('prenom', $prenom);
                    });
                }
            });
        $consultations = $consultationsQuery->orderBy('date', 'desc')->orderBy('created_at', 'desc')->get();

        // 2. Analyses de laboratoire (analyses_registre + examens, plus éventuelle table analyses)
        $analysesRegistre = collect();
        if (class_exists(AnalyseRegistre::class) && Schema::hasTable('analyses_registre')) {
            $analysesRegistre = AnalyseRegistre::with('examens')
                ->where(function ($q) use ($nom, $prenom, $phone) {
                    if ($nom !== '' && $prenom !== '') {
                        $q->where(function ($q2) use ($nom, $prenom) {
                            $q2->where('nom', $nom)->where('prenom', $prenom);
                        })->orWhere(function ($q2) use ($nom, $prenom) {
                            $q2->where('nom', $prenom)->where('prenom', $nom);
                        });
                    }
                    if ($phone !== '') {
                        $q->orWhere('telephone', $phone);
                    }
                })
                ->orderBy('date_analyse', 'desc')
                ->orderBy('created_at', 'desc')
                ->get();
        }

        $analysesLegacy = collect();
        if (class_exists(Analyse::class) && Schema::hasTable('analyses')) {
            $analysesLegacy = Analyse::with('createdBy')
                ->where('id_patient', $patient->id)
                ->orderBy('date_analyse', 'desc')
                ->get();
        }

        // 3. Traitements & Hospitalisations (traitements_patients avec prescriptions et constantes)
        $traitementPatients = collect();
        if (class_exists(TraitementPatient::class) && Schema::hasTable('traitements_patients')) {
            $traitementPatients = TraitementPatient::with(['traitements', 'signesVitauxHistorique', 'personnel'])
                ->where(function ($q) use ($patient, $nom, $prenom) {
                    $q->where('patient_id', $patient->id);
                    if ($nom !== '' && $prenom !== '') {
                        $q->orWhere(function ($q2) use ($nom, $prenom) {
                            $q2->where('nom', $nom)->where('prenom', $prenom);
                        });
                    }
                })
                ->orderBy('created_at', 'desc')
                ->get();
        }

        // Traitements standalone (si la table traitements possède patient_id ou id_patient)
        $standaloneTraitements = collect();
        if (class_exists(TraitementLigne::class) && Schema::hasTable('traitements')) {
            if (Schema::hasColumn('traitements', 'patient_id')) {
                $standaloneTraitements = TraitementLigne::where('patient_id', $patient->id)
                    ->orderBy('created_at', 'desc')
                    ->get();
            } elseif (Schema::hasColumn('traitements', 'id_patient')) {
                $standaloneTraitements = TraitementLigne::where('id_patient', $patient->id)
                    ->orderBy('created_at', 'desc')
                    ->get();
            }
        }

        // 4. Échographies & Consultations Prénatales (registre_cpn_echo et echo_cpn)
        $registreCpnEcho = collect();
        if (class_exists(RegistreCpnEcho::class) && Schema::hasTable('registre_cpn_echo')) {
            $registreCpnEcho = RegistreCpnEcho::where(function ($q) use ($nom, $prenom, $phone) {
                if ($nom !== '' && $prenom !== '') {
                    $q->where(function ($q2) use ($nom, $prenom) {
                        $q2->where('nom', $nom)->where('prenom', $prenom);
                    })->orWhere(function ($q2) use ($nom, $prenom) {
                        $q2->where('nom', $prenom)->where('prenom', $nom);
                    });
                }
                if ($phone !== '') {
                    $q->orWhere('telephone', $phone);
                }
            })
            ->orderBy('date_registre', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();
        }

        $echoCpnLegacy = collect();
        if (class_exists(EchoCpn::class) && Schema::hasTable('echo_cpn')) {
            $echoCpnLegacy = EchoCpn::where('id_patient', $patient->id)
                ->orderBy('created_at', 'desc')
                ->get();
        }

        // 5. Planification Familiale (registre_pf)
        $registrePf = collect();
        if (class_exists(RegistrePf::class) && Schema::hasTable('registre_pf')) {
            $registrePf = RegistrePf::where(function ($q) use ($nom, $prenom, $phone) {
                if ($nom !== '') {
                    $q->where('nom_et_prenom', 'LIKE', "%{$nom}%");
                }
                if ($prenom !== '') {
                    $q->where('nom_et_prenom', 'LIKE', "%{$prenom}%");
                }
                if ($phone !== '') {
                    $q->orWhere('add_tel_prof', 'LIKE', "%{$phone}%");
                }
            })
            ->orderBy('date_registre', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();
        }

        // 6. Rendez-vous (rdvs)
        $rdvs = collect();
        if (class_exists(Rdv::class) && Schema::hasTable('rdvs')) {
            $rdvs = Rdv::where('id_patient', $patient->id)
                ->orderBy('date_rdv', 'desc')
                ->orderBy('heure_rdv', 'desc')
                ->get();
        }

        // 7. File d'attente (waiting_queues)
        $waitingQueues = collect();
        if (class_exists(WaitingQueue::class) && Schema::hasTable('waiting_queues')) {
            $waitingQueues = WaitingQueue::where(function ($q) use ($patient, $nom) {
                $q->where('patient_id', $patient->id);
                if ($nom !== '') {
                    $q->orWhere('visitor_name', 'LIKE', "%{$nom}%");
                }
            })
            ->orderBy('created_at', 'desc')
            ->get();
        }

        // 8. Documents Médicaux (medical_documents)
        $medicalDocuments = collect();
        if (class_exists(MedicalDocument::class) && Schema::hasTable('medical_documents')) {
            $medicalDocuments = MedicalDocument::where('patient_id', $patient->id)
                ->orderBy('uploaded_at', 'desc')
                ->get();
        }

        // ── Construction de la chronologie unifiée des activités ──
        $activites = [];

        // Consultations
        foreach ($consultations as $c) {
            $date = $c->date ? Carbon::parse($c->date)->format('Y-m-d') : ($c->created_at ? $c->created_at->format('Y-m-d') : '');
            $activites[] = [
                'id' => 'consultation-' . $c->id,
                'type' => 'consultation',
                'type_label' => 'Consultation',
                'date' => $date,
                'heure' => $c->heure ?? ($c->created_at ? $c->created_at->format('H:i') : ''),
                'titre' => $c->motif ?: ($c->type_consultation ? 'Consultation ' . $c->type_consultation : 'Consultation générale'),
                'diagnostic' => $c->diagnostic ?: $c->diagnosis,
                'statut' => $c->statut ?? 'termine',
                'statut_paiement' => $c->statut_paiement,
                'montant' => $c->prix ?? null,
                'personnel' => $c->doctor?->nom_complet ?? ($c->personnel?->nom_complet ?? ($c->equipe_garde ?? null)),
                'details' => [
                    'motif' => $c->motif,
                    'diagnostic' => $c->diagnostic ?: $c->diagnosis,
                    'prescription' => $c->prescription,
                    'antecedents_medicaux' => $c->antecedents_medicaux,
                    'constantes' => [
                        'ta' => $c->ta ?? $c->tension,
                        'temperature' => $c->temperature,
                        'spo2' => $c->spo2,
                        'fc' => $c->fc,
                        'glycemie' => $c->glycemie,
                        'poids' => $c->poids,
                        'taille' => $c->taille,
                    ],
                    'observations' => $c->observations,
                ],
                'raw' => $c,
            ];
        }

        // Analyses Registre
        foreach ($analysesRegistre as $ar) {
            $date = $ar->date_analyse ? Carbon::parse($ar->date_analyse)->format('Y-m-d') : ($ar->created_at ? $ar->created_at->format('Y-m-d') : '');
            $nbExamens = $ar->examens ? $ar->examens->count() : 0;
            $activites[] = [
                'id' => 'analyse_registre-' . $ar->id,
                'type' => 'analyse',
                'type_label' => 'Analyse Médicale',
                'date' => $date,
                'heure' => $ar->created_at ? $ar->created_at->format('H:i') : '',
                'titre' => $ar->type_analyse ? 'Analyse ' . $ar->type_analyse : 'Examen de laboratoire',
                'diagnostic' => $ar->conclusion ?: null,
                'statut' => $ar->statut_paiement ?? 'non_paye',
                'statut_paiement' => $ar->statut_paiement,
                'montant' => $ar->montant ?? null,
                'personnel' => $ar->medecin_prescripteur ?? $ar->technicien,
                'details' => [
                    'type_analyse' => $ar->type_analyse,
                    'renseignement_clinique' => $ar->renseignement_clinique,
                    'conclusion' => $ar->conclusion,
                    'medecin_prescripteur' => $ar->medecin_prescripteur,
                    'technicien' => $ar->technicien,
                    'examens' => $ar->examens,
                    'nb_examens' => $nbExamens,
                ],
                'raw' => $ar,
            ];
        }

        // Analyses Legacy
        foreach ($analysesLegacy as $al) {
            $date = $al->date_analyse ? Carbon::parse($al->date_analyse)->format('Y-m-d') : ($al->created_at ? $al->created_at->format('Y-m-d') : '');
            $activites[] = [
                'id' => 'analyse_legacy-' . $al->id,
                'type' => 'analyse',
                'type_label' => 'Analyse Médicale',
                'date' => $date,
                'heure' => $al->created_at ? $al->created_at->format('H:i') : '',
                'titre' => $al->analyses ?: ($al->type_analyse ?: 'Analyse'),
                'diagnostic' => $al->resultat ?: null,
                'statut' => $al->statut ?? 'termine',
                'statut_paiement' => $al->statut,
                'montant' => $al->prix ?? null,
                'personnel' => $al->medecin_prescripteur ?? null,
                'details' => [
                    'analyses' => $al->analyses,
                    'renseignement_clinique' => $al->renseignement_clinique,
                    'resultat' => $al->resultat,
                ],
                'raw' => $al,
            ];
        }

        // TraitementPatients (Hospitalisations / Dossiers de traitement)
        foreach ($traitementPatients as $tp) {
            $date = $tp->created_at ? $tp->created_at->format('Y-m-d') : '';
            $statusLabel = match($tp->statut) {
                'hospitalise' => 'Hospitalisé',
                'traitement_continue' => 'Traitement continu',
                'observation' => 'En observation',
                'echographie' => 'Échographie',
                default => ucfirst(str_replace('_', ' ', $tp->statut ?? 'en cours'))
            };
            $activites[] = [
                'id' => 'traitement_patient-' . $tp->id,
                'type' => 'traitement',
                'type_label' => 'Hospitalisation / Traitement',
                'date' => $date,
                'heure' => $tp->created_at ? $tp->created_at->format('H:i') : '',
                'titre' => 'Dossier de soin — ' . $statusLabel,
                'diagnostic' => null,
                'statut' => $tp->statut ?? 'en_cours',
                'statut_label' => $statusLabel,
                'personnel' => $tp->personnel?->nom_complet ?? null,
                'details' => [
                    'statut' => $tp->statut,
                    'constantes' => [
                        'ta' => $tp->ta,
                        'temperature' => $tp->temperature,
                        'spo2' => $tp->spo2,
                        'fc' => $tp->fc,
                        'glycemie' => $tp->glycemie,
                    ],
                    'traitements' => $tp->traitements,
                    'signes_vitaux_historique' => $tp->signesVitauxHistorique,
                ],
                'raw' => $tp,
            ];
        }

        // Standalone Traitements
        foreach ($standaloneTraitements as $st) {
            $date = $st->date ? Carbon::parse($st->date)->format('Y-m-d') : ($st->created_at ? $st->created_at->format('Y-m-d') : '');
            $activites[] = [
                'id' => 'traitement_ligne-' . $st->id,
                'type' => 'traitement',
                'type_label' => 'Prescription / Traitement',
                'date' => $date,
                'heure' => $st->created_at ? $st->created_at->format('H:i') : '',
                'titre' => $st->medicament ?: 'Prescription médicamenteuse',
                'diagnostic' => null,
                'statut' => $st->fait ? 'fait' : 'en_cours',
                'statut_label' => $st->fait ? 'Fait' : 'En cours',
                'personnel' => null,
                'details' => [
                    'medicament' => $st->medicament,
                    'dosage' => $st->dose_1,
                    'nbr_jours' => $st->nbr_jours,
                    'heure_prise' => $st->heure_prise,
                    'notes' => $st->notes,
                ],
                'raw' => $st,
            ];
        }

        // Registre CPN / Echo
        foreach ($registreCpnEcho as $rce) {
            $date = $rce->date_registre ? Carbon::parse($rce->date_registre)->format('Y-m-d') : ($rce->created_at ? $rce->created_at->format('Y-m-d') : '');
            $typeLabel = $rce->type === 'CPN' ? 'Consultation Prénatale (CPN)' : ($rce->type === 'Échographie' ? 'Échographie Obstétricale' : ($rce->type ?: 'Écho / CPN'));
            $activites[] = [
                'id' => 'cpn_echo-' . $rce->id,
                'type' => 'echo_cpn',
                'type_label' => 'Échographie / CPN',
                'date' => $date,
                'heure' => $rce->created_at ? $rce->created_at->format('H:i') : '',
                'titre' => $typeLabel . ($rce->sa ? ' — ' . $rce->sa : ''),
                'diagnostic' => $rce->observations ?: ($rce->compte_rendu ?: null),
                'statut' => 'enregistre',
                'statut_label' => 'Enregistré',
                'personnel' => null,
                'details' => [
                    'type' => $rce->type,
                    'sa' => $rce->sa,
                    'ddr' => $rce->ddr ? Carbon::parse($rce->ddr)->format('d/m/Y') : null,
                    'dpa' => $rce->dpa ? Carbon::parse($rce->dpa)->format('d/m/Y') : null,
                    'dpa_echo' => $rce->dpa_echo ? Carbon::parse($rce->dpa_echo)->format('d/m/Y') : null,
                    'rdv_cpn' => $rce->rdv_cpn ? Carbon::parse($rce->rdv_cpn)->format('d/m/Y') : null,
                    'rdv_echo' => $rce->rdv_echo ? Carbon::parse($rce->rdv_echo)->format('d/m/Y') : null,
                    'gestite' => $rce->gestite,
                    'parite' => $rce->parite,
                    'presentation' => $rce->presentation,
                    'biometrie' => $rce->biometrie,
                    'placenta' => $rce->placenta,
                    'liquide_amniotique' => $rce->liquide_amniotique,
                    'compte_rendu' => $rce->compte_rendu,
                    'observations' => $rce->observations,
                ],
                'raw' => $rce,
            ];
        }

        // Echo CPN Legacy
        foreach ($echoCpnLegacy as $ec) {
            $date = $ec->created_at ? $ec->created_at->format('Y-m-d') : '';
            $activites[] = [
                'id' => 'echo_cpn_legacy-' . $ec->id,
                'type' => 'echo_cpn',
                'type_label' => 'Échographie / CPN',
                'date' => $date,
                'heure' => $ec->created_at ? $ec->created_at->format('H:i') : '',
                'titre' => 'Suivi Écho / CPN' . ($ec->sa ? ' — ' . $ec->sa : ''),
                'diagnostic' => null,
                'statut' => 'enregistre',
                'statut_label' => 'Enregistré',
                'personnel' => null,
                'details' => [
                    'sa' => $ec->sa,
                    'ddr' => $ec->ddr ? Carbon::parse($ec->ddr)->format('d/m/Y') : null,
                    'dpa_cpn' => $ec->dpa_cpn ? Carbon::parse($ec->dpa_cpn)->format('d/m/Y') : null,
                    'dpa_echo' => $ec->dpa_echo ? Carbon::parse($ec->dpa_echo)->format('d/m/Y') : null,
                ],
                'raw' => $ec,
            ];
        }

        // Registre PF (Planification Familiale)
        foreach ($registrePf as $rpf) {
            $date = $rpf->date_registre ? Carbon::parse($rpf->date_registre)->format('Y-m-d') : ($rpf->created_at ? $rpf->created_at->format('Y-m-d') : '');
            $activites[] = [
                'id' => 'registre_pf-' . $rpf->id,
                'type' => 'registre_pf',
                'type_label' => 'Planification Familiale',
                'date' => $date,
                'heure' => $rpf->created_at ? $rpf->created_at->format('H:i') : '',
                'titre' => 'Planification Familiale' . ($rpf->produit_ddr ? ' — ' . $rpf->produit_ddr : ''),
                'diagnostic' => null,
                'statut' => $rpf->rdv_status ?? 'enregistre',
                'statut_label' => $rpf->rdv_status_label ?? 'Enregistré',
                'personnel' => $rpf->agent_sante ?? null,
                'details' => [
                    'produit_ddr' => $rpf->produit_ddr,
                    'ddr_pourcent' => $rpf->ddr_pourcent,
                    'rdv' => $rpf->rdv ? Carbon::parse($rpf->rdv)->format('d/m/Y') : null,
                    'agent_sante' => $rpf->agent_sante,
                ],
                'raw' => $rpf,
            ];
        }

        // RDV
        foreach ($rdvs as $rdv) {
            $date = $rdv->date_rdv ? Carbon::parse($rdv->date_rdv)->format('Y-m-d') : ($rdv->created_at ? $rdv->created_at->format('Y-m-d') : '');
            $activites[] = [
                'id' => 'rdv-' . $rdv->id,
                'type' => 'rdv',
                'type_label' => 'Rendez-vous',
                'date' => $date,
                'heure' => $rdv->heure_rdv ? (is_string($rdv->heure_rdv) ? substr($rdv->heure_rdv, 0, 5) : Carbon::parse($rdv->heure_rdv)->format('H:i')) : '',
                'titre' => 'Rendez-vous' . ($rdv->motif ? ' — ' . $rdv->motif : ''),
                'diagnostic' => null,
                'statut' => $rdv->statut ?? 'planifie',
                'statut_label' => ucfirst($rdv->statut ?? 'planifié'),
                'personnel' => null,
                'details' => [
                    'motif' => $rdv->motif,
                    'statut' => $rdv->statut,
                    'notes' => $rdv->notes,
                ],
                'raw' => $rdv,
            ];
        }

        // Waiting Queue
        foreach ($waitingQueues as $wq) {
            $date = $wq->date_queue ? Carbon::parse($wq->date_queue)->format('Y-m-d') : ($wq->created_at ? $wq->created_at->format('Y-m-d') : '');
            $statusLabel = match($wq->status) {
                'en_attente' => 'En attente',
                'en_consultation' => 'En consultation',
                'termine' => 'Terminé',
                'annule' => 'Annulé',
                default => ucfirst(str_replace('_', ' ', $wq->status ?? ''))
            };
            $activites[] = [
                'id' => 'queue-' . $wq->id,
                'type' => 'waiting_queue',
                'type_label' => 'File d\'attente',
                'date' => $date,
                'heure' => $wq->created_at ? $wq->created_at->format('H:i') : '',
                'titre' => 'Ticket ' . ($wq->ticket_number ?? '#' . $wq->id) . ($wq->priority === 'urgence' ? ' (URGENCE)' : ''),
                'diagnostic' => null,
                'statut' => $wq->status ?? 'termine',
                'statut_label' => $statusLabel,
                'personnel' => null,
                'details' => [
                    'ticket_number' => $wq->ticket_number,
                    'priority' => $wq->priority,
                    'status' => $wq->status,
                    'notes' => $wq->notes,
                ],
                'raw' => $wq,
            ];
        }

        // Documents Médicaux
        foreach ($medicalDocuments as $md) {
            $date = $md->uploaded_at ? Carbon::parse($md->uploaded_at)->format('Y-m-d') : ($md->created_at ? $md->created_at->format('Y-m-d') : '');
            $activites[] = [
                'id' => 'document-' . $md->id,
                'type' => 'medical_document',
                'type_label' => 'Document médical',
                'date' => $date,
                'heure' => $md->uploaded_at ? $md->uploaded_at->format('H:i') : '',
                'titre' => $md->title ?: 'Document médical',
                'diagnostic' => null,
                'statut' => 'disponible',
                'statut_label' => 'Disponible',
                'personnel' => null,
                'details' => [
                    'document_type' => $md->document_type,
                    'file_path' => $md->file_path,
                    'notes' => $md->notes,
                ],
                'raw' => $md,
            ];
        }

        // Tri chronologique décroissant (plus récent au plus ancien)
        usort($activites, function ($a, $b) {
            $dateComp = strcmp($b['date'] ?? '', $a['date'] ?? '');
            if ($dateComp !== 0) return $dateComp;
            return strcmp($b['heure'] ?? '', $a['heure'] ?? '');
        });

        $analysesCombined = $analysesRegistre->concat($analysesLegacy);
        $echoCombined = $registreCpnEcho->concat($echoCpnLegacy);

        return [
            'consultations' => $consultations,
            'analyses' => $analysesCombined,
            'analyses_registre' => $analysesRegistre,
            'traitementPatients' => $traitementPatients,
            'traitement_patients' => $traitementPatients,
            'traitements' => $standaloneTraitements,
            'registre_cpn_echo' => $registreCpnEcho,
            'echo_cpn' => $echoCombined,
            'registre_pf' => $registrePf,
            'rdvs' => $rdvs,
            'waiting_queues' => $waitingQueues,
            'medical_documents' => $medicalDocuments,
            'activites' => $activites,
            'counts' => [
                'total' => count($activites),
                'consultations' => $consultations->count(),
                'analyses' => $analysesCombined->count(),
                'traitements' => $traitementPatients->count() + $standaloneTraitements->count(),
                'echo_cpn' => $echoCombined->count(),
                'registre_pf' => $registrePf->count(),
                'rdvs' => $rdvs->count(),
                'waiting_queues' => $waitingQueues->count(),
                'medical_documents' => $medicalDocuments->count(),
            ]
        ];
    }

    /**
     * Update the specified patient
     */
    public function update(Request $request, $id): JsonResponse
    {
        $patient = Patient::find($id);
        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $validator = Validator::make($request->all(), Patient::validationRulesUpdate());

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();
            $patient->update($validator->validated());
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Patient mis à jour avec succès',
                'data'    => $patient
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du patient',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Toggle urgence status for a patient
     */
    public function toggleUrgence($id): JsonResponse
    {
        try {
            $patient = Patient::find($id);
            if (!$patient) {
                return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
            }

            $patient->urgence = !$patient->urgence;
            $patient->save();

            return response()->json([
                'success' => true,
                'message' => $patient->urgence ? 'Patient passé en mode urgence' : 'Patient retiré du mode urgence',
                'data'    => ['urgence' => $patient->urgence],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du changement de statut urgence',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified patient (soft delete)
     */
    public function destroy($id): JsonResponse
    {
        try {
            \Log::info('Deleting patient ID: ' . $id);
            $patient = Patient::find($id);
            if (!$patient) {
                \Log::error('Patient not found: ' . $id);
                return response()->json([
                    'success' => false,
                    'message' => 'Patient introuvable'
                ], 404);
            }

            $etablissementId = $patient->etablissement_id;
            \Log::info('Deleting patient, etablissement_id: ' . $etablissementId);
            $patient->forceDelete();
            \Log::info('Patient deleted successfully');

            try {
                $subscription = \App\Models\Etablissement::find($etablissementId)?->activeSubscription;
                if ($subscription) {
                    $subscription->decrementUsage('patients');
                }
            } catch (\Exception $e) {
                \Log::error('Subscription decrement error: ' . $e->getMessage());
            }

            return response()->json([
                'success' => true,
                'message' => 'Patient supprimé avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du patient',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get patient complete medical record for PDF export
     */
    public function dossierMedical($id): JsonResponse
    {
        $patient = Patient::with('personnel')->find($id);
        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $activities = $this->getPatientCompleteActivities($patient);
        $patientData = array_merge($patient->toArray(), $activities);

        return response()->json([
            'success' => true,
            'data' => [
                'patient' => $patientData,
                'statistics' => [
                    'nb_consultations' => $activities['counts']['consultations'],
                    'nb_analyses' => $activities['counts']['analyses'],
                    'nb_traitements' => $activities['counts']['traitements'],
                    'nb_echo_cpn' => $activities['counts']['echo_cpn'],
                    'nb_registre_pf' => $activities['counts']['registre_pf'],
                    'nb_rdvs' => $activities['counts']['rdvs'],
                    'nb_activites_total' => $activities['counts']['total'],
                    'derniere_consultation' => $activities['consultations']->first()
                ]
            ]
        ]);
    }

    /**
     * Get patient statistics
     */
    public function statistics(Request $request): JsonResponse
    {
        $etabId = $this->resolveEtablissementId($request);

        $query = Patient::selectRaw('
            COUNT(*) as total_patients,
            SUM(CASE WHEN sexe = "M" THEN 1 ELSE 0 END) as patients_hommes,
            SUM(CASE WHEN sexe = "F" THEN 1 ELSE 0 END) as patients_femmes,
            SUM(CASE WHEN MONTH(created_at) = ? AND YEAR(created_at) = ? THEN 1 ELSE 0 END) as patients_ce_mois
        ', [now()->month, now()->year]);

        if ($etabId) {
            $query->where('etablissement_id', $etabId);
        }

        $stats = $query->first();

        return response()->json(['success' => true, 'data' => $stats]);
    }

    /**
     * Etablissement auquel la requête a accès : en-tête `X-Etablissement-Id`
     * (positionne le contexte pour le personnel comme pour l'index), token
     * d'établissement, puis agent authentifié.
     */
    private function resolveEtablissementId(Request $request): ?int
    {
        $etabId = $request->header('X-Etablissement-Id') ?? $request->get('etablissement_id');

        if ($etabId) {
            return (int) $etabId;
        }

        $user = auth()->user() ?? $request->user();

        if ($user instanceof Etablissement) {
            return (int) $user->id;
        }

        return !empty($user?->etablissement_id) ? (int) $user->etablissement_id : null;
    }

    /**
     * Search patients with advanced filters
     */
    public function search(Request $request): JsonResponse
    {
        try {
            $q = trim($request->get('q', ''));
            
            if (strlen($q) < 2) {
                return response()->json(['success' => true, 'data' => []]);
            }

            $patients = Patient::where(function($query) use ($q) {
                $query->where('nom',    'LIKE', "%{$q}%")
                      ->orWhere('prenom', 'LIKE', "%{$q}%")
                      ->orWhere('phone',  'LIKE', "%{$q}%");
            })->limit(10)->get();

            return response()->json([
                'success' => true,
                'data'    => $patients->map(fn($p) => [
                    'id'          => $p->id,
                    'nom'         => $p->nom         ?? '',
                    'prenom'      => $p->prenom       ?? '',
                    'phone'       => $p->phone        ?? '',
                    // Alias `telephone` : consommé par PatientSearchInput et les
                    // formulaires de saisie. Sans lui le champ téléphone
                    // s'affiche vide malgré une valeur en base.
                    'telephone'   => $p->phone        ?? '',
                    'age'         => $p->age          ?? '',
                    'sexe'        => $p->sexe         ?? '',
                    'adresse'     => $p->adresse      ?? '',
                    'address'     => $p->adresse      ?? '',
                    'profession'  => $p->profession   ?? '',
                    'nom_complet' => trim(($p->prenom ?? '') . ' ' . ($p->nom ?? '')),
                ])
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => true, 'data' => []]);
        }
    }

    /**
     * Get patient's upcoming appointments
     */
    public function upcomingAppointments($id): JsonResponse
    {
        $patient = Patient::find($id);
        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $appointments = $patient->rdv()
            ->where('date_rdv', '>=', now())
            ->orderBy('date_rdv')
            ->with(['utilisateur'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $appointments
        ]);
    }

    /**
     * Get patient's medical summary
     */
    public function medicalSummary($id): JsonResponse
    {
        $patient = Patient::withCount([
                'consultations', 'analyses', 'rdv'
            ])
            ->with([
                'lastConsultation',
                'rdv' => fn($q) => $q->where('date_rdv', '>=', now())->orderBy('date_rdv'),
                'analyses' => fn($q) => $q->orderBy('date_analyse', 'desc')->take(5),
            ])
            ->find($id);

        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $summary = [
            'patient' => $patient,
            'derniere_consultation' => $patient->lastConsultation->first(),
            'statistiques' => [
                'nb_consultations' => $patient->consultations_count,
                'nb_analyses' => $patient->analyses_count,
                'nb_rdv' => $patient->rdv_count,
            ],
            'prochain_rdv' => $patient->rdv->first(),
            'dernieres_analyses' => $patient->analyses,
        ];

        return response()->json([
            'success' => true,
            'data' => $summary
        ]);
    }

    /**
     * Bulk update patients
     */
    public function bulkUpdate(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'patient_ids' => 'required|array',
            'patient_ids.*' => 'exists:patients,id',
            'updates' => 'required|array',
            'updates.*' => 'string|max:255'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        $allowedFields = ['urgence', 'is_active', 'actif', 'notes', 'etablissement_id'];
        $updates = array_intersect_key($request->updates, array_flip($allowedFields));
        if (empty($updates)) {
            return response()->json(['success' => false, 'message' => 'Aucun champ valide fourni'], 422);
        }

        try {
            DB::beginTransaction();

            $updated = Patient::whereIn('id', $request->patient_ids)
                ->update($updates);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => "{$updated} patient(s) mis à jour(s) avec succès",
                'data' => ['updated_count' => $updated]
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour groupée',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export patients data
     */
    public function export(Request $request): JsonResponse
    {
        $query = Patient::withCount(['consultations', 'analyses'])
            ->with('lastConsultation');

        // Sans ce filtre l'export renverrait les patients de toutes les
        // structures hébergées par la base.
        $etabId = $this->resolveEtablissementId($request);
        if ($etabId) {
            $query->where('etablissement_id', $etabId);
        }

        // Apply same filters as search
        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->date_fin);
        }
        // La colonne `actif` n'existe pas sur tous les schémas installés : sans
        // cette protection le simple filtre « actifs » ferait échouer l'export.
        if ($request->filled('actif') && Schema::hasColumn('patients', 'actif')) {
            $query->where('actif', $request->boolean('actif'));
        }

        $exportData = [];
        // `chunkById` (et un tri par id) plutôt que `chunk` trié sur created_at :
        // sans quoi les patients partageant la même date de création peuvent
        // disparaître de l'export.
        $query->orderBy('id')->chunkById(200, function ($patients) use (&$exportData) {
            foreach ($patients as $patient) {
                $exportData[] = [
                    'N° Dossier' => $patient->numero_dossier ?? '',
                    'ID' => $patient->id,
                    'Nom' => $patient->nom ?? '',
                    'Prénom' => $patient->prenom ?? '',
                    'Âge' => $patient->age ?? 0,
                    'Sexe' => $patient->sexe ?? '',
                    'Téléphone' => $patient->phone ?? '',
                    'Email' => $patient->email ?? '',
                    'Adresse' => $patient->address ?? '',
                    'Profession' => $patient->profession ?? '',
                    'Groupe Sanguin' => $patient->groupe_sanguin ?? $patient->blood_type ?? '',
                    'Date de Naissance' => $patient->date_of_birth?->format('Y-m-d') ?? '',
                    // Certains patients importés n'ont pas de created_at : sans
                    // null-safe, l'export complet partait en 500.
                    'Date Création' => $patient->created_at?->format('Y-m-d H:i:s') ?? '',
                    'Nb Consultations' => $patient->consultations_count,
                    'Nb Analyses' => $patient->analyses_count,
                    'Dernière Consultation' => $patient->lastConsultation?->first()?->date ?? '',
                ];
            }
        });

        return response()->json([
            'success' => true,
            'data' => $exportData,
            'filename' => 'patients_' . now()->format('Y-m-d') . '.csv'
        ]);
    }
}
