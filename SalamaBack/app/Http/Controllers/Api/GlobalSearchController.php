<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\Patient;
use App\Models\Consultation;
use App\Models\Materiel;
use App\Models\RegistrePf;
use App\Models\RegistreCpnEcho;
use App\Models\Rdv;
use App\Models\Personnel;
use App\Models\Medicine;
use App\Models\LaboratoryTest;
use App\Models\AnalyseRegistre;
use App\Models\Analyse;
use App\Models\Pharmacy;
use App\Models\TraitementPatient;
use App\Models\Traitement;
use App\Models\StockMovement;
use App\Models\MedicalDocument;
use App\Models\Insurance;
use Illuminate\Support\Facades\Schema;

class GlobalSearchController extends Controller
{
    /**
     * Global search across all modules
     */
    public function search(Request $request): JsonResponse
    {
        $rawQ = trim($request->get('q', ''));
        $q = addcslashes($rawQ, '%_\\');
        $activeModules = $request->get('active_modules', []);
        if (is_string($activeModules)) {
            $activeModules = array_filter(explode(',', $activeModules));
        }

        if (strlen($rawQ) < 2) {
            return response()->json(['success' => true, 'data' => [], 'total' => 0]);
        }

        $results = [];
        $etablissementId = null;
        try {
            $etablissementId = auth()->user()?->etablissement_id ?? $request->user()?->etablissement_id;
        } catch (\Exception $e) {}

        // Helper function to check if module is active
        $isModuleActive = function($module) use ($activeModules) {
            if (empty($activeModules)) return true;
            return in_array($module, $activeModules);
        };

        // 1. Patients (base module)
        try {
            $query = Patient::where(function($query) use ($q) {
                $query->where('nom', 'LIKE', "%{$q}%")
                      ->orWhere('prenom', 'LIKE', "%{$q}%")
                      ->orWhere('phone', 'LIKE', "%{$q}%")
                      ->orWhere('code_patient', 'LIKE', "%{$q}%")
                      ->orWhere('cin', 'LIKE', "%{$q}%");
            });
            
            if ($etablissementId) {
                $query->where('etablissement_id', $etablissementId);
            }
            
            $patients = $query->limit(5)->get();
            foreach ($patients as $p) {
                $results[] = [
                    'id'       => $p->id,
                    'type'     => 'patient',
                    'label'    => trim(($p->prenom ?? '') . ' ' . ($p->nom ?? '')),
                    'sublabel' => $p->phone ?? $p->code_patient ?? 'Patient',
                    'url'      => '/patients',
                    'icon'     => 'user',
                ];
            }
        } catch (\Exception $e) {}

        // 2. Consultations (module: consultations)
        if ($isModuleActive('consultations')) {
            try {
                $query = Consultation::where(function($query) use ($q) {
                    $query->where('nom', 'LIKE', "%{$q}%")
                          ->orWhere('prenom', 'LIKE', "%{$q}%")
                          ->orWhere('reason', 'LIKE', "%{$q}%")
                          ->orWhere('diagnosis', 'LIKE', "%{$q}%")
                          ->orWhere('type', 'LIKE', "%{$q}%");
                });
                
                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }
                
                $consultations = $query->limit(5)->get();
                foreach ($consultations as $c) {
                    $results[] = [
                        'id'       => $c->id,
                        'type'     => 'consultation',
                        'label'    => trim(($c->prenom ?? '') . ' ' . ($c->nom ?? '')),
                        'sublabel' => $c->reason ?? $c->diagnosis ?? 'Consultation',
                        'url'      => '/consultations',
                        'icon'     => 'stethoscope',
                    ];
                }
            } catch (\Exception $e) {}
        }

