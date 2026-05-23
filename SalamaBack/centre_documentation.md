# 📋 Documentation de la base de données — Centre Médical

> Ce document décrit la structure de la base de données du centre médical, rédigé de façon simple pour les non-développeurs.

---

## 🏥 Informations générales

- **Nom de la base de données :** `centre`
- **Système utilisé :** MySQL 8.4.3
- **Encodage :** UTF-8 (supporte les caractères spéciaux, accents, etc.)
- **Nombre de tables :** 7

---

## 📂 Liste des tables (modules)

| N° | Nom de la table | Rôle |
|---|---|---|
| 1 | `patients` | Fiche d'identité des patients |
| 2 | `consultations` | Enregistrement des consultations médicales |
| 3 | `analyses` | Demandes et suivi des analyses biologiques |
| 4 | `resultat_analyse` | Résultats des analyses |
| 5 | `traitements` | Prescriptions et traitements des patients |
| 6 | `echo_cpn` | Échographies et consultations prénatales (CPN) |
| 7 | `registre` | Registre général des rendez-vous et réceptions |

---

## 👤 1. Table `patients` — Fiche patient

Contient les informations de base de chaque patient enregistré au centre.

| Champ | Description |
|---|---|
| `id` | Numéro unique du patient (généré automatiquement) |
| `nom` | Nom de famille |
| `prenom` | Prénom |
| `age` | Âge |
| `sexe` | Sexe : M (Masculin) ou F (Féminin) |
| `profession` | Profession |
| `adresse` | Adresse du domicile |
| `phone` | Numéro de téléphone |
| `motif` | Motif de la visite / consultation |
| `signe_vitaux` | Signes vitaux (tension, température, etc.) |

---

## 🩺 2. Table `consultations` — Consultations médicales

Enregistre chaque consultation effectuée au centre.

| Champ | Description |
|---|---|
| `id` | Numéro unique de la consultation |
| `date` | Date de la consultation *(renseignée automatiquement)* |
| `heure` | Heure de la consultation *(renseignée automatiquement)* |
| `nom` / `prenom` | Identité du patient |
| `age` / `sexe` | Âge et sexe du patient |
| `adresse` / `telephone` | Coordonnées du patient |
| `profession` | Profession du patient |
| `ddr` | Date des dernières règles |
| `dpa` | Date prévue d'accouchement |
| `observations` | Observations cliniques du médecin |
| `signe_vitaux` | Signes vitaux relevés |
| `equipe_garde` | Équipe ou médecin de garde |
| `prescription` | Prescription médicale associée |
| `created_at` / `updated_at` | Dates de création et de modification de la fiche |

---

## 🔬 3. Table `analyses` — Demandes d'analyses

Suit les analyses biologiques prescrites pour chaque patient.

| Champ | Description |
|---|---|
| `id` | Numéro unique de l'analyse |
| `date_analyse` | Date de l'analyse |
| `analyses` | Type d'analyse demandée |
| `statut` | État : *payé*, *payé et réglé*, *annulé*, etc. |
| `medecin_prescripteur` | Médecin ayant prescrit l'analyse |
| `renseignement_clinique` | Informations cliniques complémentaires |
| `id_patient` | Référence au patient concerné |
| `prix` | Prix de l'analyse |
| `reste_a_payer` | Montant restant à payer |
| `nom` / `prenom` | Nom et prénom du patient |
| `age` / `sexe` | Âge et sexe du patient |
| `telephone` / `profession` / `adresse` | Coordonnées du patient |
| `signe_vitaux` | Signes vitaux |

---

## 📊 4. Table `resultat_analyse` — Résultats d'analyses

Stocke les résultats des analyses biologiques réalisées.

| Champ | Description |
|---|---|
| `id` | Numéro unique du résultat |
| `id_patient` | Référence au patient |
| `id_analyse` | Référence à l'analyse concernée |
| `resultat` | Résultat de l'analyse |

---

## 💊 5. Table `traitements` — Traitements / Prescriptions

Gère les médicaments et traitements prescrits aux patients.

| Champ | Description |
|---|---|
| `id` | Numéro unique du traitement |
| `id_patient` | Référence au patient |
| `medicament` | Médicament prescrit |
| `date` | Date de prescription *(du jour)* |
| `nbr_jours` | Durée du traitement *(3 jours minimum, 7 jours maximum)* |
| `qte` | Quantité de médicament |
| `heure_prise` | Horaire de prise du médicament |
| `nom` / `prenom` | Identité du patient |
| `age` / `sexe` | Âge et sexe du patient |
| `telephone` / `profession` / `adresse` | Coordonnées du patient |
| `signe_vitaux` | Signes vitaux |

> ℹ️ Une fois le traitement administré, il est marqué **"Fait"** dans le système.

---

## 🤰 6. Table `echo_cpn` — Échographies & CPN

Gère le suivi des consultations prénatales (CPN) et des échographies.

| Champ | Description |
|---|---|
| `id` | Numéro unique de l'enregistrement |
| `id_patient` | Référence au patient (la mère) |
| `rdv_cpn` | Date(s) de rendez-vous CPN |
| `ddr` | Date des dernières règles |
| `dpa_cpn` | Date prévue d'accouchement selon la CPN *(ex : août 2026)* |
| `dpa_echo` | Date prévue d'accouchement selon l'échographie |
| `rdv_echo` | Date(s) de rendez-vous pour l'échographie |
| `sa` | Semaines d'aménorrhée *(ex : 8 SA, 12 SA...)* |

> ℹ️ Les informations d'identité (nom, prénom, âge, téléphone, adresse, profession) sont récupérées depuis la fiche patient.

---

## 📒 7. Table `registre` — Registre général

Registre centralisé des rendez-vous et des réceptions de patients.

| Champ | Description |
|---|---|
| `id` | Numéro unique de l'entrée |
| `rdv` | Date du rendez-vous |
| `reception` | Médecin ou personnel ayant reçu le patient |
| `produit_et_ddr` | Produit concerné et date des dernières règles |
| `date_registre` | Date d'enregistrement dans le registre |
| `id_patient` | Référence au patient |
| `nom` / `prenom` | Identité du patient |
| `age` / `sexe` | Âge et sexe du patient |
| `telephone` / `profession` / `adresse` | Coordonnées du patient |
| `signe_vitaux` | Signes vitaux |

> ℹ️ Les informations patient sont récupérées depuis la table `patients`.

---

## 🔗 Relations entre les tables

```
patients
   ├──> consultations    (via nom/prénom ou id_patient)
   ├──> analyses         (via id_patient)
   ├──> resultat_analyse (via id_patient)
   ├──> traitements      (via id_patient)
   ├──> echo_cpn         (via id_patient)
   └──> registre         (via id_patient)
```

Le patient est au centre du système. Toutes les autres tables gravitent autour de sa fiche.

---

## ⚠️ Observations et points d'amélioration

| Point | Détail |
|---|---|
| **Données dupliquées** | Les champs nom, prénom, âge, sexe, téléphone, etc. sont répétés dans presque toutes les tables. Il serait plus propre de les centraliser uniquement dans `patients`. |
| **Types de données** | Certains champs comme `prix`, `reste_a_payer`, `age` sont stockés en texte (`varchar`) alors qu'ils devraient être des nombres. |
| **Pas de clés étrangères** | Les liens entre tables (ex: `id_patient`) ne sont pas formellement contraints dans la base, ce qui peut entraîner des incohérences. |
| **Aucune donnée** | La base est vide pour l'instant — structure uniquement. |
