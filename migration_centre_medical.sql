-- =====================================================
-- MIGRATION COMPLÈTE - CENTRE MÉDICAL SALAMA
-- Version: 1.0
-- Date: 2026-05-02
-- Auteur: Expert Fullstack Senior
-- Description: Migration de la base existante vers une structure professionnelle
-- =====================================================

-- Désactiver temporairement les vérifications de clés étrangères
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- ÉTAPE 1: CORRECTION DES TYPES DE DONNÉES EXISTANTS
-- =====================================================

-- Correction de la table patients
ALTER TABLE patients 
MODIFY COLUMN age INT DEFAULT NULL,
MODIFY COLUMN signe_vitaux TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN IF NOT EXISTS created_by INT NULL,
ADD COLUMN IF NOT EXISTS actif BOOLEAN DEFAULT TRUE;

-- Correction de la table consultations
ALTER TABLE consultations 
MODIFY COLUMN date DATE NOT NULL COMMENT 'Date de consultation',
MODIFY COLUMN heure TIME NOT NULL COMMENT 'Heure de consultation',
MODIFY COLUMN age INT NOT NULL,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN IF NOT EXISTS created_by INT NULL,
ADD COLUMN IF NOT EXISTS actif BOOLEAN DEFAULT TRUE;

-- Correction de la table analyses
ALTER TABLE analyses 
MODIFY COLUMN date_analyse DATE NOT NULL,
MODIFY COLUMN prix DECIMAL(10,2) DEFAULT NULL,
MODIFY COLUMN reste_a_payer DECIMAL(10,2) DEFAULT NULL,
MODIFY COLUMN id_patient INT DEFAULT NULL,
MODIFY COLUMN age INT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS created_by INT NULL,
ADD COLUMN IF NOT EXISTS actif BOOLEAN DEFAULT TRUE;

-- Correction de la table traitements
ALTER TABLE traitements 
MODIFY COLUMN id_patient INT DEFAULT NULL,
MODIFY COLUMN date DATE NOT NULL COMMENT 'Date du traitement',
MODIFY COLUMN nbr_jours INT DEFAULT NULL COMMENT 'Nombre de jours de traitement',
MODIFY COLUMN age INT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS created_by INT NULL,
ADD COLUMN IF NOT EXISTS actif BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS fait BOOLEAN DEFAULT FALSE COMMENT 'Traitement effectué';

-- Correction de la table echo_cpn
ALTER TABLE echo_cpn 
MODIFY COLUMN ddr DATE NOT NULL,
MODIFY COLUMN dpa_cpn DATE NOT NULL COMMENT 'Date présumée d\'accouchement CPN',
MODIFY COLUMN dpa_echo DATE NOT NULL COMMENT 'Date présumée d\'accouchement Écho',
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS created_by INT NULL,
ADD COLUMN IF NOT EXISTS actif BOOLEAN DEFAULT TRUE;

-- Correction de la table registre
ALTER TABLE registre 
MODIFY COLUMN rdv DATE NOT NULL COMMENT 'Date rendez-vous',
MODIFY COLUMN date_registre DATE DEFAULT NULL,
MODIFY COLUMN id_patient INT DEFAULT NULL,
MODIFY COLUMN age INT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS created_by INT NULL,
ADD COLUMN IF NOT EXISTS actif BOOLEAN DEFAULT TRUE;

-- Correction de la table resultat_analyse
ALTER TABLE resultat_analyse 
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS created_by INT NULL,
ADD COLUMN IF NOT EXISTS actif BOOLEAN DEFAULT TRUE;

-- =====================================================
-- ÉTAPE 2: SUPPRESSION DES COLONNES DUPLIQUÉES
-- =====================================================

-- Supprimer les colonnes dupliquées dans consultations (récupérées depuis patients)
ALTER TABLE consultations 
DROP COLUMN IF EXISTS nom,
DROP COLUMN IF EXISTS prenom,
DROP COLUMN IF EXISTS age,
DROP COLUMN IF EXISTS sexe,
DROP COLUMN IF EXISTS adresse,
DROP COLUMN IF EXISTS telephone,
DROP COLUMN IF EXISTS profession,
DROP COLUMN IF EXISTS signe_vitaux;