        // 3. Analyses (module: laboratory)
        if ($isModuleActive('laboratory')) {
            try {
                // Recherche dans AnalysesRegistre (table principale des analyses)
                if (class_exists(AnalyseRegistre::class) && Schema::hasTable('analyses_registre')) {
                    $query = AnalyseRegistre::where(function($query) use ($q) {
                        $query->where('nom', 'LIKE', "%{$q}%")
                              ->orWhere('prenom', 'LIKE', "%{$q}%")
                              ->orWhere('type_analyse', 'LIKE', "%{$q}%")
                              ->orWhere('medecin_prescripteur', 'LIKE', "%{$q}%")
                              ->orWhere('technicien', 'LIKE', "%{$q}%")
                              ->orWhere('renseignement_clinique', 'LIKE', "%{$q}%")
                              ->orWhere('conclusion', 'LIKE', "%{$q}%")
                              ->orWhereHas('examens', function($exQuery) use ($q) {
                                  $exQuery->where('nom_examen', 'LIKE', "%{$q}%");
                              });
                    });

                    if ($etablissementId) {
                        $query->where('etablissement_id', $etablissementId);
                    }

                    $analysesReg = $query->limit(5)->get();
                    foreach ($analysesReg as $ar) {
                        $nameLabel = trim(($ar->prenom ?? '') . ' ' . ($ar->nom ?? ''));
                        $results[] = [
                            'id'       => $ar->id,
                            'type'     => 'analyse',
                            'label'    => $nameLabel ?: ($ar->type_analyse ?? 'Analyse médicale'),
                            'sublabel' => 'Analyse : ' . ($ar->type_analyse ?? 'Laboratoire') . ($nameLabel ? " ({$nameLabel})" : ''),
                            'url'      => '/analyses',
                            'icon'     => 'microscope',
                        ];
                    }
                }

                // Fallback / Complément avec table Analyse legacy s'il y a lieu
                if (class_exists(Analyse::class) && Schema::hasTable('analyses')) {
                    $legacyQuery = Analyse::where(function($query) use ($q) {
                        $query->where('analyses', 'LIKE', "%{$q}%")
                              ->orWhere('medecin_prescripteur', 'LIKE', "%{$q}%")
                              ->orWhere('renseignement_clinique', 'LIKE', "%{$q}%");
                    });
                    if ($etablissementId) {
                        $legacyQuery->where('etablissement_id', $etablissementId);
                    }
                    $analysesLegacy = $legacyQuery->limit(3)->get();
                    foreach ($analysesLegacy as $al) {
                        $results[] = [
                            'id'       => $al->id,
                            'type'     => 'analyse',
                            'label'    => $al->analyses ?: 'Analyse Médicale',
                            'sublabel' => 'Analyse ' . ($al->statut ?? ''),
                            'url'      => '/analyses',
                            'icon'     => 'microscope',
                        ];
                    }
                }

                // Recherche dans LaboratoryTest si disponible
                if (class_exists(LaboratoryTest::class) && Schema::hasTable('laboratory_tests')) {
                    $labQuery = LaboratoryTest::where(function($query) use ($q) {
                        $query->where('test_name', 'LIKE', "%{$q}%")
                              ->orWhere('description', 'LIKE', "%{$q}%");
                    });
                    if ($etablissementId) {
                        $labQuery->where('etablissement_id', $etablissementId);
                    }
                    $tests = $labQuery->limit(3)->get();
                    foreach ($tests as $t) {
                        $results[] = [
                            'id'       => $t->id,
                            'type'     => 'analyse',
                            'label'    => $t->test_name,
                            'sublabel' => $t->description ?? 'Test de laboratoire',
                            'url'      => '/analyses',
                            'icon'     => 'microscope',
                        ];
                    }
                }
            } catch (\Exception $e) {}
        }

