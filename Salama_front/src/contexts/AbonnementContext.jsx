import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useEtablissement } from './EtablissementContext.jsx';
import apiService from '../services/apiService.js';
import api from '../services/api.js';

const AbonnementContext = createContext(null);

// Modules disponibles dans TOUS les plans (jamais bloqués)
const ALWAYS_AVAILABLE_MODULES = [
  'patients', 'consultations', 'appointments', 'staff',
  'statistics', 'billing', 'settings', 'pharmacy',
  'registre_pf', 'registre_cpn',
];

// Polling d'abonnement en temps réel (toutes les 5 secondes)
const POLL_INTERVAL_MS = 5 * 1000;

export function AbonnementProvider({ children }) {
  const { isAuthenticated } = useEtablissement();
  const [modulesAutorises, setModulesAutorises] = useState(ALWAYS_AVAILABLE_MODULES);
  const [plan, setPlan] = useState('Standard');
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [limits, setLimits] = useState({});
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // État de l'abonnement
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);
  const [gracePeriodDaysLeft, setGracePeriodDaysLeft] = useState(null);
  const [subscriptionEndsAt, setSubscriptionEndsAt] = useState(null);

  const pollTimer = useRef(null);

  const forceLogout = () => {
    // Nettoyer tous les tokens et rediriger vers la page de login
    localStorage.removeItem('etablissement_token');
    localStorage.removeItem('etablissement_data');
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    window.location.href = '/login?reason=subscription_expired';
  };

  const fetchModules = async () => {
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

        setModulesAutorises(modulesRes.modules || ALWAYS_AVAILABLE_MODULES);
        setPlan(modulesRes.plan || 'Standard');
        setSubscriptionExpired(modulesRes.subscription_expired ?? false);
        setGracePeriodDaysLeft(modulesRes.grace_period_days_left ?? null);
        setSubscriptionEndsAt(modulesRes.ends_at ?? null);
      }

      // Récupérer les données d'abonnement avec les limites
      try {
        const subscriptionRes = await api.get('/subscription/current');
        if (subscriptionRes?.data?.success && subscriptionRes?.data?.data) {
          const subData = subscriptionRes.data.data;
          setSubscription(subData);
          setLimits(subData.usage_summary || {});
        }
      } catch (subError) {
        console.warn('AbonnementContext - Impossible de charger les données d\'abonnement:', subError);
      }
    } catch (error) {
      console.error('AbonnementContext - Erreur lors du chargement:', error);
      // Fallback : seulement les modules toujours disponibles (jamais TOUT)
      setModulesAutorises(ALWAYS_AVAILABLE_MODULES);
    } finally {
      setLoading(false);
    }
  };

  // Chargement initial + rechargement sur trigger
  useEffect(() => {
    if (!isAuthenticated) return;
    fetchModules();
  }, [isAuthenticated, reloadTrigger]);

  // Polling toutes les 5 minutes pour détecter l'expiration de l'abonnement
  useEffect(() => {
    if (!isAuthenticated) return;

    pollTimer.current = setInterval(() => {
      fetchModules();
    }, POLL_INTERVAL_MS);

    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, [isAuthenticated]);

  // Écouter l'événement de rechargement des modules (après modification par super admin)
  useEffect(() => {
    const handleReload = () => setReloadTrigger(prev => prev + 1);
    window.addEventListener('abonnement:reload', handleReload);
    return () => window.removeEventListener('abonnement:reload', handleReload);
  }, []);

  const isModuleAutorise = (module) => modulesAutorises.includes(module);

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

  const reloadModules = () => setReloadTrigger(prev => prev + 1);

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
      // Nouvelles valeurs pour la gestion de l'expiration
      subscriptionExpired,
      gracePeriodDaysLeft,
      subscriptionEndsAt,
    }}>
      {children}
    </AbonnementContext.Provider>
  );
}

export const useAbonnement = () => useContext(AbonnementContext);

