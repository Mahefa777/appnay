import { useEffect } from 'react';
import { useAbonnement } from '../contexts/AbonnementContext';
import { useLimitAlert } from '../contexts/LimitAlertContext';
import { toast } from 'sonner';

/**
 * Composant qui vérifie périodiquement les limites d'abonnement
 * et affiche des alertes quand elles sont atteintes
 */
const LimitChecker = () => {
  const { checkLimit, reloadModules, limits } = useAbonnement();
  const { showLimitAlert } = useLimitAlert();

  const LIMITS_CONFIG = {
    patients: {
      name: 'Patients',
      icon: 'patients',
      message: 'Vous avez atteint la limite de patients de votre abonnement.'
    },
    staff: {
      name: 'Personnel',
      icon: 'staff',
      message: 'Vous avez atteint la limite de personnel de votre abonnement.'
    },
    storage: {
      name: 'Stockage',
      icon: 'storage',
      message: 'Vous avez atteint la limite de stockage de votre abonnement.'
    }
  };

  useEffect(() => {
    console.log('LimitChecker - Données de limites:', limits);
    
    // Vérifier les limites au montage
    checkAllLimits();

    // Vérifier les limites toutes les 30 secondes
    const interval = setInterval(checkAllLimits, 30000);

    // Écouter l'événement de rechargement manuel
    const handleReload = () => {
      reloadModules();
      setTimeout(checkAllLimits, 500);
    };

    window.addEventListener('abonnement:check-limits', handleReload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('abonnement:check-limits', handleReload);
    };
  }, [limits]);

  const checkAllLimits = () => {
    console.log('LimitChecker - Vérification des limites...');
    
    Object.keys(LIMITS_CONFIG).forEach(limitType => {
      const limit = checkLimit(limitType);
      console.log(`LimitChecker - ${limitType}:`, limit);
      
      if (limit.reached && !sessionStorage.getItem(`limit_alert_${limitType}`)) {
        console.log(`LimitChecker - Limite ${limitType} atteinte! Affichage de l'alerte.`);
        
        // Marquer comme alerté pour éviter les doublons dans cette session
        sessionStorage.setItem(`limit_alert_${limitType}`, 'true');
        
        // Afficher l'alerte
        showLimitAlert({
          limit_type: limitType,
          limit_name: LIMITS_CONFIG[limitType].name,
          current_usage: limit.current,
          limit: limit.limit,
          message: LIMITS_CONFIG[limitType].message
        });

        // Afficher aussi un toast
        toast.warning(
          `Limite ${LIMITS_CONFIG[limitType].name} atteinte (${limit.current}/${limit.limit})`,
          { duration: 5000 }
        );
      }
    });
  };

  // Fonction utilitaire pour vérifier une limite spécifique avant une action
  // À appeler avant de créer un patient, du personnel, etc.
  const canPerformAction = (limitType) => {
    const limit = checkLimit(limitType);
    
    if (limit.reached) {
      showLimitAlert({
        limit_type: limitType,
        limit_name: LIMITS_CONFIG[limitType].name,
        current_usage: limit.current,
        limit: limit.limit,
        message: LIMITS_CONFIG[limitType].message
      });
      return false;
    }
    
    return true;
  };

  // Exposer la fonction globalement pour utilisation dans d'autres composants
  useEffect(() => {
    window.checkSubscriptionLimit = canPerformAction;
    // Fonction de test pour vérifier manuellement les limites
    window.testLimitAlerts = () => {
      console.log('Test manuel des limites...');
      checkAllLimits();
    };
    return () => {
      delete window.checkSubscriptionLimit;
      delete window.testLimitAlerts;
    };
  }, [checkLimit]);

  return null;
};

export default LimitChecker;
