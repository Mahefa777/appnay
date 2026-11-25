<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\RegistreCpnEchoController;
use App\Http\Controllers\Api\MaterielController;
use App\Http\Controllers\Api\AnalyseRegistreController;
use App\Http\Controllers\Api\TraitementController;
use App\Http\Controllers\Api\MedicineController;
use App\Http\Controllers\Api\EtablissementAuthController;
use App\Http\Controllers\Api\PersonnelAuthController;
use App\Support\Roles;

// API routes for medical center management

// Réponse explicite pour les preflights CORS : aucun middleware métier/authentification.
Route::options('/{path}', fn () => response('', 204))->where('path', '.*');

// Diagnostic temporaire de la connexion d'authentification.
Route::get('/diagnostics/auth', function () {
    try {
        \Illuminate\Support\Facades\DB::select('SELECT 1');
        $superadmin = \App\Models\User::where('email', 'madascripttritor@salama.com')->first();

        return response()->json([
            'database' => 'ok',
            'superadmin_exists' => (bool) $superadmin,
            'superadmin_role' => $superadmin?->role,
            'superadmin_active' => $superadmin ? (bool) $superadmin->is_active : null,
        ]);
    } catch (\Throwable $e) {
        report($e);

        return response()->json([
            'database' => 'error',
            'exception' => get_class($e),
            'message' => $e->getMessage(),
        ], 500);
    }
});

// ── Routes accessibles avec token établissement ──────────────
// Chaque groupe passe par `etablissement-auth` : le jeton est validé et
// l'en-tête X-Etablissement-Id est confronté à l'établissement du jeton.
// Sans cela, un simple en-tête (sans mot de passe) suffisait à lire ou
// modifier les données de n'importe quel centre médical.

// Medicines — module pharmacy (toujours disponible)
Route::middleware(['etablissement-auth', 'module:pharmacy'])->group(function () {
    // Route statique AVANT /medicines/{id} : sinon « movements » serait
    // interprété comme un identifiant de médicament.
    Route::get('/medicines/movements',      [MedicineController::class, 'allStockMovements']);
    Route::get('/medicines/statistiques',  [MedicineController::class, 'statistiques']);
    Route::get('/medicines/categories',    [MedicineController::class, 'categories']);
    // « stock-alerts » DOIT rester avant /{id} : sinon Laravel l'interprète
    // comme un identifiant et la route renvoie 404.
    Route::get('/medicines/stock-alerts',  [MedicineController::class, 'stockAlerts']);
    Route::get('/medicines',               [MedicineController::class, 'index']);
    Route::post('/medicines',              [MedicineController::class, 'store']);
    Route::get('/medicines/{id}',          [MedicineController::class, 'show']);
    Route::put('/medicines/{id}',          [MedicineController::class, 'update']);
    Route::delete('/medicines/{id}',       [MedicineController::class, 'destroy']);
});

// Matériel — module equipment
Route::middleware(['etablissement-auth', 'module:equipment'])->group(function () {
    Route::get('/materiel/statistiques',  [MaterielController::class, 'statistiques']);
    Route::get('/materiel/categories',    [MaterielController::class, 'categories']);
    Route::get('/materiel',               [MaterielController::class, 'index']);
    Route::post('/materiel',              [MaterielController::class, 'store']);
    Route::get('/materiel/{id}',          [MaterielController::class, 'show']);
    Route::put('/materiel/{id}',          [MaterielController::class, 'update']);
    Route::delete('/materiel/{id}',       [MaterielController::class, 'destroy']);
});

// Consultations — module consultations (core, toujours disponible)
Route::middleware(['etablissement-auth', 'module:consultations'])->group(function () {
    // Routes statiques AVANT /{id} : sinon « by-date » ou « statistiques »
    // seraient interprétés comme des identifiants (404).
    Route::get('/consultations/by-date',       [App\Http\Controllers\Api\ConsultationController::class, 'getByDateRange']);
    Route::get('/consultations/statistiques', [App\Http\Controllers\Api\ConsultationController::class, 'statistiques']);
    Route::get('/consultations',              [App\Http\Controllers\Api\ConsultationController::class, 'index']);
    Route::post('/consultations',             [App\Http\Controllers\Api\ConsultationController::class, 'store']);
    Route::get('/consultations/{id}',         [App\Http\Controllers\Api\ConsultationController::class, 'show']);
    Route::put('/consultations/{id}',         [App\Http\Controllers\Api\ConsultationController::class, 'update']);
    Route::delete('/consultations/{id}',      [App\Http\Controllers\Api\ConsultationController::class, 'destroy']);
});

// Patients — module patients (core, toujours disponible)
Route::middleware(['etablissement-auth', 'module:patients'])->group(function () {
    // Routes statiques AVANT /patients/{id} : déclarées après, « export » et
    // « statistics » seraient rattrapés par /{id} et renverraient un 404
    // « Patient introuvable » au lieu des données attendues.
    Route::get('/patients/search', [App\Http\Controllers\Api\PatientController::class, 'search']);
    Route::get('/patients/statistics', [App\Http\Controllers\Api\PatientController::class, 'statistics']);
    Route::get('/patients/export', [App\Http\Controllers\Api\PatientController::class, 'export']);
    Route::post('/patients/bulk-update', [App\Http\Controllers\Api\PatientController::class, 'bulkUpdate']);
    Route::get('/patients',        [App\Http\Controllers\Api\PatientController::class, 'index']);
    // La limite d'abonnement est v�rifi�e ici : c'est la route r�ellement
    // atteinte pour POST /patients. Sans ce middleware, un centre en formule
    // � Standard � (4 patients max) pouvait en cr�er sans limite.
    Route::post('/patients',       [App\Http\Controllers\Api\PatientController::class, 'store'])
        ->middleware('limits:patients');
    Route::get('/patients/{id}',   [App\Http\Controllers\Api\PatientController::class, 'show']);
    Route::put('/patients/{id}',   [App\Http\Controllers\Api\PatientController::class, 'update']);
    Route::delete('/patients/{id}',[App\Http\Controllers\Api\PatientController::class, 'destroy']);
});