        // 4. Traitements (module: treatments)
        if ($isModuleActive('treatments')) {
            try {
                if (class_exists(TraitementPatient::class) && Schema::hasTable('traitement_patients')) {
                    $query = TraitementPatient::where(function($query) use ($q) {
                        $query->where('nom', 'LIKE', "%{$q}%")
                              ->orWhere('prenom', 'LIKE', "%{$q}%")
                              ->orWhere('profession', 'LIKE', "%{$q}%")
                              ->orWhere('telephone', 'LIKE', "%{$q}%")
                              ->orWhere('adresse', 'LIKE', "%{$q}%");
                    });
                    
                    if ($etablissementId) {
                        $query->where('etablissement_id', $etablissementId);
                    }
                    
                    $traitements = $query->limit(4)->get();
                    foreach ($traitements as $t) {
                        $statutLabel = match($t->statut ?? 'traitement_continue') {
                            'traitement_continue' => 'Traitement continu',
                            'hospitaliser' => 'Hospitalisation',
                            default => 'Traitement',
                        };
                        $results[] = [
                            'id'       => $t->id,
                            'type'     => 'traitement',
                            'label'    => trim(($t->prenom ?? '') . ' ' . ($t->nom ?? '')),
                            'sublabel' => $statutLabel,
                            'url'      => '/traitements',
                            'icon'     => 'pill',
                        ];
                    }
                }

                if (class_exists(Traitement::class) && Schema::hasTable('traitements')) {
                    $tQuery = Traitement::where(function($query) use ($q) {
                        $query->where('designation', 'LIKE', "%{$q}%")
                              ->orWhere('type_traitement', 'LIKE', "%{$q}%");
                    });
                    if ($etablissementId) {
                        $tQuery->where('etablissement_id', $etablissementId);
                    }
                    $traits = $tQuery->limit(3)->get();
                    foreach ($traits as $tr) {
                        $results[] = [
                            'id'       => $tr->id,
                            'type'     => 'traitement',
                            'label'    => $tr->designation ?? 'Traitement',
                            'sublabel' => $tr->type_traitement ?? 'Soin',
                            'url'      => '/traitements',
                            'icon'     => 'pill',
                        ];
                    }
                }
            } catch (\Exception $e) {}
        }

