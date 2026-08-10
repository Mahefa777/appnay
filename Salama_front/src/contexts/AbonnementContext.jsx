import { createContext, useContext, useState, useEffect } from 'react';
import { useEtablissement } from './EtablissementContext.jsx';
import apiService from '../services/apiService.js';
import api from '../services/api.js';

const AbonnementContext = createContext(null);

// Tous les modules disponibles (correspond aux modules du backend)
const TOUS_LES_MODULES = [
  // CORE modules
  'patients', 'consultations', 'appointments', 'staff',
  'statistics', 'billing', 'settings',
  // MEDICAL modules
  'registre_pf', 'registre_cpn', 'laboratory', 'treatments', 'equipment', 'financial_dashboard',
  // PREMIUM modules
  'waiting_queue', 'pharmacy', 'medical_documents', 'multi_location',
];

export function AbonnementProvider({ children }) {
  const { isAuthenticated } = useEtablissement();
  const [modulesAutorises, setModulesAutorises] = useState(TOUS_LES_MODULES); // tout par défaut
  const [plan, setPlan] = useState('Standard');
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [limits, setLimits] = useState({});
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const fetchModules = async () => {
    setLoading(true);
    try {
      // Récupérer les modules autorisés
      const modulesRes = await apiService.getModulesAutorises();
      if (modulesRes?.success) {
        setModulesAutorises(modulesRes.modules || TOUS_LES_MODULES);
        setPlan(modulesRes.plan || 'Standard');
      }
      
      // Récupérer les données d'abonnement avec les limites
      try {
        const subscriptionRes = await api.get('/subscription/current');
        console.log('AbonnementContext - Réponse API abonnement:', JSON.stringify(subscriptionRes.data, null, 2));
        
        if (subscriptionRes?.data?.success && subscriptionRes?.data?.data) {
          const subData = subscriptionRes.data.data;
          setSubscription(subData);
          
          // Extraire les limites d'utilisation
          const usageSummary = subData.usage_summary || {};
          setLimits(usageSummary);
          console.log('AbonnementContext - Limites chargées depuis abonnement:', usageSummary);
        } else {
          console.warn('AbonnementContext - Structure de réponse API inattendue:', subscriptionRes.data);
        }
      } catch (subError) {
        console.warn('AbonnementContext - Impossible de charger les données d\'abonnement:', subError);
      }
    } catch (error) {
      console.error('AbonnementContext - Erreur lors du chargement:', error);
      setModulesAutorises(TOUS_LES_MODULES); // fallback : tout autoriser
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchModules();
  }, [isAuthenticated, reloadTrigger]);

  // Écouter l'événement de rechargement des modules (après modification par super admin)
  useEffect(() => {
    const handleReload = () => {
      setReloadTrigger(prev => prev + 1);
    };
    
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

  const reloadModules = () => {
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
      reloadModules
    }}>
      {children}
    </AbonnementContext.Provider>
  );
}

export const useAbonnement = () => useContext(AbonnementContext);