-- Supprimer les colonnes dupliquées dans analyses (récupérées depuis patients)
ALTER TABLE analyses 
DROP COLUMN IF EXISTS nom,
DROP COLUMN IF EXISTS prenom,
DROP COLUMN IF EXISTS age,
DROP COLUMN IF EXISTS sexe,
DROP COLUMN IF EXISTS telephone,
DROP COLUMN IF EXISTS profession,
DROP COLUMN IF EXISTS adresse,
DROP COLUMN IF EXISTS signe_vitaux;

-- Supprimer les colonnes dupliquées dans traitements (récupérées depuis patients)
ALTER TABLE traitements 
DROP COLUMN IF EXISTS nom,
DROP COLUMN IF EXISTS prenom,
DROP COLUMN IF EXISTS age,
DROP COLUMN IF EXISTS sexe,
DROP COLUMN IF EXISTS telephone,
DROP COLUMN IF EXISTS profession,
DROP COLUMN IF EXISTS adresse,
DROP COLUMN IF EXISTS signe_vitaux;

-- Supprimer les colonnes dupliquées dans registre (récupérées depuis patients)
ALTER TABLE registre 
DROP COLUMN IF EXISTS nom,
DROP COLUMN IF EXISTS prenom,
DROP COLUMN IF EXISTS age,
DROP COLUMN IF EXISTS sexe,
DROP COLUMN IF EXISTS telephone,
DROP COLUMN IF EXISTS profession,
DROP COLUMN IF EXISTS adresse,
DROP COLUMN IF EXISTS signe_vitaux;

-- =====================================================
-- ÉTAPE 3: CRÉATION DES NOUVELLES TABLES
-- =====================================================

-- Table utilisateurs
CREATE TABLE IF NOT EXISTS utilisateurs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    prenom VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'medecin', 'infirmier', 'secretaire', 'laborantin') NOT NULL DEFAULT 'secretaire',
    actif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Utilisateurs du système médical';

-- Table medicaments
CREATE TABLE IF NOT EXISTS medicaments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    forme ENUM('comprimé', 'sirop', 'injection', 'gélule', 'crème', 'pommade', 'autre') NOT NULL DEFAULT 'comprimé',
    dosage VARCHAR(100) NOT NULL COMMENT 'ex: 500mg, 1000mg/5ml',
    stock INT DEFAULT 0,
    seuil_alerte INT DEFAULT 10,
    prix_unitaire DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    actif BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Catalogue des médicaments';

