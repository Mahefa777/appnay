#!/bin/sh
set -e

cd /var/www/html

# ---------------------------------------------------------------------------
# 1. Port HTTP : Render injecte la variable PORT (sinon 8080 par defaut)
# ---------------------------------------------------------------------------
PORT="${PORT:-8080}"
echo "==> Configuration d'Apache sur le port ${PORT}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# ---------------------------------------------------------------------------
# 2. Permissions des dossiers d'ecriture Laravel
# ---------------------------------------------------------------------------
echo "==> Application des permissions sur storage/ et bootstrap/cache/"
mkdir -p \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
chmod -R ug+rwX storage bootstrap/cache

# ---------------------------------------------------------------------------
# 3. Preparation Laravel
# ---------------------------------------------------------------------------
# Lien symbolique public/storage (necessaire aux fichiers uploades sur le
# disque "public"). Le systeme de fichiers de Render est ephemere : on le
# recree a chaque demarrage.
if [ ! -e public/storage ]; then
    echo "==> Creation du lien symbolique public/storage"
    php artisan storage:link --force || true
fi

# Nettoyage d'un eventuel cache de configuration perime, puis (re)generation.
php artisan config:clear >/dev/null 2>&1 || true
php artisan route:clear >/dev/null 2>&1 || true

if [ "${APP_ENV:-production}" = "production" ] && [ -n "${APP_KEY:-}" ]; then
    echo "==> Optimisation de la configuration pour la production"
    php artisan config:cache
    php artisan route:cache || true
    php artisan view:cache || true
fi

# ---------------------------------------------------------------------------
# 4. Migrations (OPTIONNEL)
#    Active uniquement si RUN_MIGRATIONS=true. Desactive par defaut pour
#    eviter toute migration non controlee au demarrage.
# ---------------------------------------------------------------------------
if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
    echo "==> Execution des migrations (RUN_MIGRATIONS=true)"
    php artisan migrate --force
fi

if [ "${RUN_SUPERADMIN_SEED:-true}" = "true" ] && [ -n "${SUPERADMIN_EMAIL:-}" ] && [ -n "${SUPERADMIN_PASSWORD:-}" ]; then
    echo "==> Vérification/création du superadministrateur"
    php artisan db:seed --class=Database\\Seeders\\SuperAdminSeeder --force || true
fi

# ---------------------------------------------------------------------------
# 5. Worker de queue (OPTIONNEL)
#    La queue par defaut du projet est "sync". A activer uniquement si
#    QUEUE_CONNECTION != sync.
# ---------------------------------------------------------------------------
if [ "${RUN_QUEUE:-false}" = "true" ]; then
    echo "==> Demarrage du worker de queue en arriere-plan"
    php artisan queue:work --tries=3 --timeout=90 &
fi

echo "==> Demarrage d'Apache"
exec apache2-foreground