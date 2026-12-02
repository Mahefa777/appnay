# Documentation d'architecture — environnement local et production

> Document de référence pour les agents IA et les développeurs. Aucun mot de passe, clé privée, token ou secret réel n'est reproduit ici.

## 1. Résumé

Salama est une application de gestion médicale multi-établissements composée de :

- **Frontend** : React 19 + Vite dans `Salama_front`.
- **Backend** : Laravel 13.6, PHP 8.5 local / PHP 8.3 Docker, API REST dans `SalamaBack`.
- **Base locale** : MySQL Laragon `centre_medical_salama`.
- **Authentification** : Laravel Sanctum pour les jetons Bearer personnels/utilisateurs, plus des mécanismes JWT personnalisés et des tokens établissements/personnels.
- **Stockage** : fichiers locaux `storage/app/public` en développement; serveur distant/S3 non confirmé actif en production.
- **Production historique** : backend Docker Apache sur Render (`salama-150p.onrender.com`), frontend Vercel (`salama-medical.vercel.app`), base MySQL Enzonic.

## 2. Architecture backend

```text
Navigateur / React (Vite)
        |
        | HTTP REST / Bearer + en-têtes établissement/personnel
        v
Laravel API (/api)
        |
        | Eloquent / PDO MySQL
        v
MySQL local Laragon ou MySQL Enzonic
```

Fichiers importants :

- `SalamaBack/routes/api.php` : routes API principales.
- `SalamaBack/routes/web.php` : routes web.
- `SalamaBack/bootstrap/app.php` : enregistrement des middleware et groupes API.
- `SalamaBack/config/database.php` : connexions MySQL/SQLite/PostgreSQL.
- `SalamaBack/config/cors.php` : règles CORS.
- `SalamaBack/config/auth.php` : guards et providers.
- `SalamaBack/config/sanctum.php` : domaines stateful et jetons.
- `SalamaBack/config/jwt.php` : configuration JWT optionnelle.
- `SalamaBack/app/Http/Controllers/Api/` : contrôleurs API.
- `SalamaBack/app/Http/Middleware/` : authentification, rôles, maintenance, abonnements, modules, CORS.
- `SalamaBack/app/Models/` : modèles Eloquent.
- `SalamaBack/database/migrations/` : migrations Laravel.
- `SalamaBack/database/seeders/` : seeders.
- `SalamaBack/docker/entrypoint.sh` : démarrage Render/Docker.
- `SalamaBack/render.yaml` : blueprint Render.
- `SalamaBack/Dockerfile` : image PHP 8.3 Apache.

## 3. Base de données

### Base locale complète

- Base : `centre_medical_salama`
- Nombre de tables au 25/11/2026 : 62
- Sauvegarde créée avant la refonte : `centre_medical_salama_before_local_refonte.sql`
- Empreinte SHA-256 : `3914F92D32C499B349CD427063E7AA05005DDE6F4CCA8ECF6D75541E667B0362`

### Domaines fonctionnels

- Patients, consultations, consultations/vital signs, RDV.
- Personnel et établissements.
- Pharmacie, médicaments, fournisseurs, mouvements de stock, commandes.
- Matériel et composants.
- Services médicaux, assurances, admissions, paiements, facturation.
- Abonnements, plans, modules, usages et demandes d'upgrade.
- Superadministration et paramètres globaux.
- Documents médicaux, soins, files d'attente.
- Registres PF/CPN et analyses.

### Tables principales locales

`admissions`, `analyses`, `analyses_registre`, `analyses_registre_examens`, `appointments`, `billing_items`, `cache`, `care_sessions`, `consultations`, `departments`, `diagnoses`, `doctors`, `etablissement_invitation_codes`, `etablissements`, `failed_jobs`, `financial_audit_logs`, `insurances`, `invoice_items`, `invoices`, `laboratory_tests`, `materiel`, `materiel_composant`, `medical_documents`, `medicines`, `migrations`, `module_accesses`, `parametres_centre`, `password_reset_tokens`, `patient_insurances`, `patients`, `payments`, `personal_access_tokens`, `personnel`, `pharmacies`, `prescriptions`, `purchase_order_items`, `purchase_orders`, `rdvs`, `registre_cpn_echo`, `registre_pf`, `services`, `sessions`, `staff`, `stock_movements`, `subscription_plans`, `subscription_upgrade_requests`, `subscription_usages`, `subscriptions`, `superadmin_settings`, `suppliers`, `traitement_signes_vitaux`, `traitements`, `traitements_patients`, `users`, `utilisateurs`, `vaccinations`, `vital_signs`, `waiting_queues`.

