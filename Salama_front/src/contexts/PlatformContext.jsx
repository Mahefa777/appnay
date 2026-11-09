import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import { Wrench, Phone, Mail, MessageCircle, ShieldAlert, ArrowRight, ExternalLink } from 'lucide-react';

const PlatformContext = createContext(null);

export function PlatformProvider({ children }) {
  const [platform, setPlatform] = useState(null);
  const [loading, setLoading] = useState(true);
  const [maintenanceOverride, setMaintenanceOverride] = useState(false);
  const inactivityTimerRef = useRef(null);

  // Charger les paramètres globaux de la plateforme (/api/platform/info)
  const fetchPlatformSettings = useCallback(async () => {
    try {
      const res = await apiService.getPlatformInfo();
      if (res?.success && res.data) {
        setPlatform(res.data);
      }
    } catch (err) {
      console.warn('PlatformContext - Erreur lors de la récupération des paramètres plateforme:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlatformSettings();
  }, [fetchPlatformSettings]);

  // Écouter les événements de rechargement ou d'activation de maintenance
  useEffect(() => {
    const handleReload = () => fetchPlatformSettings();
    const handleMaintenance = (e) => {
      setPlatform(prev => ({
        ...prev,
        mode_maintenance: true,
        message_maintenance: e.detail?.message || prev?.message_maintenance,
      }));
    };

    window.addEventListener('platform:reload', handleReload);
    window.addEventListener('platform:maintenance', handleMaintenance);

    return () => {
      window.removeEventListener('platform:reload', handleReload);
      window.removeEventListener('platform:maintenance', handleMaintenance);
    };
  }, [fetchPlatformSettings]);

  // Synchronisation dynamique du titre du document
  useEffect(() => {
    if (platform?.app_name) {
      document.title = `${platform.app_name}${platform.app_slogan ? ` - ${platform.app_slogan}` : ' - Gestion Médicale'}`;
    }
  }, [platform?.app_name, platform?.app_slogan]);

  // ── Gestion de l'inactivité utilisateur (session_timeout_minutes) ──
  useEffect(() => {
    const timeoutMinutes = Number(platform?.session_timeout_minutes) || 120;
    const timeoutMs = timeoutMinutes * 60 * 1000;

    const resetInactivityTimer = () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }

      // N'activer le timer que si l'utilisateur est connecté et hors de la zone superadmin
      const isAuth = !!localStorage.getItem('personnel_token');
      const isSuperAdminZone = window.location.pathname.startsWith('/tritor52');

      if (isAuth && !isSuperAdminZone) {
        inactivityTimerRef.current = setTimeout(() => {
          localStorage.removeItem('personnel_token');
          localStorage.removeItem('personnel_data');
          toast.error("Session expirée", {
            description: `Votre session s'est fermée après ${timeoutMinutes} minutes d'inactivité.`,
            duration: 8000,
          });
          window.location.href = '/login?reason=inactivity';
        }, timeoutMs);
      }
    };

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach(event => window.addEventListener(event, resetInactivityTimer));
    resetInactivityTimer();

    return () => {
      events.forEach(event => window.removeEventListener(event, resetInactivityTimer));
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [platform?.session_timeout_minutes]);

  // Valeurs dérivées pratiques
    // Résolution robuste de l'URL du logo (gère localhost vs 127.0.0.1 et chemins relatifs)
  const resolveLogoUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('data:')) return url;
    try {
      const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
      const apiOrigin = new URL(apiBase).origin;
      if (url.startsWith('http://') || url.startsWith('https://')) {
        const parsed = new URL(url);
        if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
          return `${apiOrigin}${parsed.pathname}${parsed.search}`;
        }
        return url;
      }
      return `${apiOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
    } catch {
      return url;
    }
  };

  const appName = platform?.app_name || 'Salama';
  const appSlogan = platform?.app_slogan || 'Plateforme de Gestion Médicale Multi-Établissements';
  const appLogoUrl = resolveLogoUrl(platform?.app_logo_url);
  const defaultCurrency = platform?.devise_defaut || 'Ar';
  const isMaintenance = Boolean(platform?.mode_maintenance) && !maintenanceOverride;
  const maintenanceMessage = platform?.message_maintenance || 'La plateforme Salama est actuellement en maintenance pour mise à jour. Nous revenons très vite.';
  const allowRegistration = platform?.allow_etablissement_registration !== false;
  const forceStrongPasswords = Boolean(platform?.force_strong_passwords);
  const maxUploadSizeMb = Number(platform?.max_upload_size_mb) || 10;
  const sessionTimeoutMinutes = Number(platform?.session_timeout_minutes) || 120;
  const maxLoginAttempts = Number(platform?.max_login_attempts) || 5;
  const alerteExpirationJours = Number(platform?.alerte_expiration_jours) || 7;

  // Validation de mot de passe fort côté client
  const validatePassword = (pwd) => {
    if (!forceStrongPasswords) {
      if (!pwd || pwd.length < 6) {
        return { valid: false, error: 'Le mot de passe doit comporter au moins 6 caractères.' };
      }
      return { valid: true };
    }

    if (!pwd || pwd.length < 8) {
      return { valid: false, error: 'Le mot de passe doit comporter au moins 8 caractères.' };
    }
    if (!/[A-Z]/.test(pwd)) {
      return { valid: false, error: 'Le mot de passe doit comporter au moins une lettre majuscule.' };
    }
    if (!/[a-z]/.test(pwd)) {
      return { valid: false, error: 'Le mot de passe doit comporter au moins une lettre minuscule.' };
    }
    if (!/[0-9]/.test(pwd)) {
      return { valid: false, error: 'Le mot de passe doit comporter au moins un chiffre.' };
    }
    if (!/[@$!%*#?&_\-\.]/.test(pwd)) {
      return { valid: false, error: 'Le mot de passe doit comporter au moins un caractère spécial (@, $, !, %, *, #, ?, &, _, -, .).' };
    }
    return { valid: true };
  };

  const isSuperAdminZone = typeof window !== 'undefined' && window.location.pathname.startsWith('/tritor52');

  return (
    <PlatformContext.Provider value={{
      platform,
      loading,
      appName,
      appSlogan,
      appLogoUrl,
      defaultCurrency,
      isMaintenance,
      maintenanceMessage,
      allowRegistration,
      forceStrongPasswords,
      maxUploadSizeMb,
      sessionTimeoutMinutes,
      maxLoginAttempts,
      alerteExpirationJours,
      validatePassword,
      refreshPlatformSettings: fetchPlatformSettings,
      support: {
        email: platform?.email_support || 'support@salama.mg',
        telephone: platform?.telephone_support || '+261 34 00 000 00',
        whatsapp: platform?.whatsapp_number || '+261 34 00 000 00',
        heures: platform?.heures_support || 'Lundi - Vendredi: 08h00 - 17h00',
        adresse: platform?.adresse_siege || 'Antananarivo, Madagascar',
        facebook: platform?.facebook_url || null,
        siteWeb: platform?.site_web || null,
      },
      legal: {
        cguUrl: platform?.cgu_url || null,
        confidentialiteUrl: platform?.confidentialite_url || null,
        mentionsLegales: platform?.mentions_legales || `© ${new Date().getFullYear()} ${appName}. Tous droits réservés.`,
      }
    }}>
      {/* Écran plein écran de maintenance si actif et hors superadmin */}
      {isMaintenance && !isSuperAdminZone ? (
        <PlatformMaintenanceScreen
          appName={appName}
          appLogoUrl={appLogoUrl}
          message={maintenanceMessage}
          support={platform}
        />
      ) : (
        children
      )}
    </PlatformContext.Provider>
  );
}

export const usePlatform = () => {
  const context = useContext(PlatformContext);
  if (!context) {
    return {
      platform: null,
      loading: false,
      appName: 'Salama',
      appSlogan: 'Plateforme de Gestion Médicale Multi-Établissements',
      appLogoUrl: null,
      defaultCurrency: 'Ar',
      isMaintenance: false,
      maintenanceMessage: '',
      allowRegistration: true,
      forceStrongPasswords: false,
      maxUploadSizeMb: 10,
      sessionTimeoutMinutes: 120,
      maxLoginAttempts: 5,
      alerteExpirationJours: 7,
      validatePassword: (pwd) => ({ valid: !pwd || pwd.length >= 6 }),
      refreshPlatformSettings: () => {},
      support: {
        email: 'support@salama.mg',
        telephone: '+261 34 00 000 00',
        whatsapp: '+261 34 00 000 00',
        heures: 'Lundi - Vendredi: 08h00 - 17h00',
        adresse: 'Antananarivo, Madagascar',
        facebook: null,
        siteWeb: null,
      },
      legal: {
        cguUrl: null,
        confidentialiteUrl: null,
        mentionsLegales: '© ' + new Date().getFullYear() + ' Salama. Tous droits réservés.',
      }
    };
  }
  return context;
};

/**
 * Écran d'affichage en cas de mode maintenance activé par le SuperAdmin
 */
function PlatformMaintenanceScreen({ appName, appLogoUrl, message, support }) {
  return (
    <div className="fixed inset-0 z-[99999] bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white flex flex-col items-center justify-center p-6 overflow-auto">
      <div className="max-w-xl w-full flex flex-col items-center text-center">

        {/* Logo / Badge */}
        {appLogoUrl ? (
          <img
            src={appLogoUrl}
            alt={appName}
            className="h-16 w-auto max-w-[200px] object-contain mb-6 drop-shadow-md"
          />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center mb-6">
            <Wrench className="h-10 w-10 text-teal-400 animate-pulse" />
          </div>
        )}

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-4">
          <ShieldAlert className="h-4 w-4" />
          Maintenance en cours
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
          {appName} est en maintenance
        </h1>

        <p className="text-slate-300 text-base leading-relaxed mb-8 max-w-lg">
          {message}
        </p>

        {/* Coordonnées de support */}
        <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 mb-8 backdrop-blur-sm text-left">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Besoin d'aide ? Contactez notre support technique
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-200">
            {support?.telephone_support && (
              <a
                href={`tel:${support.telephone_support.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors"
              >
                <Phone className="h-4 w-4 text-teal-400 shrink-0" />
                <span className="truncate">{support.telephone_support}</span>
              </a>
            )}
            {support?.whatsapp_number && (
              <a
                href={`https://wa.me/${support.whatsapp_number.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="truncate">WhatsApp : {support.whatsapp_number}</span>
              </a>
            )}
            {support?.email_support && (
              <a
                href={`mailto:${support.email_support}`}
                className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors sm:col-span-2"
              >
                <Mail className="h-4 w-4 text-blue-400 shrink-0" />
                <span className="truncate">{support.email_support}</span>
              </a>
            )}
          </div>
        </div>

        {/* Accès discret pour SuperAdmin */}
        <div className="flex items-center justify-between w-full pt-4 border-t border-white/10 text-xs text-slate-400">
          <span>{support?.mentions_legales || `© ${new Date().getFullYear()} ${appName}`}</span>
          <a
            href="/tritor52/login"
            className="text-teal-400 hover:text-teal-300 hover:underline inline-flex items-center gap-1"
          >
            Accès Administration
            <ArrowRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
