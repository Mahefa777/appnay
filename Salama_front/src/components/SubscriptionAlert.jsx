import { Link } from 'react-router-dom';
import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';
import { useAbonnement } from '../contexts/AbonnementContext.jsx';

/**
 * Bannière persistante affichée quand l'abonnement est expiré mais en période de grâce.
 * Disparaît si l'abonnement redevient actif.
 */
export default function SubscriptionAlert() {
  const { subscriptionExpired, gracePeriodDaysLeft } = useAbonnement();
  const [dismissed, setDismissed] = useState(false);

  // N'afficher que si l'abonnement est expiré ET qu'il reste des jours de grâce
  if (!subscriptionExpired || !gracePeriodDaysLeft || gracePeriodDaysLeft <= 0) return null;
  if (dismissed) return null;

  const isUrgent = gracePeriodDaysLeft <= 1;

  return (
    <div
      className={`
        flex items-center justify-between gap-3 px-4 py-3 text-sm font-medium
        ${isUrgent
          ? 'bg-red-600 text-white'
          : 'bg-amber-500 text-white'
        }
      `}
      role="alert"
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 flex-shrink-0" />
        <span>
          {isUrgent ? (
            <>
              ⚠️ Votre abonnement a expiré.{' '}
              <strong>Dernier jour de grâce</strong> — l'accès sera coupé demain.
            </>
          ) : (
            <>
              Votre abonnement a expiré.{' '}
              <strong>Il vous reste {gracePeriodDaysLeft} jour{gracePeriodDaysLeft > 1 ? 's' : ''}</strong>{' '}
              pour vous réabonner avant la coupure d'accès.
            </>
          )}
        </span>
        <Link
          to="/mon-abonnement"
          className="underline underline-offset-2 hover:no-underline ml-1 whitespace-nowrap"
        >
          Voir mon abonnement →
        </Link>
      </div>

      <button
        onClick={() => setDismissed(true)}
        className="flex-shrink-0 opacity-80 hover:opacity-100 transition-opacity"
        aria-label="Fermer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