// Traitements — module treatments
Route::middleware(['etablissement-auth', 'module:treatments'])->group(function () {
    Route::get('/traitements/statistiques', [TraitementController::class, 'statistiques']);
    Route::get('/traitements',              [TraitementController::class, 'index']);
    Route::post('/traitements',             [TraitementController::class, 'store']);
    Route::get('/traitements/{id}',         [TraitementController::class, 'show']);
    Route::put('/traitements/{id}',         [TraitementController::class, 'update']);
    Route::delete('/traitements/{id}',      [TraitementController::class, 'destroy']);
});

// Registre PF — module registre_pf (disponible dans tous les plans)
Route::middleware(['etablissement-auth', 'module:registre_pf'])->group(function () {
    Route::get('/registre-pf/statistiques', [App\Http\Controllers\Api\RegistrePfController::class, 'statistiques']);
    Route::get('/registre-pf/alertes',      [App\Http\Controllers\Api\RegistrePfController::class, 'alertes']);
    Route::get('/registre-pf',              [App\Http\Controllers\Api\RegistrePfController::class, 'index']);
    Route::post('/registre-pf',             [App\Http\Controllers\Api\RegistrePfController::class, 'store']);
    Route::get('/registre-pf/{id}',         [App\Http\Controllers\Api\RegistrePfController::class, 'show']);
    Route::put('/registre-pf/{id}',         [App\Http\Controllers\Api\RegistrePfController::class, 'update']);
    Route::delete('/registre-pf/{id}',      [App\Http\Controllers\Api\RegistrePfController::class, 'destroy']);
});

// Registre CPN/Echo — module registre_cpn (disponible dans tous les plans)
Route::middleware(['etablissement-auth', 'module:registre_cpn'])->group(function () {
    Route::get('/registre-cpn-echo/statistiques', [RegistreCpnEchoController::class, 'statistiques']);
    Route::get('/registre-cpn-echo/alertes',      [RegistreCpnEchoController::class, 'alertes']);
    Route::get('/registre-cpn-echo',              [RegistreCpnEchoController::class, 'index']);
    Route::post('/registre-cpn-echo',             [RegistreCpnEchoController::class, 'store']);
    Route::get('/registre-cpn-echo/{id}',         [RegistreCpnEchoController::class, 'show']);
    Route::put('/registre-cpn-echo/{id}',         [RegistreCpnEchoController::class, 'update']);
    Route::delete('/registre-cpn-echo/{id}',      [RegistreCpnEchoController::class, 'destroy']);
});



// ── Routes authentifiées (jeton personnel ou établissement) ────────
// Le middleware `etablissement-auth` valide le jeton et refuse toute
// requête dont l'en-tête X-Etablissement-Id ne correspond pas à l'établissement
// du jeton. Avant, cet en-tête seul suffisait à lire les données d'un autre
// centre médical sans aucun mot de passe.
Route::middleware('etablissement-auth')->group(function () {

// Dashboard
Route::get('/dashboard/stats',         [App\Http\Controllers\Api\DashboardController::class, 'stats']);
Route::get('/dashboard/monthly-stats', [App\Http\Controllers\Api\DashboardController::class, 'monthlyStats']);

// Notifications
Route::get('/notifications',           [App\Http\Controllers\Api\NotificationController::class, 'index']);
Route::put('/notifications/{id}/read', [App\Http\Controllers\Api\NotificationController::class, 'markAsRead']);
Route::put('/notifications/read-all',  [App\Http\Controllers\Api\NotificationController::class, 'markAllAsRead']);

// Parametres de l'etablissement :
//   - Lecture  : ouverte a tout utilisateur authentifie (le nom du centre et
//               la devise sont affiches dans l en-tete de l application).
//   - Ecriture : reservee a l administrateur. Un medecin ou un infirmier ne
//               doivent pas pouvoir modifier l identite ni la grille tarifaire.
Route::get('/admin/parametres',        [App\Http\Controllers\Api\ParametresCentreController::class, 'index']);
Route::put('/admin/parametres',        [App\Http\Controllers\Api\ParametresCentreController::class, 'update'])
    ->middleware('personnel-role:' . Roles::ADMIN);

}); // fin du groupe etablissement-auth
// ── Routes protégées par authentification personnel ──
Route::middleware('personnel')->group(function () {

// Recherche globale
Route::get('/search',                  [App\Http\Controllers\Api\GlobalSearchController::class, 'search']);
Route::get('/search/global',           [App\Http\Controllers\Api\GlobalSearchController::class, 'search']);


// Patients (routes suppl�mentaires)
// La cr�ation est d�j� d�clar�e plus haut (groupe � module:patients �)
// AVEC le middleware `limits:patients`. La red�clarer ici n'aurait aucun
// effet : Laravel retient la premi�re correspondance.
Route::prefix('patients')->group(function () {
    // Les routes statiques (search / statistics / export / bulk-update) sont
    // déclarées dans le groupe « module:patients » plus haut : ici elles
    // arriveraient après /patients/{id} et ne seraient jamais atteintes.
    Route::put('/{id}/toggle-urgence', [App\Http\Controllers\Api\PatientController::class, 'toggleUrgence']);
    Route::get('/{id}/appointments', [App\Http\Controllers\Api\PatientController::class, 'upcomingAppointments']);
    Route::get('/{id}/medical-summary', [App\Http\Controllers\Api\PatientController::class, 'medicalSummary']);
    Route::get('/{id}/dossier-medical', [App\Http\Controllers\Api\PatientController::class, 'dossierMedical']);
});

// Appointments
Route::prefix('appointments')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\AppointmentController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\AppointmentController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\AppointmentController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\AppointmentController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\AppointmentController::class, 'destroy']);
    Route::get('/patient/{patientId}', [App\Http\Controllers\Api\AppointmentController::class, 'getByPatient']);
});

