<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SuperadminSetting extends Model
{
    use SoftDeletes;
    use HasFactory;

    protected $table = 'superadmin_settings';

    protected $fillable = [
        // Identité & Branding
        'app_name',
        'app_slogan',
        'app_logo_url',
        'email_support',
        'telephone_support',
        'whatsapp_number',
        'heures_support',
        'adresse_siege',
        'site_web',
        'facebook_url',
        'devise_defaut',

        // Système & Établissements
        'mode_maintenance',
        'message_maintenance',
        'allow_etablissement_registration',
        'duree_essai_jours',
        'max_upload_size_mb',
        'session_timeout_minutes',

        // Sécurité
        'force_strong_passwords',
        'max_login_attempts',

        // Notifications & Alertes
        'notification_email_admin',
        'alerte_expiration_jours',
        'notifier_nouvelle_inscription',
        'notifier_demande_upgrade',

        // Légal
        'cgu_url',
        'confidentialite_url',
        'mentions_legales',
    ];

    protected $casts = [
        'mode_maintenance' => 'boolean',
        'allow_etablissement_registration' => 'boolean',
        'force_strong_passwords' => 'boolean',
        'notifier_nouvelle_inscription' => 'boolean',
        'notifier_demande_upgrade' => 'boolean',
        'duree_essai_jours' => 'integer',
        'max_upload_size_mb' => 'integer',
        'session_timeout_minutes' => 'integer',
        'max_login_attempts' => 'integer',
        'alerte_expiration_jours' => 'integer',
    ];

    /**
     * Récupère l'unique enregistrement de configuration globale ou le crée avec les valeurs par défaut
     */
    public static function getSettings(): self
    {
        $settings = static::first();

        if (!$settings) {
            $settings = static::create([
                'app_name'                         => 'Salama',
                'app_slogan'                       => 'Plateforme de Gestion Médicale Multi-Établissements',
                'app_logo_url'                     => null,
                'email_support'                    => 'support@salama.mg',
                'telephone_support'                => '+261 34 00 000 00',
                'whatsapp_number'                  => '+261 34 00 000 00',
                'heures_support'                   => 'Lundi - Vendredi: 08h00 - 17h00',
                'adresse_siege'                    => 'Antananarivo, Madagascar',
                'site_web'                         => null,
                'facebook_url'                     => null,
                'devise_defaut'                    => 'Ar',
                'mode_maintenance'                 => false,
                'message_maintenance'              => 'La plateforme Salama est actuellement en maintenance pour mise à jour. Nous revenons très vite.',
                'allow_etablissement_registration' => true,
                'duree_essai_jours'                => 14,
                'max_upload_size_mb'               => 10,
                'session_timeout_minutes'          => 120,
                'force_strong_passwords'           => false,
                'max_login_attempts'               => 5,
                'notification_email_admin'         => 'admin@salama.mg',
                'alerte_expiration_jours'          => 7,
                'notifier_nouvelle_inscription'    => true,
                'notifier_demande_upgrade'         => true,
                'cgu_url'                          => null,
                'confidentialite_url'              => null,
                'mentions_legales'                 => '© ' . date('Y') . ' Salama SaaS. Tous droits réservés.',
            ]);
        }

        return $settings;
    }

    /**
     * Règles de validation pour la mise à jour des paramètres
     */
    public static function validationRules(): array
    {
        return [
            'app_name'                         => 'required|string|max:255',
            'app_slogan'                       => 'nullable|string|max:255',
            'app_logo_url'                     => 'nullable|string|max:500',
            'email_support'                    => 'nullable|email|max:255',
            'telephone_support'                => 'nullable|string|max:50',
            'whatsapp_number'                  => 'nullable|string|max:50',
            'heures_support'                   => 'nullable|string|max:255',
            'adresse_siege'                    => 'nullable|string|max:255',
            'site_web'                         => 'nullable|url|max:255',
            'facebook_url'                     => 'nullable|url|max:500',
            'devise_defaut'                    => 'required|string|max:10',
            'mode_maintenance'                 => 'boolean',
            'message_maintenance'              => 'nullable|string|max:1000',
            'allow_etablissement_registration' => 'boolean',
            'duree_essai_jours'                => 'integer|min:1|max:365',
            'max_upload_size_mb'               => 'integer|min:1|max:100',
            'session_timeout_minutes'          => 'integer|min:15|max:1440',
            'force_strong_passwords'           => 'boolean',
            'max_login_attempts'               => 'integer|min:1|max:20',
            'notification_email_admin'         => 'nullable|email|max:255',
            'alerte_expiration_jours'          => 'integer|min:1|max:60',
            'notifier_nouvelle_inscription'    => 'boolean',
            'notifier_demande_upgrade'         => 'boolean',
            'cgu_url'                          => 'nullable|url|max:500',
            'confidentialite_url'              => 'nullable|url|max:500',
            'mentions_legales'                 => 'nullable|string|max:2000',
        ];
    }
}