-- Table rdv (rendez-vous)
CREATE TABLE IF NOT EXISTS rdv (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_patient INT NOT NULL,
    id_utilisateur INT NOT NULL COMMENT 'Médecin ou créateur du RDV',
    date_rdv DATE NOT NULL,
    heure_rdv TIME NOT NULL,
    motif TEXT NOT NULL,
    statut ENUM('planifié', 'confirmé', 'annulé', 'effectué') NOT NULL DEFAULT 'planifié',
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    actif BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (id_patient) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (id_utilisateur) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Rendez-vous des patients';

-- Table parametres_centre
CREATE TABLE IF NOT EXISTS parametres_centre (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom_centre VARCHAR(255) NOT NULL DEFAULT 'Centre Médical Salama',
    adresse TEXT NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NULL,
    logo_url VARCHAR(500) NULL,
    devise VARCHAR(10) NOT NULL DEFAULT 'Ar',
    medecin_directeur VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Paramètres du centre médical';

-- =====================================================
-- ÉTAPE 4: AJOUT DES CLÉS ÉTRANGÈRES MANQUANTES
-- =====================================================

-- Ajouter les clés étrangères vers patients
ALTER TABLE consultations 
ADD CONSTRAINT fk_consultations_patient 
FOREIGN KEY (id_patient) REFERENCES patients(id) ON DELETE SET NULL;

ALTER TABLE analyses 
ADD CONSTRAINT fk_analyses_patient 
FOREIGN KEY (id_patient) REFERENCES patients(id) ON DELETE SET NULL;

ALTER TABLE traitements 
ADD CONSTRAINT fk_traitements_patient 
FOREIGN KEY (id_patient) REFERENCES patients(id) ON DELETE SET NULL;

ALTER TABLE echo_cpn 
ADD CONSTRAINT fk_echo_cpn_patient 
FOREIGN KEY (id_patient) REFERENCES patients(id) ON DELETE CASCADE;

ALTER TABLE registre 
ADD CONSTRAINT fk_registre_patient 
FOREIGN KEY (id_patient) REFERENCES patients(id) ON DELETE SET NULL;

ALTER TABLE resultat_analyse 
ADD CONSTRAINT fk_resultat_analyse_patient 
FOREIGN KEY (id_patient) REFERENCES patients(id) ON DELETE CASCADE,
ADD CONSTRAINT fk_resultat_analyse_analyse 
FOREIGN KEY (id_analyse) REFERENCES analyses(id) ON DELETE CASCADE;

-- Ajouter les clés étrangères vers utilisateurs (created_by)
ALTER TABLE patients 
ADD CONSTRAINT fk_patients_created_by 
FOREIGN KEY (created_by) REFERENCES utilisateurs(id) ON DELETE SET NULL;

ALTER TABLE consultations 
ADD CONSTRAINT fk_consultations_created_by 
FOREIGN KEY (created_by) REFERENCES utilisateurs(id) ON DELETE SET NULL;

ALTER TABLE analyses 
ADD CONSTRAINT fk_analyses_created_by 
FOREIGN KEY (created_by) REFERENCES utilisateurs(id) ON DELETE SET NULL;

ALTER TABLE traitements 
ADD CONSTRAINT fk_traitements_created_by 
FOREIGN KEY (created_by) REFERENCES utilisateurs(id) ON DELETE SET NULL;

ALTER TABLE echo_cpn 
ADD CONSTRAINT fk_echo_cpn_created_by 
FOREIGN KEY (created_by) REFERENCES utilisateurs(id) ON DELETE SET NULL;

ALTER TABLE registre 
ADD CONSTRAINT fk_registre_created_by 
FOREIGN KEY (created_by) REFERENCES utilisateurs(id) ON DELETE SET NULL;

ALTER TABLE resultat_analyse 
ADD CONSTRAINT fk_resultat_analyse_created_by 
FOREIGN KEY (created_by) REFERENCES utilisateurs(id) ON DELETE SET NULL;

-- Ajouter la clé étrangère vers medicaments dans traitements
ALTER TABLE traitements 
ADD CONSTRAINT fk_traitements_medicament 
FOREIGN KEY (medicament) REFERENCES medicaments(id) ON DELETE SET NULL;

-- =====================================================
-- ÉTAPE 5: AJOUT DES INDEX DE PERFORMANCE
-- =====================================================

-- Index sur les tables principales
CREATE INDEX idx_patients_nom ON patients(nom);
CREATE INDEX idx_patients_prenom ON patients(prenom);
CREATE INDEX idx_patients_sexe ON patients(sexe);
CREATE INDEX idx_patients_actif ON patients(actif);
CREATE INDEX idx_patients_created_at ON patients(created_at);

CREATE INDEX idx_consultations_date ON consultations(date);
CREATE INDEX idx_consultations_patient ON consultations(id_patient);
CREATE INDEX idx_consultations_statut ON consultations(actif);
CREATE INDEX idx_consultations_created_at ON consultations(created_at);

CREATE INDEX idx_analyses_date ON analyses(date_analyse);
CREATE INDEX idx_analyses_patient ON analyses(id_patient);
CREATE INDEX idx_analyses_statut ON analyses(statut);
CREATE INDEX idx_analyses_created_at ON analyses(created_at);

CREATE INDEX idx_traitements_date ON traitements(date);
CREATE INDEX idx_traitements_patient ON traitements(id_patient);
CREATE INDEX idx_traitements_medicament ON traitements(medicament);
CREATE INDEX idx_traitements_fait ON traitements(fait);
CREATE INDEX idx_traitements_created_at ON traitements(created_at);

CREATE INDEX idx_echo_cpn_patient ON echo_cpn(id_patient);
CREATE INDEX idx_echo_cpn_ddr ON echo_cpn(ddr);
CREATE INDEX idx_echo_cpn_dpa_cpn ON echo_cpn(dpa_cpn);
CREATE INDEX idx_echo_cpn_created_at ON echo_cpn(created_at);

CREATE INDEX idx_registre_date ON registre(rdv);
CREATE INDEX idx_registre_patient ON registre(id_patient);
CREATE INDEX idx_registre_created_at ON registre(created_at);

CREATE INDEX idx_resultat_analyse_patient ON resultat_analyse(id_patient);
CREATE INDEX idx_resultat_analyse_analyse ON resultat_analyse(id_analyse);

-- Index sur les nouvelles tables
CREATE INDEX idx_utilisateurs_email ON utilisateurs(email);
CREATE INDEX idx_utilisateurs_role ON utilisateurs(role);
CREATE INDEX idx_utilisateurs_actif ON utilisateurs(actif);

CREATE INDEX idx_medicaments_nom ON medicaments(nom);
CREATE INDEX idx_medicaments_stock ON medicaments(stock);
CREATE INDEX idx_medicaments_actif ON medicaments(actif);

CREATE INDEX idx_rdv_date ON rdv(date_rdv);
CREATE INDEX idx_rdv_patient ON rdv(id_patient);
CREATE INDEX idx_rdv_utilisateur ON rdv(id_utilisateur);
CREATE INDEX idx_rdv_statut ON rdv(statut);

-- =====================================================
-- ÉTAPE 6: DONNÉES DE TEST
-- =====================================================

-- Insertion des paramètres du centre
INSERT INTO parametres_centre (nom_centre, adresse, telephone, email, medecin_directeur) VALUES 
('Centre Médical Salama', 'Antananarivo, Analamanga, Madagascar', '+261 34 12 345 67', 'contact@centre-salama.mg', 'Dr. Rakotoarisoa Jean');

-- Insertion des utilisateurs (rôles différents)
INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe_hash, role) VALUES 
('Rakotoarisoa', 'Jean', 'admin@centre-salama.mg', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LrUpm', 'admin'), -- password: admin123
('Randrianarisoa', 'Marie', 'medecin@centre-salama.mg', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LrUpm', 'medecin'), -- password: admin123
('Razafindrabe', 'Cécile', 'infirmier@centre-salama.mg', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LrUpm', 'infirmier'), -- password: admin123
('Rabenantoandro', 'Paul', 'secretaire@centre-salama.mg', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LrUpm', 'secretaire'), -- password: admin123
('Rasolofomanana', 'Sophie', 'laborantin@centre-salama.mg', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LrUpm', 'laborantin'); -- password: admin123

-- Insertion des médicaments
INSERT INTO medicaments (nom, forme, dosage, stock, seuil_alerte, prix_unitaire) VALUES 
('Paracétamol', 'comprimé', '500mg', 150, 20, 250.00),
('Amoxicilline', 'comprimé', '1g', 80, 15, 800.00),
('Ibuprofène', 'comprimé', '400mg', 120, 25, 350.00),
('Augmentin', 'comprimé', '625mg', 60, 10, 1200.00),
('Azithromycine', 'comprimé', '500mg', 45, 8, 1500.00),
('Doliprane', 'sirop', '1000mg/5ml', 30, 5, 450.00),
('Spasfon', 'comprimé', '80mg', 90, 15, 600.00),
('Vitamin C', 'comprimé', '500mg', 200, 30, 150.00),
('Artémisinine', 'comprimé', '100mg', 35, 10, 2500.00),
('Flagyl', 'comprimé', '500mg', 55, 12, 900.00);

-- Insertion des patients (données de test réalistes)
INSERT INTO patients (motif, nom, prenom, profession, adresse, sexe, age, phone, signe_vitaux, created_by) VALUES 
('Consultation générale', 'Rakotoarisoa', 'Jean', 'Enseignant', 'Antananarivo, Analamanga', 'M', 35, '+261 34 12 345 67', 'TA: 120/80, FC: 75, T°: 37.0, SpO2: 98%', 1),
('Suivi prénatal', 'Randrianarisoa', 'Marie', 'Infirmière', 'Toamasina, Atsinanana', 'F', 28, '+261 32 98 765 43', 'TA: 110/70, FC: 80, T°: 36.8, SpO2: 99%', 1),
('Douleur thoracique', 'Rabenantoandro', 'Paul', 'Agriculteur', 'Fianarantsoa, Haute Matsiatra', 'M', 45, '+261 33 45 678 90', 'TA: 140/90, FC: 95, T°: 37.5, SpO2: 96%', 2),
('Dysménorrhée', 'Razafindrabe', 'Cécile', 'Étudiante', 'Mahajanga, Boeny', 'F', 22, '+261 34 56 789 01', 'TA: 105/65, FC: 85, T°: 38.0, SpO2: 97%', 2),
('Examen pédiatrique', 'Rasolofomanana', 'Sophie', 'Commerçante', 'Antsirabe, Vakinankaratra', 'F', 32, '+261 33 23 456 78', 'TA: 115/75, FC: 78, T°: 36.9, SpO2: 98%', 3);

-- Insertion des consultations
INSERT INTO consultations (date, heure, id_patient, ddr, dpa, observations, equipe_garde, prescription, created_by) VALUES 
('2026-05-01', '09:00:00', 1, NULL, NULL, 'Patient présente des symptômes grippaux depuis 3 jours', 'Dr. Randrianarisoa', 'Paracétamol 500mg - 3x/jour pendant 5 jours', 2),
('2026-05-01', '14:30:00', 2, '2026-04-17', '2027-01-24', 'Consultation prénatale de routine', 'Dr. Rakotoarisoa', 'Acide folique 0.4mg - 1x/jour', 1),
('2026-05-02', '11:15:00', 3, NULL, NULL, 'Douleur thoracique depuis ce matin', 'Dr. Rabenantoandro', 'Aspirine 100mg - 1x/jour', 2),
('2026-05-02', '16:00:00', 4, '2026-04-22', NULL, 'Douleurs abdominales basses', 'Dr. Ravelonarivo', 'Spasfon 80mg - 3x/jour pendant 3 jours', 2),
('2026-05-03', '10:30:00', 5, NULL, NULL, 'Examen de routine pour enfant', 'Dr. Randrianarisoa', 'Vitamin C 500mg - 1x/jour', 1);

-- Insertion des analyses
INSERT INTO analyses (date_analyse, analyses, statut, medecin_prescripteur, renseignement_clinique, id_patient, prix, reste_a_payer, created_by) VALUES 
('2026-05-01', 'NFS', 'payé', 'Dr. Randrianarisoa', 'Anémie suspectée', 1, 15000.00, 0.00, 2),
('2026-05-01', 'CRP', 'en attente', 'Dr. Rakotoarisoa', 'Processus inflammatoire', 2, 12000.00, 12000.00, 1),
('2026-05-02', 'Glycémie', 'payé', 'Dr. Rabenantoandro', 'Diabète suspecté', 3, 8000.00, 0.00, 2),
('2026-05-02', 'Hémoculture', 'annulé', 'Dr. Ravelonarivo', 'Fièvre prolongée', 4, 25000.00, 0.00, 2),
('2026-05-03', 'Urine ECBU', 'en attente', 'Dr. Randrianarisoa', 'Infection urinaire', 5, 10000.00, 10000.00, 1);

-- Insertion des traitements
INSERT INTO traitements (id_patient, medicament, date, nbr_jours, qte, heure_prise, created_by) VALUES 
(1, 1, '2026-05-01', 5, 15, '08:00, 12:00, 20:00', 2),
(2, 8, '2026-05-01', 30, 30, '08:00', 1),
(3, 5, '2026-05-02', 7, 7, '08:00', 2),
(4, 7, '2026-05-02', 3, 9, '08:00, 12:00, 20:00', 2),
(5, 8, '2026-05-03', 15, 15, '08:00', 1);

-- Insertion des résultats d'analyses
INSERT INTO resultat_analyse (id_patient, id_analyse, resultat) VALUES 
(1, 1, 'Hémoglobine: 12.5 g/dL, Leucocytes: 8500/mm³, Plaquettes: 250000/mm³'),
(3, 3, 'Glycémie à jeun: 1.2 g/L'),
(5, 5, 'En attente de laboratoire');

-- Insertion des echo CPN
INSERT INTO echo_cpn (id_patient, rdv_cpn, ddr, dpa_cpn, dpa_echo, rdv_echo, sa, created_by) VALUES 
(2, '2026-05-15 10:00', '2026-04-17', '2027-01-24', '2027-01-20', '2026-07-15 14:00', '8 SA', 1),
(4, '2026-05-20 09:00', '2026-04-22', '2027-01-29', '2027-01-25', '2026-07-20 14:00', '6 SA', 2);

-- Insertion des registres
INSERT INTO registre (rdv, reception, produit_et_ddr, date_registre, id_patient, created_by) VALUES 
('2026-05-01', 'Dr. Randrianarisoa', 'Consultation générale - DDR: N/A', '2026-05-01', 1, 1),
('2026-05-01', 'Dr. Rakotoarisoa', 'Suivi prénatal - DDR: 2026-04-17', '2026-05-01', 2, 1),
('2026-05-02', 'Dr. Rabenantoandro', 'Douleur thoracique - DDR: N/A', '2026-05-02', 3, 2),
('2026-05-02', 'Dr. Ravelonarivo', 'Douleurs abdominales - DDR: 2026-04-22', '2026-05-02', 4, 2),
('2026-05-03', 'Dr. Randrianarisoa', 'Examen pédiatrique - DDR: N/A', '2026-05-03', 5, 1);

-- Insertion des rendez-vous
INSERT INTO rdv (id_patient, id_utilisateur, date_rdv, heure_rdv, motif, statut, notes) VALUES 
(1, 2, '2026-05-10', '10:00:00', 'Suivi consultation grippale', 'planifié', 'Vérifier évolution des symptômes'),
(2, 1, '2026-05-15', '10:00:00', 'Consultation prénatale 2ème trimestre', 'confirmé', 'Échographie morphologique'),
(3, 2, '2026-05-08', '14:00:00', 'Contrôle tension', 'planifié', 'Surveillance HTA'),
(4, 2, '2026-05-12', '09:00:00', 'Suivi gynécologique', 'planifié', 'Contrôle douleurs pelviennes'),
(5, 1, '2026-05-17', '11:00:00', 'Vaccination', 'planifié', 'Calendrier vaccinal à jour');

-- =====================================================
-- ÉTAPE 7: CRÉATION DES VUES UTILES
-- =====================================================

-- Vue pour le dossier patient complet
CREATE OR REPLACE VIEW vue_dossier_patient AS
SELECT 
    p.id,
    p.nom,
    p.prenom,
    p.age,
    p.sexe,
    p.profession,
    p.adresse,
    p.phone,
    p.signe_vitaux,
    p.created_at,
    COUNT(DISTINCT c.id) as nb_consultations,
    COUNT(DISTINCT a.id) as nb_analyses,
    COUNT(DISTINCT t.id) as nb_traitements,
    MAX(c.date) as derniere_consultation
FROM patients p
LEFT JOIN consultations c ON p.id = c.id_patient AND c.deleted_at IS NULL
LEFT JOIN analyses a ON p.id = a.id_patient AND a.deleted_at IS NULL
LEFT JOIN traitements t ON p.id = t.id_patient AND t.deleted_at IS NULL
WHERE p.deleted_at IS NULL
GROUP BY p.id;

-- Vue pour les statistiques du dashboard
CREATE OR REPLACE VIEW vue_stats_dashboard AS
SELECT 
    (SELECT COUNT(*) FROM patients WHERE deleted_at IS NULL) as total_patients,
    (SELECT COUNT(*) FROM consultations WHERE DATE(date) = CURDATE() AND deleted_at IS NULL) as consultations_aujourdhui,
    (SELECT COUNT(*) FROM analyses WHERE statut = 'en attente' AND deleted_at IS NULL) as analyses_en_attente,
    (SELECT COUNT(*) FROM rdv WHERE date_rdv = CURDATE() AND statut = 'planifié' AND deleted_at IS NULL) as rdv_aujourdhui,
    (SELECT COUNT(*) FROM traitements WHERE fait = 0 AND deleted_at IS NULL) as traitements_en_cours,
    (SELECT COUNT(*) FROM medicaments WHERE stock < seuil_alerte AND actif = 1) as alertes_stock;

-- =====================================================
-- ÉTAPE 8: PROCÉDURES STOCKÉES UTILES
-- =====================================================

DELIMITER //

-- Procédure pour calculer automatiquement la DPA (règle de Naegele)
CREATE PROCEDURE calculer_dpa(IN ddr_date DATE)
BEGIN
    SELECT DATE_ADD(ddr_date, INTERVAL 280 DAY) as dpa;
END //

-- Procédure pour calculer les semaines d'aménorrhée
CREATE PROCEDURE calculer_sa(IN ddr_date DATE, IN date_reference DATE)
BEGIN
    SELECT FLOOR(DATEDIFF(date_reference, ddr_date) / 7) as sa;
END //

-- Procédure pour mettre à jour le statut des rendez-vous
CREATE PROCEDURE mettre_a_jour_statut_rdv()
BEGIN
    UPDATE rdv 
    SET statut = 'effectué' 
    WHERE date_rdv < CURDATE() AND statut = 'planifié';
END //

DELIMITER ;

-- =====================================================
-- ÉTAPE 9: TRIGGERS POUR L'AUDIT TRAIL
-- =====================================================

DELIMITER //

-- Trigger pour enregistrer les modifications sur les patients
CREATE TRIGGER audit_patients_update
AFTER UPDATE ON patients
FOR EACH ROW
BEGIN
    INSERT INTO audit_trail (table_name, record_id, action, old_values, new_values, user_id, timestamp)
    VALUES ('patients', NEW.id, 'UPDATE', 
            CONCAT('nom: ', OLD.nom, ', prenom: ', OLD.prenom, ', age: ', OLD.age),
            CONCAT('nom: ', NEW.nom, ', prenom: ', NEW.prenom, ', age: ', NEW.age),
            NEW.updated_by, NOW());
END //

DELIMITER ;

-- =====================================================
-- ÉTAPE 10: CRÉATION DE LA TABLE D'AUDIT (si nécessaire)
-- =====================================================

CREATE TABLE IF NOT EXISTS audit_trail (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    record_id INT NOT NULL,
    action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values TEXT NULL,
    new_values TEXT NULL,
    user_id INT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='Journal d\'audit des modifications';

-- =====================================================
-- ÉTAPE 11: RÉACTIVATION DES CONTRAINTES
-- =====================================================

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- FIN DE LA MIGRATION
-- =====================================================

-- Rapport de migration
SELECT 'Migration terminée avec succès!' as message,
       (SELECT COUNT(*) FROM patients) as nb_patients,
       (SELECT COUNT(*) FROM consultations) as nb_consultations,
       (SELECT COUNT(*) FROM analyses) as nb_analyses,
       (SELECT COUNT(*) FROM traitements) as nb_traitements,
       (SELECT COUNT(*) FROM utilisateurs) as nb_utilisateurs,
       (SELECT COUNT(*) FROM medicaments) as nb_medicaments,
       (SELECT COUNT(*) FROM rdv) as nb_rdv;