// Rendez-vous (RDV - Agenda Médical)
Route::prefix('rdv')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\RdvController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\RdvController::class, 'store']);
    Route::get('/agenda', [App\Http\Controllers\Api\RdvController::class, 'getAgenda']);
    Route::get('/stats', [App\Http\Controllers\Api\RdvController::class, 'stats']);
    Route::get('/salles', [App\Http\Controllers\Api\RdvController::class, 'getSalles']);
    Route::get('/today', [App\Http\Controllers\Api\RdvController::class, 'getToday']);
    Route::get('/week', [App\Http\Controllers\Api\RdvController::class, 'getWeek']);
    Route::get('/patient/{patientId}', [App\Http\Controllers\Api\RdvController::class, 'getByPatient']);
    Route::get('/medecin/{medecinId}', [App\Http\Controllers\Api\RdvController::class, 'getByMedecin']);
    Route::put('/{id}/statut', [App\Http\Controllers\Api\RdvController::class, 'updateStatut']);
    Route::put('/{id}/confirm', [App\Http\Controllers\Api\RdvController::class, 'confirm']);
    Route::put('/{id}/waiting-room', [App\Http\Controllers\Api\RdvController::class, 'sendToWaitingRoom']);
    Route::put('/{id}/absent', [App\Http\Controllers\Api\RdvController::class, 'markAbsent']);
    Route::put('/{id}/cancel', [App\Http\Controllers\Api\RdvController::class, 'cancel']);
    Route::put('/{id}/complete', [App\Http\Controllers\Api\RdvController::class, 'complete']);
    Route::get('/{id}', [App\Http\Controllers\Api\RdvController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\RdvController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\RdvController::class, 'destroy']);
});

// Notifications globales (déplacées hors du groupe personnel)

// Utilisateurs (liste simple pour les dropdowns RDV - utilise Personnel)
Route::get('/utilisateurs/liste', function () {
    try {
        $medecins = \App\Models\Personnel::select('id', 'nom', 'prenom', 'poste')
            ->whereIn('poste', [Roles::MEDECIN, Roles::SAGEFEMME])
            ->where('is_active', true)
            ->orderBy('prenom')
            ->get()
            ->map(function ($p) {
                return [
                    'id'           => $p->id,
                    'nom'          => $p->nom,
                    'prenom'       => $p->prenom,
                    'nom_complet'  => $p->nom_complet,
                    'role'         => $p->poste,
                    'role_libelle' => ucfirst($p->poste),
                ];
            });
        return response()->json(['success' => true, 'data' => $medecins]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
    }
});

// Doctors
Route::prefix('doctors')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\DoctorController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\DoctorController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\DoctorController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\DoctorController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\DoctorController::class, 'destroy']);
    
    // Availability and schedule endpoints
    Route::get('/{id}/availability', [App\Http\Controllers\Api\DoctorController::class, 'availability']);
    Route::get('/{id}/weekly-schedule', [App\Http\Controllers\Api\DoctorController::class, 'weeklySchedule']);
    Route::get('/{id}/statistics', [App\Http\Controllers\Api\DoctorController::class, 'statistics']);
    Route::put('/{id}/availability', [App\Http\Controllers\Api\DoctorController::class, 'updateAvailability']);
});

// Medical Services (Catalogue public/interne)
Route::prefix('services')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\ServiceController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\ServiceController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\ServiceController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\ServiceController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\ServiceController::class, 'destroy']);
});

// ── SESSIONS DE SOINS (CARE SESSIONS) ──
Route::prefix('care-sessions')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\CareSessionController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\CareSessionController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\CareSessionController::class, 'show']);
    Route::get('/{id}/timeline', [App\Http\Controllers\Api\CareSessionController::class, 'timeline']);
    Route::get('/patient/{patientId}/active', [App\Http\Controllers\Api\CareSessionController::class, 'getActiveForPatient']);
    Route::get('/{id}/billable-items', [App\Http\Controllers\Api\CareSessionController::class, 'billableItems']);
    Route::post('/{id}/ready-to-bill', [App\Http\Controllers\Api\CareSessionController::class, 'readyToBill']);
    Route::post('/{id}/close', [App\Http\Controllers\Api\CareSessionController::class, 'close']);
    Route::post('/{id}/cancel', [App\Http\Controllers\Api\CareSessionController::class, 'cancel']);
    Route::post('/{id}/generate-invoice', [App\Http\Controllers\Api\InvoiceController::class, 'generateFromSession']);
    Route::delete('/{id}', [App\Http\Controllers\Api\CareSessionController::class, 'destroy']);
});

// ── ÉLÉMENTS FACTURABLES (BILLING ITEMS) ──
Route::prefix('billing-items')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\BillingItemController::class, 'index']);
    Route::post('/{id}/cancel', [App\Http\Controllers\Api\BillingItemController::class, 'cancel']);
    Route::post('/{id}/free', [App\Http\Controllers\Api\BillingItemController::class, 'markFree']);
});