Les détails complets colonne/type/nullable/clé sont disponibles dans le schéma MySQL local via `information_schema`, dans `database/schema/mysql-schema.sql` et dans les migrations.

### Relations principales

- Établissement -> abonnements, services, personnel, matériel, pharmacies, médicaments, achats, stocks, RDV, patients indirectement via les modules.
- Patient -> consultations, RDV, factures, paiements, documents, assurances, vaccinations, signes vitaux.
- Consultation -> diagnostics, prescriptions, examens, factures, signes vitaux.
- Session de soins -> billing items, factures, analyses et traitements.
- Personnel -> RDV, paiements, commandes, invitations, signes vitaux, file d'attente.
- Plan d'abonnement -> modules accessibles et abonnements.
- Abonnement -> usages et demande d'upgrade.
- Superadmin -> gestion des établissements, abonnements et paramètres globaux.

## 4. Authentification

Mécanismes présents :

1. **Sanctum Personal Access Tokens** : table `personal_access_tokens`, jetons Bearer sur `/api/auth/login` et `/api/auth/*`.
2. **JWT personnalisé** : package `php-open-source-saver/jwt-auth`, variables `JWT_*`.
3. **Authentification établissement** : jeton établissement + `X-Etablissement-Id`.
4. **Authentification personnel** : `identifiant/email/nom complet`, Bearer/Sanctum/JWT selon le middleware.
5. **Roles/middleware** : superadmin, admin, médecin, infirmier, sage-femme, pharmacien.

Le seeder superadmin vérifie/crée/répare le compte selon les variables `SUPERADMIN_*`. Aucun secret n'est inscrit dans cette documentation.

## 5. Frontend

- Application : React/Vite.
- Port local prévu : `3000`.
- Backend local prévu : `http://127.0.0.1:8000/api`.
- URL configurée dans `src/config/api.js`.
- Proxy Vite `/api` configuré dans `vite.config.js`.
- Authentification centralisée dans `src/services/authService.js` / `src/contexts/AuthContext.jsx`.
- Fichiers Vite `.env`, `.env.local`, `.env.production` à partir de leur modèle.

## 6. Services externes actuels

Production historique :

- Render : backend Docker Apache.
- Vercel : frontend.
- Enzonic : MySQL distant TLS.
- Sanctum/JWT : authentification applicative locale côté backend.
- SMTP : mail sortant configurable, actuellement hors besoin local par défaut.
- AWS/S3 : configuration disponible mais non utilisée comme dépendance obligatoire validée.
- Firebase/Gemini : aucune dépendance active trouvée dans le frontend lors de l'audit.

Variables sensibles — noms uniquement :

- `DB_HOST`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`.
- `APP_KEY`, `JWT_SECRET`, `SUPERADMIN_PASSWORD`, `MAIL_PASSWORD`.
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET`.
- `SUPERADMIN_CREATION_KEY` éventuelle.

Ne jamais copier les valeurs dans Git ou dans cette documentation.

## 7. Configuration actuelle avant refonte locale

Backend `.env` précédent :

- `APP_ENV=production`
- `APP_URL=https://salama-150p.onrender.com`
- `DB_HOST=Enzonic`
- `DB_DATABASE=main`
- `CACHE_STORE=file`
- `QUEUE_CONNECTION=sync`
- `FRONTEND_URL=https://salama-medical.vercel.app`
- `DB_SSLMODE=REQUIRED`

Frontend précédent :

- `VITE_API_URL=https://salama-150p.onrender.com/api`
- `VITE_API_BASE_URL=https://salama-150p.onrender.com/api`

## 8. Nouvel environnement local

Backend :

- `APP_ENV=local`
- `APP_DEBUG=true`
- `APP_URL=http://127.0.0.1:8000`
- `DB_CONNECTION=mysql`
- `DB_HOST=127.0.0.1`
- `DB_PORT=3306`
- `DB_DATABASE=centre_medical_salama`
- `DB_USERNAME=root`
- `DB_PASSWORD=`
- `MAIL_MAILER=log`
- `CACHE_STORE=file`
- `QUEUE_CONNECTION=sync`
- `FILESYSTEM_DISK=public`
- `FRONTEND_URL=http://localhost:3000`
- `CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173`
- `SANCTUM_STATEFUL_DOMAINS=localhost,127.0.0.1`

