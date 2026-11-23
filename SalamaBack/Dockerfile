# syntax=docker/dockerfile:1
#
# Image de production pour le backend Laravel "SalamaBack".
# Base : PHP 8.3 + Apache (mod_php) — compatible Render.
# Version de PHP requise par composer.json : ^8.3

FROM php:8.3-apache AS base

# ---------------------------------------------------------------------------
# Dependances systeme et extensions PHP requises par le projet
#   - pdo_mysql : connexion MySQL distante (config/database.php)
#   - mbstring, bcmath, intl, exif, opcache : usages Laravel courants
#   - libonig-dev : requis par mbstring (regex Oniguruma)
#   - libicu-dev : requis par intl
#   - libzip-dev : requis par zip
#   - libpng/jpeg/freetype : requis par gd
# ---------------------------------------------------------------------------
RUN apt-get update && apt-get install -y --no-install-recommends \
        libicu-dev \
        libzip-dev \
        libonig-dev \
        libpng-dev \
        libjpeg62-turbo-dev \
        libfreetype6-dev \
        unzip \
        git \
    && docker-php-ext-configure intl \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" \
        pdo_mysql \
        mbstring \
        bcmath \
        intl \
        exif \
        gd \
        zip \
        opcache \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# ---------------------------------------------------------------------------
# Configuration PHP production (OPcache + erreurs non affichees)
# ---------------------------------------------------------------------------
RUN { \
        echo 'opcache.enable=1'; \
        echo 'opcache.enable_cli=0'; \
        echo 'opcache.validate_timestamps=0'; \
        echo 'opcache.max_accelerated_files=20000'; \
        echo 'opcache.memory_consumption=192'; \
        echo 'memory_limit=256M'; \
        echo 'upload_max_filesize=50M'; \
        echo 'post_max_size=50M'; \
        echo 'expose_php=Off'; \
        echo 'display_errors=Off'; \
        echo 'log_errors=On'; \
    } > /usr/local/etc/php/conf.d/production.ini

# ---------------------------------------------------------------------------
# Apache : DocumentRoot -> /public, mod_rewrite, vhost personnalise
# ---------------------------------------------------------------------------
RUN a2enmod rewrite headers expires

COPY docker/000-default.conf /etc/apache2/sites-available/000-default.conf
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
# Neutralise d'eventuels CRLF (fichiers edites sous Windows) et rend executable
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh \
    && chmod +x /usr/local/bin/entrypoint.sh

# ---------------------------------------------------------------------------
# Composer
# ---------------------------------------------------------------------------
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# ---------------------------------------------------------------------------
# Code applicatif + installation des dependances (sans dev)
# ---------------------------------------------------------------------------
COPY . .

RUN composer install \
        --no-dev \
        --no-interaction \
        --prefer-dist \
        --optimize-autoloader \
        --no-scripts \
    && php artisan package:discover --ansi || true

# Permissions des dossiers d'ecriture (le demarrage re-applique au boot)
RUN mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R ug+rwX storage bootstrap/cache

# Aucun secret n'est bake dans l'image : APP_KEY, JWT_SECRET, DB_* sont
# fournis a l'execution via les variables d'environnement de Render.

# Port par defaut (Render surcharge via la variable PORT a l'execution).
EXPOSE 8080

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]