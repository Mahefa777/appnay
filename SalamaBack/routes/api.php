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

// â”€â”€ Routes accessibles avec token Ã©tablissement â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Chaque groupe passe par `etablissement-auth` : le jeton est validÃ© et
// l'en-tÃªte X-Etablissement-Id est confrontÃ© Ã  l'Ã©tablissement du jeton.
// Sans cela, un simple en-tÃªte (sans mot de passe) suffisait Ã  lire ou
// modifier les donnÃ©es de n'importe quel centre mÃ©dical.

// Medicines â€” module pharmacy (toujours disponible)
Route::middleware(['etablissement-auth', 'module:pharmacy'])->group(function () {
    // Route statique AVANT /medicines/{id} : sinon Â« movements Â» serait
    // interprÃ©tÃ© comme un identifiant de mÃ©dicament.
    Route::get('/medicines/movements',      [MedicineController::class, 'allStockMovements']);
    Route::get('/medicines/statistiques',  [MedicineController::class, 'statistiques']);
    Route::get('/medicines/categories',    [MedicineController::class, 'categories']);
    // Â« stock-alerts Â» DOIT rester avant /{id} : sinon Laravel l'interprÃ¨te
    // comme un identifiant et la route renvoie 404.
    Route::get('/medicines/stock-alerts',  [MedicineController::class, 'stockAlerts']);
    Route::get('/medicines',               [MedicineController::class, 'index']);
    Route::post('/medicines',              [MedicineController::class, 'store']);
    Route::get('/medicines/{id}',          [MedicineController::class, 'show']);
    Route::put('/medicines/{id}',          [MedicineController::class, 'update']);
    Route::delete('/medicines/{id}',       [MedicineController::class, 'destroy']);
});

// MatÃ©riel â€” module equipment
Route::middleware(['etablissement-auth', 'module:equipment'])->group(function () {
    Route::get('/materiel/statistiques',  [MaterielController::class, 'statistiques']);
    Route::get('/materiel/categories',    [MaterielController::class, 'categories']);
    Route::get('/materiel',               [MaterielController::class, 'index']);
    Route::post('/materiel',              [MaterielController::class, 'store']);
    Route::get('/materiel/{id}',          [MaterielController::class, 'show']);
    Route::put('/materiel/{id}',          [MaterielController::class, 'update']);
    Route::delete('/materiel/{id}',       [MaterielController::class, 'destroy']);
});

// Consultations â€” module consultations (core, toujours disponible)
Route::middleware(['etablissement-auth', 'module:consultations'])->group(function () {
    // Routes statiques AVANT /{id} : sinon Â« by-date Â» ou Â« statistiques Â»
    // seraient interprÃ©tÃ©s comme des identifiants (404).
    Route::get('/consultations/by-date',       [App\Http\Controllers\Api\ConsultationController::class, 'getByDateRange']);
    Route::get('/consultations/statistiques', [App\Http\Controllers\Api\ConsultationController::class, 'statistiques']);
    Route::get('/consultations',              [App\Http\Controllers\Api\ConsultationController::class, 'index']);
    Route::post('/consultations',             [App\Http\Controllers\Api\ConsultationController::class, 'store']);
    Route::get('/consultations/{id}',         [App\Http\Controllers\Api\ConsultationController::class, 'show']);
    Route::put('/consultations/{id}',         [App\Http\Controllers\Api\ConsultationController::class, 'update']);
    Route::delete('/consultations/{id}',      [App\Http\Controllers\Api\ConsultationController::class, 'destroy']);
});

// Patients â€” module patients (core, toujours disponible)
Route::middleware(['etablissement-auth', 'module:patients'])->group(function () {
    // Routes statiques AVANT /patients/{id} : dÃ©clarÃ©es aprÃ¨s, Â« export Â» et
    // Â« statistics Â» seraient rattrapÃ©s par /{id} et renverraient un 404
    // Â« Patient introuvable Â» au lieu des donnÃ©es attendues.
    Route::get('/patients/search', [App\Http\Controllers\Api\PatientController::class, 'search']);
    Route::get('/patients/statistics', [App\Http\Controllers\Api\PatientController::class, 'statistics']);
    Route::get('/patients/export', [App\Http\Controllers\Api\PatientController::class, 'export']);
    Route::post('/patients/bulk-update', [App\Http\Controllers\Api\PatientController::class, 'bulkUpdate']);
    Route::get('/patients',        [App\Http\Controllers\Api\PatientController::class, 'index']);
    // La limite d'abonnement est vérifiée ici : c'est la route réellement
    // atteinte pour POST /patients. Sans ce middleware, un centre en formule
    // « Standard » (4 patients max) pouvait en créer sans limite.
    Route::post('/patients',       [App\Http\Controllers\Api\PatientController::class, 'store'])
        ->middleware('limits:patients');
    Route::get('/patients/{id}',   [App\Http\Controllers\Api\PatientController::class, 'show']);
    Route::put('/patients/{id}',   [App\Http\Controllers\Api\PatientController::class, 'update']);
    Route::delete('/patients/{id}',[App\Http\Controllers\Api\PatientController::class, 'destroy']);
});

