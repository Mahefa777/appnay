import { useAbonnement } from '../contexts/AbonnementContext.jsx';

/**
 * Hook utilitaire pour protéger les actions d'écriture selon l'état de l'abonnement.
 *
 * Règles métier :
 * - Période de grâce (gracePeriodDaysLeft > 0) → lecture seule (isReadOnly = true)
 * - Au-delà de la grâce (expired + grace = 0/null) → blocage total (isFullyBlocked = true)
 * - Abonnement actif → tout est permis
 *
 * @returns {{
 *   isReadOnly: boolean,
 *   isFullyBlocked: boolean,
 *   canWrite: boolean,
 *   subscriptionExpired: boolean,
 *   gracePeriodDaysLeft: number|null,
 *   daysLeft: number|null,
 * }}
 */
export function useSubscriptionGuard() {
  const { subscriptionExpired, gracePeriodDaysLeft, daysLeft } = useAbonnement();

  // Blocage total : abonnement expiré ET période de grâce écoulée
  const isFullyBlocked =
    subscriptionExpired &&
    (gracePeriodDaysLeft === 0 || gracePeriodDaysLeft === null);

  // Lecture seule : abonnement expiré mais encore dans la période de grâce
  const isReadOnly = subscriptionExpired && gracePeriodDaysLeft > 0;

  // Peut écrire : ni lecture seule, ni blocage total
  const canWrite = !isReadOnly && !isFullyBlocked;

  return {
    isReadOnly,
    isFullyBlocked,
    canWrite,
    subscriptionExpired,
    gracePeriodDaysLeft,
    daysLeft,
  };
}
