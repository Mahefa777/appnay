import { useEffect, useRef, useState } from 'react';
import apiService from '../services/apiService';

export const useTokenPolling = (isAuthenticated, interval = 30000) => {
  const pollingRef = useRef(null);
  const [shouldStop, setShouldStop] = useState(false);
  const isPollingActive = useRef(false);

  useEffect(() => {
    // Ne jamais exécuter de polling établissement sur l'espace SuperAdmin
    const isSuperAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/tritor52');
    if (isSuperAdmin) {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
        isPollingActive.current = false;
      }
      return;
    }

    // Vérifier si une déconnexion forcée est déjà en cours
    const isForcedLogoutInProgress = localStorage.getItem('forced_logout_in_progress');
    if (isForcedLogoutInProgress) {
      return;
    }

    if (!isAuthenticated || shouldStop) {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
        isPollingActive.current = false;
      }
      return;
    }

    // Empêcher les polling multiples
    if (isPollingActive.current) {
      return;
    }
    isPollingActive.current = true;

    const verifyToken = async () => {
      // Si on est passé sur SuperAdmin entre-temps, arrêter le polling
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/tritor52')) {
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
          isPollingActive.current = false;
        }
        return;
      }

      // Si le polling a été arrêté ou si une déconnexion forcée est en cours, ne pas continuer
      if (shouldStop || !isPollingActive.current || localStorage.getItem('forced_logout_in_progress')) {
        return;
      }

      try {
        const token = localStorage.getItem('etablissement_token');
        if (!token) {
          setShouldStop(true);
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
            isPollingActive.current = false;
          }
          return;
        }

        const result = await apiService.verifyEtablissementToken(token);
        
        // Si la réponse contient FORCED_LOGOUT, arrêter le polling immédiatement
        if (result?.code === 'FORCED_LOGOUT') {
          localStorage.setItem('forced_logout_in_progress', 'true');
          setShouldStop(true);
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
            isPollingActive.current = false;
          }
          return;
        }
      } catch (error) {
        // Si erreur 401 ou 403, arrêter le polling immédiatement
        // L'erreur sera gérée par l'intercepteur qui déclenchera la modale
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.setItem('forced_logout_in_progress', 'true');
          setShouldStop(true);
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
            isPollingActive.current = false;
          }
        }
      }
    };

    // Vérifier immédiatement
    verifyToken();

    // Configurer le polling
    pollingRef.current = setInterval(() => {
      if (!shouldStop && isPollingActive.current && !localStorage.getItem('forced_logout_in_progress')) {
        verifyToken();
      }
    }, interval);

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
        isPollingActive.current = false;
      }
    };
  }, [isAuthenticated, interval, shouldStop]);

  return null;
};
