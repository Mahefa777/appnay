<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

/*
|--------------------------------------------------------------------------
| API Routes - Centre Médical Salama
|--------------------------------------------------------------------------
|
| Routes complètes pour l'application de gestion de centre médical
| avec authentification JWT et contrôle d'accès par rôles
|
*/

// Routes publiques (authentification)
Route::prefix('auth')->group(function () {
    Route::post('login', [App\Http\Controllers\Api\JwtAuthController::class, 'login']);
    Route::post('register', [App\Http\Controllers\Api\JwtAuthController::class, 'register']);
    Route::post('forgot-password', [App\Http\Controllers\Api\JwtAuthController::class, 'forgotPassword']);
    Route::post('reset-password', [App\Http\Controllers\Api\JwtAuthController::class, 'resetPassword']);
});

// Routes protégées (nécessitent un token JWT valide)
Route::middleware('jwt.auth')->group(function () {
    
    // AUTHENTIFICATION
    Route::prefix('auth')->group(function () {
        Route::post('logout', [App\Http\Controllers\Api\JwtAuthController::class, 'logout']);
        Route::post('refresh', [App\Http\Controllers\Api\JwtAuthController::class, 'refresh']);
        Route::get('me', [App\Http\Controllers\Api\JwtAuthController::class, 'me']);
        Route::post('change-password', [App\Http\Controllers\Api\JwtAuthController::class, 'changePassword']);
        Route::post('validate-token', [App\Http\Controllers\Api\JwtAuthController::class, 'validateToken']);
    });

    // PATIENTS
    Route::prefix('patients')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\PatientController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\PatientController::class, 'store'])->middleware('permission:patients.create');
        Route::get('/{id}', [App\Http\Controllers\Api\PatientController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\PatientController::class, 'update'])->middleware('permission:patients.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\PatientController::class, 'destroy'])->middleware('permission:patients.delete');
        Route::get('/{id}/dossier', [App\Http\Controllers\Api\PatientController::class, 'dossierMedical']);
        Route::get('/statistics', [App\Http\Controllers\Api\PatientController::class, 'statistics']);
    });

    // CONSULTATIONS
    Route::prefix('consultations')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\ConsultationController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\ConsultationController::class, 'store'])->middleware('permission:consultations.create');
        Route::get('/{id}', [App\Http\Controllers\Api\ConsultationController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\ConsultationController::class, 'update'])->middleware('permission:consultations.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\ConsultationController::class, 'destroy'])->middleware('permission:consultations.delete');
        Route::get('/today', [App\Http\Controllers\Api\ConsultationController::class, 'today']);
        Route::get('/patient/{patientId}', [App\Http\Controllers\Api\ConsultationController::class, 'getByPatient']);
        Route::post('/{id}/prescription', [App\Http\Controllers\Api\ConsultationController::class, 'generatePrescription']);
    });

    // ANALYSES
    Route::prefix('analyses')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\AnalyseController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\AnalyseController::class, 'store'])->middleware('permission:analyses.create');
        Route::get('/{id}', [App\Http\Controllers\Api\AnalyseController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\AnalyseController::class, 'update'])->middleware('permission:analyses.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\AnalyseController::class, 'destroy'])->middleware('permission:analyses.delete');
        Route::put('/{id}/statut', [App\Http\Controllers\Api\AnalyseController::class, 'updateStatut']);
        Route::post('/{id}/resultat', [App\Http\Controllers\Api\AnalyseController::class, 'addResultat']);
        Route::get('/{id}/facture', [App\Http\Controllers\Api\AnalyseController::class, 'generateFacture']);
        Route::get('/patient/{patientId}', [App\Http\Controllers\Api\AnalyseController::class, 'getByPatient']);
    });

    // TRAITEMENTS
    Route::prefix('traitements')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\TraitementController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\TraitementController::class, 'store'])->middleware('permission:traitements.create');
        Route::get('/{id}', [App\Http\Controllers\Api\TraitementController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\TraitementController::class, 'update'])->middleware('permission:traitements.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\TraitementController::class, 'destroy'])->middleware('permission:traitements.delete');
        Route::put('/{id}/fait', [App\Http\Controllers\Api\TraitementController::class, 'markAsFait']);
        Route::get('/actifs', [App\Http\Controllers\Api\TraitementController::class, 'getActifs']);
        Route::get('/patient/{patientId}', [App\Http\Controllers\Api\TraitementController::class, 'getByPatient']);
    });

    // ECHO CPN (Consultations Prénatales et Échographies)
    Route::prefix('echo-cpn')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\EchoCpnController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\EchoCpnController::class, 'store'])->middleware('permission:echo_cpn.create');
        Route::get('/{id}', [App\Http\Controllers\Api\EchoCpnController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\EchoCpnController::class, 'update'])->middleware('permission:echo_cpn.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\EchoCpnController::class, 'destroy'])->middleware('permission:echo_cpn.delete');
        Route::get('/rdv-today', [App\Http\Controllers\Api\EchoCpnController::class, 'getRdvToday']);
        Route::post('/{id}/calculer-dpa', [App\Http\Controllers\Api\EchoCpnController::class, 'calculerDpa']);
        Route::get('/{id}/semaines-amenhorree', [App\Http\Controllers\Api\EchoCpnController::class, 'getSemainesAmenhorree']);
        Route::get('/patient/{patientId}', [App\Http\Controllers\Api\EchoCpnController::class, 'getByPatient']);
    });

    // REGISTRE
    Route::prefix('registre')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\RegistreController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\RegistreController::class, 'store'])->middleware('permission:registre.create');
        Route::get('/{id}', [App\Http\Controllers\Api\RegistreController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\RegistreController::class, 'update'])->middleware('permission:registre.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\RegistreController::class, 'destroy'])->middleware('permission:registre.delete');
        Route::get('/patient/{patientId}', [App\Http\Controllers\Api\RegistreController::class, 'getByPatient']);
    });

    // RENDEZ-VOUS (RDV)
    Route::prefix('rdv')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\RdvController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\RdvController::class, 'store'])->middleware('permission:rdv.create');
        Route::get('/{id}', [App\Http\Controllers\Api\RdvController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\RdvController::class, 'update'])->middleware('permission:rdv.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\RdvController::class, 'destroy'])->middleware('permission:rdv.delete');
        Route::get('/agenda', [App\Http\Controllers\Api\RdvController::class, 'getAgenda']);
        Route::get('/today', [App\Http\Controllers\Api\RdvController::class, 'getToday']);
        Route::get('/week', [App\Http\Controllers\Api\RdvController::class, 'getWeek']);
        Route::put('/{id}/confirm', [App\Http\Controllers\Api\RdvController::class, 'confirm']);
        Route::put('/{id}/cancel', [App\Http\Controllers\Api\RdvController::class, 'cancel']);
        Route::put('/{id}/complete', [App\Http\Controllers\Api\RdvController::class, 'complete']);
        Route::get('/patient/{patientId}', [App\Http\Controllers\Api\RdvController::class, 'getByPatient']);
        Route::get('/medecin/{medecinId}', [App\Http\Controllers\Api\RdvController::class, 'getByMedecin']);
    });

    // MÉDICAMENTS
    Route::prefix('medicaments')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\MedicamentController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\MedicamentController::class, 'store'])->middleware('permission:medicaments.create');
        Route::get('/{id}', [App\Http\Controllers\Api\MedicamentController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\MedicamentController::class, 'update'])->middleware('permission:medicaments.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\MedicamentController::class, 'destroy'])->middleware('permission:medicaments.delete');
        Route::get('/stock-alerte', [App\Http\Controllers\Api\MedicamentController::class, 'getStockAlerte']);
        Route::put('/{id}/stock', [App\Http\Controllers\Api\MedicamentController::class, 'updateStock']);
        Route::get('/search', [App\Http\Controllers\Api\MedicamentController::class, 'search']);
        Route::get('/statistics', [App\Http\Controllers\Api\MedicamentController::class, 'statistics']);
    });

    // UTILISATEURS (Admin seulement)
    Route::prefix('utilisateurs')->middleware('role:admin')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\UtilisateurController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\UtilisateurController::class, 'store']);
        Route::get('/{id}', [App\Http\Controllers\Api\UtilisateurController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\UtilisateurController::class, 'update']);
        Route::delete('/{id}', [App\Http\Controllers\Api\UtilisateurController::class, 'destroy']);
        Route::put('/{id}/role', [App\Http\Controllers\Api\UtilisateurController::class, 'updateRole']);
        Route::put('/{id}/actif', [App\Http\Controllers\Api\UtilisateurController::class, 'toggleActif']);
        Route::put('/{id}/reset-password', [App\Http\Controllers\Api\UtilisateurController::class, 'resetPassword']);
    });

    // PARAMÈTRES DU CENTRE
    Route::prefix('parametres')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\ParametresCentreController::class, 'index']);
        Route::put('/', [App\Http\Controllers\Api\ParametresCentreController::class, 'update'])->middleware('role:admin');
        Route::get('/centre-info', [App\Http\Controllers\Api\ParametresCentreController::class, 'getCentreInfo']);
    });

    // STATISTIQUES & DASHBOARD
    Route::prefix('stats')->group(function () {
        Route::get('/overview', [App\Http\Controllers\Api\StatsController::class, 'overview']);
        Route::get('/consultations', [App\Http\Controllers\Api\StatsController::class, 'consultations']);
        Route::get('/revenus', [App\Http\Controllers\Api\StatsController::class, 'revenus']);
        Route::get('/analyses/types', [App\Http\Controllers\Api\StatsController::class, 'analysesTypes']);
        Route::get('/patients/demographie', [App\Http\Controllers\Api\StatsController::class, 'patientsDemographie']);
        Route::get('/medicaments/stock', [App\Http\Controllers\Api\StatsController::class, 'medicamentsStock']);
        Route::get('/rdv/statistiques', [App\Http\Controllers\Api\StatsController::class, 'rdvStatistiques']);
    });

    // RÉSULTATS D'ANALYSES
    Route::prefix('resultats-analyses')->group(function () {
        Route::get('/', [App\Http\Controllers\Api\ResultatAnalyseController::class, 'index']);
        Route::post('/', [App\Http\Controllers\Api\ResultatAnalyseController::class, 'store'])->middleware('permission:analyses.update');
        Route::get('/{id}', [App\Http\Controllers\Api\ResultatAnalyseController::class, 'show']);
        Route::put('/{id}', [App\Http\Controllers\Api\ResultatAnalyseController::class, 'update'])->middleware('permission:analyses.update');
        Route::delete('/{id}', [App\Http\Controllers\Api\ResultatAnalyseController::class, 'destroy'])->middleware('permission:analyses.delete');
        Route::get('/analyse/{analyseId}', [App\Http\Controllers\Api\ResultatAnalyseController::class, 'getByAnalyse']);
        Route::get('/patient/{patientId}', [App\Http\Controllers\Api\ResultatAnalyseController::class, 'getByPatient']);
    });

    // EXPORT PDF
    Route::prefix('export')->group(function () {
        Route::get('/patients/{id}/dossier', [App\Http\Controllers\Api\ExportController::class, 'patientDossier']);
        Route::get('/consultations/{id}/ordonnance', [App\Http\Controllers\Api\ExportController::class, 'consultationOrdonnance']);
        Route::get('/analyses/{id}/resultat', [App\Http\Controllers\Api\ExportController::class, 'analyseResultat']);
        Route::get('/analyses/{id}/facture', [App\Http\Controllers\Api\ExportController::class, 'analyseFacture']);
        Route::get('/echo-cpn/{id}/fiche', [App\Http\Controllers\Api\ExportController::class, 'echoCpnFiche']);
    });
});

// Routes de test (à supprimer en production)
Route::get('/test', function () {
    return response()->json([
        'message' => 'API Centre Médical Salama - Version 1.0',
        'status' => 'OK',
        'timestamp' => now()->toISOString()
    ]);
});

// Route de santé pour monitoring
Route::get('/health', function () {
    return response()->json([
        'status' => 'healthy',
        'timestamp' => now()->toISOString(),
        'version' => '1.0.0'
    ]);
});
