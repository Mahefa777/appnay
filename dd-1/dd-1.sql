-- --------------------------------------------------------
-- Hôte:                         127.0.0.1
-- Version du serveur:           8.4.3 - MySQL Community Server - GPL
-- SE du serveur:                Win64
-- HeidiSQL Version:             12.1.0.6537
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Listage de la structure de la base pour centre_medical_salama
CREATE DATABASE IF NOT EXISTS `centre_medical_salama` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `centre_medical_salama`;

-- Listage de la structure de table centre_medical_salama. admissions
CREATE TABLE IF NOT EXISTS `admissions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `doctor_id` bigint unsigned NOT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `admission_date` datetime NOT NULL,
  `discharge_date` datetime DEFAULT NULL,
  `room_number` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bed_number` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('admitted','discharged','transferred') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'admitted',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `admissions_patient_id_foreign` (`patient_id`),
  KEY `admissions_doctor_id_foreign` (`doctor_id`),
  CONSTRAINT `admissions_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `admissions_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.admissions : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. analyses
CREATE TABLE IF NOT EXISTS `analyses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `date_analyse` date NOT NULL,
  `analyses` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `statut` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'en attente',
  `medecin_prescripteur` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `renseignement_clinique` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `id_patient` bigint unsigned DEFAULT NULL,
  `prix` decimal(12,2) DEFAULT NULL,
  `reste_a_payer` decimal(12,2) DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT '1',
  `etablissement_id` bigint unsigned NOT NULL,
  `personnel_id` bigint unsigned DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `analyses_id_patient_foreign` (`id_patient`),
  KEY `analyses_created_by_foreign` (`created_by`),
  CONSTRAINT `analyses_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `analyses_id_patient_foreign` FOREIGN KEY (`id_patient`) REFERENCES `patients` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.analyses : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. analyses_registre
CREATE TABLE IF NOT EXISTS `analyses_registre` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'Identifiant unique auto-incrémenté',
  `date_analyse` date NOT NULL COMMENT 'Date de l''analyse',
  `nom` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Nom du patient',
  `prenom` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Prénom du patient',
  `age` int unsigned DEFAULT NULL,
  `adresse` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Adresse du patient',
  `telephone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Téléphone du patient',
  `statut_paiement` enum('recu','paye','non_paye') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'non_paye' COMMENT 'Statut du paiement',
  `etablissement_id` bigint NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.analyses_registre : ~0 rows (environ)
INSERT INTO `analyses_registre` (`id`, `date_analyse`, `nom`, `prenom`, `age`, `adresse`, `telephone`, `statut_paiement`, `etablissement_id`, `created_at`, `updated_at`, `deleted_at`) VALUES
	(1, '2026-07-31', 'Mariette', 'Arimanana', 32, 'Tana', '0326598741', 'paye', 1, '2026-07-31 00:36:53', '2026-07-31 00:36:53', NULL);

-- Listage de la structure de table centre_medical_salama. analyses_registre_examens
CREATE TABLE IF NOT EXISTS `analyses_registre_examens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'Identifiant unique auto-incrémenté',
  `analyse_registre_id` bigint unsigned NOT NULL COMMENT 'Clé étrangère vers analyses_registre',
  `nom_examen` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Nom de l''examen (ex: UCBU, Antibiogramme, Créatininémie, HBBIC)',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `idx_analyse_registre_id` (`analyse_registre_id`),
  CONSTRAINT `analyses_registre_examens_analyse_registre_id_foreign` FOREIGN KEY (`analyse_registre_id`) REFERENCES `analyses_registre` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.analyses_registre_examens : ~0 rows (environ)
INSERT INTO `analyses_registre_examens` (`id`, `analyse_registre_id`, `nom_examen`, `created_at`, `updated_at`, `deleted_at`, `etablissement_id`) VALUES
	(1, 1, 'Antibiogramme', '2026-07-31 00:36:53', '2026-07-31 00:36:53', NULL, 1);

-- Listage de la structure de table centre_medical_salama. appointments
CREATE TABLE IF NOT EXISTS `appointments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `doctor_id` bigint unsigned NOT NULL,
  `appointment_date` datetime NOT NULL,
  `appointment_time` time NOT NULL,
  `status` enum('scheduled','confirmed','cancelled','completed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'scheduled',
  `reason` text COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `consultation_fee` decimal(8,2) DEFAULT NULL,
  `payment_status` enum('pending','paid','unpaid') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_appointment_date` (`appointment_date`),
  KEY `idx_doctor_date` (`doctor_id`,`appointment_date`),
  KEY `idx_patient_date` (`patient_id`,`appointment_date`),
  CONSTRAINT `appointments_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `appointments_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.appointments : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. cache
CREATE TABLE IF NOT EXISTS `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.cache : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. cache_locks
CREATE TABLE IF NOT EXISTS `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.cache_locks : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. consultations
CREATE TABLE IF NOT EXISTS `consultations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `date` date DEFAULT NULL,
  `heure` time DEFAULT NULL,
  `patient_id` bigint unsigned DEFAULT NULL,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prenom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `age` int NOT NULL,
  `sexe` enum('M','F','Autre') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adresse` text COLLATE utf8mb4_unicode_ci,
  `telephone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `profession` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ddr` date DEFAULT NULL,
  `dpa` date DEFAULT NULL,
  `groupe_sanguin` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `poids` decimal(5,2) DEFAULT NULL,
  `taille` decimal(5,2) DEFAULT NULL,
  `tension` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `temperature` decimal(3,1) DEFAULT NULL,
  `spo2` int DEFAULT NULL,
  `fc` int DEFAULT NULL,
  `antecedents_medicaux` text COLLATE utf8mb4_unicode_ci,
  `allergies` text COLLATE utf8mb4_unicode_ci,
  `contact_urgence` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `motif` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `autre_motif` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type_consultation` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `statut` enum('consultation_generale','hospitalise','traitement_continue','echographie','analyses','planification_familiale','consultation_prenatale') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'consultation_generale',
  `diagnostic` text COLLATE utf8mb4_unicode_ci,
  `symptomes` text COLLATE utf8mb4_unicode_ci,
  `traitement` text COLLATE utf8mb4_unicode_ci,
  `montant` decimal(10,2) DEFAULT NULL,
  `statut_paiement` enum('paye','pending','impaye') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `doctor_id` bigint unsigned DEFAULT NULL,
  `personnel_id` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `hdm` text COLLATE utf8mb4_unicode_ci COMMENT 'Histoire de la maladie',
  `cat` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'CAT',
  `equipe_garde` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Équipe de garde',
  `glycemie` text COLLATE utf8mb4_unicode_ci,
  `tdr` enum('positif','negatif') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `traitement_recu` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `consultations_patient_id_consultation_date_index` (`patient_id`),
  KEY `consultations_doctor_id_consultation_date_index` (`doctor_id`),
  KEY `idx_patient_date` (`patient_id`,`created_at`),
  KEY `idx_doctor_date` (`doctor_id`,`created_at`),
  KEY `idx_date` (`created_at`),
  KEY `idx_statut` (`statut`),
  KEY `idx_statut_paiement` (`statut_paiement`),
  KEY `idx_etablissement` (`etablissement_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `consultations_personnel_id_index` (`personnel_id`),
  CONSTRAINT `consultations_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE SET NULL,
  CONSTRAINT `consultations_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.consultations : ~7 rows (environ)
INSERT INTO `consultations` (`id`, `etablissement_id`, `date`, `heure`, `patient_id`, `nom`, `prenom`, `age`, `sexe`, `adresse`, `telephone`, `profession`, `ddr`, `dpa`, `groupe_sanguin`, `poids`, `taille`, `tension`, `temperature`, `spo2`, `fc`, `antecedents_medicaux`, `allergies`, `contact_urgence`, `email`, `motif`, `autre_motif`, `type_consultation`, `statut`, `diagnostic`, `symptomes`, `traitement`, `montant`, `statut_paiement`, `doctor_id`, `personnel_id`, `created_at`, `updated_at`, `hdm`, `cat`, `equipe_garde`, `glycemie`, `tdr`, `traitement_recu`) VALUES
	(4, 1, '2026-07-31', '05:21:00', 17, 'Mariette', 'Arimanana', 32, 'M', 'Tana', '0326598741', 'Mpivarotra', NULL, NULL, NULL, NULL, NULL, '120', 36.0, 98, 87, 'efezlm', NULL, NULL, NULL, 'consultation_generale', NULL, 'consultation_generale', 'hospitalise', NULL, NULL, NULL, 22000.00, 'paye', NULL, 1, '2026-07-30 23:22:05', '2026-07-30 23:22:05', 'kj,kjkù', 'jùmjmlkjùm', 'Andrana RAK', '1.2', 'positif', 'kùmkm'),
	(5, 1, '2026-07-31', '05:31:00', 17, 'Mariette', 'Arimanana', 32, 'M', 'Tana', '0326598741', 'Mpivarotra', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'consultation_generale', NULL, 'consultation_generale', 'traitement_continue', NULL, NULL, NULL, 25000.00, 'paye', NULL, 1, '2026-07-30 23:31:35', '2026-07-30 23:31:35', 'lmjùmlj', 'jmùjmjjm', 'Andrana RAK', NULL, NULL, NULL),
	(6, 1, '2026-07-31', '05:33:00', 17, 'Mariette', 'Arimanana', 32, 'M', 'Tana', '0326598741', 'Mpivarotra', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'consultation_specialisee', NULL, 'consultation_generale', 'echographie', NULL, NULL, NULL, 25000.00, 'paye', NULL, 1, '2026-07-30 23:33:50', '2026-07-30 23:33:50', NULL, NULL, 'Andrana RAK', NULL, NULL, NULL),
	(7, 1, '2026-07-31', '05:43:00', 17, 'Mariette', 'Arimanana', 32, 'M', 'Tana', '0326598741', 'Mpivarotra', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'consultation_specialisee', NULL, 'consultation_generale', 'echographie', NULL, NULL, NULL, 22000.00, 'paye', NULL, 1, '2026-07-30 23:43:44', '2026-07-30 23:43:44', NULL, NULL, 'Andrana RAK', NULL, NULL, NULL),
	(9, 1, '2026-07-31', '06:35:00', 17, 'Mariette', 'Arimanana', 32, 'M', 'Tana', '0326598741', 'Mpivarotra', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'consultation_generale', NULL, 'consultation_generale', 'analyses', NULL, NULL, NULL, 10000.00, 'paye', NULL, 1, '2026-07-31 00:36:31', '2026-07-31 00:36:31', NULL, NULL, 'Andrana RAK', NULL, NULL, NULL),
	(10, 1, '2026-07-31', '06:38:00', 17, 'Mariette', 'Arimanana', 32, 'M', 'Tana', '0326598741', 'Mpivarotra', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'urgence', NULL, 'consultation_generale', 'planification_familiale', NULL, NULL, NULL, 12000.00, 'paye', NULL, 1, '2026-07-31 00:38:30', '2026-07-31 00:38:30', NULL, NULL, 'Andrana RAK', NULL, NULL, NULL),
	(11, 1, '2026-07-31', '07:06:00', 17, 'Mariette', 'Arimanana', 32, 'M', 'Tana', '0326598741', 'Mpivarotra', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'controle', NULL, 'consultation_generale', 'consultation_prenatale', NULL, NULL, NULL, 20000.00, 'paye', NULL, 1, '2026-07-31 01:10:58', '2026-07-31 01:10:58', NULL, NULL, 'Andrana RAK', NULL, NULL, NULL);