// ── CATALOGUE DE TARIFS (ADMIN / GÉRANT UNIQUEMENT) ──
Route::prefix('billing/catalog')->middleware('personnel-role:' . Roles::ADMIN)->group(function () {
    Route::get('/', [App\Http\Controllers\Api\BillingServiceController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\BillingServiceController::class, 'store']);
    Route::put('/{id}', [App\Http\Controllers\Api\BillingServiceController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\BillingServiceController::class, 'destroy']);
    Route::patch('/{id}/price', [App\Http\Controllers\Api\BillingServiceController::class, 'updatePrice']);
    Route::patch('/{id}/status', [App\Http\Controllers\Api\BillingServiceController::class, 'toggleStatus']);
});

// ── FACTURATION & ENCAISSEMENT (INVOICES & PAYMENTS) ──
Route::prefix('invoices')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\InvoiceController::class, 'index']);
    Route::get('/{id}', [App\Http\Controllers\Api\InvoiceController::class, 'show']);
    Route::post('/{id}/issue', [App\Http\Controllers\Api\InvoiceController::class, 'issue']);
    Route::post('/{id}/cancel', [App\Http\Controllers\Api\InvoiceController::class, 'cancel']);
    Route::post('/{id}/payments', [App\Http\Controllers\PaymentController::class, 'store']);
    Route::get('/patient/{patientId}', [App\Http\Controllers\Api\InvoiceController::class, 'getByPatient']);
});

Route::prefix('payments')->group(function () {
    Route::get('/', [App\Http\Controllers\PaymentController::class, 'index']);
    Route::post('/', [App\Http\Controllers\PaymentController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\PaymentController::class, 'show']);
    Route::post('/{id}/void', [App\Http\Controllers\PaymentController::class, 'void']);
});

// ── JOURNAL D'AUDIT FINANCIER ──
Route::get('/financial-audit-logs', [App\Http\Controllers\Api\FinancialAuditController::class, 'index'])->middleware('personnel-role:' . Roles::ADMIN);

// Consultations (routes supplémentaires)
Route::prefix('consultations')->group(function () {
    Route::get('/patient/{patientId}', [App\Http\Controllers\Api\ConsultationController::class, 'getByPatient']);
    Route::get('/doctor/{doctorId}', [App\Http\Controllers\Api\ConsultationController::class, 'getByDoctor']);
    Route::get('/by-date', [App\Http\Controllers\Api\ConsultationController::class, 'getByDateRange']);
});

// Registre PF (routes supplémentaires)
Route::prefix('registre-pf')->group(function () {
    Route::post('/', [App\Http\Controllers\Api\RegistrePfController::class, 'store']);
    Route::get('/export', [App\Http\Controllers\Api\RegistrePfController::class, 'export']);
});

// Registre CPN/Echo (routes supplémentaires - aucune pour le moment)

// Matériel (routes supplémentaires - aucune pour le moment)

// Analyses Registre — module laboratory
Route::middleware(['etablissement-auth', 'module:laboratory'])->prefix('analyses-registre')->group(function () {
    Route::get('/', [AnalyseRegistreController::class, 'index']);
    Route::post('/', [AnalyseRegistreController::class, 'store']);
    Route::get('/statistiques', [AnalyseRegistreController::class, 'statistiques']);
    Route::get('/{id}', [AnalyseRegistreController::class, 'show']);
    Route::put('/{id}', [AnalyseRegistreController::class, 'update']);
    Route::delete('/{id}', [AnalyseRegistreController::class, 'destroy']);
});

// Traitements (routes supplémentaires) — module treatments
Route::middleware('module:treatments')->group(function () {
    Route::put('/traitements/{id}/fait', [\App\Http\Controllers\Api\TraitementController::class, 'markAsFait']);
    Route::get('/traitements/{id}/signes-vitaux', [TraitementController::class, 'getSignesVitauxHistory']);
    Route::post('/traitements/{id}/signes-vitaux', [TraitementController::class, 'addSignesVitaux']);
    // Une prise peut être corrigée ou annulée après coup (changement d'heure de
    // mesure, erreur de saisie) : l'historique garde une ligne par test.
    Route::put('/traitements/{id}/signes-vitaux/{signeId}', [TraitementController::class, 'updateSignesVitaux']);
    Route::delete('/traitements/{id}/signes-vitaux/{signeId}', [TraitementController::class, 'destroySignesVitaux']);
});


// Routes alternatives pour statistiques et alertes (contournement)
Route::get('/registre-pf-stats-simple', function() {
    try {
        $total = \App\Models\RegistrePf::count();
        $rdvAujourdHui = \App\Models\RegistrePf::whereNotNull('rdv')->whereDate('rdv', \Carbon\Carbon::today())->count();
        $rdvAvenir = \App\Models\RegistrePf::whereNotNull('rdv')
            ->where('rdv', '>', \Carbon\Carbon::today())
            ->where('rdv', '<=', \Carbon\Carbon::now()->addDays(7))
            ->count();
        $rdvEnRetard = \App\Models\RegistrePf::whereNotNull('rdv')
            ->where('rdv', '<', \Carbon\Carbon::today())
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'rdv_aujourdhui' => $rdvAujourdHui,
                'rdv_avenir' => $rdvAvenir,
                'rdv_en_retard' => $rdvEnRetard,
            ]
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Erreur: ' . $e->getMessage(),
            'data' => [
                'total' => 0,
                'rdv_aujourdhui' => 0,
                'rdv_avenir' => 0,
                'rdv_en_retard' => 0,
            ]
        ], 500);
    }
});

