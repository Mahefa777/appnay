#!/bin/bash

# Script de déploiement automatique pour Centre Médical Salama
# Auteur: Équipe de développement
# Version: 1.0.0

echo "🏥 Déploiement de Centre Médical Salama"
echo "====================================="

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonctions utilitaires
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérification des prérequis
check_prerequisites() {
    log_info "Vérification des prérequis..."
    
    # Vérifier PHP
    if ! command -v php &> /dev/null; then
        log_error "PHP n'est pas installé"
        exit 1
    fi
    
    # Vérifier Composer
    if ! command -v composer &> /dev/null; then
        log_error "Composer n'est pas installé"
        exit 1
    fi
    
    # Vérifier Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js n'est pas installé"
        exit 1
    fi
    
    # Vérifier npm
    if ! command -v npm &> /dev/null; then
        log_error "npm n'est pas installé"
        exit 1
    fi
    
    # Vérifier MySQL
    if ! command -v mysql &> /dev/null; then
        log_error "MySQL n'est pas installé"
        exit 1
    fi
    
    log_success "Tous les prérequis sont installés"
}

# Configuration de la base de données
setup_database() {
    log_info "Configuration de la base de données..."
    
    # Demander les informations de la base de données
    read -p "Nom de la base de données (défaut: centre_medical_salama): " db_name
    db_name=${db_name:-centre_medical_salama}
    
    read -p "Utilisateur MySQL (défaut: root): " db_user
    db_user=${db_user:-root}
    
    read -s -p "Mot de passe MySQL: " db_password
    echo
    
    # Créer la base de données
    mysql -u $db_user -p$db_password -e "CREATE DATABASE IF NOT EXISTS $db_name CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    
    if [ $? -eq 0 ]; then
        log_success "Base de données créée avec succès"
    else
        log_error "Erreur lors de la création de la base de données"
        exit 1
    fi
    
    # Importer le fichier SQL
    if [ -f "SalamaBack/centre_medical_salama.sql" ]; then
        mysql -u $db_user -p$db_password $db_name < SalamaBack/centre_medical_salama.sql
        if [ $? -eq 0 ]; then
            log_success "Base de données importée avec succès"
        else
            log_error "Erreur lors de l'importation de la base de données"
            exit 1
        fi
    else
        log_error "Fichier SQL introuvable"
        exit 1
    fi
}

# Installation du backend
setup_backend() {
    log_info "Installation du backend Laravel..."
    
    cd SalamaBack
    
    # Installer les dépendances
    log_info "Installation des dépendances PHP..."
    composer install --no-dev --optimize-autoloader
    
    # Configurer l'environnement
    if [ ! -f ".env" ]; then
        cp .env.example .env
        log_info "Configuration du fichier .env..."
        
        # Mettre à jour le fichier .env
        sed -i "s/DB_DATABASE=laravel/DB_DATABASE=$db_name/" .env
        sed -i "s/DB_USERNAME=root/DB_USERNAME=$db_user/" .env
        
        # Générer la clé d'application
        php artisan key:generate --force
    fi
    
    # Optimiser l'application
    log_info "Optimisation de l'application Laravel..."
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
    php artisan optimize
    
    # Permissions
    log_info "Configuration des permissions..."
    chmod -R 755 storage
    chmod -R 755 bootstrap/cache
    
    cd ..
    log_success "Backend configuré avec succès"
}

# Installation du frontend
setup_frontend() {
    log_info "Installation du frontend React..."
    
    cd Salama_front
    
    # Installer les dépendances
    log_info "Installation des dépendances Node.js..."
    npm ci --only=production
    
    # Créer le fichier d'environnement
    if [ ! -f ".env.local" ]; then
        echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env.local
        echo "VITE_APP_NAME=Centre Médical Salama" >> .env.local
        echo "VITE_APP_VERSION=1.0.0" >> .env.local
        log_info "Fichier .env.local créé"
    fi
    
    # Construire pour la production
    log_info "Construction du frontend pour la production..."
    npm run build
    
    if [ $? -eq 0 ]; then
        log_success "Frontend construit avec succès"
    else
        log_error "Erreur lors de la construction du frontend"
        exit 1
    fi
    
    cd ..
    log_success "Frontend configuré avec succès"
}

# Configuration du serveur web
setup_webserver() {
    log_info "Configuration du serveur web..."
    
    # Créer un lien symbolique pour le frontend dans le dossier public du backend
    if [ -d "Salama_front/dist" ]; then
        ln -sf ../../Salama_front/dist SalamaBack/public/frontend
        log_success "Lien symbolique créé pour le frontend"
    fi
    
    log_info "Configuration Apache/Nginx requise manuellement"
    log_warning "Veuillez configurer votre serveur web pour pointer vers SalamaBack/public"
}

# Tests de déploiement
run_tests() {
    log_info "Exécution des tests..."
    
    # Tests backend
    cd SalamaBack
    if php artisan test --env=testing; then
        log_success "Tests backend réussis"
    else
        log_warning "Certains tests backend ont échoué"
    fi
    cd ..
    
    # Tests frontend (si disponibles)
    cd Salama_front
    if npm run test 2>/dev/null; then
        log_success "Tests frontend réussis"
    else
        log_warning "Tests frontend non disponibles ou échoués"
    fi
    cd ..
}

# Démarrage des services
start_services() {
    log_info "Démarrage des services..."
    
    # Démarrer le backend
    cd SalamaBack
    nohup php artisan serve --host=0.0.0.0 --port=8000 > backend.log 2>&1 &
    BACKEND_PID=$!
    cd ..
    
    # Attendre que le backend démarre
    sleep 5
    
    # Vérifier que le backend fonctionne
    if curl -s http://localhost:8000/api > /dev/null; then
        log_success "Backend démarré avec succès (PID: $BACKEND_PID)"
    else
        log_error "Erreur lors du démarrage du backend"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
    
    log_info "Services démarrés"
    log_info "Backend: http://localhost:8000"
    log_info "API: http://localhost:8000/api"
    log_info "Frontend: http://localhost:3000 (si démarré manuellement)"
}

# Nettoyage
cleanup() {
    log_info "Nettoyage..."
    
    # Arrêter les processus en arrière-plan
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
        log_info "Backend arrêté"
    fi
}

# Affichage des informations finales
show_final_info() {
    echo ""
    echo "🎉 Déploiement terminé avec succès!"
    echo "=================================="
    echo ""
    echo "Informations d'accès:"
    echo "• Backend API: http://localhost:8000/api"
    echo "• Interface d'administration: http://localhost:8000"
    echo ""
    echo "Connexion par défaut:"
    echo "• Email: admin@salama.mg"
    echo "• Mot de passe: password"
    echo ""
    echo "Pour arrêter les services:"
    echo "• Arrêter le backend: kill $BACKEND_PID"
    echo ""
    echo "Fichiers de log:"
    echo "• Backend: SalamaBack/backend.log"
    echo ""
    echo "Prochaines étapes:"
    echo "1. Configurer votre serveur web (Apache/Nginx)"
    echo "2. Mettre à jour les variables d'environnement pour la production"
    echo "3. Configurer SSL/HTTPS"
    echo "4. Mettre en place les sauvegardes automatiques"
    echo ""
}

# Gestion des signaux
trap cleanup EXIT

# Exécution principale
main() {
    check_prerequisites
    setup_database
    setup_backend
    setup_frontend
    setup_webserver
    run_tests
    start_services
    show_final_info
}

# Exécuter la fonction principale
main
