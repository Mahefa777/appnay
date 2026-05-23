<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\RegistrePf;
use Carbon\Carbon;

class TestRegistrePf extends Command
{
    protected $signature = 'test:registre-pf';
    protected $description = 'Tester le fonctionnement du Registre PF';

    public function handle()
    {
        $this->info('Test du Registre PF...');
        
        try {
            // Test 1: Vérifier si le modèle fonctionne
            $this->info('1. Test du modèle RegistrePf...');
            $count = RegistrePf::count();
            $this->line("   Nombre d'entrées existantes: $count");
            
            // Test 2: Créer une entrée test
            $this->info('2. Création d\'une entrée test...');
            $testEntry = new RegistrePf();
            $testEntry->date_registre = Carbon::today();
            $testEntry->nom_et_prenom = 'MARIETTE F';
            $testEntry->age = '31 ans';
            $testEntry->add_tel_prof = 'hmdclatclampy';
            $testEntry->produit_ddr = 'DDR 2 / Tricla / cl dése';
            $testEntry->ddr_pourcent = '18/06/26';
            $testEntry->rdv = Carbon::today()->addDays(7);
            $testEntry->save();
            
            $this->line("   Entrée test créée avec ID: " . $testEntry->id);
            
            // Test 3: Récupérer les entrées
            $this->info('3. Récupération des entrées...');
            $entries = RegistrePf::orderBy('date_registre', 'desc')->get();
            $this->line("   Nombre total d'entrées: " . $entries->count());
            
            foreach ($entries as $entry) {
                $this->line("   - ID: {$entry->id}, Nom: {$entry->nom_et_prenom}, Date: {$entry->date_registre}");
            }
            
            // Test 4: Test des accesseurs
            $this->info('4. Test des accesseurs...');
            $this->line("   Date formatée: " . $testEntry->date_registre_formatee);
            $this->line("   RDV formaté: " . $testEntry->rdv_formate);
            $this->line("   Statut RDV: " . $testEntry->rdv_status_label);
            
            $this->info("\n✅ Tous les tests réussis !");
            
        } catch (\Exception $e) {
            $this->error("\n❌ Erreur: " . $e->getMessage());
            $this->error("Fichier: " . $e->getFile());
            $this->error("Ligne: " . $e->getLine());
            return 1;
        }
        
        return 0;
    }
}
