import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useEtablissement } from './EtablissementContext.jsx';
import apiService from '../services/apiService.js';
import api from '../services/api.js';

const AbonnementContext = createContext(null);

// Modules disponibles dans TOUS les plans (jamais bloqués)
const ALWAYS_AVAILABLE_MODULES = [
  'patients', 'consultations', 'appointments', 'staff',
  'statistics', 'billing', 'settings',
  'registre_pf', 'registre_cpn',
];

// Polling d'abonnement périodique (toutes les 60 secondes)
const POLL_INTERVAL_MS = 60 * 1000;

// Clé sessionStorage pour les modules bloqués (remis à zéro à chaque session)
const SESSION_BLOCKED_KEY = 'salama_blocked_modules';

/** Lire les modules bloqués stockés en session */
function readBlockedFromSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_BLOCKED_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

/** Persister les modules bloqués en session */
function saveBlockedToSession(set) {
  try {
    sessionStorage.setItem(SESSION_BLOCKED_KEY, JSON.stringify([...set]));
  } catch {}
}

export function AbonnementProvider({ children }) {
  const { isAuthenticated } = useEtablissement();
  const [modulesAutorises, setModulesAutorises] = useState(ALWAYS_AVAILABLE_MODULES);
  const [plan, setPlan] = useState('Standard');
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [limits, setLimits] = useState({});
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Modules bloqués par une réponse 403 MODULE_NOT_INCLUDED (cachés dans la sidebar)
  const [blockedModules, setBlockedModules] = useState(() => readBlockedFromSession());

  // État de l'abonnement
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);
  const [gracePeriodDaysLeft, setGracePeriodDaysLeft] = useState(null);
  const [subscriptionEndsAt, setSubscriptionEndsAt] = useState(null);
  const [daysLeft, setDaysLeft] = useState(null);
  const [alerteExpirationJours, setAlerteExpirationJours] = useState(7);
  const [isExpiringSoon, setIsExpiringSoon] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);

  const pollTimer = useRef(null);

  const forceLogout = () => {
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    sessionStorage.removeItem(SESSION_BLOCKED_KEY);

    // Si l'utilisateur est déjà sur la page de connexion, NE PAS recharger en boucle !
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/login')) {
      return;
    }

    window.location.href = '/login?reason=subscription_expired';
  };

  /** Masquer immédiatement un module de la sidebar (après 403 MODULE_NOT_INCLUDED) */
  const markModuleBlocked = useCallback((moduleKey) => {
    setBlockedModules(prev => {
      if (prev.has(moduleKey)) return prev;
      const next = new Set(prev);
      next.add(moduleKey);
      saveBlockedToSession(next);
      return next;
    });
  }, []);

  const fetchModules = async () => {
    // Ne pas interroger l'API ni forcer de déconnexion si déjà sur /login ou hors session personnel
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/login')) {
      return;
    }
    if (!localStorage.getItem('personnel_token')) {
      return;
    }
    setLoading(true);
    try {
      // Récupérer les modules autorisés
      const modulesRes = await apiService.getModulesAutorises();

      if (modulesRes?.success) {
        // Vérifier si la déconnexion forcée est requise (au-delà de la période de grâce)
        if (modulesRes.force_logout_after_grace) {
          forceLogout();
          return;
        }

        const freshModules = modulesRes.modules || ALWAYS_AVAILABLE_MODULES;
        setModulesAutorises(freshModules);
        setPlan(modulesRes.plan || 'Standard');
        setSubscriptionExpired(modulesRes.subscription_expired ?? false);
        setGracePeriodDaysLeft(modulesRes.grace_period_days_left ?? null);
        setSubscriptionEndsAt(modulesRes.ends_at ?? null);
        setSubscriptionStatus(modulesRes.subscription_status ?? null);

        // Calcul dynamique des jours restants avant expiration
        let calculatedDays = modulesRes.days_left;
        if ((calculatedDays === undefined || calculatedDays === null) && modulesRes.ends_at) {
          const expiryDate = new Date(modulesRes.ends_at);
          const now = new Date();
          const diffMs = expiryDate.getTime() - now.getTime();
          calculatedDays = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        }
        setDaysLeft(calculatedDays ?? null);
        const alertThreshold = Number(modulesRes.alerte_expiration_jours) || 7;
        setAlerteExpirationJours(alertThreshold);
        setIsExpiringSoon(!modulesRes.subscription_expired && calculatedDays !== null && calculatedDays <= alertThreshold);

        // Nettoyer les modules bloqués qui sont maintenant autorisés par le backend
        setBlockedModules(prev => {
          const next = new Set([...prev].filter(m => !freshModules.includes(m)));
          saveBlockedToSession(next);
          return next;
        });

        // Récupérer les données d'abonnement avec les limites seulement si le backend répond
        try {
          const subscriptionRes = await api.get('/subscription/current');
          if (subscriptionRes?.data?.success && subscriptionRes?.data?.data) {
            const subData = subscriptionRes.data.data;
            setSubscription(subData);
            setLimits(subData.usage_summary || {});
          }
        } catch (subError) {
          console.warn('AbonnementContext - Données d\'abonnement indisponibles:', subError?.message || subError);
        }
      } else {
        // Fallback propre : modules de base disponibles
        setModulesAutorises(ALWAYS_AVAILABLE_MODULES);
      }
    } catch (error) {
      console.warn('AbonnementContext - Serveur API injoignable:', error?.message || error);
      // Fallback : seulement les modules toujours disponibles (jamais TOUT)
      setModulesAutorises(ALWAYS_AVAILABLE_MODULES);
    } finally {
      setLoading(false);
    }
  };

  // Chargement initial + rechargement sur trigger
  useEffect(() => {
    if (!isAuthenticated) return;
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/login')) return;
    if (!localStorage.getItem('personnel_token')) return;
    fetchModules();
  }, [isAuthenticated, reloadTrigger]);

  // Polling périodique pour détecter l'expiration de l'abonnement
  useEffect(() => {
    if (!isAuthenticated) return;
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/login')) return;
    if (!localStorage.getItem('personnel_token')) return;

    pollTimer.current = setInterval(() => {
      fetchModules();
    }, POLL_INTERVAL_MS);

    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, [isAuthenticated]);

  // Écouter l'événement de rechargement des modules (après modification par super admin ou upgrade)
  useEffect(() => {
    const handleReload = () => {
      sessionStorage.removeItem(SESSION_BLOCKED_KEY);
      setBlockedModules(new Set());
      setReloadTrigger(prev => prev + 1);
    };
    window.addEventListener('abonnement:reload', handleReload);
    return () => window.removeEventListener('abonnement:reload', handleReload);
  }, []);

  // Écouter les événements module:blocked émis par les intercepteurs axios
  useEffect(() => {
    const handleModuleBlocked = (e) => {
      if (e.detail?.moduleKey) {
        markModuleBlocked(e.detail.moduleKey);
      }
    };
    window.addEventListener('module:blocked', handleModuleBlocked);
    return () => window.removeEventListener('module:blocked', handleModuleBlocked);
  }, [markModuleBlocked]);

  // Nettoyer la session à la déconnexion
  useEffect(() => {
    if (!isAuthenticated) {
      sessionStorage.removeItem(SESSION_BLOCKED_KEY);
      setBlockedModules(new Set());
    }
  }, [isAuthenticated]);

  const isModuleAutorise = (module) =>
    modulesAutorises.includes(module) && !blockedModules.has(module);

  const checkLimit = (limitType) => {
    const limitData = limits[`${limitType}_count`];
    if (!limitData) return { reached: false, current: 0, limit: null };
    return {
      reached: limitData.limit !== null && limitData.current >= limitData.limit,
      current: limitData.current,
      limit: limitData.limit,
      percentage: limitData.limit ? (limitData.current / limitData.limit) * 100 : 0
    };
  };

  const reloadModules = () => {
    sessionStorage.removeItem(SESSION_BLOCKED_KEY);
    setBlockedModules(new Set());
    setReloadTrigger(prev => prev + 1);
  };

  return (
    <AbonnementContext.Provider value={{
      modulesAutorises,
      plan,
      loading,
      isModuleAutorise,
      subscription,
      limits,
      checkLimit,
      reloadModules,
      markModuleBlocked,
      // Nouvelles valeurs pour la gestion de l'expiration
      subscriptionExpired,
      gracePeriodDaysLeft,
      subscriptionEndsAt,
      daysLeft,
      isExpiringSoon,
      subscriptionStatus,
      alerteExpirationJours,
      // Dérivés de l'état d'expiration (cohérence avec useSubscriptionGuard)
      isReadOnly: subscriptionExpired && gracePeriodDaysLeft > 0,
      isFullyBlocked: subscriptionExpired && (gracePeriodDaysLeft === 0 || gracePeriodDaysLeft === null),
    }}>
      {children}
    </AbonnementContext.Provider>
  );
}

export const useAbonnement = () => useContext(AbonnementContext);