Frontend :

- `VITE_API_URL=http://127.0.0.1:8000/api`
- `VITE_API_BASE_URL=http://127.0.0.1:8000/api`
- `VITE_APP_URL=http://localhost:3000`

## 9. Démarrage local

Sauvegarder avant toute nouvelle migration :

```powershell
mysqldump -u root --single-transaction --routines --triggers centre_medical_salama > sauvegarde.sql
```

Configurer puis démarrer :

```powershell
cd C:\laragon\www\salama\SalamaBack
php artisan optimize:clear
php artisan migrate --force
php artisan db:seed --class=Database\Seeders\SuperAdminSeeder --force
php artisan serve --host=127.0.0.1 --port=8000
```

Frontend :

```powershell
cd C:\laragon\www\salama\Salama_front
npm install
npm run dev
```

Ou lancer `C:\laragon\www\salama\start-dev.bat`.

## 10. Limites locales connues

- Certaines migrations contiennent du SQL spécifique à MySQL et doivent être protégées hors de SQLite.
- Les fichiers historiques uploadés peuvent nécessiter `php artisan storage:link`.
- Le mail est configuré en `log` local et n'envoie pas réellement d'e-mails.
- Les services AWS/S3 ne sont pas nécessaires si `FILESYSTEM_DISK=public` est utilisé.
- Les sessions Bearer Sanctum restent la méthode principale de la connexion frontend actuelle.

## 11. Retour vers la production

1. Conserver `.env.production` hors Git.
2. Restaurer les valeurs Render : `APP_ENV`, `APP_KEY`, `APP_URL`, `DB_*`, `JWT_SECRET`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`.
3. Restaurer `render.yaml` et `Dockerfile` sans remplacer les variables de production par des placeholders.
4. Revenir dans le frontend à `.env.production` et les deux variables Vite Render.
5. Exécuter migrations manuellement/pendant le démarrage selon `RUN_MIGRATIONS`.
6. Exécuter uniquement le seeder superadmin si nécessaire.
7. Vider puis reconstruire les caches Laravel au démarrage.

## 12. Séparation des environnements appliquée

- Backend actif local : `SalamaBack/.env`.
- Frontend actif local : `Salama_front/.env` et `Salama_front/.env.local`.
- Modèle backend local : `SalamaBack/.env.local.example`.
- Modèle backend production : `SalamaBack/.env.production.example`.
- Modèle frontend production : `Salama_front/.env.production.example`.
- Sauvegarde pré-refonte : `centre_medical_salama_before_local_refonte.sql`.
- Script d’initialisation : `init-local.ps1`.
- Inventaire routes : `routes-local-audit.json`.

Les fichiers réels `.env.production` peuvent conserver les secrets, hors Git. Ne jamais les copier dans cette documentation.

## 13. Résultats locaux vérifiés

- Base : `centre_medical_salama` sur MySQL Laragon.
- Toutes les migrations locales listées sont appliquées.
- Compte superadmin trouvé : rôle `superadmin`, actif, non soft-deleted.
- Mot de passe superadmin vérifié localement via Hash::check.
- Seeder superadmin : 3 tests réussis, 13 assertions.
- Frontend Vite : `http://localhost:3000/tritor52/login` accessible.
- Backend : `http://127.0.0.1:8000` ou `8001` pour les tests.
- `/api/ping` : HTTP 200.
- `/api/platform/info` : HTTP 200.
- `/api/auth/login` : succès local avec token Sanctum Bearer.

## 14. Commandes finales

```powershell
.\init-local.ps1

cd SalamaBack
php artisan optimize:clear
php artisan serve --host=127.0.0.1 --port=8000

cd ..\Salama_front
npm run dev

cd ..\SalamaBack
php artisan test --filter=SuperAdminSeederTest
php artisan migrate:status
```

## 15. Retour à la production

1. Restaurer les variables de `SalamaBack/.env.production` dans Render.
2. Renseigner `Salama_front/.env.production.example` puis l’utiliser comme `.env.production` sur Vercel.
3. Exécuter migrations et seeder uniquement selon `RUN_MIGRATIONS` et `RUN_SUPERADMIN_SEED`.
4. Réactiver les CORS Vercel/Render.
5. Vider les caches Laravel puis reconstruire config/routes/views au démarrage.
