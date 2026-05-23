# Centre Médical Salama - Application de Gestion Complète

Une application web moderne pour la gestion complète d'un centre médical, développée avec Laravel (backend) et React (frontend).

## 🏥 Fonctionnalités

### Gestion des Patients
- Enregistrement complet des patients avec informations médicales
- Historique médical et allergies
- Gestion des dossiers médicaux
- Suivi des consultations

### Gestion des Médecins et Personnel
- Profils des médecins avec spécialités
- Planning et disponibilités
- Gestion du personnel administratif

### Consultations et Rendez-vous
- Prise de rendez-vous en ligne
- Gestion des consultations
- Suivi des patients
- Prescription électronique

### Gestion Pharmaceutique
- Inventaire des médicaments
- Gestion des stocks
- Alertes de réapprovisionnement
- Prescription et délivrance

### Laboratoire et Tests
- Demande d'examens de laboratoire
- Suivi des résultats
- Intégration avec les consultations

### Facturation et Paiements
- Génération automatique des factures
- Suivi des paiements
- Rapports financiers

### Tableau de Bord
- Statistiques en temps réel
- Indicateurs de performance
- Rapports détaillés

## 🛠️ Architecture Technique

### Backend (Laravel)
- **Framework**: Laravel 13.0
- **Base de données**: MySQL 8.4
- **Authentification**: Laravel Sanctum (Tokens JWT)
- **API RESTful**: Architecture REST complète
- **Validation**: Validation des données côté serveur

### Frontend (React)
- **Framework**: React 19.0
- **Routing**: React Router 7.14
- **UI Components**: TailwindCSS + shadcn/ui
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Build Tool**: Vite 6.2

## 📋 Prérequis

### Système
- PHP 8.3 ou supérieur
- Node.js 18.0 ou supérieur
- MySQL 8.4 ou supérieur
- Composer 2.0 ou supérieur
- npm 9.0 ou supérieur

### Extensions PHP requises
- php-fpm
- php-mysql
- php-json
- php-mbstring
- php-tokenizer
- php-xml
- php-curl
- php-zip

## 🚀 Installation et Déploiement

### 1. Configuration de la Base de Données

```sql
-- Importer le fichier SQL de la base de données
mysql -u root -p < centre_medical_salama.sql
```

### 2. Installation du Backend (Laravel)

```bash
# Naviguer vers le dossier backend
cd SalamaBack

# Installer les dépendances PHP
composer install

# Configurer le fichier .env
cp .env.example .env

# Générer la clé d'application
php artisan key:generate

# Configurer la base de données dans .env
DB_DATABASE=centre_medical_salama
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe

# Exécuter les migrations
php artisan migrate

# Alimenter la base de données avec les données de test
php artisan db:seed

# Démarrer le serveur de développement
php artisan serve
```

### 3. Installation du Frontend (React)

```bash
# Naviguer vers le dossier frontend
cd Salama_front

# Installer les dépendances Node.js
npm install

# Créer le fichier .env.local
echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env.local

# Démarrer le serveur de développement
npm run dev
```

### 4. Accès à l'Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Connexion par défaut**:
  - Email: admin@salama.mg
  - Mot de passe: password

## 📁 Structure du Projet

```
salama/
├── SalamaBack/                 # Backend Laravel
│   ├── app/
│   │   ├── Models/            # Modèles Eloquent
│   │   ├── Http/Controllers/  # Contrôleurs API
│   │   └── Http/Controllers/Api/
│   ├── database/
│   │   ├── migrations/        # Migrations de la base de données
│   │   └── seeders/          # Données de test
│   ├── routes/
│   │   └── api.php           # Routes API
│   └── centre_medical_salama.sql # Fichier SQL complet
├── Salama_front/              # Frontend React
│   ├── src/
│   │   ├── components/       # Composants React
│   │   ├── pages/           # Pages de l'application
│   │   ├── services/        # Services API
│   │   └── context/         # Contexte React
│   └── package.json
└── README.md
```

## 🔧 Configuration

### Variables d'Environnement Backend (.env)