        // 5. Médicaments (module: pharmacy)
        if ($isModuleActive('pharmacy')) {
            try {
                $query = Medicine::where(function($query) use ($q) {
                    $query->where('nom', 'LIKE', "%{$q}%")
                          ->orWhere('name', 'LIKE', "%{$q}%")
                          ->orWhere('description', 'LIKE', "%{$q}%")
                          ->orWhere('category', 'LIKE', "%{$q}%");
                });
                
                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }
                
                $medicines = $query->limit(4)->get();
                foreach ($medicines as $m) {
                    $name = $m->nom ?? $m->name;
                    $price = number_format((float)($m->prix ?? $m->price ?? 0), 0, ',', ' ');
                    $results[] = [
                        'id'       => $m->id,
                        'type'     => 'medicament',
                        'label'    => $name,
                        'sublabel' => "{$price} Ar | Stock: " . ($m->quantite ?? $m->stock_quantity ?? 0),
                        'url'      => '/medicaments',
                        'icon'     => 'package',
                    ];
                }
            } catch (\Exception $e) {}
        }

        // 6. Pharmacies (module: pharmacy)
        if ($isModuleActive('pharmacy')) {
            try {
                $query = Pharmacy::where(function($query) use ($q) {
                    $query->where('nom', 'LIKE', "%{$q}%")
                          ->orWhere('adresse', 'LIKE', "%{$q}%")
                          ->orWhere('telephone', 'LIKE', "%{$q}%");
                });
                
                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }
                
                $pharmacies = $query->limit(3)->get();
                foreach ($pharmacies as $p) {
                    $results[] = [
                        'id'       => $p->id,
                        'type'     => 'pharmacy',
                        'label'    => $p->nom,
                        'sublabel' => $p->telephone ?? 'Pharmacie',
                        'url'      => '/pharmacies',
                        'icon'     => 'building2',
                    ];
                }
            } catch (\Exception $e) {}
        }

        // 7. Matériel (module: equipment)
        if ($isModuleActive('equipment')) {
            try {
                $query = Materiel::where(function($query) use ($q) {
                    $query->where('nom', 'LIKE', "%{$q}%")
                          ->orWhere('categorie', 'LIKE', "%{$q}%")
                          ->orWhere('observation', 'LIKE', "%{$q}%");
                });
                
                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }
                
                $materiels = $query->limit(3)->get();
                foreach ($materiels as $m) {
                    $results[] = [
                        'id'       => $m->id,
                        'type'     => 'materiel',
                        'label'    => $m->nom,
                        'sublabel' => $m->categorie ?? 'Matériel',
                        'url'      => '/materiel',
                        'icon'     => 'activity',
                    ];
                }
            } catch (\Exception $e) {}
        }

        // 8. Registre PF (module: registre_pf)
        if ($isModuleActive('registre_pf')) {
            try {
                $query = RegistrePf::where(function($query) use ($q) {
                    $query->where('nom_et_prenom', 'LIKE', "%{$q}%")
                          ->orWhere('methode_choisie', 'LIKE', "%{$q}%")
                          ->orWhere('telephone', 'LIKE', "%{$q}%");
                });
                
                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }
                
                $registres = $query->limit(3)->get();
                foreach ($registres as $r) {
                    $results[] = [
                        'id'       => $r->id,
                        'type'     => 'registre_pf',
                        'label'    => $r->nom_et_prenom,
                        'sublabel' => 'Registre PF' . ($r->methode_choisie ? " ({$r->methode_choisie})" : ''),
                        'url'      => '/registre-pf',
                        'icon'     => 'clipboard',
                    ];
                }
            } catch (\Exception $e) {}
        }

        // 9. Registre CPN/Echo (module: registre_cpn)
        if ($isModuleActive('registre_cpn')) {
            try {
                $query = RegistreCpnEcho::where(function($query) use ($q) {
                    $query->where('nom', 'LIKE', "%{$q}%")
                          ->orWhere('prenom', 'LIKE', "%{$q}%")
                          ->orWhere('type', 'LIKE', "%{$q}%")
                          ->orWhere('telephone', 'LIKE', "%{$q}%");
                });
                
                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }
                
                $registres = $query->limit(3)->get();
                foreach ($registres as $r) {
                    $results[] = [
                        'id'       => $r->id,
                        'type'     => 'registre_cpn',
                        'label'    => trim(($r->prenom ?? '') . ' ' . ($r->nom ?? '')),
                        'sublabel' => $r->type ?? 'Registre CPN/Echo',
                        'url'      => '/registre-cpn-echo-pf',
                        'icon'     => 'heartpulse',
                    ];
                }
            } catch (\Exception $e) {}
        }

        // 10. Rendez-vous (module: waiting_queue)
        if ($isModuleActive('waiting_queue')) {
            try {
                $query = Rdv::where(function($query) use ($q) {
                    $query->where('nom', 'LIKE', "%{$q}%")
                          ->orWhere('prenom', 'LIKE', "%{$q}%")
                          ->orWhere('motif', 'LIKE', "%{$q}%");
                });
                
                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }
                
                $rdvs = $query->limit(3)->get();
                foreach ($rdvs as $r) {
                    $results[] = [
                        'id'       => $r->id,
                        'type'     => 'rdv',
                        'label'    => trim(($r->prenom ?? '') . ' ' . ($r->nom ?? '')),
                        'sublabel' => $r->motif ?? 'Rendez-vous',
                        'url'      => '/rdv',
                        'icon'     => 'clock',
                    ];
                }
            } catch (\Exception $e) {}
        }

        // 11. Documents Médicaux (module: medical_documents ou laboratory)
        if ($isModuleActive('medical_documents') || $isModuleActive('laboratory')) {
            try {
                if (class_exists(MedicalDocument::class) && Schema::hasTable('medical_documents')) {
                    $query = MedicalDocument::where(function($query) use ($q) {
                        $query->where('title', 'LIKE', "%{$q}%")
                              ->orWhere('type', 'LIKE', "%{$q}%")
                              ->orWhere('description', 'LIKE', "%{$q}%")
                              ->orWhere('file_name', 'LIKE', "%{$q}%");
                    });

                    if ($etablissementId) {
                        $query->where('etablissement_id', $etablissementId);
                    }

                    $docs = $query->limit(3)->get();
                    foreach ($docs as $d) {
                        $results[] = [
                            'id'       => $d->id,
                            'type'     => 'registre_pf',
                            'label'    => $d->title,
                            'sublabel' => 'Document médical (' . ($d->type ?? 'Fichier') . ')',
                            'url'      => '/medical-documents',
                            'icon'     => 'clipboard',
                        ];
                    }
                }
            } catch (\Exception $e) {}
        }

        // 12. Stock Movements (module: pharmacy)
        if ($isModuleActive('pharmacy')) {
            try {
                $query = StockMovement::where(function($query) use ($q) {
                    $query->where('motif', 'LIKE', "%{$q}%")
                          ->orWhere('type', 'LIKE', "%{$q}%");
                });
                
                if ($etablissementId) {
                    $query->where('etablissement_id', $etablissementId);
                }
                
                $movements = $query->limit(3)->get();
                foreach ($movements as $m) {
                    $results[] = [
                        'id'       => $m->id,
                        'type'     => 'movement',
                        'label'    => $m->motif ?? $m->type ?? 'Mouvement',
                        'sublabel' => 'Mouvement de stock (' . ($m->type ?? 'ajustement') . ')',
                        'url'      => '/medicaments',
                        'icon'     => 'arrow-left-right',
                    ];
                }
            } catch (\Exception $e) {}
        }

        // 13. Assurances (module: billing)
        if ($isModuleActive('billing')) {
            try {
                if (class_exists(Insurance::class) && Schema::hasTable('insurances')) {
                    $query = Insurance::where(function($query) use ($q) {
                        $query->where('name', 'LIKE', "%{$q}%")
                              ->orWhere('code', 'LIKE', "%{$q}%");
                    });
                    if ($etablissementId) {
                        $query->where('etablissement_id', $etablissementId);
                    }
                    $insurances = $query->limit(3)->get();
                    foreach ($insurances as $ins) {
                        $results[] = [
                            'id'       => $ins->id,
                            'type'     => 'materiel',
                            'label'    => $ins->name,
                            'sublabel' => 'Assurance ' . ($ins->code ?? ''),
                            'url'      => '/insurances',
                            'icon'     => 'activity',
                        ];
                    }
                }
            } catch (\Exception $e) {}
        }

        // 14. Personnel (toujours disponible)
        try {
            $query = Personnel::where(function($query) use ($q) {
                $query->where('nom', 'LIKE', "%{$q}%")
                      ->orWhere('prenom', 'LIKE', "%{$q}%")
                      ->orWhere('email', 'LIKE', "%{$q}%")
                      ->orWhere('telephone', 'LIKE', "%{$q}%");
            });
            
            if ($etablissementId) {
                $query->where('etablissement_id', $etablissementId);
            }
            
            $personnel = $query->limit(3)->get();
            foreach ($personnel as $p) {
                $results[] = [
                    'id'       => $p->id,
                    'type'     => 'personnel',
                    'label'    => $p->nom_complet ?? trim(($p->prenom ?? '') . ' ' . ($p->nom ?? '')),
                    'sublabel' => $p->poste ?? $p->role ?? 'Personnel',
                    'url'      => '/users',
                    'icon'     => 'usercog',
                ];
            }
        } catch (\Exception $e) {}

        return response()->json([
            'success' => true,
            'data'    => $results,
            'total'   => count($results),
            'query'   => $rawQ,
        ]);
    }
}

