<?php

namespace App\Services;

/**
 * Catalogue tarifaire standard.
 *
 * Source unique des tarifs par défaut : alimente le seeder (création de
 * catalogue pour chaque établissement) et la migration qui installe le
 * catalogue de référence (`etablissement_id` NULL), utilisé comme repli quand
 * un établissement n'a pas encore configuré ses propres prix.
 *
 * Les montants restent modifiables établissement par établissement depuis
 * Paramètres → Tarifs.
 */
class StandardServiceCatalog
{
    /** @return array<int, array<string, mixed>> */
    public static function liste(): array
    {
        return [
            // Consultations
            ['code' => 'CONS-GEN', 'name' => 'Consultation Médecine Générale', 'category' => 'Consultations', 'price' => 20000.00, 'duration_minutes' => 20, 'description' => 'Consultation clinique de médecine générale'],
            ['code' => 'CONS-SPE', 'name' => 'Consultation Spécialisée', 'category' => 'Consultations', 'price' => 30000.00, 'duration_minutes' => 30, 'description' => 'Consultation médicale spécialisée'],
            ['code' => 'CONS-URG', 'name' => 'Consultation Urgence', 'category' => 'Consultations', 'price' => 25000.00, 'duration_minutes' => 15, 'description' => 'Prise en charge médicale d\'urgence'],
            ['code' => 'CONS-CPN', 'name' => 'Consultation Prénatale (CPN)', 'category' => 'Échographie & Maternité', 'price' => 10000.00, 'duration_minutes' => 20, 'description' => 'Suivi de maternité et grossesse'],
            ['code' => 'CONS-PF', 'name' => 'Consultation Planning Familial', 'category' => 'Échographie & Maternité', 'price' => 5000.00, 'duration_minutes' => 15, 'description' => 'Consultation et méthode de planification familiale'],

            // Soins & Traitements
            ['code' => 'SOIN-JOUR', 'name' => 'Journée de soins / Hospitalisation', 'category' => 'Soins & Traitements', 'price' => 15000.00, 'duration_minutes' => 1440, 'description' => 'Journée de prise en charge (dossier de traitement)'],
            ['code' => 'SOIN-TRAIT', 'name' => 'Journée de traitement', 'category' => 'Soins & Traitements', 'price' => 10000.00, 'duration_minutes' => 1440, 'description' => 'Journée de traitement ambulatoire'],
            ['code' => 'INJ-IM', 'name' => 'Injection Intramusculaire (IM)', 'category' => 'Soins & Traitements', 'price' => 3000.00, 'duration_minutes' => 10, 'description' => 'Administration de traitement par voie IM'],
            ['code' => 'INJ-IV', 'name' => 'Injection Intraveineuse (IV) / Perfusion', 'category' => 'Soins & Traitements', 'price' => 6000.00, 'duration_minutes' => 30, 'description' => 'Pose de voie veineuse et perfusion'],
            ['code' => 'PANS-SIMP', 'name' => 'Pansement Simple', 'category' => 'Soins & Traitements', 'price' => 5000.00, 'duration_minutes' => 15, 'description' => 'Nettoyage et réfection de pansement'],
            ['code' => 'SUT-PET', 'name' => 'Suture Petite Plaie', 'category' => 'Soins & Traitements', 'price' => 15000.00, 'duration_minutes' => 25, 'description' => 'Suture et désinfection de plaie'],

            // Laboratoire & Analyses
            ['code' => 'NFS', 'name' => 'Numération Formule Sanguine (NFS)', 'category' => 'Laboratoire', 'price' => 15000.00, 'duration_minutes' => 15, 'description' => 'Hémogramme complet'],
            ['code' => 'GLYC', 'name' => 'Glycémie à jeun', 'category' => 'Laboratoire', 'price' => 5000.00, 'duration_minutes' => 10, 'description' => 'Mesure de la glycémie sanguine'],
            ['code' => 'GE-TEST', 'name' => 'Goutte Épaisse / TDR Paludisme', 'category' => 'Laboratoire', 'price' => 8000.00, 'duration_minutes' => 15, 'description' => 'Dépistage du paludisme'],
            ['code' => 'ECBU', 'name' => 'Examen Cytobactériologique des Urines (ECBU)', 'category' => 'Laboratoire', 'price' => 18000.00, 'duration_minutes' => 20, 'description' => 'Analyse microbiologique urinaire'],
            ['code' => 'TP-INR', 'name' => 'Taux de Prothrombine / INR', 'category' => 'Laboratoire', 'price' => 12000.00, 'duration_minutes' => 15, 'description' => 'Bilan de coagulation'],
            ['code' => 'LABO-ANALYSE', 'name' => 'Examen de laboratoire / Analyse', 'category' => 'Laboratoire', 'price' => 15000.00, 'duration_minutes' => 15, 'description' => 'Tarif de base analyse et laboratoire médical'],

            // Échographie
            ['code' => 'ECHO-OBST', 'name' => 'Échographie Obstétricale', 'category' => 'Échographie & Maternité', 'price' => 25000.00, 'duration_minutes' => 20, 'description' => 'Échographie de suivi de grossesse'],
            ['code' => 'ECHO-ABD', 'name' => 'Échographie Abdomino-Pelvienne', 'category' => 'Échographie & Maternité', 'price' => 30000.00, 'duration_minutes' => 20, 'description' => 'Échographie abdominale et pelvienne complète'],
        ];
    }
}