Route::get('/registre-pf-alertes-simple', function() {
    try {
        $rdvAujourdHui = \App\Models\RegistrePf::whereNotNull('rdv')
            ->whereDate('rdv', \Carbon\Carbon::today())
            ->orderBy('rdv')
            ->get();

        $rdvBientot = \App\Models\RegistrePf::whereNotNull('rdv')
            ->where('rdv', '>', \Carbon\Carbon::today())
            ->where('rdv', '<=', \Carbon\Carbon::now()->addDays(3))
            ->orderBy('rdv')
            ->get();
        
        $rdvEnRetard = \App\Models\RegistrePf::whereNotNull('rdv')
            ->where('rdv', '<', \Carbon\Carbon::today())
            ->orderBy('rdv', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'rdv_aujourdhui' => $rdvAujourdHui,
                'rdv_bientot' => $rdvBientot,
                'rdv_en_retard' => $rdvEnRetard,
            ]
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Erreur: ' . $e->getMessage(),
            'data' => [
                'rdv_aujourdhui' => collect(),
                'rdv_bientot' => collect(),
                'rdv_en_retard' => collect(),
            ]
        ], 500);
    }
});

Route::get('/registre-pf-export-simple', function() {
    try {
        $registres = \App\Models\RegistrePf::orderBy('created_at', 'desc')->get();
        
        $exportData = $registres->map(function ($registre) {
            return [
                'Date Registre' => $registre->date_registre ?? $registre->created_at->format('Y-m-d'),
                'Nom et Prénom' => $registre->nom_et_prenom,
                'Âge' => $registre->age,
                'ADD / Tel / Prof' => $registre->add_tel_prof,
                'Produit / DDR' => $registre->produit_ddr,
                'DDR %' => $registre->ddr_pourcent,
                'RDV' => $registre->rdv,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $exportData,
            'filename' => 'registre_pf_' . \Carbon\Carbon::now()->format('Y-m-d') . '.csv'
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Erreur: ' . $e->getMessage(),
            'data' => [],
            'filename' => 'registre_pf_' . \Carbon\Carbon::now()->format('Y-m-d') . '.csv'
        ], 500);
    }
});

// Dashboard (routes supplémentaires)
Route::post('/dashboard/clear-cache', [App\Http\Controllers\Api\DashboardController::class, 'clearCache']);

// Statistiques globales
Route::prefix('stats')->group(function () {
    Route::get('/overview', [App\Http\Controllers\Api\StatsController::class, 'overview']);
    Route::get('/consultations', [App\Http\Controllers\Api\StatsController::class, 'consultations']);
    Route::get('/revenus', [App\Http\Controllers\Api\StatsController::class, 'revenus']);
    Route::get('/patients', [App\Http\Controllers\Api\StatsController::class, 'patients']);
    Route::get('/rdv', [App\Http\Controllers\Api\StatsController::class, 'rdv']);
});

// Prescriptions
Route::prefix('prescriptions')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\PrescriptionController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\PrescriptionController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\PrescriptionController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\PrescriptionController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\PrescriptionController::class, 'destroy']);
});

// Vital Signs
Route::prefix('vital-signs')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\VitalSignController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\VitalSignController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\VitalSignController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\VitalSignController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\VitalSignController::class, 'destroy']);
});

// Laboratory Tests
Route::prefix('laboratory-tests')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\LaboratoryTestController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\LaboratoryTestController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\LaboratoryTestController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\LaboratoryTestController::class, 'update']);
    Route::delete('/{id}', [AppHttp\Controllers\Api\LaboratoryTestController::class, 'destroy']);
});

// Diagnoses
Route::prefix('diagnoses')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\DiagnosisController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\DiagnosisController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\DiagnosisController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\DiagnosisController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\DiagnosisController::class, 'destroy']);
});

// Vaccinations
Route::prefix('vaccinations')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\VaccinationController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\VaccinationController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\VaccinationController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\VaccinationController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\VaccinationController::class, 'destroy']);
});

// Medicines & Pharmacies (Premium - Module Pharmacy)
Route::middleware(['etablissement-auth', 'module:pharmacy'])->group(function () {
// Routes suppl�mentaires medicines (sp�cifiques module)
// � stock-alerts � est d�j� d�clar� ligne 31, AVANT /medicines/{id} : sans
// cela Laravel l'interpr�tait comme un identifiant et renvoyait un 404.
Route::post('/medicines/validate', [MedicineController::class, 'validateFields']);
Route::put('/medicines/{id}/stock',        [MedicineController::class, 'updateStock']);
Route::get('/medicines/{id}/movements',   [MedicineController::class, 'stockMovements']);

// Pharmacies
Route::prefix('pharmacies')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\PharmacyController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\PharmacyController::class, 'store']);
    // Routes statiques AVANT /{id} pour éviter le conflit de routing
    Route::get('/pharmaciens', [App\Http\Controllers\Api\PharmacyController::class, 'getPharmaciens']);
    Route::get('/{id}', [App\Http\Controllers\Api\PharmacyController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\PharmacyController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\PharmacyController::class, 'destroy']);
    Route::get('/{id}/statistics', [App\Http\Controllers\Api\PharmacyController::class, 'statistics']);
    Route::put('/{id}/toggle-status', [App\Http\Controllers\Api\PharmacyController::class, 'toggleStatus']);
    Route::put('/{id}/assign-pharmacien', [App\Http\Controllers\Api\PharmacyController::class, 'assignPharmacien']);
    Route::get('/{id}/medicines', [App\Http\Controllers\Api\PharmacyController::class, 'getMedicines']);
});
}); // End module:pharmacy

// Staff
Route::prefix('staff')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\StaffController::class, 'index']);
    Route::get('/search', [App\Http\Controllers\Api\StaffController::class, 'search']);
    Route::post('/', [App\Http\Controllers\Api\StaffController::class, 'store']);
    Route::get('/{id}', [App\Http\Controllers\Api\StaffController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\StaffController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\StaffController::class, 'destroy']);
});