// Traitements â€” module treatments
Route::middleware(['etablissement-auth', 'module:treatments'])->group(function () {
    Route::get('/traitements/statistiques', [TraitementController::class, 'statistiques']);
    Route::get('/traitements',              [TraitementController::class, 'index']);
    Route::post('/traitements',             [TraitementController::class, 'store']);
    Route::get('/traitements/{id}',         [TraitementController::class, 'show']);
    Route::put('/traitements/{id}',         [TraitementController::class, 'update']);
    Route::delete('/traitements/{id}',      [TraitementController::class, 'destroy']);
});

// Registre PF â€” module registre_pf (disponible dans tous les plans)
Route::middleware(['etablissement-auth', 'module:registre_pf'])->group(function () {
    Route::get('/registre-pf/statistiques', [App\Http\Controllers\Api\RegistrePfController::class, 'statistiques']);
    Route::get('/registre-pf/alertes',      [App\Http\Controllers\Api\RegistrePfController::class, 'alertes']);
    Route::get('/registre-pf',              [App\Http\Controllers\Api\RegistrePfController::class, 'index']);
    Route::post('/registre-pf',             [App\Http\Controllers\Api\RegistrePfController::class, 'store']);
    Route::get('/registre-pf/{id}',         [App\Http\Controllers\Api\RegistrePfController::class, 'show']);
    Route::put('/registre-pf/{id}',         [App\Http\Controllers\Api\RegistrePfController::class, 'update']);
    Route::delete('/registre-pf/{id}',      [App\Http\Controllers\Api\RegistrePfController::class, 'destroy']);
});

// Registre CPN/Echo â€” module registre_cpn (disponible dans tous les plans)
Route::middleware(['etablissement-auth', 'module:registre_cpn'])->group(function () {
    Route::get('/registre-cpn-echo/statistiques', [RegistreCpnEchoController::class, 'statistiques']);
    Route::get('/registre-cpn-echo/alertes',      [RegistreCpnEchoController::class, 'alertes']);
    Route::get('/registre-cpn-echo',              [RegistreCpnEchoController::class, 'index']);
    Route::post('/registre-cpn-echo',             [RegistreCpnEchoController::class, 'store']);
    Route::get('/registre-cpn-echo/{id}',         [RegistreCpnEchoController::class, 'show']);
    Route::put('/registre-cpn-echo/{id}',         [RegistreCpnEchoController::class, 'update']);
    Route::delete('/registre-cpn-echo/{id}',      [RegistreCpnEchoController::class, 'destroy']);
});



