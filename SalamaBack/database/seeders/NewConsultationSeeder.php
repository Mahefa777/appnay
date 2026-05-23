<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Consultation;
use App\Models\Patient;
use App\Models\Doctor;
use Carbon\Carbon;

class NewConsultationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Obtenir les patients et médecins existants
        $patients = Patient::all();
        $doctors = Doctor::all();

        if ($patients->isEmpty() || $doctors->isEmpty()) {
            $this->command->info('Aucun patient ou médecin trouvé. Veuillez exécuter les autres seeders d\'abord.');
            return;
        }

        // Créer des consultations avec les nouveaux champs
        $consultations = [
            [
                'date' => Carbon::today()->subDays(2),
                'heure' => '09:00',
                'nom' => 'Rakotoarisoa',
                'prenom' => 'Jean',
                'age' => 35,
                'sexe' => 'M',
                'adresse' => 'Antananarivo, Analamanga',
                'telephone' => '+261 34 12 345 67',
                'profession' => 'Enseignant',
                'ddr' => null,
                'dpa' => null,
                'observations' => 'Patient présente des symptômes grippaux depuis 3 jours',
                'signe_vitaux' => [
                    'tension' => '120/80',
                    'frequence_cardiaque' => '75',
                    'temperature' => '37.2',
                    'saturation' => '98%'
                ],
                'equipe_garde' => 'Dr. Randrianarisoa',
                'prescription' => 'Paracétamol 500mg - 3x/jour pendant 5 jours',
                'diagnosis' => 'Syndrome grippal',
                'treatment' => 'Traitement symptomatique',
                'notes' => 'Revoir si aggravation',
                'next_follow_up' => Carbon::today()->addDays(5),
                'status' => 'completed',
                'consultation_fee' => 25000,
                'payment_status' => 'paid',
            ],
            [
                'date' => Carbon::today()->subDays(1),
                'heure' => '14:30',
                'nom' => 'Rasolofomanana',
                'prenom' => 'Marie',
                'age' => 28,
                'sexe' => 'F',
                'adresse' => 'Toamasina, Atsinanana',
                'telephone' => '+261 32 98 765 43',
                'profession' => 'Infirmière',
                'ddr' => Carbon::today()->subDays(15),
                'dpa' => Carbon::today()->addMonths(7),
                'observations' => 'Consultation prénatale de routine',
                'signe_vitaux' => [
                    'tension' => '110/70',
                    'frequence_cardiaque' => '80',
                    'temperature' => '36.8',
                    'saturation' => '99%'
                ],
                'equipe_garde' => 'Dr. Andriamparany',
                'prescription' => 'Acide folique 0.4mg - 1x/jour',
                'diagnosis' => 'Grossesse normale',
                'treatment' => 'Suivi prénatal',
                'notes' => 'Prochaine consultation dans 4 semaines',
                'next_follow_up' => Carbon::today()->addWeeks(4),
                'status' => 'completed',
                'consultation_fee' => 30000,
                'payment_status' => 'pending',
            ],
            [
                'date' => Carbon::today(),
                'heure' => '11:15',
                'nom' => 'Rabenantoandro',
                'prenom' => 'Paul',
                'age' => 45,
                'sexe' => 'M',
                'adresse' => 'Fianarantsoa, Haute Matsiatra',
                'telephone' => '+261 33 45 678 90',
                'profession' => 'Agriculteur',
                'ddr' => null,
                'dpa' => null,
                'observations' => 'Douleur thoracique depuis ce matin',
                'signe_vitaux' => [
                    'tension' => '140/90',
                    'frequence_cardiaque' => '95',
                    'temperature' => '37.5',
                    'saturation' => '96%'
                ],
                'equipe_garde' => 'Dr. Rakotomalala',
                'prescription' => 'Aspirine 100mg - 1x/jour',
                'diagnosis' => 'Hypertension artérielle',
                'treatment' => 'Traitement antihypertenseur',
                'notes' => 'Surveillance tensionnelle',
                'next_follow_up' => Carbon::today()->addWeeks(2),
                'status' => 'completed',
                'consultation_fee' => 35000,
                'payment_status' => 'unpaid',
            ],
            [
                'date' => Carbon::today()->addHours(2),
                'heure' => '16:00',
                'nom' => 'Razafindrabe',
                'prenom' => 'Cécile',
                'age' => 22,
                'sexe' => 'F',
                'adresse' => 'Mahajanga, Boeny',
                'telephone' => '+261 34 56 789 01',
                'profession' => 'Étudiante',
                'ddr' => Carbon::today()->subDays(10),
                'dpa' => null,
                'observations' => 'Douleurs abdominales basses',
                'signe_vitaux' => [
                    'tension' => '105/65',
                    'frequence_cardiaque' => '85',
                    'temperature' => '38.0',
                    'saturation' => '97%'
                ],
                'equipe_garde' => 'Dr. Ravelonarivo',
                'prescription' => 'Spasfon 80mg - 3x/jour pendant 3 jours',
                'diagnosis' => 'Dysménorrhée',
                'treatment' => 'Antispasmodique',
                'notes' => 'Conseil hygiénodiététique',
                'next_follow_up' => Carbon::today()->addDays(7),
                'status' => 'pending',
                'consultation_fee' => 20000,
                'payment_status' => 'pending',
            ],
        ];

        foreach ($consultations as $consultationData) {
            // Assigner aléatoirement un patient et un médecin
            $consultationData['patient_id'] = $patients->random()->id;
            $consultationData['doctor_id'] = $doctors->random()->id;
            
            Consultation::create($consultationData);
        }

        $this->command->info('Consultations avec nouveaux champs créées avec succès!');
    }
}