// Inventory
Route::prefix('inventory')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\InventoryController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\InventoryController::class, 'store']);
    // Routes statiques AVANT /{id}
    Route::get('/low-stock', [App\Http\Controllers\Api\InventoryController::class, 'lowStock']);
    Route::get('/out-of-stock', [App\Http\Controllers\Api\InventoryController::class, 'outOfStock']);
    Route::get('/{id}', [App\Http\Controllers\Api\InventoryController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\InventoryController::class, 'update']);
        Route::delete('/{id}', [App\Http\Controllers\Api\InventoryController::class, 'destroy']);
});

});

// ── Auth Établissement (public — pas besoin d'être connecté) ──
Route::post('/etablissement/login',            [EtablissementAuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/etablissement/login-with-code',  [App\Http\Controllers\Api\InvitationCodeController::class, 'loginWithCode'])->middleware('throttle:10,1');
Route::get('/etablissement/verify-token',      [EtablissementAuthController::class, 'verifyToken']);

// ── Mon abonnement (établissement & personnel) ──
Route::get('/subscription/current',             [App\Http\Controllers\Api\AdminSubscriptionController::class, 'mySubscription']);
Route::get('/subscription/plans',               [App\Http\Controllers\Api\AdminSubscriptionController::class, 'indexPlans']);
Route::post('/subscription/upgrade-request',     [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'store']);
Route::get('/subscription/upgrade-requests/my', [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'myRequests']);

Route::get('/etablissement/modules', function(\Illuminate\Http\Request $request) {
    $token = $request->header('X-Personnel-Token')
        ?? $request->header('X-Etablissement-Token')
        ?? $request->bearerToken();
    $etablissementId = $request->header('X-Etablissement-Id');

    $etablissement = null;

    if ($token) {
        $personnel = \App\Models\Personnel::where('api_token', $token)
            ->where('is_active', true)
            ->first();
        if ($personnel && $personnel->etablissement_id) {
            $etablissement = \App\Models\Etablissement::where('id', $personnel->etablissement_id)
                ->where('is_active', true)->first();
        }

        if (!$etablissement) {
            $query = \App\Models\Etablissement::where('token_permanent', $token);
            if (\Illuminate\Support\Facades\Schema::hasColumn('etablissements', 'api_token')) {
                $query->orWhere('api_token', $token);
            }
            $etablissement = $query->where('is_active', true)->first();
        }
    }

    if (!$etablissement && $etablissementId) {
        $etablissement = \App\Models\Etablissement::where('id', $etablissementId)
            ->where('is_active', true)->first();
    }

    if (!$etablissement) {
        $user = auth()->user() ?? $request->user();
        if ($user instanceof \App\Models\Etablissement) {
            $etablissement = $user;
        } elseif ($user && !empty($user->etablissement_id)) {
            $etablissement = \App\Models\Etablissement::where('id', $user->etablissement_id)
                ->where('is_active', true)->first();
        }
    }

    if (!$etablissement) {
        return response()->json([
            'success' => false,
            'modules' => \App\Models\ModuleAccess::getAlwaysAvailableModules(),
            'plan'    => null,
        ]);
    }

    $alwaysAvailable = \App\Models\ModuleAccess::getAlwaysAvailableModules();
    $graceDays       = \App\Http\Middleware\CheckModuleAccess::getGraceDays();
    $alerteJours     = (int) (\App\Models\SuperadminSetting::getSettings()['alerte_expiration_jours'] ?? 7);

    // Abonnement actif resolu
    $activeSubscription = $etablissement->getResolvedActiveSubscription();

    if ($activeSubscription && $activeSubscription->isActive()) {
        $planModules = $activeSubscription->plan
            ? $activeSubscription->plan->getEnabledModules()
            : [];

        $modules = array_values(array_unique(array_merge($alwaysAvailable, $planModules)));

        $expiryDate = $activeSubscription->status === 'trial'
            ? ($activeSubscription->trial_ends_at ?? $activeSubscription->ends_at)
            : $activeSubscription->ends_at;

        $daysLeft = null;
        if ($expiryDate) {
            $daysLeft = max(0, (int) ceil(\Carbon\Carbon::now()->floatDiffInDays($expiryDate, false)));
        }

        return response()->json([
            'success'                  => true,
            'modules'                  => $modules,
            'plan'                     => $activeSubscription->plan->display_name ?? 'Standard',
            'subscription_status'      => $activeSubscription->status,
            'ends_at'                  => $expiryDate ? $expiryDate->toIso8601String() : null,
            'days_left'                => $daysLeft,
            'alerte_expiration_jours'  => $alerteJours,
            'is_expiring_soon'         => ($daysLeft !== null && $daysLeft <= $alerteJours),
            'subscription_expired'     => false,
            'grace_period_days_left'   => null,
            'force_logout_after_grace' => false,
        ]);
    }

    // Chercher le dernier abonnement meme expire pour la periode de grace
    $latestSubscription = $etablissement->getResolvedLatestSubscription();

    if (!$latestSubscription) {
        return response()->json([
            'success'                  => true,
            'modules'                  => $alwaysAvailable,
            'plan'                     => null,
            'subscription_status'      => null,
            'ends_at'                  => null,
            'days_left'                => null,
            'is_expiring_soon'         => false,
            'subscription_expired'     => false,
            'grace_period_days_left'   => null,
            'force_logout_after_grace' => false,
        ]);
    }

    // Abonnement expire — calculer la periode de grace
    $expiryDate = $latestSubscription->getEffectiveEndDate() ?? $latestSubscription->ends_at ?? $latestSubscription->cancelled_at;
    $graceDaysLeft   = 0;
    $forceLogout     = false;

    if ($expiryDate) {
        $daysSinceExpiry = (int) $expiryDate->diffInDays(\Carbon\Carbon::now());
        $graceDaysLeft   = max(0, $graceDays - $daysSinceExpiry);
        $forceLogout     = ($graceDaysLeft === 0);
    }

    return response()->json([
        'success'                  => true,
        'modules'                  => $alwaysAvailable,
        'plan'                     => $latestSubscription->plan->display_name ?? 'Standard',
        'subscription_status'      => $latestSubscription->status,
        'ends_at'                  => $expiryDate ? (is_string($expiryDate) ? $expiryDate : $expiryDate->toIso8601String()) : null,
        'days_left'                => 0,
        'is_expiring_soon'         => false,
        'subscription_expired'     => true,
        'grace_period_days_left'   => $graceDaysLeft,
        'force_logout_after_grace' => $forceLogout,
    ]);
});

// ── Créer un établissement (sécurisé par clé secrète) ──
Route::post('/etablissement/create', [EtablissementAuthController::class, 'create'])
     ->middleware('throttle:5,1'); // max 5 créations par minute

// ── Auth Personnel ──
Route::post('/personnel/register',     [PersonnelAuthController::class, 'register'])->middleware('throttle:5,10', 'limits:staff');
Route::post('/personnel/login',        [PersonnelAuthController::class, 'login'])->middleware('throttle:10,1');
Route::get('/personnel/me',            [PersonnelAuthController::class, 'me']);
Route::get('/personnel/verify-token',  [PersonnelAuthController::class, 'me']);
Route::post('/personnel/refresh',      [PersonnelAuthController::class, 'refresh']);
Route::post('/personnel/logout',       [PersonnelAuthController::class, 'logout']);
Route::get('/personnel',               [PersonnelAuthController::class, 'index'])->middleware('personnel');

// Authentication
Route::prefix('auth')->group(function () {
    Route::post('/login', [App\Http\Controllers\Api\AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/register', [App\Http\Controllers\Api\AuthController::class, 'register'])->middleware('throttle:5,10');
    Route::post('/forgot-password', [App\Http\Controllers\Api\AuthController::class, 'forgotPassword'])->middleware('throttle:5,60');
    Route::post('/reset-password', [App\Http\Controllers\Api\AuthController::class, 'resetPassword'])->middleware('throttle:5,60');
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [App\Http\Controllers\Api\AuthController::class, 'logout']);
        Route::post('/refresh', [App\Http\Controllers\Api\AuthController::class, 'refresh']);
        Route::get('/user', [App\Http\Controllers\Api\AuthController::class, 'user']);
        Route::post('/change-password', [App\Http\Controllers\Api\AuthController::class, 'changePassword']);
        Route::post('/validate-token', [App\Http\Controllers\Api\AuthController::class, 'validateToken']);
    });
});

// ---- Routes Admin (protégées) ----
Route::middleware('personnel')->group(function () {
Route::prefix('admin')->group(function () {
    // ── Réservé au super administrateur ──
    Route::middleware('personnel-role:superadmin')->group(function () {
        // ── Stats globales Super Admin
        Route::get('stats', [App\Http\Controllers\Api\EtablissementManagerController::class, 'globalStats']);

        // ── Gestion des établissements (Super Admin)
        Route::prefix('etablissements')->group(function () {
            Route::get('/',                      [App\Http\Controllers\Api\EtablissementManagerController::class, 'index']);
            Route::post('/',                     [App\Http\Controllers\Api\EtablissementManagerController::class, 'store']);
            Route::get('/{id}',                  [App\Http\Controllers\Api\EtablissementManagerController::class, 'show']);
            Route::put('/{id}',                  [App\Http\Controllers\Api\EtablissementManagerController::class, 'update']);
            Route::put('/{id}/toggle-active',    [App\Http\Controllers\Api\EtablissementManagerController::class, 'toggleActive']);
            Route::put('/{id}/reset-password',   [App\Http\Controllers\Api\EtablissementManagerController::class, 'resetPassword']);
Route::delete('/{id}',               [App\Http\Controllers\Api\EtablissementManagerController::class, 'destroy']);
        });

        // ── Gestion des abonnements (Super Admin) ──
        Route::prefix('subscriptions')->group(function () {
            // Stats
            Route::get('/stats', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'stats']);

            // Plans management
            Route::get('/plans', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'indexPlans']);
            Route::get('/plans/{id}', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'showPlan']);
            Route::post('/plans', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'storePlan']);
            Route::put('/plans/{id}', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'updatePlan']);
            Route::put('/plans/{planId}/modules/{moduleId}/toggle', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'togglePlanModule']);

            // Subscriptions
            Route::get('/', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'index']);
            Route::get('/{id}', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'show']);
            Route::post('/assign', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'assignPlan']);
            Route::put('/{id}/change-plan', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'changePlan']);
            Route::post('/{id}/cancel', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'cancelSubscription']);
            Route::post('/{id}/renew', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'renewSubscription']);

            // Modules definitions
            Route::get('/modules/definitions', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'getModuleDefinitions']);

            // Establishment subscription
            Route::get('/by-etablissement/{etablissementId}', [App\Http\Controllers\Api\AdminSubscriptionController::class, 'getEtablissementSubscription']);
        });

        // ── Demandes d'upgrade d'abonnement (Super Admin) ──
        Route::prefix('subscription-upgrade-requests')->group(function () {
            Route::get('/', [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'index']);
            Route::get('/{id}', [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'show']);
            Route::post('/{id}/respond', [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'respond']);
        });

        // ── Paramètres globaux Super Admin ──
        Route::prefix('settings')->group(function () {
            Route::get('/',      [App\Http\Controllers\Api\SuperadminSettingsController::class, 'index']);
            Route::put('/',      [App\Http\Controllers\Api\SuperadminSettingsController::class, 'update']);
            Route::post('/logo', [App\Http\Controllers\Api\SuperadminSettingsController::class, 'uploadLogo']);
        });
    });

    // ── Gestion de l'établissement (Admin / Gérant de l'établissement) ──
    // Gestion de l'etablissement (Admin / Gerant de l'etablissement)
    // Reserve a l'ADMIN : un medecin ne doit pas pouvoir inviter, modifier
    // ou desactiver d'autres membres du personnel.
    Route::middleware('personnel-role:' . Roles::ADMIN)->group(function () {
        // Gestion du personnel de l'établissement (filtré par etablissement_id)
        Route::get('utilisateurs',                      [App\Http\Controllers\Api\PersonnelManagerController::class, 'index']);
        Route::post('utilisateurs',                     [App\Http\Controllers\Api\PersonnelManagerController::class, 'store'])->middleware('limits:staff');
        Route::get('utilisateurs/{id}',                 [App\Http\Controllers\Api\PersonnelManagerController::class, 'show']);
        Route::put('utilisateurs/{id}',                 [App\Http\Controllers\Api\PersonnelManagerController::class, 'update']);
        Route::delete('utilisateurs/{id}',              [App\Http\Controllers\Api\PersonnelManagerController::class, 'destroy']);
        Route::put('utilisateurs/{id}/actif',           [App\Http\Controllers\Api\PersonnelManagerController::class, 'toggleActif']);
        Route::put('utilisateurs/{id}/reset-password',  [App\Http\Controllers\Api\PersonnelManagerController::class, 'resetPassword']);

        // Codes d'invitation établissement pour nouveaux PC
        Route::get('invitation-codes',                  [App\Http\Controllers\Api\InvitationCodeController::class, 'index']);
        Route::post('invitation-codes',                 [App\Http\Controllers\Api\InvitationCodeController::class, 'store']);
        Route::put('invitation-codes/{id}/toggle',      [App\Http\Controllers\Api\InvitationCodeController::class, 'toggle']);
        Route::delete('invitation-codes/{id}',          [App\Http\Controllers\Api\InvitationCodeController::class, 'destroy']);


        // Paramètres du centre (routes supplémentaires)
        Route::prefix('parametres')->group(function () {
            Route::get('/centre-info', [App\Http\Controllers\Api\ParametresCentreController::class, 'getCentreInfo']);
            Route::post('/upload-logo', [App\Http\Controllers\Api\ParametresCentreController::class, 'uploadLogo'])->middleware('limits:storage');
        });


        // Transactions financières (admin uniquement)
        Route::prefix('transactions')->group(function () {
            Route::get('/', [App\Http\Controllers\Api\AdminTransactionController::class, 'index']);
            Route::get('/stats', [App\Http\Controllers\Api\AdminTransactionController::class, 'stats']);
            Route::get('/invoice-stats', [App\Http\Controllers\Api\AdminTransactionController::class, 'invoiceStats']);
            Route::get('/payment-stats', [App\Http\Controllers\Api\AdminTransactionController::class, 'paymentStats']);
            Route::get('/combined-stats', [App\Http\Controllers\Api\AdminTransactionController::class, 'combinedStats']);
            Route::get('/invoices/{id}', [App\Http\Controllers\Api\AdminTransactionController::class, 'invoiceDetail']);
            Route::patch('/{id}/payment-status', [App\Http\Controllers\Api\AdminTransactionController::class, 'updatePaymentStatus']);
        });
    });
});