// â”€â”€ Routes authentifiÃ©es (jeton personnel ou Ã©tablissement) â”€â”€â”€â”€â”€â”€â”€â”€
// Le middleware `etablissement-auth` valide le jeton et refuse toute
// requÃªte dont l'en-tÃªte X-Etablissement-Id ne correspond pas Ã  l'Ã©tablissement
// du jeton. Avant, cet en-tÃªte seul suffisait Ã  lire les donnÃ©es d'un autre
// centre mÃ©dical sans aucun mot de passe.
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
// â”€â”€ Routes protÃ©gÃ©es par authentification personnel â”€â”€
Route::middleware('personnel')->group(function () {

// Recherche globale
Route::get('/search',                  [App\Http\Controllers\Api\GlobalSearchController::class, 'search']);
Route::get('/search/global',           [App\Http\Controllers\Api\GlobalSearchController::class, 'search']);


// Patients (routes supplémentaires)
// La création est déjà déclarée plus haut (groupe « module:patients »)
// AVEC le middleware `limits:patients`. La redéclarer ici n'aurait aucun
// effet : Laravel retient la première correspondance.
Route::prefix('patients')->group(function () {
    // Les routes statiques (search / statistics / export / bulk-update) sont
    // dÃ©clarÃ©es dans le groupe Â« module:patients Â» plus haut : ici elles
    // arriveraient aprÃ¨s /patients/{id} et ne seraient jamais atteintes.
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

// Rendez-vous (RDV)
Route::prefix('rdv')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\RdvController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\RdvController::class, 'store']);
    Route::get('/agenda', [App\Http\Controllers\Api\RdvController::class, 'getAgenda']);
    Route::get('/today', [App\Http\Controllers\Api\RdvController::class, 'getToday']);
    Route::get('/week', [App\Http\Controllers\Api\RdvController::class, 'getWeek']);
    Route::get('/patient/{patientId}', [App\Http\Controllers\Api\RdvController::class, 'getByPatient']);
    Route::get('/medecin/{medecinId}', [App\Http\Controllers\Api\RdvController::class, 'getByMedecin']);
    Route::put('/{id}/confirm', [App\Http\Controllers\Api\RdvController::class, 'confirm']);
    Route::put('/{id}/cancel', [App\Http\Controllers\Api\RdvController::class, 'cancel']);
    Route::put('/{id}/complete', [App\Http\Controllers\Api\RdvController::class, 'complete']);
    Route::get('/{id}', [App\Http\Controllers\Api\RdvController::class, 'show']);
    Route::put('/{id}', [App\Http\Controllers\Api\RdvController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\RdvController::class, 'destroy']);
});

// Notifications globales (dÃ©placÃ©es hors du groupe personnel)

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

// â”€â”€ SESSIONS DE SOINS (CARE SESSIONS) â”€â”€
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
});

// â”€â”€ Ã‰LÃ‰MENTS FACTURABLES (BILLING ITEMS) â”€â”€
Route::prefix('billing-items')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\BillingItemController::class, 'index']);
    Route::post('/{id}/cancel', [App\Http\Controllers\Api\BillingItemController::class, 'cancel']);
    Route::post('/{id}/free', [App\Http\Controllers\Api\BillingItemController::class, 'markFree']);
});

// â”€â”€ CATALOGUE DE TARIFS (ADMIN / GÃ‰RANT UNIQUEMENT) â”€â”€
Route::prefix('billing/catalog')->middleware('personnel-role:' . Roles::ADMIN)->group(function () {
    Route::get('/', [App\Http\Controllers\Api\BillingServiceController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\BillingServiceController::class, 'store']);
    Route::put('/{id}', [App\Http\Controllers\Api\BillingServiceController::class, 'update']);
    Route::delete('/{id}', [App\Http\Controllers\Api\BillingServiceController::class, 'destroy']);
    Route::patch('/{id}/price', [App\Http\Controllers\Api\BillingServiceController::class, 'updatePrice']);
    Route::patch('/{id}/status', [App\Http\Controllers\Api\BillingServiceController::class, 'toggleStatus']);
});

// â”€â”€ FACTURATION & ENCAISSEMENT (INVOICES & PAYMENTS) â”€â”€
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

// â”€â”€ JOURNAL D'AUDIT FINANCIER â”€â”€
Route::get('/financial-audit-logs', [App\Http\Controllers\Api\FinancialAuditController::class, 'index'])->middleware('personnel-role:' . Roles::ADMIN);

// Consultations (routes supplÃ©mentaires)
Route::prefix('consultations')->group(function () {
    Route::get('/patient/{patientId}', [App\Http\Controllers\Api\ConsultationController::class, 'getByPatient']);
    Route::get('/doctor/{doctorId}', [App\Http\Controllers\Api\ConsultationController::class, 'getByDoctor']);
    Route::get('/by-date', [App\Http\Controllers\Api\ConsultationController::class, 'getByDateRange']);
});

// Registre PF (routes supplÃ©mentaires)
Route::prefix('registre-pf')->group(function () {
    Route::post('/', [App\Http\Controllers\Api\RegistrePfController::class, 'store']);
    Route::get('/export', [App\Http\Controllers\Api\RegistrePfController::class, 'export']);
});

// Registre CPN/Echo (routes supplÃ©mentaires - aucune pour le moment)

// MatÃ©riel (routes supplÃ©mentaires - aucune pour le moment)