```env
APP_NAME="Centre Médical Salama"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=centre_medical_salama
DB_USERNAME=root
DB_PASSWORD=

BROADCAST_DRIVER=log
CACHE_DRIVER=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=sync
SESSION_DRIVER=file
SESSION_LIFETIME=120
```

### Variables d'Environnement Frontend (.env.local)

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=Centre Médical Salama
VITE_APP_VERSION=1.0.0
VITE_DEV_MODE=true
```

## 🏗️ API Endpoints

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/user` - Informations utilisateur

### Patients
- `GET /api/patients` - Liste des patients
- `POST /api/patients` - Créer un patient
- `GET /api/patients/{id}` - Détails patient
- `PUT /api/patients/{id}` - Mettre à jour patient
- `DELETE /api/patients/{id}` - Supprimer patient

### Consultations
- `GET /api/consultations` - Liste des consultations
- `POST /api/consultations` - Créer consultation
- `GET /api/consultations/{id}` - Détails consultation
- `GET /api/consultations/patient/{patientId}` - Consultations patient
- `GET /api/consultations/doctor/{doctorId}` - Consultations médecin

### Rendez-vous
- `GET /api/appointments` - Liste des rendez-vous
- `POST /api/appointments` - Créer rendez-vous
- `PUT /api/appointments/{id}` - Mettre à jour rendez-vous
- `DELETE /api/appointments/{id}` - Annuler rendez-vous

### Autres Modules
- `/api/doctors` - Gestion des médecins
- `/api/prescriptions` - Prescriptions
- `/api/laboratory-tests` - Tests de laboratoire
- `/api/invoices` - Facturation
- `/api/inventory` - Inventaire
- `/api/dashboard/stats` - Statistiques

## 🔐 Sécurité

- **Authentification par Token JWT** avec Laravel Sanctum
- **Validation des données** côté serveur et client
- **Protection CSRF** activée
- **CORS configuré** pour le frontend
- **Hashage des mots de passe** avec bcrypt
- **Contrôle d'accès** basé sur les rôles

## 📊 Tests

### Tests Backend
```bash
# Exécuter les tests unitaires
cd SalamaBack
php artisan test

# Tests de couverture de code
php artisan test --coverage
```

### Tests Frontend
```bash
# Tests des composants (si configurés)
cd Salama_front
npm test
```

## 🚀 Déploiement en Production

### 1. Configuration du Serveur

```bash
# Optimiser le backend
cd SalamaBack
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize

# Construire le frontend pour la production
cd ../Salama_front
npm run build
```

### 2. Configuration Webserveur

#### Apache (.htaccess)
```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteRule ^(.*)$ public/$1 [L]
</IfModule>
```

#### Nginx
```nginx
server {
    root /path/to/SalamaBack/public;
    index index.php index.html;
    
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

## 🐛 Dépannage

### Problèmes Communs

1. **Erreur de connexion à la base de données**
   - Vérifier les credentials dans `.env`
   - S'assurer que MySQL est en cours d'exécution

2. **Erreur 401 Non autorisé**
   - Vérifier que le token JWT est valide
   - S'assurer que l'utilisateur est actif

3. **CORS Error**
   - Vérifier la configuration CORS dans le backend
   - S'assurer que l'URL du frontend est autorisée

4. **Compilation frontend échouée**
   - Nettoyer les dépendances: `npm cache clean --force`
   - Réinstaller: `rm -rf node_modules && npm install`

## 📝 Journal des Modifications

### v1.0.0 (2024-05-01)
- Version initiale complète
- Gestion des patients, médecins, consultations
- Système d'authentification complet
- Interface responsive moderne
- API RESTful complète
- Base de données structurée

## 👥 Équipe de Développement

- **Développeur Backend**: Laravel API
- **Développeur Frontend**: React UI
- **Base de données**: MySQL Architecture
- **UI/UX**: Design moderne et responsive

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

Pour toute question ou support technique:
- Email: support@salama.mg
- Documentation: Voir le wiki du projet
- Issues: Signaler sur GitHub

---

**Centre Médical Salama** - La solution moderne pour la gestion de votre centre médical.
