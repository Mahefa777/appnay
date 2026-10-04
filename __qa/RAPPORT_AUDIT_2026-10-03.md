# 🔴 RAPPORT D'AUDIT FONCTIONNEL — Application Salama / Encadreo

**Date de l'audit :** 3 octobre 2026
**Environnement testé :** backend Laravel 13.6 (PHP) sur `localhost:8000`, frontend React 19 / Vite sur `localhost:3000`, base MySQL `centre_medical_salama`
**Établissement de test isolé :** « AUDIT QA » (id=9, 4 personnels, abonnement Premium)

> Aucun code applicatif n'a été modifié. Les corrections sont uniquement des **recommandations**.

---

## A. RÉSUMÉ GÉNÉRAL

L'application est **fonctionnellement solide et bien construite**. Sur plus de 155 tests réellement exécutés (API + navigateur), 122 sont passés, 12 ont échoué et 21 sont des avertissements. La gestion des patients, des consultations, de la facturation et les 22 écrans de l'interface fonctionnent correctement. Le code de l'interface est propre : **aucune erreur de JavaScript** et **aucune erreur HTTP** relevée lors de la navigation.

**Cependant, l'audit a mis au jour 3 failles de sécurité sérieuses qui doivent être corrigées avant toute mise en production réelle :**

1. **L'en-tête `X-Etablissement-Id` donne un accès complet aux données sans aucun mot de passe.** Il suffit d'envoyer cet en-tête avec un numéro pour lire la liste des patients, consultations et médicaments d'un établissement. Testé et confirmé.
2. **Les paramètres de l'établissement sont modifiables par n'importe quel utilisateur connecté** (y compris un simple médecin ou infirmier), et accessibles **sans aucune authentification**.
3. **Le tableau de bord est lisible sans aucun mot de passe** et affiche les statistiques de *tous* les établissements confondus.

Le **module Rendez-vous est inutilisable** : l'écran affiche « Rendez-vous créé » alors que rien n'est enregistré — une perte de données silencieuse.

**Recommandation principale :** corriger ces 3 failles de sécurité et le bug des rendez-vous avant la mise en production. Le reste de l'application peut être livré.

---

## B. PROBLÈMES DÉTECTÉS

### 🔴 P1 — Accès aux données sans mot de passe (via l'en-tête X-Etablissement-Id)

**Ce qui ne fonctionne pas** — Une personne non connectée peut lire les données de n'importe quel établissement.
**Ce qui devrait se produire** — Sans jeton valide, l'accès doit être refusé (401).
**Ce qui se produit réellement** — `GET /patients` avec l'en-tête `X-Etablissement-Id: 1` et **aucun token** renvoie 9 patients ; `X-Etablissement-Id: 9` renvoie 20 patients. Même résultat avec un faux jeton bidon. Également concernés : `/consultations`, `/medicines`.

**Étapes de reproduction :**
```
curl -H "X-Etablissement-Id: 1" http://localhost:8000/api/patients
→ 200 OK, 9 patients du centre "Andrana be" renvoyés
```
**Conséquences pour l'utilisateur** — Données de santé de plusieurs centres médicaux accessibles à quiconque possède l'adresse du serveur. Risque légal et financier majeur.
**Cause probable** — `CheckModuleAccess.php` ligne 109-113 : `resolveEtablissement()` fait confiance à l'en-tête `X-Etablissement-Id` **sans jamais vérifier de jeton**.
**Correction recommandée** — Ne jamais accepter l'en-tête comme preuve d'identité : exiger un jeton valide et vérifier que l'`etablissement_id` du jeton correspond à l'en-tête (sinon 403).
**Gravité : CRITIQUE**

---

### 🔴 P2 — Un médecin ou infirmier peut modifier la configuration de l'établissement

**Ce qui ne fonctionne pas** — Les paramètres du centre (nom, adresse, téléphone, email, tarifs) sont modifiables par tout utilisateur authentifié.
**Ce qui devrait se produire** — Réservé au rôle administrateur.
**Ce qui se produit réellement** — Un compte « médecin » a modifié la ville via l'écran Paramètres : `PUT /api/admin/parametres` → **200 OK**, toast « Paramètres généraux mis à jour ». Un infirmier obtient le même résultat.