// Analyses Registre â€” module laboratory
Route::middleware(['etablissement-auth', 'module:laboratory'])->prefix('analyses-registre')->group(function () {
    Route::get('/', [AnalyseRegistreController::class, 'index']);
    Route::post('/', [AnalyseRegistreController::class, 'store']);
    Route::get('/statistiques', [AnalyseRegistreController::class, 'statistiques']);
    Route::get('/{id}', [AnalyseRegistreController::class, 'show']);
    Route::put('/{id}', [AnalyseRegistreController::class, 'update']);
    Route::delete('/{id}', [AnalyseRegistreController::class, 'destroy']);
});

// Traitements (routes supplÃ©mentaires) â€” module treatments
Route::middleware('module:treatments')->group(function () {
    Route::put('/traitements/{id}/fait', [\App\Http\Controllers\Api\TraitementController::class, 'markAsFait']);
    Route::get('/traitements/{id}/signes-vitaux', [TraitementController::class, 'getSignesVitauxHistory']);
    Route::post('/traitements/{id}/signes-vitaux', [TraitementController::class, 'addSignesVitaux']);
    // Une prise peut Ãªtre corrigÃ©e ou annulÃ©e aprÃ¨s coup (changement d'heure de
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
                'Nom et PrÃ©nom' => $registre->nom_et_prenom,
                'Ã‚ge' => $registre->age,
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

// Dashboard (routes supplÃ©mentaires)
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
    Route::delete('/{id}', [App\Http\Controllers\Api\LaboratoryTestController::class, 'destroy']);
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
// Routes supplémentaires medicines (spécifiques module)
// « stock-alerts » est déjà déclaré ligne 31, AVANT /medicines/{id} : sans
// cela Laravel l'interprétait comme un identifiant et renvoyait un 404.
Route::post('/medicines/validate', [MedicineController::class, 'validateFields']);
Route::put('/medicines/{id}/stock',        [MedicineController::class, 'updateStock']);
Route::get('/medicines/{id}/movements',   [MedicineController::class, 'stockMovements']);

// Pharmacies
Route::prefix('pharmacies')->group(function () {
    Route::get('/', [App\Http\Controllers\Api\PharmacyController::class, 'index']);
    Route::post('/', [App\Http\Controllers\Api\PharmacyController::class, 'store']);
    // Routes statiques AVANT /{id} pour Ã©viter le conflit de routing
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

// â”€â”€ Auth Ã‰tablissement (public â€” pas besoin d'Ãªtre connectÃ©) â”€â”€
Route::post('/etablissement/login',            [EtablissementAuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/etablissement/login-with-code',  [App\Http\Controllers\Api\InvitationCodeController::class, 'loginWithCode'])->middleware('throttle:10,1');
Route::get('/etablissement/verify-token',      [EtablissementAuthController::class, 'verifyToken']);

// â”€â”€ Mon abonnement (Ã©tablissement & personnel) â”€â”€
Route::get('/subscription/current',             [App\Http\Controllers\Api\AdminSubscriptionController::class, 'mySubscription']);
Route::get('/subscription/plans',               [App\Http\Controllers\Api\AdminSubscriptionController::class, 'indexPlans']);
Route::post('/subscription/upgrade-request',     [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'store']);
Route::get('/subscription/upgrade-requests/my', [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'myRequests']);

Route::get('/etablissement/modules', function(\Illuminate\Http\Request $request) {
    $token        = $request->header('X-Etablissement-Token') ?? $request->bearerToken();
    $etablissementId = $request->header('X-Etablissement-Id');

    $etablissement = null;
    if ($etablissementId) {
        $etablissement = \App\Models\Etablissement::where('id', $etablissementId)
            ->where('is_active', true)->first();
    }
    if (!$etablissement && $token) {
        $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
            ->where('is_active', true)->first();
    }

    if (!$etablissement) {
        return response()->json([
            'success' => false,
            'modules' => \App\Models\ModuleAccess::getAlwaysAvailableModules(),
            'plan'    => null,
        ]);
    }

    $alwaysAvailable = \App\Models\ModuleAccess::getAlwaysAvailableModules();
    $graceDays       = \App\Http\Middleware\CheckModuleAccess::GRACE_DAYS;

    // Abonnement actif
    $activeSubscription = $etablissement->subscriptions()
        ->with('plan.moduleAccesses')
        ->whereIn('status', ['trial', 'active'])
        ->latest('created_at')
        ->first();

    if ($activeSubscription && $activeSubscription->isActive()) {
        $planModules = $activeSubscription->plan
            ? $activeSubscription->plan->moduleAccesses()
                ->where('is_enabled', true)
                ->pluck('module_key')
                ->toArray()
            : [];

        $modules = array_values(array_unique(array_merge($alwaysAvailable, $planModules)));

        return response()->json([
            'success'             => true,
            'modules'             => $modules,
            'plan'                => $activeSubscription->plan->display_name ?? 'Standard',
            'subscription_status' => $activeSubscription->status,
            'ends_at'             => $activeSubscription->ends_at,
            'subscription_expired'       => false,
            'grace_period_days_left'     => null,
            'force_logout_after_grace'   => false,
        ]);
    }

    // Chercher le dernier abonnement mÃªme expirÃ© pour la pÃ©riode de grÃ¢ce
    $latestSubscription = $etablissement->subscriptions()
        ->latest('created_at')
        ->first();

    if (!$latestSubscription) {
        return response()->json([
            'success'             => true,
            'modules'             => $alwaysAvailable,
            'plan'                => null,
            'subscription_status' => null,
            'subscription_expired'      => false,
            'grace_period_days_left'    => null,
            'force_logout_after_grace'  => false,
        ]);
    }

    // Abonnement expirÃ© â€” calculer la pÃ©riode de grÃ¢ce
    $expiryDate      = $latestSubscription->ends_at ?? $latestSubscription->cancelled_at;
    $graceDaysLeft   = 0;
    $forceLogout     = false;

    if ($expiryDate) {
        $daysSinceExpiry = (int) $expiryDate->diffInDays(\Carbon\Carbon::now());
        $graceDaysLeft   = max(0, $graceDays - $daysSinceExpiry);
        $forceLogout     = ($graceDaysLeft === 0);
    }

    return response()->json([
        'success'                  => true,
        'modules'                  => $alwaysAvailable,  // PÃ©riode de grÃ¢ce : seulement toujours-disponibles
        'plan'                     => $latestSubscription->plan->display_name ?? 'Standard',
        'subscription_status'      => $latestSubscription->status,
        'ends_at'                  => $expiryDate,
        'subscription_expired'     => true,
        'grace_period_days_left'   => $graceDaysLeft,
        'force_logout_after_grace' => $forceLogout,
    ]);
});

// â”€â”€ CrÃ©er un Ã©tablissement (sÃ©curisÃ© par clÃ© secrÃ¨te) â”€â”€
Route::post('/etablissement/create', [EtablissementAuthController::class, 'create'])
     ->middleware('throttle:5,1'); // max 5 crÃ©ations par minute

// â”€â”€ Auth Personnel â”€â”€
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

// ---- Routes Admin (protÃ©gÃ©es) ----
Route::middleware('personnel')->group(function () {
Route::prefix('admin')->group(function () {
    // â”€â”€ RÃ©servÃ© au super administrateur â”€â”€
    Route::middleware('personnel-role:superadmin')->group(function () {
        // â”€â”€ Stats globales Super Admin
        Route::get('stats', [App\Http\Controllers\Api\EtablissementManagerController::class, 'globalStats']);

        // â”€â”€ Gestion des Ã©tablissements (Super Admin)
        Route::prefix('etablissements')->group(function () {
            Route::get('/',                      [App\Http\Controllers\Api\EtablissementManagerController::class, 'index']);
            Route::post('/',                     [App\Http\Controllers\Api\EtablissementManagerController::class, 'store']);
            Route::get('/{id}',                  [App\Http\Controllers\Api\EtablissementManagerController::class, 'show']);
            Route::put('/{id}',                  [App\Http\Controllers\Api\EtablissementManagerController::class, 'update']);
            Route::put('/{id}/toggle-active',    [App\Http\Controllers\Api\EtablissementManagerController::class, 'toggleActive']);
            Route::put('/{id}/reset-password',   [App\Http\Controllers\Api\EtablissementManagerController::class, 'resetPassword']);
Route::delete('/{id}',               [App\Http\Controllers\Api\EtablissementManagerController::class, 'destroy']);
        });

        // â”€â”€ Gestion des abonnements (Super Admin) â”€â”€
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

        // â”€â”€ Demandes d'upgrade d'abonnement (Super Admin) â”€â”€
        Route::prefix('subscription-upgrade-requests')->group(function () {
            Route::get('/', [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'index']);
            Route::get('/{id}', [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'show']);
            Route::post('/{id}/respond', [App\Http\Controllers\Api\SubscriptionUpgradeRequestController::class, 'respond']);
        });

        // â”€â”€ ParamÃ¨tres globaux Super Admin â”€â”€
        Route::prefix('settings')->group(function () {
            Route::get('/',      [App\Http\Controllers\Api\SuperadminSettingsController::class, 'index']);
            Route::put('/',      [App\Http\Controllers\Api\SuperadminSettingsController::class, 'update']);
            Route::post('/logo', [App\Http\Controllers\Api\SuperadminSettingsController::class, 'uploadLogo']);
        });
    });

    // â”€â”€ Gestion de l'Ã©tablissement (Admin / GÃ©rant de l'Ã©tablissement) â”€â”€
    // Gestion de l'etablissement (Admin / Gerant de l'etablissement)
    // Reserve a l'ADMIN : un medecin ne doit pas pouvoir inviter, modifier
    // ou desactiver d'autres membres du personnel.
    Route::middleware('personnel-role:' . Roles::ADMIN)->group(function () {
        // Gestion du personnel de l'Ã©tablissement (filtrÃ© par etablissement_id)
        Route::get('utilisateurs',                      [App\Http\Controllers\Api\PersonnelManagerController::class, 'index']);
        Route::post('utilisateurs',                     [App\Http\Controllers\Api\PersonnelManagerController::class, 'store'])->middleware('limits:staff');
        Route::get('utilisateurs/{id}',                 [App\Http\Controllers\Api\PersonnelManagerController::class, 'show']);
        Route::put('utilisateurs/{id}',                 [App\Http\Controllers\Api\PersonnelManagerController::class, 'update']);
        Route::delete('utilisateurs/{id}',              [App\Http\Controllers\Api\PersonnelManagerController::class, 'destroy']);
        Route::put('utilisateurs/{id}/actif',           [App\Http\Controllers\Api\PersonnelManagerController::class, 'toggleActif']);
        Route::put('utilisateurs/{id}/reset-password',  [App\Http\Controllers\Api\PersonnelManagerController::class, 'resetPassword']);

        // Codes d'invitation Ã©tablissement pour nouveaux PC
        Route::get('invitation-codes',                  [App\Http\Controllers\Api\InvitationCodeController::class, 'index']);
        Route::post('invitation-codes',                 [App\Http\Controllers\Api\InvitationCodeController::class, 'store']);
        Route::put('invitation-codes/{id}/toggle',      [App\Http\Controllers\Api\InvitationCodeController::class, 'toggle']);
        Route::delete('invitation-codes/{id}',          [App\Http\Controllers\Api\InvitationCodeController::class, 'destroy']);


        // ParamÃ¨tres du centre (routes supplÃ©mentaires)
        Route::prefix('parametres')->group(function () {
            Route::get('/centre-info', [App\Http\Controllers\Api\ParametresCentreController::class, 'getCentreInfo']);
            Route::post('/upload-logo', [App\Http\Controllers\Api\ParametresCentreController::class, 'uploadLogo'])->middleware('limits:storage');
        });


        // Transactions financiÃ¨res (admin uniquement)
        Route::prefix('transactions')->group(function () {
            Route::get('/', [App\Http\Controllers\Api\AdminTransactionController::class, 'index']);
            Route::get('/stats', [App\Http\Controllers\Api\AdminTransactionController::class, 'stats']);
            Route::get('/invoice-stats', [App\Http\Controllers\Api\AdminTransactionController::class, 'invoiceStats']);
            Route::get('/payment-stats', [App\Http\Controllers\Api\AdminTransactionController::class, 'paymentStats']);
            Route::get('/combined-stats', [App\Http\Controllers\Api\AdminTransactionController::class, 'combinedStats']);
            Route::get('/invoices/{id}', [App\Http\Controllers\Api\AdminTransactionController::class, 'invoiceDetail']);
        });
    });
});

// ---- Routes pour les nouvelles fonctionnalitÃ©s (Centre MÃ©dical Complet) ----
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
// Volontairement hors du groupe authentifiÃ© : lu depuis la page de connexion.
Route::get('/platform/info',           [App\Http\Controllers\Api\SuperadminSettingsController::class, 'publicInfo']);