// ---- Routes pour les nouvelles fonctionnalités (Centre Médical Complet) ----
Route::middleware('etablissement')->group(function () {
    Route::middleware('module:waiting_queue')->group(function () {
        Route::get('waiting-queues', [App\Http\Controllers\Api\WaitingQueueController::class, 'index']);
        Route::post('waiting-queues', [App\Http\Controllers\Api\WaitingQueueController::class, 'store']);
        Route::put('waiting-queues/{id}/status', [App\Http\Controllers\Api\WaitingQueueController::class, 'updateStatus']);
        Route::delete('waiting-queues/{id}', [App\Http\Controllers\Api\WaitingQueueController::class, 'destroy']);
    });

    Route::middleware('module:medical_documents')->group(function () {
        Route::apiResource('medical-documents', App\Http\Controllers\MedicalDocumentController::class);
    });

    Route::apiResource('departments', App\Http\Controllers\DepartmentController::class);
    Route::apiResource('insurances', App\Http\Controllers\InsuranceController::class);
    Route::apiResource('payments', App\Http\Controllers\PaymentController::class);
    Route::apiResource('admissions', App\Http\Controllers\AdmissionController::class);
    Route::apiResource('patient-insurances', App\Http\Controllers\PatientInsuranceController::class);
    Route::get('patient-insurances/by-patient/{patientId}', [App\Http\Controllers\PatientInsuranceController::class, 'getByPatient']);
    Route::get('patient-insurances/by-insurance/{insuranceId}', [App\Http\Controllers\PatientInsuranceController::class, 'getByInsurance']);
});
});

// Informations publiques sur la plateforme SaaS (nom, logo, slogan).
// Volontairement hors du groupe authentifié : lu depuis la page de connexion.
Route::get('/platform/info',           [App\Http\Controllers\Api\SuperadminSettingsController::class, 'publicInfo']);


// Route ultra-legere de ping pour la verification de connectivite reseau (OfflineContext)
Route::get('/ping', fn() => response()->json(['status' => 'ok', 'timestamp' => now()->toISOString()]));