-- Listage de la structure de table centre_medical_salama. departments
CREATE TABLE IF NOT EXISTS `departments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `head_doctor_id` bigint unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.departments : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. diagnoses
CREATE TABLE IF NOT EXISTS `diagnoses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `doctor_id` bigint unsigned NOT NULL,
  `consultation_id` bigint unsigned DEFAULT NULL,
  `diagnosis_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `diagnosis_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `severity` enum('mild','moderate','severe') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('active','resolved','chronic') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `diagnosis_date` date NOT NULL,
  `treatment_plan` text COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `diagnoses_patient_id_foreign` (`patient_id`),
  KEY `diagnoses_doctor_id_foreign` (`doctor_id`),
  KEY `diagnoses_consultation_id_foreign` (`consultation_id`),
  CONSTRAINT `diagnoses_consultation_id_foreign` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `diagnoses_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `diagnoses_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.diagnoses : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. doctors
CREATE TABLE IF NOT EXISTS `doctors` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `specialty` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `etablissement_id` bigint unsigned DEFAULT '1',
  `license_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `availability` json DEFAULT NULL,
  `consultation_fee` decimal(8,2) DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `gender` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `doctors_email_unique` (`email`),
  UNIQUE KEY `doctors_license_number_unique` (`license_number`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.doctors : ~4 rows (environ)
INSERT INTO `doctors` (`id`, `name`, `email`, `phone`, `specialty`, `department_id`, `etablissement_id`, `license_number`, `availability`, `consultation_fee`, `address`, `gender`, `created_at`, `updated_at`) VALUES
	(1, 'Dr. Jean Razafindrabe', 'jean.razafindrabe@salama.mg', '+261 32 45 678 90', 'Médecine générale', NULL, 1, 'MED-2024-001', '"{\\"monday\\":[\\"08:00\\",\\"17:00\\"],\\"tuesday\\":[\\"08:00\\",\\"17:00\\"],\\"wednesday\\":[\\"08:00\\",\\"17:00\\"],\\"thursday\\":[\\"08:00\\",\\"17:00\\"],\\"friday\\":[\\"08:00\\",\\"17:00\\"]}"', 25000.00, 'Antananarivo, Madagascar', 'M', '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(2, 'Dr. Marie Rakotoarisoa', 'marie.rakotoarisoa@salama.mg', '+261 33 12 345 67', 'Cardiologie', NULL, 1, 'MED-2024-002', '"{\\"monday\\":[\\"09:00\\",\\"17:00\\"],\\"tuesday\\":[\\"09:00\\",\\"17:00\\"],\\"wednesday\\":[\\"09:00\\",\\"17:00\\"],\\"thursday\\":[\\"09:00\\",\\"17:00\\"],\\"friday\\":[\\"09:00\\",\\"17:00\\"]}"', 50000.00, 'Antananarivo, Madagascar', 'F', '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(3, 'Dr. Andry Rabe', 'andry.rabe@salama.mg', '+261 34 56 789 01', 'Pédiatrie', NULL, 1, 'MED-2024-003', '"{\\"monday\\":[\\"08:00\\",\\"16:00\\"],\\"tuesday\\":[\\"08:00\\",\\"16:00\\"],\\"wednesday\\":[\\"08:00\\",\\"16:00\\"],\\"thursday\\":[\\"08:00\\",\\"16:00\\"],\\"friday\\":[\\"08:00\\",\\"16:00\\"]}"', 30000.00, 'Antananarivo, Madagascar', 'M', '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(4, 'Dr. Sophie Rasolondrainy', 'sophie.rasolondrainy@salama.mg', '+261 33 98 765 43', 'Gynécologie', NULL, 1, 'MED-2024-004', '"{\\"monday\\":[\\"10:00\\",\\"18:00\\"],\\"tuesday\\":[\\"10:00\\",\\"18:00\\"],\\"wednesday\\":[\\"10:00\\",\\"18:00\\"],\\"thursday\\":[\\"10:00\\",\\"18:00\\"],\\"friday\\":[\\"10:00\\",\\"18:00\\"]}"', 40000.00, 'Antananarivo, Madagascar', 'F', '2026-07-29 09:11:15', '2026-07-29 09:11:15');

-- Listage de la structure de table centre_medical_salama. etablissements
CREATE TABLE IF NOT EXISTS `etablissements` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telephone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adresse` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ville` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `premier_acces` tinyint(1) NOT NULL DEFAULT '0',
  `token_permanent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `current_subscription_id` bigint unsigned DEFAULT NULL,
  `subscription_status` enum('none','trial','active','past_due','cancelled','expired') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'none',
  `trial_ends_at` timestamp NULL DEFAULT NULL,
  `trial_days_used` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `etablissements_email_unique` (`email`),
  UNIQUE KEY `etablissements_token_permanent_unique` (`token_permanent`),
  KEY `etablissements_current_subscription_id_foreign` (`current_subscription_id`),
  CONSTRAINT `etablissements_current_subscription_id_foreign` FOREIGN KEY (`current_subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.etablissements : ~1 rows (environ)
INSERT INTO `etablissements` (`id`, `nom`, `email`, `password`, `telephone`, `adresse`, `ville`, `logo`, `is_active`, `premier_acces`, `token_permanent`, `created_at`, `updated_at`, `current_subscription_id`, `subscription_status`, `trial_ends_at`, `trial_days_used`) VALUES
	(1, 'Andrana', 'andrana@salama.mg', '$2y$12$I2wGuMB0D2Ig3OeuqqRkU.zNOek2I1CakKZRZ9QgAdH5ymlg/kttO', '0326598741', 'Rue', 'Tana', NULL, 1, 1, '2ec824037c4f47abe39ea4dfe0993a5dbbf40c503bec8e0a12ef64287dcc4934b976125d2a31ad4e', '2026-07-29 09:33:13', '2026-07-31 13:00:09', 1, 'active', '2026-08-28 13:40:17', 0);

-- Listage de la structure de table centre_medical_salama. failed_jobs
CREATE TABLE IF NOT EXISTS `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.failed_jobs : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. insurances
CREATE TABLE IF NOT EXISTS `insurances` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `coverage_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.insurances : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. inventory
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `item_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `quantity` int NOT NULL DEFAULT '0',
  `min_threshold` int NOT NULL DEFAULT '10',
  `max_threshold` int DEFAULT NULL,
  `unit` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'units',
  `unit_price` decimal(8,2) DEFAULT NULL,
  `supplier` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sku` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_restocked` date DEFAULT NULL,
  `status` enum('in_stock','low_stock','out_of_stock') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'in_stock',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `inventory_sku_unique` (`sku`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.inventory : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. invoices
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `invoice_number` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `patient_id` bigint unsigned NOT NULL,
  `consultation_id` bigint unsigned DEFAULT NULL,
  `invoice_date` date NOT NULL,
  `due_date` date NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `paid_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `remaining_amount` decimal(10,2) GENERATED ALWAYS AS ((`total_amount` - `paid_amount`)) STORED,
  `status` enum('draft','sent','paid','overdue','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `items` json DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `invoices_invoice_number_unique` (`invoice_number`),
  KEY `invoices_consultation_id_foreign` (`consultation_id`),
  KEY `idx_patient_date` (`patient_id`,`invoice_date`),
  KEY `invoices_etablissement_id_index` (`etablissement_id`),
  CONSTRAINT `invoices_consultation_id_foreign` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `invoices_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.invoices : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. jobs
CREATE TABLE IF NOT EXISTS `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.jobs : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. job_batches
CREATE TABLE IF NOT EXISTS `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.job_batches : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. laboratory_tests
CREATE TABLE IF NOT EXISTS `laboratory_tests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `doctor_id` bigint unsigned NOT NULL,
  `consultation_id` bigint unsigned DEFAULT NULL,
  `test_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `test_date` datetime NOT NULL,
  `result_date` datetime DEFAULT NULL,
  `status` enum('ordered','in_progress','completed','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ordered',
  `results` json DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `laboratory_tests_patient_id_foreign` (`patient_id`),
  KEY `laboratory_tests_doctor_id_foreign` (`doctor_id`),
  KEY `laboratory_tests_consultation_id_foreign` (`consultation_id`),
  CONSTRAINT `laboratory_tests_consultation_id_foreign` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `laboratory_tests_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `laboratory_tests_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.laboratory_tests : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. materiel
CREATE TABLE IF NOT EXISTS `materiel` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'Identifiant unique auto-incrémenté de l''équipement',
  `nom` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Nom de l''équipement ou ensemble',
  `quantite` smallint unsigned NOT NULL DEFAULT '1' COMMENT 'Nombre d''unités disponibles',
  `categorie` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Catégorie fonctionnelle',
  `observation` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Précision complémentaire',
  `est_ensemble` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'Indique si c''est un ensemble composé',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.materiel : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. materiel_composant
CREATE TABLE IF NOT EXISTS `materiel_composant` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'Identifiant unique auto-incrémenté du composant',
  `materiel_id` bigint unsigned NOT NULL COMMENT 'Clé étrangère vers materiel',
  `nom_composant` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Nom de l''instrument composant',
  `quantite` smallint unsigned NOT NULL DEFAULT '1' COMMENT 'Nombre d''unités du composant',
  `observation` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Note complémentaire',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_materiel_id` (`materiel_id`),
  CONSTRAINT `materiel_composant_materiel_id_foreign` FOREIGN KEY (`materiel_id`) REFERENCES `materiel` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.materiel_composant : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. medical_documents
CREATE TABLE IF NOT EXISTS `medical_documents` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `consultation_id` bigint unsigned DEFAULT NULL,
  `doctor_id` bigint unsigned DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `document_type` enum('xray','mri','lab_result','prescription','other') COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `uploaded_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `medical_documents_patient_id_foreign` (`patient_id`),
  CONSTRAINT `medical_documents_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.medical_documents : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. medicines
CREATE TABLE IF NOT EXISTS `medicines` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `nom` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prix` decimal(10,2) NOT NULL DEFAULT '0.00',
  `quantite` int NOT NULL DEFAULT '0',
  `seuil_alerte` int NOT NULL DEFAULT '10',
  `unite_vente` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pieces',
  `plaquettes_par_boite` int DEFAULT NULL,
  `comprimes_par_plaquette` int DEFAULT NULL,
  `date_expiration` date DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `generic_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `dosage_form` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `strength` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` decimal(8,2) NOT NULL,
  `stock_quantity` int NOT NULL DEFAULT '0',
  `min_stock_level` int NOT NULL DEFAULT '10',
  `manufacturer` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `batch_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expiry_date` date DEFAULT NULL,
  `requires_prescription` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_etablissement` (`etablissement_id`),
  KEY `idx_category` (`category`),
  KEY `idx_stock_alert` (`quantite`,`seuil_alerte`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.medicines : ~2 rows (environ)
INSERT INTO `medicines` (`id`, `etablissement_id`, `nom`, `prix`, `quantite`, `seuil_alerte`, `unite_vente`, `plaquettes_par_boite`, `comprimes_par_plaquette`, `date_expiration`, `name`, `generic_name`, `category`, `description`, `dosage_form`, `strength`, `price`, `stock_quantity`, `min_stock_level`, `manufacturer`, `batch_number`, `expiry_date`, `requires_prescription`, `is_active`, `created_at`, `updated_at`, `deleted_at`) VALUES
	(1, 1, 'TEST Paracetamol', 250.00, 2, 10, 'boite', 4, 7, '2026-12-31', 'TEST Paracetamol', NULL, NULL, NULL, NULL, NULL, 250.00, 2, 10, NULL, NULL, '2026-12-31', 0, 1, '2026-07-31 12:48:23', '2026-07-31 12:48:36', '2026-07-31 12:48:36'),
	(2, 1, 'Vitamine C 500Mg', 100.00, 9800, 10, 'boite', 10, 10, '2028-11-30', 'Vitamine C 500Mg', NULL, NULL, 'TEst vitamine', NULL, NULL, 100.00, 9800, 10, NULL, NULL, '2028-11-30', 0, 1, '2026-07-31 12:52:53', '2026-07-31 12:52:53', NULL);

-- Listage de la structure de table centre_medical_salama. migrations
CREATE TABLE IF NOT EXISTS `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.migrations : ~87 rows (environ)
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
	(1, '0001_01_01_000000_create_users_table', 1),
	(2, '0001_01_01_000001_create_cache_table', 1),
	(3, '0001_01_01_000002_create_jobs_table', 1),
	(4, '2024_05_02_100000_update_consultations_table_structure', 1),
	(5, '2026_04_25_065620_create_patients_table', 1),
	(6, '2026_04_25_065625_create_doctors_table', 1),
	(7, '2026_04_25_065630_create_consultations_table', 1),
	(8, '2026_04_25_072855_create_appointments_table', 1),
	(9, '2026_04_25_072904_create_invoices_table', 1),
	(10, '2026_04_25_072914_create_services_table', 1),
	(11, '2026_04_25_072916_create_prescriptions_table', 1),
	(12, '2026_04_25_072916_create_vital_signs_table', 1),
	(13, '2026_04_25_072917_create_laboratory_tests_table', 1),
	(14, '2026_04_25_072918_create_diagnoses_table', 1),
	(15, '2026_04_25_072919_create_vaccinations_table', 1),
	(16, '2026_04_25_072920_create_medicines_table', 1),
	(17, '2026_04_25_072921_create_inventory_table', 1),
	(18, '2026_04_25_072921_create_staff_table', 1),
	(19, '2026_05_01_083256_create_personal_access_tokens_table', 1),
	(20, '2026_05_01_095502_create_departments_table', 1),
	(21, '2026_05_01_095503_create_insurances_table', 1),
	(22, '2026_05_01_095504_create_patient_insurances_table', 1),
	(23, '2026_05_01_095505_create_payments_table', 1),
	(24, '2026_05_01_095506_create_medical_documents_table', 1),
	(25, '2026_05_01_095507_create_admissions_table', 1),
	(26, '2026_05_06_120000_add_hdm_cat_to_consultations_table', 1),
	(27, '2026_05_06_130000_add_hdm_cat_to_consultations_table', 1),
	(28, '2026_05_06_140000_add_vital_signs_to_patients_table', 1),
	(29, '2026_05_08_150000_add_patient_fields_to_consultations_table', 1),
	(30, '2026_05_08_151000_add_missing_ddr_dpa_to_consultations', 1),
	(31, '2026_05_08_153000_clean_duplicate_consultation_columns', 1),
	(32, '2026_05_08_161000_populate_doctors_table', 1),
	(33, '2026_05_08_170000_create_registre_pf_table', 1),
	(35, '2026_05_26_172415_create_etablissements_table', 3),
	(36, '2026_05_09_072136_create_pharmacies_table', 4),
	(37, '2026_05_09_104103_add_medical_fields_to_consultations_table', 4),
	(38, '2026_05_09_105300_add_medical_fields_to_sqlite', 4),
	(39, '2026_07_29_105346_create_subscription_plans_table', 5),
	(40, '2026_07_29_105403_create_subscriptions_table', 6),
	(42, '2026_07_29_105510_add_subscription_fields_to_etablissements_table', 6),
	(43, '2026_07_29_111406_create_subscription_usages_table', 7),
	(44, '2026_07_29_105416_create_module_accesses_table', 8),
	(45, '2026_07_29_114437_add_auto_renew_to_subscriptions_table', 9),
	(46, '2026_07_29_120000_add_superadmin_role_to_users_table', 10),
	(47, '2026_05_09_120000_add_medical_fields_to_consultations_table', 11),
	(48, '2026_05_09_130000_remove_duplicate_antecedent_field', 12),
	(49, '2026_05_10_190214_add_patient_fields_to_consultations_table', 13),
	(50, '2026_05_10_191154_make_patient_id_nullable_in_consultations_table', 13),
	(51, '2026_05_14_090309_create_materiel_tables', 13),
	(52, '2026_05_14_105447_create_analyses_registre_tables', 13),
	(53, '2026_05_21_064950_create_traitements_patients_table', 13),
	(54, '2026_05_21_065023_create_traitements_table', 13),
	(55, '2026_05_22_065706_alter_medicines_table_simplify', 13),
	(56, '2026_05_27_064740_add_etablissement_id_to_tables', 14),
	(57, '2026_05_27_084129_create_personnel_table', 14),
	(58, '2026_05_28_062111_add_statut_to_consultations_table', 14),
	(59, '2026_06_13_000000_add_soft_deletes_to_analyses_registre_table', 14),
	(60, '2026_06_17_020937_add_urgence_to_patients_table', 14),
	(61, '2026_06_18_000000_add_glycemie_to_traitements_patients_table', 14),
	(62, '2026_06_19_100000_add_agent_sante_to_registre_pf_table', 14),
	(63, '2026_06_20_000000_migrate_traitements_to_new_schema', 15),
	(64, '2026_06_20_000001_create_rdvs_table', 15),
	(65, '2026_06_20_000002_fix_rdvs_foreign_key', 15),
	(66, '2026_06_21_000000_add_heure_prise_nbr_jours_to_traitements_table', 15),
	(67, '2026_06_21_000001_fix_rdvs_fk_to_personnel', 15),
	(68, '2026_06_28_000001_add_api_token_to_personnel_table', 16),
	(69, '2026_06_30_000001_add_performance_indexes', 17),
	(70, '2026_06_21_005346_add_echo_fields_to_registre_cpn_echo_table', 18),
	(71, '2026_06_23_000001_create_utilisateurs_table', 18),
	(72, '2026_06_23_000002_create_parametres_centre_table', 18),
	(73, '2026_06_30_075622_add_soft_deletes_to_analyses_registre_examens_table', 18),
	(74, '2026_06_30_080000_create_stock_movements_table', 18),
	(75, '2026_06_30_081000_create_suppliers_table', 18),
	(76, '2026_06_30_081001_create_purchase_orders_table', 18),
	(77, '2026_06_30_081002_create_purchase_order_items_table', 18),
	(78, '2026_07_04_082809_add_etablissement_id_to_parametres_centre', 18),
	(79, '2026_07_04_093606_create_waiting_queues_table', 18),
	(80, '2026_07_04_100714_modify_waiting_queues_table_for_visitors', 18),
	(81, '2026_07_18_074129_fix_medicines_dosage_form_nullable', 18),
	(82, '2026_07_18_074129_fix_traitements_created_by_foreign_key', 19),
	(83, '2026_07_25_000000_add_type_to_registre_cpn_echo_table', 19),
	(84, '2026_07_25_081835_add_statut_to_traitements_patients_table', 19),
	(85, '2026_07_25_084032_create_traitement_signes_vitaux_table', 19),
	(86, '2026_07_29_110914_create_subscription_usages_table', 19),
	(87, '2026_07_29_155708_add_etablissement_id_to_invoices_and_payments_tables', 20),
	(88, '2026_07_29_155800_create_registre_cpn_echo_table', 21),
	(89, '2026_07_31_000001_add_date_heure_to_consultations_table', 22),
	(90, '2026_07_31_100000_fix_patients_schema', 23),
	(91, '2026_07_31_100001_add_personnel_id_to_consultations_table', 23),
	(92, '2026_07_31_100002_fix_traitements_schema', 24),
	(93, '2026_07_31_100003_fix_registre_cpn_echo_age_to_varchar', 25),
	(94, '2026_07_31_100004_fix_analyses_registre_schema', 26),
	(95, '2026_07_31_100005_fix_registre_cpn_echo_age_to_int', 27),
	(96, '2026_07_31_000001_add_unites_to_medicines_table', 28),
	(97, '2026_07_31_000002_create_subscription_upgrade_requests_table', 29),
	(98, '2026_07_31_100006_add_api_token_expiry_to_personnel_table', 30);

-- Listage de la structure de table centre_medical_salama. module_accesses
CREATE TABLE IF NOT EXISTS `module_accesses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `subscription_plan_id` bigint unsigned NOT NULL,
  `module_key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `module_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `module_category` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_enabled` tinyint(1) NOT NULL DEFAULT '1',
  `is_core` tinyint(1) NOT NULL DEFAULT '0',
  `description` text COLLATE utf8mb4_unicode_ci,
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `module_accesses_subscription_plan_id_module_key_unique` (`subscription_plan_id`,`module_key`),
  KEY `module_accesses_module_key_index` (`module_key`),
  CONSTRAINT `module_accesses_subscription_plan_id_foreign` FOREIGN KEY (`subscription_plan_id`) REFERENCES `subscription_plans` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=69 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.module_accesses : ~34 rows (environ)
INSERT INTO `module_accesses` (`id`, `subscription_plan_id`, `module_key`, `module_name`, `module_category`, `is_enabled`, `is_core`, `description`, `sort_order`, `created_at`, `updated_at`) VALUES
	(35, 4, 'patients', 'Patients', NULL, 1, 1, 'Gestion des patients et dossiers médicaux', 1, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(36, 4, 'consultations', 'Consultations', NULL, 1, 1, 'Consultations médicales et prescriptions', 2, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(37, 4, 'appointments', 'Rendez-vous', NULL, 1, 1, 'Planification et gestion des RDV', 3, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(38, 4, 'staff', 'Personnel', NULL, 1, 1, 'Gestion du personnel médical et administratif', 4, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(39, 4, 'statistics', 'Statistiques', NULL, 1, 1, 'Tableaux de bord et rapports', 5, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(40, 4, 'billing', 'Facturation', NULL, 1, 1, 'Factures, paiements et assurances', 6, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(41, 4, 'settings', 'Paramètres', NULL, 1, 1, 'Configuration du centre', 7, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(42, 4, 'registre_pf', 'Registre PF', NULL, 1, 0, 'Registre planification familiale', 10, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(43, 4, 'registre_cpn', 'Registre CPN', NULL, 1, 0, 'Registre consultation prénatale', 11, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(44, 4, 'laboratory', 'Laboratoire', NULL, 1, 0, 'Examens laboratoire et résultats', 12, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(45, 4, 'treatments', 'Traitements', NULL, 1, 0, 'Plans de traitement et signes vitaux', 13, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(46, 4, 'equipment', 'Matériel', NULL, 1, 0, 'Gestion équipements médicaux', 14, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(47, 4, 'financial_dashboard', 'Dashboard financier', NULL, 1, 0, 'Analyses financières avancées', 15, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(48, 4, 'waiting_queue', 'File d\'attente', NULL, 0, 0, 'Gestion de la file d\'attente patients', 20, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(49, 4, 'pharmacy', 'Pharmacie', NULL, 0, 0, 'Gestion pharmacie, stocks et délivrance', 21, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(50, 4, 'medical_documents', 'Documents médicaux', NULL, 0, 0, 'Gestion documents, images, résultats', 22, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(51, 4, 'multi_location', 'Multi-sites', NULL, 0, 0, 'Gestion de plusieurs sites/établissements', 23, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(52, 5, 'patients', 'Patients', NULL, 1, 1, 'Gestion des patients et dossiers médicaux', 1, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(53, 5, 'consultations', 'Consultations', NULL, 1, 1, 'Consultations médicales et prescriptions', 2, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(54, 5, 'appointments', 'Rendez-vous', NULL, 1, 1, 'Planification et gestion des RDV', 3, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(55, 5, 'staff', 'Personnel', NULL, 1, 1, 'Gestion du personnel médical et administratif', 4, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(56, 5, 'statistics', 'Statistiques', NULL, 1, 1, 'Tableaux de bord et rapports', 5, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(57, 5, 'billing', 'Facturation', NULL, 1, 1, 'Factures, paiements et assurances', 6, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(58, 5, 'settings', 'Paramètres', NULL, 1, 1, 'Configuration du centre', 7, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(59, 5, 'registre_pf', 'Registre PF', NULL, 1, 0, 'Registre planification familiale', 10, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(60, 5, 'registre_cpn', 'Registre CPN', NULL, 1, 0, 'Registre consultation prénatale', 11, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(61, 5, 'laboratory', 'Laboratoire', NULL, 1, 0, 'Examens laboratoire et résultats', 12, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(62, 5, 'treatments', 'Traitements', NULL, 1, 0, 'Plans de traitement et signes vitaux', 13, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(63, 5, 'equipment', 'Matériel', NULL, 1, 0, 'Gestion équipements médicaux', 14, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(64, 5, 'financial_dashboard', 'Dashboard financier', NULL, 1, 0, 'Analyses financières avancées', 15, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(65, 5, 'waiting_queue', 'File d\'attente', NULL, 1, 0, 'Gestion de la file d\'attente patients', 20, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(66, 5, 'pharmacy', 'Pharmacie', NULL, 1, 0, 'Gestion pharmacie, stocks et délivrance', 21, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(67, 5, 'medical_documents', 'Documents médicaux', NULL, 1, 0, 'Gestion documents, images, résultats', 22, '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(68, 5, 'multi_location', 'Multi-sites', NULL, 1, 0, 'Gestion de plusieurs sites/établissements', 23, '2026-07-29 09:11:15', '2026-07-29 09:11:15');

-- Listage de la structure de table centre_medical_salama. parametres_centre
CREATE TABLE IF NOT EXISTS `parametres_centre` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned DEFAULT NULL,
  `nom_centre` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `adresse` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telephone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `devise` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Ar',
  `medecin_directeur` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.parametres_centre : ~0 rows (environ)
INSERT INTO `parametres_centre` (`id`, `etablissement_id`, `nom_centre`, `adresse`, `telephone`, `email`, `logo_url`, `devise`, `medecin_directeur`, `created_at`, `updated_at`) VALUES
	(1, 1, 'Andrana', 'Rue', '0326598741', 'andrana@salama.mg', 'http://127.0.0.1:8000/storage/logos/logo_1_1785340824.png', 'Ar', NULL, '2026-07-29 12:45:18', '2026-07-29 13:00:25');

-- Listage de la structure de table centre_medical_salama. password_reset_tokens
CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.password_reset_tokens : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. patients
CREATE TABLE IF NOT EXISTS `patients` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `prenom` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sexe` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `age` int DEFAULT NULL,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `profession` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergency_contact` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `medical_history` text COLLATE utf8mb4_unicode_ci,
  `allergies` text COLLATE utf8mb4_unicode_ci,
  `blood_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gender` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `tension` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Tension artérielle (ex: 120/80)',
  `temperature` decimal(5,2) DEFAULT NULL COMMENT 'Température corporelle en °C',
  `spo2` decimal(5,2) DEFAULT NULL COMMENT 'Saturation en oxygène (SPO2) en %',
  `fc` int DEFAULT NULL COMMENT 'Fréquence cardiaque (FC) en bpm',
  `urgence` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'Patient en urgence',
  `poids` decimal(8,2) DEFAULT NULL,
  `taille` decimal(8,2) DEFAULT NULL,
  `glycemie` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `personnel_id` bigint unsigned DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `patients_email_unique` (`email`),
  KEY `idx_etablissement` (`etablissement_id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_name` (`name`),
  KEY `idx_urgence` (`urgence`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_sexe` (`gender`),
  KEY `patients_personnel_id_index` (`personnel_id`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.patients : ~25 rows (environ)
INSERT INTO `patients` (`id`, `nom`, `prenom`, `sexe`, `age`, `etablissement_id`, `name`, `email`, `phone`, `date_of_birth`, `address`, `profession`, `emergency_contact`, `medical_history`, `allergies`, `blood_type`, `gender`, `created_at`, `updated_at`, `tension`, `temperature`, `spo2`, `fc`, `urgence`, `poids`, `taille`, `glycemie`, `personnel_id`, `deleted_at`) VALUES
	(1, 'Jean Dupont', NULL, 'M', NULL, 1, 'Jean Dupont', 'jean.dupont@example.com', '+261 32 45 678 90', '1985-03-15', 'Antananarivo, Madagascar', NULL, NULL, 'Hypertension légère', 'Pénicilline', 'A+', 'M', '2026-07-29 09:11:15', '2026-07-29 09:11:15', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, NULL),
	(2, 'Marie Martin', NULL, 'F', NULL, 1, 'Marie Martin', 'marie.martin@example.com', '+261 33 12 345 67', '1992-07-22', 'Antananarivo, Madagascar', NULL, NULL, 'Asthme léger', 'Aucune', 'O+', 'F', '2026-07-29 09:11:15', '2026-07-29 09:11:15', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, NULL),
	(3, 'Pierre Durand', NULL, 'M', NULL, 1, 'Pierre Durand', 'pierre.durand@example.com', '+261 34 56 789 01', '1978-11-08', 'Antananarivo, Madagascar', NULL, NULL, 'Diabète de type 2', 'Aucune', 'B+', 'M', '2026-07-29 09:11:15', '2026-07-29 09:11:15', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, NULL),
	(4, 'Sophie Rabe', NULL, 'F', NULL, 1, 'Sophie Rabe', 'sophie.rabe@example.com', '+261 33 98 765 43', '1995-02-14', 'Antananarivo, Madagascar', NULL, NULL, 'Migraines occasionnelles', 'Pollens', 'AB+', 'F', '2026-07-29 09:11:15', '2026-07-29 09:11:15', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, NULL),
	(5, 'Andry Razafindrabe', NULL, 'M', NULL, 1, 'Andry Razafindrabe', 'andry.razafindrabe@example.com', '+261 32 11 223 44', '1980-09-30', 'Antananarivo, Madagascar', NULL, NULL, 'Problèmes cardiaques', 'Aucune', 'A-', 'M', '2026-07-29 09:11:15', '2026-07-29 09:11:15', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, NULL),
	(6, 'TEST PRENOM', NULL, 'M', NULL, 1, 'TEST PRENOM', 'test@test.mg', '0340000001', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'M', NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, NULL),
	(7, 'TestPost', 'Toto', 'M', 30, 1, NULL, 'testpost@example.com', '0341112233', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:15:07', '2026-07-30 23:15:58', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:15:58'),
	(8, 'TestCons', 'Carine', 'F', 28, 1, NULL, NULL, '0334567890', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'F', '2026-07-30 23:15:24', '2026-07-30 23:15:57', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:15:57'),
	(9, 'DelTest', 'X', 'M', 40, 1, NULL, NULL, '0349999999', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:16:57', '2026-07-30 23:16:58', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:16:58'),
	(10, 'EditTest', 'Y', 'M', 36, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'M', '2026-07-30 23:17:34', '2026-07-30 23:17:45', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:17:45'),
	(11, 'DelTest2', 'Z', 'F', 33, 1, NULL, NULL, '0348888888', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:18:41', '2026-07-30 23:18:48', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:18:48'),
	(12, 'DelTest2', 'Z', 'F', 33, 1, NULL, NULL, '0348888888', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:18:43', '2026-07-30 23:18:49', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:18:49'),
	(13, 'DelTest2', 'Z', 'F', 33, 1, NULL, NULL, '0348888888', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:18:44', '2026-07-30 23:18:50', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:18:50'),
	(14, 'DelTest2', 'Z', 'F', 33, 1, NULL, NULL, '0348888888', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:18:45', '2026-07-30 23:18:51', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:18:51'),
	(15, 'DelTest2', 'Z', 'F', 33, 1, NULL, NULL, '0348888888', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:18:46', '2026-07-30 23:18:52', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:18:52'),
	(16, 'DelTest2', 'Z', 'F', 33, 1, NULL, NULL, '0348888888', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:18:47', '2026-07-30 23:18:53', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:18:53'),
	(17, 'Mariette', 'Arimanana', 'M', 32, 1, NULL, NULL, '0326598741', NULL, 'Tana', 'Mpivarotra', NULL, NULL, NULL, NULL, 'M', '2026-07-30 23:22:05', '2026-07-30 23:26:41', '120', 36.00, 98.00, 87, 0, NULL, NULL, '1.2', 1, NULL),
	(18, 'DelTest', 'X', 'M', 40, 1, NULL, NULL, '0349999999', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:26:52', '2026-07-30 23:26:53', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:26:53'),
	(19, 'RaceTest', 'R', 'F', 25, 1, NULL, NULL, '0345556666', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:29:31', '2026-07-30 23:29:32', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:29:32'),
	(20, 'RaceTest', 'R', 'F', 25, 1, NULL, NULL, '0345556666', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:29:33', '2026-07-30 23:29:34', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:29:34'),
	(21, 'RaceTest', 'R', 'F', 25, 1, NULL, NULL, '0345556666', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:29:35', '2026-07-30 23:29:36', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:29:36'),
	(22, 'RaceTest', 'R', 'F', 25, 1, NULL, NULL, '0345556666', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:29:36', '2026-07-30 23:29:37', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:29:37'),
	(23, 'RaceTest', 'R', 'F', 25, 1, NULL, NULL, '0345556666', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:29:38', '2026-07-30 23:29:39', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:29:39'),
	(24, 'RaceTest', 'R', 'F', 25, 1, NULL, NULL, '0345556666', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:29:40', '2026-07-30 23:29:41', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:29:41'),
	(25, 'RaceTest', 'R', 'F', 25, 1, NULL, NULL, '0345556666', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:29:42', '2026-07-30 23:29:45', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:29:45'),
	(26, 'RaceTest', 'R', 'F', 25, 1, NULL, NULL, '0345556666', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:29:46', '2026-07-30 23:29:47', NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, 1, '2026-07-30 23:29:47');

-- Listage de la structure de table centre_medical_salama. patient_insurances
CREATE TABLE IF NOT EXISTS `patient_insurances` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `insurance_id` bigint unsigned NOT NULL,
  `policy_number` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `valid_from` date DEFAULT NULL,
  `valid_until` date DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `patient_insurances_patient_id_foreign` (`patient_id`),
  KEY `patient_insurances_insurance_id_foreign` (`insurance_id`),
  CONSTRAINT `patient_insurances_insurance_id_foreign` FOREIGN KEY (`insurance_id`) REFERENCES `insurances` (`id`) ON DELETE CASCADE,
  CONSTRAINT `patient_insurances_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.patient_insurances : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. payments
CREATE TABLE IF NOT EXISTS `payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `invoice_id` bigint unsigned NOT NULL,
  `patient_id` bigint unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_date` datetime NOT NULL,
  `payment_method` enum('cash','credit_card','bank_transfer','insurance','mobile_money') COLLATE utf8mb4_unicode_ci NOT NULL,
  `transaction_reference` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','completed','failed','refunded') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'completed',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `payments_invoice_id_foreign` (`invoice_id`),
  KEY `idx_patient_date` (`patient_id`,`payment_date`),
  KEY `payments_etablissement_id_index` (`etablissement_id`),
  CONSTRAINT `payments_invoice_id_foreign` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE,
  CONSTRAINT `payments_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.payments : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. personal_access_tokens
CREATE TABLE IF NOT EXISTS `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.personal_access_tokens : ~1 rows (environ)
INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
	(14, 'App\\Models\\User', 2, 'api-token', 'ca89848ce0cf761125603b9b00d78b77f5ee1c954e6dffeb389669334d78c8a1', '["*"]', NULL, NULL, '2026-07-31 14:48:44', '2026-07-31 14:48:44');

-- Listage de la structure de table centre_medical_salama. personnel
CREATE TABLE IF NOT EXISTS `personnel` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL,
  `nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prenom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `poste` enum('admin','gerant','medecin','docteur','infirmiere','pharmacien') COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `api_token` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `api_token_expires_at` timestamp NULL DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personnel_api_token_unique` (`api_token`),
  KEY `idx_etablissement` (`etablissement_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.personnel : ~3 rows (environ)
INSERT INTO `personnel` (`id`, `etablissement_id`, `nom`, `prenom`, `poste`, `password`, `api_token`, `api_token_expires_at`, `is_active`, `created_at`, `updated_at`) VALUES
	(1, 1, 'RAK', 'Andrana', 'admin', '$2y$12$OZg1AKcaJxNGRZ1Wret.vOt0/NfochhhB9OJr8jAGVK3BCQQPKwSG', '1cc3545bfafc06b8ade32315461fb631505dad883e18992514629b5349aa0313561fb5b922ab4556', '2026-08-30 14:47:05', 1, '2026-07-29 09:34:17', '2026-07-31 14:47:05'),
	(3, 1, 'TEST', 'Medecin', 'medecin', '$2y$12$SxkLfoN37zadahwfKn2vR.Mbubu6InsrMA1vL2.mWO81dKWvX8ixu', '4c68b7a1ff15b244bde79da0a1a776fc16908a772ebf4ba3716de9a1eaceee62e6d8e27394271250', '2026-08-30 14:51:16', 1, '2026-07-31 14:44:56', '2026-07-31 14:51:16'),
	(4, 1, 'RAK', 'Test', 'gerant', '$2y$12$LUL4/CguMm2/KUtvkZf07uNXn6kAv1fiOirOxijcN544vzgWLa.yu', '2338b399f977284398ade81d5af0270c2cb6358c2391ede3c0d8b65ec9bde18ed10188bd7bc97033', '2026-08-30 22:49:57', 1, '2026-07-31 22:49:55', '2026-07-31 22:49:57');

-- Listage de la structure de table centre_medical_salama. pharmacies
CREATE TABLE IF NOT EXISTS `pharmacies` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `pharmacien_id` bigint unsigned DEFAULT NULL,
  `telephone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adresse` text COLLATE utf8mb4_unicode_ci,
  `heures_ouverture` json DEFAULT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pharmacies_pharmacien_id_foreign` (`pharmacien_id`),
  CONSTRAINT `pharmacies_pharmacien_id_foreign` FOREIGN KEY (`pharmacien_id`) REFERENCES `staff` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.pharmacies : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. prescriptions
CREATE TABLE IF NOT EXISTS `prescriptions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `doctor_id` bigint unsigned NOT NULL,
  `consultation_id` bigint unsigned DEFAULT NULL,
  `prescription_date` date NOT NULL,
  `medicines` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `instructions` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('active','completed','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `valid_until` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `prescriptions_patient_id_foreign` (`patient_id`),
  KEY `prescriptions_doctor_id_foreign` (`doctor_id`),
  KEY `prescriptions_consultation_id_foreign` (`consultation_id`),
  CONSTRAINT `prescriptions_consultation_id_foreign` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `prescriptions_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `prescriptions_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.prescriptions : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. purchase_orders
CREATE TABLE IF NOT EXISTS `purchase_orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `supplier_id` bigint unsigned DEFAULT NULL,
  `reference` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `statut` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'brouillon',
  `date_commande` date NOT NULL,
  `date_reception` date DEFAULT NULL,
  `total_ht` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total_ttc` decimal(12,2) NOT NULL DEFAULT '0.00',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `personnel_id` bigint unsigned DEFAULT NULL,
  `etablissement_id` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `purchase_orders_reference_unique` (`reference`),
  KEY `purchase_orders_supplier_id_foreign` (`supplier_id`),
  KEY `purchase_orders_personnel_id_foreign` (`personnel_id`),
  KEY `purchase_orders_etablissement_id_foreign` (`etablissement_id`),
  CONSTRAINT `purchase_orders_etablissement_id_foreign` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissements` (`id`) ON DELETE CASCADE,
  CONSTRAINT `purchase_orders_personnel_id_foreign` FOREIGN KEY (`personnel_id`) REFERENCES `personnel` (`id`) ON DELETE SET NULL,
  CONSTRAINT `purchase_orders_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.purchase_orders : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. purchase_order_items
CREATE TABLE IF NOT EXISTS `purchase_order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `purchase_order_id` bigint unsigned NOT NULL,
  `medicine_id` bigint unsigned NOT NULL,
  `quantite_commandee` int NOT NULL,
  `quantite_recue` int NOT NULL DEFAULT '0',
  `prix_unitaire` decimal(10,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `purchase_order_items_purchase_order_id_foreign` (`purchase_order_id`),
  KEY `purchase_order_items_medicine_id_foreign` (`medicine_id`),
  CONSTRAINT `purchase_order_items_medicine_id_foreign` FOREIGN KEY (`medicine_id`) REFERENCES `medicines` (`id`) ON DELETE CASCADE,
  CONSTRAINT `purchase_order_items_purchase_order_id_foreign` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.purchase_order_items : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. rdvs
CREATE TABLE IF NOT EXISTS `rdvs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id_patient` bigint unsigned NOT NULL,
  `id_utilisateur` bigint unsigned NOT NULL,
  `date_rdv` date NOT NULL,
  `heure_rdv` time NOT NULL,
  `motif` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `statut` enum('planifié','confirmé','annulé','effectué') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'planifié',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_date_rdv` (`date_rdv`),
  KEY `idx_statut` (`statut`),
  KEY `idx_patient_date` (`id_patient`,`date_rdv`),
  KEY `idx_utilisateur_date` (`id_utilisateur`,`date_rdv`),
  CONSTRAINT `rdvs_id_patient_foreign` FOREIGN KEY (`id_patient`) REFERENCES `patients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `rdvs_id_utilisateur_foreign` FOREIGN KEY (`id_utilisateur`) REFERENCES `personnel` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.rdvs : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. registre_cpn_echo
CREATE TABLE IF NOT EXISTS `registre_cpn_echo` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `date_registre` date DEFAULT NULL,
  `nom` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `prenom` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `age` int DEFAULT NULL,
  `telephone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adresse` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `profession` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'cpn',
  `rdv_cpn` date DEFAULT NULL,
  `ddr` date DEFAULT NULL,
  `dpa` date DEFAULT NULL,
  `rdv_echo` date DEFAULT NULL,
  `dpa_echo` date DEFAULT NULL,
  `gestite` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `parite` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avortement` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sa` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `observations` text COLLATE utf8mb4_unicode_ci,
  `presentation` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `biometrie` text COLLATE utf8mb4_unicode_ci,
  `placenta` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `liquide_amniotique` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `compte_rendu` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `registre_cpn_echo_etablissement_id_index` (`etablissement_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.registre_cpn_echo : ~2 rows (environ)
INSERT INTO `registre_cpn_echo` (`id`, `etablissement_id`, `date_registre`, `nom`, `prenom`, `age`, `telephone`, `adresse`, `profession`, `type`, `rdv_cpn`, `ddr`, `dpa`, `rdv_echo`, `dpa_echo`, `gestite`, `parite`, `avortement`, `sa`, `observations`, `presentation`, `biometrie`, `placenta`, `liquide_amniotique`, `compte_rendu`, `created_at`, `updated_at`, `deleted_at`) VALUES
	(1, 1, '2026-07-31', 'Mariette', 'Arimanana', 32, '0326598741', 'Tana', 'Mpivarotra', 'Échographie', NULL, '2026-07-18', NULL, '2026-08-07', '2026-08-07', '1', '1', '0', '37', NULL, NULL, NULL, NULL, NULL, NULL, '2026-07-30 23:56:33', '2026-07-30 23:56:33', NULL),
	(2, 1, '2026-07-31', 'Mariette', 'Arimanana', 32, '0326598741', 'Tana', 'Mpivarotra', 'CPN', '2026-08-07', '2026-07-11', '2026-08-07', NULL, NULL, '1', '1', '0', '32', 'Tsisy', NULL, NULL, NULL, NULL, NULL, '2026-07-31 01:11:27', '2026-07-31 01:11:27', NULL);

-- Listage de la structure de table centre_medical_salama. registre_pf
CREATE TABLE IF NOT EXISTS `registre_pf` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `date_registre` date NOT NULL COMMENT 'Date du registre (ex: 02 AVR 2025)',
  `nom_et_prenom` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Nom et Prénom du patient',
  `age` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Âge en années',
  `add_tel_prof` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'AAM / Tel / Prof (Adresse / Téléphone / Profession)',
  `agent_sante` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Agent de santé / Équipe de garde',
  `produit_ddr` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Produit / DDR (ex: DDR 2, Triclo, cl dése...)',
  `ddr_pourcent` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'DDR % (détail DDR + observations)',
  `rdv` date DEFAULT NULL COMMENT 'RDV (date du prochain rendez-vous)',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `registre_pf_date_registre_index` (`date_registre`),
  KEY `registre_pf_nom_et_prenom_index` (`nom_et_prenom`),
  KEY `registre_pf_rdv_index` (`rdv`),
  KEY `idx_rdv` (`rdv`),
  KEY `idx_etablissement` (`etablissement_id`),
  KEY `idx_date_registre` (`date_registre`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.registre_pf : ~1 rows (environ)
INSERT INTO `registre_pf` (`id`, `etablissement_id`, `date_registre`, `nom_et_prenom`, `age`, `add_tel_prof`, `agent_sante`, `produit_ddr`, `ddr_pourcent`, `rdv`, `created_at`, `updated_at`) VALUES
	(1, 1, '2026-07-31', 'Arimanana Mariette', '32', 'Tana / 0326598741 / Mpivarotra', 'Andrana RAK', '$^po', '^$po', '2026-08-07', '2026-07-31 00:38:45', '2026-07-31 00:38:45');

-- Listage de la structure de table centre_medical_salama. services
CREATE TABLE IF NOT EXISTS `services` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `price` decimal(8,2) NOT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duration_minutes` int DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.services : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. sessions
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.sessions : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. staff
CREATE TABLE IF NOT EXISTS `staff` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('doctor','nurse','receptionist','admin','technician','pharmacist') COLLATE utf8mb4_unicode_ci NOT NULL,
  `specialization` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `license_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hire_date` date NOT NULL,
  `salary` decimal(10,2) DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `status` enum('active','inactive','on_leave') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `working_hours` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `staff_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.staff : ~5 rows (environ)
INSERT INTO `staff` (`id`, `first_name`, `last_name`, `email`, `phone`, `role`, `specialization`, `license_number`, `hire_date`, `salary`, `address`, `status`, `working_hours`, `created_at`, `updated_at`) VALUES
	(1, 'Jean', 'Razafindrabe', 'jean.razafindrabe@salama.mg', '+261 32 45 678 90', 'doctor', 'Médecine générale', 'MED-2024-001', '2024-01-15', 800000.00, 'Antananarivo, Madagascar', 'active', '"{\\"monday\\":[\\"08:00\\",\\"17:00\\"],\\"tuesday\\":[\\"08:00\\",\\"17:00\\"],\\"wednesday\\":[\\"08:00\\",\\"17:00\\"],\\"thursday\\":[\\"08:00\\",\\"17:00\\"],\\"friday\\":[\\"08:00\\",\\"17:00\\"]}"', '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(2, 'Marie', 'Rakotoarisoa', 'marie.rakotoarisoa@salama.mg', '+261 33 12 345 67', 'nurse', 'Soins infirmiers', 'NUR-2024-001', '2024-02-01', 400000.00, 'Antananarivo, Madagascar', 'active', '"{\\"monday\\":[\\"07:00\\",\\"19:00\\"],\\"tuesday\\":[\\"07:00\\",\\"19:00\\"],\\"wednesday\\":[\\"07:00\\",\\"19:00\\"],\\"thursday\\":[\\"07:00\\",\\"19:00\\"],\\"friday\\":[\\"07:00\\",\\"19:00\\"]}"', '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(3, 'Andry', 'Rabe', 'andry.rabe@salama.mg', '+261 34 56 789 01', 'receptionist', 'Accueil', NULL, '2024-03-01', 250000.00, 'Antananarivo, Madagascar', 'active', '"{\\"monday\\":[\\"08:00\\",\\"16:00\\"],\\"tuesday\\":[\\"08:00\\",\\"16:00\\"],\\"wednesday\\":[\\"08:00\\",\\"16:00\\"],\\"thursday\\":[\\"08:00\\",\\"16:00\\"],\\"friday\\":[\\"08:00\\",\\"16:00\\"]}"', '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(4, 'Sitraka', 'Rasolondrainy', 'sitraka.rasolondrainy@salama.mg', '+261 33 98 765 43', 'pharmacist', 'Pharmacie', 'PHA-2024-001', '2024-01-20', 600000.00, 'Antananarivo, Madagascar', 'active', '"{\\"monday\\":[\\"09:00\\",\\"17:00\\"],\\"tuesday\\":[\\"09:00\\",\\"17:00\\"],\\"wednesday\\":[\\"09:00\\",\\"17:00\\"],\\"thursday\\":[\\"09:00\\",\\"17:00\\"],\\"friday\\":[\\"09:00\\",\\"17:00\\"]}"', '2026-07-29 09:11:15', '2026-07-29 09:11:15'),
	(5, 'Lala', 'Ramanantsoa', 'lala.ramanantsoa@salama.mg', '+261 32 11 223 44', 'technician', 'Laboratoire', 'LAB-2024-001', '2024-02-15', 450000.00, 'Antananarivo, Madagascar', 'active', '"{\\"monday\\":[\\"08:00\\",\\"16:00\\"],\\"tuesday\\":[\\"08:00\\",\\"16:00\\"],\\"wednesday\\":[\\"08:00\\",\\"16:00\\"],\\"thursday\\":[\\"08:00\\",\\"16:00\\"],\\"friday\\":[\\"08:00\\",\\"16:00\\"]}"', '2026-07-29 09:11:15', '2026-07-29 09:11:15');

-- Listage de la structure de table centre_medical_salama. stock_movements
CREATE TABLE IF NOT EXISTS `stock_movements` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `medicine_id` bigint unsigned NOT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantite` int NOT NULL,
  `stock_avant` int NOT NULL,
  `stock_apres` int NOT NULL,
  `motif` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reference_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reference_id` bigint unsigned DEFAULT NULL,
  `personnel_id` bigint unsigned DEFAULT NULL,
  `etablissement_id` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `stock_movements_reference_type_reference_id_index` (`reference_type`,`reference_id`),
  KEY `stock_movements_personnel_id_foreign` (`personnel_id`),
  KEY `stock_movements_etablissement_id_foreign` (`etablissement_id`),
  KEY `stock_movements_medicine_id_created_at_index` (`medicine_id`,`created_at`),
  KEY `stock_movements_type_created_at_index` (`type`,`created_at`),
  CONSTRAINT `stock_movements_etablissement_id_foreign` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissements` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_movements_medicine_id_foreign` FOREIGN KEY (`medicine_id`) REFERENCES `medicines` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stock_movements_personnel_id_foreign` FOREIGN KEY (`personnel_id`) REFERENCES `personnel` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.stock_movements : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. subscriptions
CREATE TABLE IF NOT EXISTS `subscriptions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL,
  `subscription_plan_id` bigint unsigned NOT NULL,
  `status` enum('trial','active','past_due','cancelled','expired') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'trial',
  `billing_cycle` enum('monthly','yearly') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'monthly',
  `trial_ends_at` timestamp NULL DEFAULT NULL,
  `starts_at` timestamp NULL DEFAULT NULL,
  `ends_at` timestamp NULL DEFAULT NULL,
  `cancelled_at` timestamp NULL DEFAULT NULL,
  `auto_renew` tinyint(1) NOT NULL DEFAULT '1',
  `usage` json DEFAULT NULL,
  `payment_method` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `external_subscription_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `subscriptions_subscription_plan_id_foreign` (`subscription_plan_id`),
  KEY `subscriptions_etablissement_id_status_index` (`etablissement_id`,`status`),
  KEY `subscriptions_trial_ends_at_index` (`trial_ends_at`),
  KEY `subscriptions_ends_at_index` (`ends_at`),
  CONSTRAINT `subscriptions_etablissement_id_foreign` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissements` (`id`) ON DELETE CASCADE,
  CONSTRAINT `subscriptions_subscription_plan_id_foreign` FOREIGN KEY (`subscription_plan_id`) REFERENCES `subscription_plans` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.subscriptions : ~3 rows (environ)
INSERT INTO `subscriptions` (`id`, `etablissement_id`, `subscription_plan_id`, `status`, `billing_cycle`, `trial_ends_at`, `starts_at`, `ends_at`, `cancelled_at`, `auto_renew`, `usage`, `payment_method`, `external_subscription_id`, `notes`, `metadata`, `created_at`, `updated_at`) VALUES
	(1, 1, 5, 'active', 'monthly', '2026-08-28 15:50:18', '2026-07-29 15:50:18', '2026-08-28 15:50:18', NULL, 1, NULL, NULL, NULL, NULL, '{}', '2026-07-29 15:50:18', '2026-07-29 14:57:39'),
	(2, 1, 4, 'cancelled', 'monthly', '2026-08-28 13:40:17', '2026-07-29 13:40:17', '2026-08-29 13:40:17', '2026-07-31 15:36:39', 0, NULL, NULL, NULL, NULL, NULL, '2026-07-29 13:40:17', '2026-07-29 13:40:17');

-- Listage de la structure de table centre_medical_salama. subscription_plans
CREATE TABLE IF NOT EXISTS `subscription_plans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `display_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `price_monthly` decimal(10,2) NOT NULL DEFAULT '0.00',
  `price_yearly` decimal(10,2) NOT NULL DEFAULT '0.00',
  `trial_days` int NOT NULL DEFAULT '14',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `is_popular` tinyint(1) NOT NULL DEFAULT '0',
  `features` json DEFAULT NULL,
  `limits` json DEFAULT NULL,
  `modules` json DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.subscription_plans : ~2 rows (environ)
INSERT INTO `subscription_plans` (`id`, `name`, `display_name`, `description`, `price_monthly`, `price_yearly`, `trial_days`, `is_active`, `is_popular`, `features`, `limits`, `modules`, `sort_order`, `created_at`, `updated_at`) VALUES
	(4, 'standard', 'Standard', 'Plan essentiel pour les centres médicaux - Modules de base inclus', 29000.00, 290000.00, 30, 1, 0, '["Gestion patients illimitée", "Consultations et prescriptions", "Rendez-vous et agenda", "Facturation et paiements", "Assurances", "Statistiques de base", "Paramètres du centre", "Registres PF/CPN", "Laboratoire", "Traitements", "Matériel/Équipements"]', '{"max_staff": 10, "max_patients": null, "max_locations": 1, "max_storage_mb": 5000, "max_api_calls_per_month": 10000}', '["patients", "consultations", "appointments", "staff", "statistics", "billing", "settings", "registre_pf", "registre_cpn", "laboratory", "treatments", "equipment"]', 1, '2026-07-29 09:11:15', '2026-07-29 13:51:43'),
	(5, 'premium', 'Premium', 'Plan complet avec tous les modules - Pour centres médicaux avancés', 79000.00, 790000.00, 30, 1, 1, '["Tout le plan Standard", "File d\'attente patients", "Pharmacie complète", "Documents médicaux", "Multi-sites (jusqu\'à 3)", "API Access", "Support prioritaire"]', '{"max_staff": 50, "max_patients": null, "max_locations": 3, "max_storage_mb": 50000, "max_api_calls_per_month": 100000}', '["patients", "consultations", "appointments", "staff", "statistics", "billing", "settings", "registre_pf", "registre_cpn", "laboratory", "treatments", "equipment", "financial_dashboard", "waiting_queue", "pharmacy", "medical_documents", "multi_location"]', 2, '2026-07-29 09:11:15', '2026-07-29 09:11:15');

-- Listage de la structure de table centre_medical_salama. subscription_upgrade_requests
CREATE TABLE IF NOT EXISTS `subscription_upgrade_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL,
  `current_plan_id` bigint unsigned DEFAULT NULL,
  `requested_plan_id` bigint unsigned NOT NULL,
  `status` enum('pending','approved','rejected','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `message` text COLLATE utf8mb4_unicode_ci,
  `admin_notes` text COLLATE utf8mb4_unicode_ci,
  `responded_by` bigint unsigned DEFAULT NULL,
  `responded_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `subscription_upgrade_requests_current_plan_id_foreign` (`current_plan_id`),
  KEY `subscription_upgrade_requests_requested_plan_id_foreign` (`requested_plan_id`),
  KEY `subscription_upgrade_requests_responded_by_foreign` (`responded_by`),
  KEY `subscription_upgrade_requests_etablissement_id_status_index` (`etablissement_id`,`status`),
  CONSTRAINT `subscription_upgrade_requests_current_plan_id_foreign` FOREIGN KEY (`current_plan_id`) REFERENCES `subscription_plans` (`id`) ON DELETE SET NULL,
  CONSTRAINT `subscription_upgrade_requests_etablissement_id_foreign` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissements` (`id`) ON DELETE CASCADE,
  CONSTRAINT `subscription_upgrade_requests_requested_plan_id_foreign` FOREIGN KEY (`requested_plan_id`) REFERENCES `subscription_plans` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `subscription_upgrade_requests_responded_by_foreign` FOREIGN KEY (`responded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.subscription_upgrade_requests : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. subscription_usages
CREATE TABLE IF NOT EXISTS `subscription_usages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `subscription_id` bigint unsigned NOT NULL,
  `metric_key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `metric_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` bigint unsigned NOT NULL DEFAULT '0',
  `period_start` timestamp NOT NULL,
  `period_end` timestamp NOT NULL,
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sub_usage_unique` (`subscription_id`,`metric_key`,`period_start`),
  KEY `subscription_usages_subscription_id_period_start_index` (`subscription_id`,`period_start`),
  CONSTRAINT `subscription_usages_subscription_id_foreign` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.subscription_usages : ~3 rows (environ)
INSERT INTO `subscription_usages` (`id`, `subscription_id`, `metric_key`, `metric_name`, `value`, `period_start`, `period_end`, `metadata`, `created_at`, `updated_at`) VALUES
	(1, 2, 'patients', 'patients', 0, '2026-06-30 21:00:00', '2026-07-31 20:59:59', NULL, '2026-07-30 23:15:07', '2026-07-30 23:29:47'),
	(2, 1, 'staff', 'staff', 1, '2026-06-30 21:00:00', '2026-07-31 20:59:59', NULL, '2026-07-31 14:44:56', '2026-07-31 14:44:56'),
	(3, 1, 'staff', 'staff', 1, '2026-07-31 21:00:00', '2026-08-31 20:59:59', NULL, '2026-07-31 22:49:55', '2026-07-31 22:49:55');

-- Listage de la structure de table centre_medical_salama. suppliers
CREATE TABLE IF NOT EXISTS `suppliers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telephone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adresse` text COLLATE utf8mb4_unicode_ci,
  `description` text COLLATE utf8mb4_unicode_ci,
  `etablissement_id` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `suppliers_etablissement_id_foreign` (`etablissement_id`),
  CONSTRAINT `suppliers_etablissement_id_foreign` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissements` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.suppliers : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. traitements
CREATE TABLE IF NOT EXISTS `traitements` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `traitement_patient_id` bigint unsigned NOT NULL,
  `medicament` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_1` date DEFAULT NULL,
  `dose_1` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_2` date DEFAULT NULL,
  `dose_2` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_3` date DEFAULT NULL,
  `dose_3` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_4` date DEFAULT NULL,
  `dose_4` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_5` date DEFAULT NULL,
  `dose_5` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `heure_prise` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nbr_jours` int DEFAULT NULL,
  `ordre` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `personnel_id` bigint unsigned DEFAULT NULL,
  `fait` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_traitement_patient` (`traitement_patient_id`),
  KEY `idx_etablissement` (`etablissement_id`),
  KEY `traitements_created_by_index` (`created_by`),
  KEY `traitements_personnel_id_index` (`personnel_id`),
  CONSTRAINT `traitements_traitement_patient_id_foreign` FOREIGN KEY (`traitement_patient_id`) REFERENCES `traitements_patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.traitements : ~2 rows (environ)
INSERT INTO `traitements` (`id`, `etablissement_id`, `traitement_patient_id`, `medicament`, `type`, `date_1`, `dose_1`, `date_2`, `dose_2`, `date_3`, `dose_3`, `date_4`, `dose_4`, `date_5`, `dose_5`, `notes`, `heure_prise`, `nbr_jours`, `ordre`, `created_at`, `updated_at`, `deleted_at`, `created_by`, `personnel_id`, `fait`) VALUES
	(3, 1, 2, 'para', 'normal', '2026-07-31', '1', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '05:22', 1, 0, '2026-07-30 23:30:37', '2026-07-30 23:30:37', NULL, 1, 1, 0),
	(4, 1, 3, 'test', 'normal', '2026-07-31', '1', '2026-07-31', '1', '2026-07-31', '1', NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, '2026-07-30 23:31:56', '2026-07-30 23:31:56', NULL, 1, 1, 0);

-- Listage de la structure de table centre_medical_salama. traitements_patients
CREATE TABLE IF NOT EXISTS `traitements_patients` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned DEFAULT NULL,
  `etablissement_id` bigint unsigned NOT NULL DEFAULT '1',
  `nom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prenom` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sexe` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `age` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adresse` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `profession` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telephone` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ta` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `temperature` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `spo2` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fc` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `glycemie` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `statut` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'traitement_continue',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `personnel_id` bigint unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_etablissement` (`etablissement_id`),
  KEY `traitements_patients_patient_id_index` (`patient_id`),
  KEY `traitements_patients_personnel_id_index` (`personnel_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.traitements_patients : ~2 rows (environ)
INSERT INTO `traitements_patients` (`id`, `patient_id`, `etablissement_id`, `nom`, `prenom`, `sexe`, `age`, `adresse`, `profession`, `telephone`, `ta`, `temperature`, `spo2`, `fc`, `glycemie`, `statut`, `created_at`, `updated_at`, `deleted_at`, `personnel_id`) VALUES
	(2, 17, 1, 'Mariette', 'Arimanana', 'M', '32', 'Tana', 'Mpivarotra', '0326598741', '120', '36.00', '98', '87', '1.2', 'hospitalise', '2026-07-30 23:30:37', '2026-07-30 23:30:37', NULL, 1),
	(3, 17, 1, 'Mariette', 'Arimanana', 'M', '32', 'Tana', 'Mpivarotra', '0326598741', '12', '99', '99', '80', '1.10', 'traitement_continue', '2026-07-30 23:31:56', '2026-07-30 23:32:32', NULL, 1);

-- Listage de la structure de table centre_medical_salama. traitement_signes_vitaux
CREATE TABLE IF NOT EXISTS `traitement_signes_vitaux` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `traitement_patient_id` bigint unsigned NOT NULL,
  `personnel_id` bigint unsigned DEFAULT NULL,
  `ta` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `temperature` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `spo2` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fc` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `glycemie` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `measured_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `traitement_signes_vitaux_traitement_patient_id_foreign` (`traitement_patient_id`),
  KEY `traitement_signes_vitaux_personnel_id_foreign` (`personnel_id`),
  CONSTRAINT `traitement_signes_vitaux_personnel_id_foreign` FOREIGN KEY (`personnel_id`) REFERENCES `personnel` (`id`) ON DELETE SET NULL,
  CONSTRAINT `traitement_signes_vitaux_traitement_patient_id_foreign` FOREIGN KEY (`traitement_patient_id`) REFERENCES `traitements_patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.traitement_signes_vitaux : ~2 rows (environ)
INSERT INTO `traitement_signes_vitaux` (`id`, `traitement_patient_id`, `personnel_id`, `ta`, `temperature`, `spo2`, `fc`, `glycemie`, `measured_at`, `created_at`, `updated_at`, `deleted_at`) VALUES
	(4, 2, 1, '120', '36.00', '98', '87', '1.2', '2026-07-30 23:30:37', '2026-07-30 23:30:37', '2026-07-30 23:30:37', NULL),
	(5, 3, 1, '12', '99', '99', '80', '1.10', '2026-07-30 23:32:00', '2026-07-30 23:32:32', '2026-07-30 23:32:32', NULL);

-- Listage de la structure de table centre_medical_salama. users
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned DEFAULT NULL,
  `personnel_id` bigint unsigned DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('admin','doctor','nurse','pharmacist','secretary','manager','superadmin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'nurse',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `reset_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_token_expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `idx_etablissement` (`etablissement_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.users : ~2 rows (environ)
INSERT INTO `users` (`id`, `etablissement_id`, `personnel_id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `role`, `is_active`, `reset_token`, `reset_token_expires_at`, `created_at`, `updated_at`) VALUES
	(1, NULL, NULL, 'Admin Salama', 'admin@salama.mg', '2026-07-29 09:11:14', '$2y$12$yj0csLzCpyfj0UiUQI/dTedxQlvl/1lrUsqLHjOzGt.wrRoZQFv4a', 'YprJspA6tN', 'nurse', 1, NULL, NULL, '2026-07-29 09:11:14', '2026-07-29 09:11:14'),
	(2, NULL, NULL, 'Super Admin', 'madascripttritor@salama.com', '2026-07-29 09:25:30', '$2y$12$nr4mT9cQOog2WdYxAynaL.tWiuaV9Mzt1sPPAw8q7fVC5IE5CidGi', 'qbbpN79Wju', 'superadmin', 1, NULL, NULL, '2026-07-29 09:11:15', '2026-07-31 14:48:32');

-- Listage de la structure de table centre_medical_salama. utilisateurs
CREATE TABLE IF NOT EXISTS `utilisateurs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prenom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mot_de_passe_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','medecin','infirmier','secretaire','laborantin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'secretaire',
  `actif` tinyint(1) NOT NULL DEFAULT '1',
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `utilisateurs_email_unique` (`email`),
  KEY `utilisateurs_email_index` (`email`),
  KEY `utilisateurs_role_index` (`role`),
  KEY `utilisateurs_actif_index` (`actif`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.utilisateurs : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. vaccinations
CREATE TABLE IF NOT EXISTS `vaccinations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `doctor_id` bigint unsigned NOT NULL,
  `vaccine_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vaccine_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vaccination_date` date NOT NULL,
  `next_dose_date` date DEFAULT NULL,
  `dose_number` int NOT NULL DEFAULT '1',
  `total_doses` int DEFAULT NULL,
  `batch_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `status` enum('scheduled','administered','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'scheduled',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vaccinations_patient_id_foreign` (`patient_id`),
  KEY `vaccinations_doctor_id_foreign` (`doctor_id`),
  CONSTRAINT `vaccinations_doctor_id_foreign` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `vaccinations_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.vaccinations : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. vital_signs
CREATE TABLE IF NOT EXISTS `vital_signs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `patient_id` bigint unsigned NOT NULL,
  `consultation_id` bigint unsigned DEFAULT NULL,
  `measured_at` datetime NOT NULL,
  `blood_pressure_systolic` decimal(5,2) DEFAULT NULL,
  `blood_pressure_diastolic` decimal(5,2) DEFAULT NULL,
  `heart_rate` decimal(5,2) DEFAULT NULL,
  `temperature` decimal(5,2) DEFAULT NULL,
  `weight` decimal(5,2) DEFAULT NULL,
  `height` decimal(5,2) DEFAULT NULL,
  `oxygen_saturation` decimal(5,2) DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `vital_signs_consultation_id_foreign` (`consultation_id`),
  KEY `idx_patient_measured` (`patient_id`,`measured_at`),
  CONSTRAINT `vital_signs_consultation_id_foreign` FOREIGN KEY (`consultation_id`) REFERENCES `consultations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `vital_signs_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.vital_signs : ~0 rows (environ)

-- Listage de la structure de table centre_medical_salama. waiting_queues
CREATE TABLE IF NOT EXISTS `waiting_queues` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `etablissement_id` bigint unsigned NOT NULL,
  `patient_id` bigint unsigned DEFAULT NULL,
  `visitor_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `ticket_number` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `priority` enum('normal','urgence') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'normal',
  `status` enum('en_attente','en_consultation','termine','annule') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'en_attente',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `date_queue` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `waiting_queues_etablissement_id_foreign` (`etablissement_id`),
  KEY `waiting_queues_department_id_foreign` (`department_id`),
  KEY `waiting_queues_patient_id_foreign` (`patient_id`),
  CONSTRAINT `waiting_queues_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `waiting_queues_etablissement_id_foreign` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissements` (`id`) ON DELETE CASCADE,
  CONSTRAINT `waiting_queues_patient_id_foreign` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Listage des données de la table centre_medical_salama.waiting_queues : ~0 rows (environ)

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