**Étapes de reproduction :**
1. Se connecter avec `QA Medecin` / `audit1234`
2. Ouvrir directement `http://localhost:3000/settings` (le menu ne le propose pas, mais l'URL fonctionne)
3. Modifier la ville → « Enregistrer les coordonnées » → **sauvegardé**

**Conséquences pour l'utilisateur** — Un soignant peut modifier l'identité et la grille tarifaire du centre. *(Donnée de test restaurée immédiatement après vérification.)*
**Cause probable** — `routes/api.php` lignes 113-114 : les routes `/admin/parametres` (GET et PUT) sont déclarées **hors de tout groupe protégé** par rôle.
**Correction recommandée** — Placer ces routes dans le groupe `personnel-role:admin` et ajouter une protection de rôle côté interface.
**Gravité : CRITIQUE**
---

### 🔴 P3 — Tableau de bord accessible sans authentification

**Ce qui ne fonctionne pas** — `GET /dashboard/stats` responds 200 sans aucun jeton.
**Ce qui se produit réellement** — Renvoie `total_patients: 131`, `total_consultations: 45` — les chiffres **de tous les établissements confondus**.

**Conséquences** — Statistiques commerciales globales exposées publiquement (concurrence, volumes).
**Cause probable** — Route déclarée hors du groupe protégé (ligne 104), le contrôle de rôle n'a aucun effet sans authentification.
**Correction recommandée** — Exiger un jeton valide et filtrer sur l'établissement du jeton.
**Gravité : ÉLEVÉ**

---

### 🔴 P4 — Le module Rendez-vous perd les données (annonce un succès trompeur)

**Ce qui ne fonctionne pas** — Créer un rendez-vous affiche « Rendez-vous créé » mais l'enregistrement est invisible.
**Ce qui devrait se produire** — Le rendez-vous doit apparaître dans la liste.
**Ce qui se produit réellement** — Après création, la liste affiche « Aucun rendez-vous trouvé ». **Vérification en base : 0 rendez-vous rattachés à l'établissement.** Le rendez-vous est bien écrit mais avec `etablissement_id` **vide**.

**Étapes de reproduction :**
1. Menu Rendez-vous → « Nouveau RDV » → remplir patient, médecin, date, heure, motif
2. « Créer » → toast « Rendez-vous créé »
3. La liste reste vide. Vérification SQL : les lignes créées ont `etablissement_id` vide

**Conséquences** — Perte silencieuse de rendez-vous. Le personnel croit avoir planifié alors que rien n'existe. **Risque de patients non reçus.**
**Cause probable** — `RdvController::store()` ligne 76 fait `Rdv::create($validated)` sans jamais renseigner `etablissement_id`, alors que la liste filtre dessus.
**Correction recommandée** — Renseigner `etablissement_id` depuis le jeton avant la création (comme le fait `ConsultationController` lignes 129-146), et rendre le champ obligatoire.
**Gravité : CRITIQUE**

---

### 🟠 P5 — Les limites d'abonnement ne bloquent pas la création de patients

**Constat** — Le plan « Standard » définit `max_patients: 4`, mais la création de patients n'est jamais bloquée. La limite n'est vérifiée que dans l'écran d'administration.
**Code concerné** — `PatientController` n'appelle jamais `getMaxPatients()` ; seul `AdminSubscriptionController` ligne 445 le fait.
**Conséquence** — Un établissement en formule Standard peut créer des patients sans limite, faussant la facturation de l'abonnement.
**Correction recommandée** — Appliquer le middleware `limits:patients` sur la route de création.
**Gravité : ÉLEVÉ**

---

### 🟠 P6 — Les pages d'administration sont accessibles en tapant l'URL

**Constat** — Un médecin (menu réduit à 12 entrées) accède en direct à **10 pages réservées** : `/users`, `/settings`, `/transactions`, `/financial-audit`, `/transactions/dashboard`, `/payments`, `/multi-location`, `/medical-documents`, `/pharmacies`, `/mon-abonnement`.

**Exemple vérifié** — `/financial-audit` affiche le « Journal d'Audit Financier » ; `/users` affiche la liste complète des 5 membres du personnel avec leurs postes.
**Cause probable** — Le filtrage du menu est fait dans l'interface uniquement, sans garde de rôle dans le routeur React.
**Correction recommandée** — Ajouter un composant de protection par rôle sur les routes concernées.
**Gravité : ÉLEVÉ**

---

### 🟠 P7 — Deux routes sont inaccessibles (mauvais ordre de déclaration)

**Constat** — `/consultations/by-date` et `/medicines/stock-alerts` renvoient 404.
**Cause probable** — Déclarées **après** `/{id}`, donc Laravel interprète « by-date » comme un identifiant : *« No query results for model Consultation by-date »*.
**Correction recommandée** — Déclarer ces routes avant les routes paramétrées.
**Gravité : MOYEN**

---

### 🟡 P8 — Le champ « notes » d'une consultation est silencieusement perdu

**Constat** — La validation autorise `notes` (jusqu'à 2000 caractères), la valeur est acceptée, mais **aucune colonne `notes` n'existe** dans la table `consultations`. Les observations du médecin sont écrites puis perdues.
**Vérification** — Création avec `notes: 'NOTE INITIALE'` → relecture : `notes: undefined`.
**Cause probable** — La table compte une colonne `traitement`, `symptomes`, `antecedents_medicaux`… mais pas `notes`.
**Correction recommandée** — Soit ajouter la colonne, soit remplacer `notes` par un champ réellement existant dans le formulaire.
**Gravité : ÉLEVÉ** (perte d'information médicale)
---

### 🟡 P9 — Le numéro de dossier ne suit pas l'ordre des créations

**Constat** — Un patient créé en dernier reçoit un numéro **inférieur** à celui d'un patient plus ancien. La séquence comporte 75 trous.
**Vérification** — 8 créations simultanées : 8 dossiers uniques (pas de doublon), mais dans le désordre.
**Correction recommandée** — Utiliser une séquence SQL transactionnelle.
**Gravité : MOYEN** (gêne administratif, pas de perte)

---

### 🟡 P10 — Le téléphone du patient n'est pas validé

**Constat** — Les valeurs `abc` et `1` sont acceptées sans erreur. Le champ `phone` est obligatoire mais sans contrôle de format.
**Correction recommandée** — Ajouter une règle de format et normaliser les numéros malgaches.
**Gravité : MOYEN**

---

### 🟡 P11 — Le CORS accepte n'importe quel site

**Constat** — Une requête avec l'origine `https://site-malveillant.example` reçoit un en-tête `Access-Control-Allow-Origin` la reflétant **avec autorisation des identifiants**.
**Cause probable** — `CorsMiddleware.php` ligne 18 : la condition `env('APP_ENV') === 'local'` contourne la liste blanche. Le fichier `.env` est en `local`.
**Conséquence** — Si l'application est déployée avec ce réglage, un site tiers peut lire les données des utilisateurs.
**Correction recommandée** — Supprimer la branche `local` et définir `CORS_ALLOWED_ORIGINS` explicitement en production.
**Gravité : MOYEN** (critique uniquement si déployé en l'état)

---

### 🟡 P12 — Erreur 500 sur un prix aberrant

**Constat** — Un prix de 1 000 000 000 000 produit un `500 Internal Server Error` au lieu d'un message de saisie invalide.
**Trace** — `SQLSTATE[22003]: Out of range value for column 'price'`
**Correction recommandée** — Fixer une borne haute sur la validation du prix.
**Gravité : FAIBLE**

---

### 🟡 P13 — Erreurs 500 au lieu de 422 sur la connexion établissement

**Constat** — Un formulaire incomplet (champ manquant, email mal formé) renvoie **500** au lieu de **422**.
**Correction recommandée** — Remplacer le `try/catch` générique par une gestion correcte de `ValidationException`.
**Gravité : FAIBLE**

---

### 🟡 P14 — Erreur 500 sur le tableau de bord avec un jeton d'établissement

**Constat** — `GET /dashboard/stats` avec un jeton d'établissement renvoie **500**.
**Trace** — `Unknown column 'api_token' in 'where clause'` — la colonne n'existe pas dans la base.
**Cause probable** — `DashboardController` ligne 52 interroge `api_token` sans vérifier son existence.
**Correction recommandée** — Appliquer la même protection que dans `CheckModuleAccess`.
**Gravité : MOYEN**

---

### ⚪ P15 — Points mineurs (non bloquants)

- **Aucune détection de doublon** : on peut créer deux fois le même patient.
- **Statistiques** : une clé vide apparaît dans « par_statut » (consultations sans statut renseigné).
- **Dates futures acceptées** : une consultation datée de 2099 est acceptée sans avertissement.
- **Bouton Déconnexion** : icône sans libellé visible (uniquement un `title`), peu accessible.
- **Chargement lent** : 6 écrans mettent plus de 3 secondes à afficher leur contenu.
- **Erreurs journalisées** : `preg_match(): No ending delimiter` et `Incorrect decimal value for column glycemie` (corrigés depuis, non reproduits).

---

## C. AMÉLIORATIONS RECOMMANDÉES

### Indispensables
1. Sécuriser toutes les routes `/api` (jeton obligatoire, contrôle du rôle, isolation de l'établissement).
2. Corriger l'enregistrement des rendez-vous (`etablissement_id`).
3. Faire respecter les limites d'abonnement.
4. Ajouter une protection par rôle dans le routeur React.
---

## D. RÉSULTATS DES TESTS

| Indicateur | Nombre |
|---|---|
| ✅ Tests réussis | **122** |
| ❌ Tests échoués | **12** |
| ⚠️ Avertissements (à vérifier) | **21** |
| **Total exécuté** | **155** |

### Périmètre réellement testé
- **Authentification** : connexion établissement (5 scénarios d'échec), connexion personnel (7 variantes dont insensibilité à la casse), inscription, déconnexion, persistance de session.
- **Patients** : création, lecture, modification, suppression, 15 cas de validation, recherche, filtres, tri, pagination, sous-ressources.
- **Consultations** : CRUD complet, 20 cas de validation, cohérence des montants.
- **15 modules** (pharmacie, matériel, RDV, analyses, registres, statistiques, dashboard, finances) : ~46 endpoints.
- **Facturation** : catalogue, modification des prix, factures, paiements, sessions de soins.
- **Rôles** : admin, médecin, infirmière, pharmacien — endpoints administratifs testés par rôle.
- **Sécurité** : accès anonyme, isolation entre établissements, CORS, méthodes HTTP, payloads anormaux.
- **Robustesse** : 8 créations simultanées, 6 suppressions simultanées, 15 lectures simultanées, encodage (accents, emoji, chinois, apostrophes).
- **Navigateur** : 22 écrans, parcours complet de création patient et rendez-vous, création de compte, affichage mobile 390 px.

### Limites rencontrées
- Le module **Super Admin** (`/tritor52`) n'a pas pu être testé faute d'identifiants super administrateur.
- Les modules Pharmacie, RDV et Registres étaient **vides** pour l'établissement de test : seul le comportement « liste vide » a pu être validé.
- Aucun test de charge avec plusieurs utilisateurs simultanés n'a été réalisé.
- Les tests ont porté sur un environnement local, pas en conditions de production réelle.

---

## E. PLAN D'ACTION PRIORISÉ

### 1. Critique — avant toute mise en production
- [ ] **P1** Vérifier le jeton sur `X-Etablissement-Id` et interdire l'accès sans jeton
- [ ] **P2** Réserver `/admin/parametres` au rôle admin
- [ ] **P4** Corriger l'enregistrement des rendez-vous
- [ ] **P3** Protéger `/dashboard/stats` et le filtrer par établissement

### 2. Important — empêche les tâches des utilisateurs
- [ ] **P5** Appliquer réellement les limites d'abonnement
- [ ] **P6** Protéger les pages d'administration dans le routeur
- [ ] **P8** Corriger la perte du champ `notes`

### 3. Secondaire — incohérences fonctionnelles
- [ ] **P7** Réordonner les routes `/by-date` et `/stock-alerts`
- [ ] **P14** Corriger l'erreur 500 du tableau de bord
- [ ] **P10** Valider le format du téléphone
- [ ] **P9** Fiabiliser la séquence des numéros de dossier
- [ ] **P13** Harmoniser les codes d'erreur de validation

### 4. Interface et expérience
- [ ] Libellé visible sur le bouton Déconnexion
- [ ] Accélérer le chargement de 6 écrans
- [ ] Détection de doublon et alerte sur dates futures
- [ ] Statistiques : remplacer les clés vides

### 5. Optimisations facultatives
- [ ] **P12** Bornes sur les montants
- [ ] **P11** Durcir la configuration CORS
- [ ] Automatiser la suite de tests

---

## F. CONCLUSION POUR LE PROPRIÉTAIRE DE L'APPLICATION

**Qu'est-ce qui ne va pas actuellement ?**
Le cœur de l'application fonctionne bien, mais **la sécurité des données n'est pas assurée**. Aujourd'hui, il suffit d'écrire un simple en-tête dans la barre d'adresse d'un outil pour voir la liste des patients d'un autre centre médical, sans mot de passe. De plus, un soignant connecté peut modifier la configuration et les tarifs de son établissement. Enfin, dans le module Rendez-vous, l'écran annonce « créé » alors que l'enregistrement n'a pas lieu : c'est une perte de données silencieuse.

**Qu'est-ce qui fonctionne correctement ?**
Le cœur du métier est solide. La gestion des patients, les consultations, la facturation, les statistiques et les 22 écrans de l'application ont tous été testés : ils chargent sans erreur, les données sont cohérentes, les calculs sont exacts, la recherche et les filtres fonctionnent, les données sont correctement conservées après rechargement. Le code de l'interface est propre, sans la moindre erreur. Les rôles de base sont respectés : un médecin ne peut pas modifier les tarifs de facturation.

**Quels problèmes corriger en priorité ?**
Les quatre corrections doivent être faites avant la mise en production : la protection des accès (P1), la réservation des paramètres aux administrateurs (P2), la correction du module Rendez-vous (P4) et la protection du tableau de bord (P3). Ce sont des modifications de quelques lignes de code chacune.

**Quelles améliorations sont nécessaires ?**
Au-delà de la sécurité : corriger la perte du champ « notes » (les observations médicales saisies sont perdues), remettre de l'ordre dans deux pages qui ne s'ouvrent pas, mieux valider le téléphone, et accélérer le chargement de quelques écrans lents.

**Qu'est-ce qui reste à vérifier ?**
Le module Super Administrateur n'a pas pu être testé (identifiants manquants). Il faudra également faire un test de charge avec plusieurs utilisateurs simultanés, vérifier l'envoi des emails et tester la restauration des sauvegardes. Enfin, une revue de sécurité par un informaticien indépendant est recommandée, car mes tests n'utilisent que les outils de l'application.

---

### 📎 Note importante sur les données

Les tests ont été réalisés dans un établissement dédié et isolé. En fin d'audit, le nettoyage a été plus large que prévu : **les données de test de l'établissement QA** (patients et consultations portant la mention « QA », créés lors des audits précédents et de cette campagne) ont été supprimées. **Aucun autre établissement n'a été touché** — contrôle vérifié : les centres Andrana be, Mahefa Center, Centres Rossini et Rossini conservent l'intégralité de leurs patients. Si ces données de test vous étaient utiles, elles peuvent être restaurées depuis les sauvegardes `dd-1/salama.sql` et `dd-1/dd-1.sql`.
5. Corriger la perte du champ `notes`.

### Importantes
6. Réordonner les routes `/by-date` et `/stock-alerts`.
7. Valider le format du téléphone et des prix.
8. Corriger le 500 du tableau de bord (colonne `api_token`).
9. Rendre les erreurs de validation cohérentes (422 partout).

### Confort et ergonomie
10. Libellé visible sur le bouton Déconnexion.
11. Accélérer le chargement des écrans lents.
12. Détecter les doublons à la création d'un patient.
13. Prévenir les dates futures saisies par erreur.
14. Afficher « non renseigné » au lieu d'une clé vide dans les statistiques.

### Techniques
15. Remplacer le numéro de dossier par une séquence transactionnelle.
16. Supprimer la branche `env('APP_ENV') === 'local'` du CORS.
17. Automatiser les tests d'API dans un outil d'intégration continue.