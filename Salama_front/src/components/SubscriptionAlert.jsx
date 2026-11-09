import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, AlertOctagon, Clock, CalendarDays, ArrowRight, X, ShieldAlert } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { useAbonnement } from '../contexts/AbonnementContext.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';

/**
 * Composant d'alerte proactive et persistante pour l'abonnement de l'établissement.
 * - Bannière visible à J-7, J-3, J-1 et pendant la période de grâce après expiration
 * - Décompte dynamique des jours restants
 * - Bouton d'action directe "Renouveler maintenant" vers /mon-abonnement
 * - Rappel par Toast Sonner à la connexion des administrateurs d'établissement
 */
export default function SubscriptionAlert() {
  const navigate = useNavigate();
  const {
    subscriptionExpired,
    gracePeriodDaysLeft,
    subscriptionEndsAt,
    daysLeft,
    isExpiringSoon,
    subscriptionStatus,
    plan,
    alerteExpirationJours = 7,
  } = useAbonnement();

  const { personnel, isAdmin } = usePersonnel();
  const { currentEtablissement } = useEtablissement();

  const [dismissed, setDismissed] = useState(false);

  // Clé unique pour mémoriser l'état masqué par session et par seuil
  const sessionDismissKey = useMemo(() => {
    const etabId = currentEtablissement?.id || 'default';
    if (subscriptionExpired) return `salama_sub_dismiss_${etabId}_expired_${gracePeriodDaysLeft}`;
    if (daysLeft !== null && daysLeft !== undefined) return `salama_sub_dismiss_${etabId}_d${daysLeft}`;
    return null;
  }, [currentEtablissement?.id, subscriptionExpired, gracePeriodDaysLeft, daysLeft]);

  // Vérifier si la bannière a déjà été masquée pour cette session et ce niveau d'urgence
  useEffect(() => {
    if (sessionDismissKey) {
      const isDismissed = sessionStorage.getItem(sessionDismissKey) === 'true';
      setDismissed(isDismissed);
    }
  }, [sessionDismissKey]);

  // ── Rappels Toast aux administrateurs de l'établissement à la connexion ──
  useEffect(() => {
    // Uniquement pour le personnel ayant le rôle administrateur
    const userIsAdmin = Boolean(isAdmin?.() || personnel?.role === 'admin');
    if (!userIsAdmin) return;

    const etabId = currentEtablissement?.id || 'etab';

    // 1. Abonnement expiré en période de grâce
    if (subscriptionExpired && gracePeriodDaysLeft !== null && gracePeriodDaysLeft > 0) {
      const toastKey = `salama_toast_notified_${etabId}_expired_${gracePeriodDaysLeft}`;
      if (!sessionStorage.getItem(toastKey)) {
        toast.error("Abonnement établissement expiré !", {
          description: `Période de grâce en cours : il reste ${gracePeriodDaysLeft} jour${gracePeriodDaysLeft > 1 ? 's' : ''} avant interruption de service.`,
          action: {
            label: 'Renouveler',
            onClick: () => navigate('/mon-abonnement'),
          },
          duration: 12000,
        });
        sessionStorage.setItem(toastKey, 'true');
      }
      return;
    }

    // 2. Alertes proactives avant échéance (J-1, J-3, J-7 ou moins)
    if (!subscriptionExpired && daysLeft !== null && daysLeft !== undefined && daysLeft <= alerteExpirationJours) {
      const toastKey = `salama_toast_notified_${etabId}_d${daysLeft}`;
      if (!sessionStorage.getItem(toastKey)) {
        if (daysLeft <= 1) {
          toast.error("Abonnement : Expiration imminente !", {
            description: daysLeft === 0
              ? "Votre abonnement se termine aujourd'hui. Renouvelez sans attendre pour maintenir vos accès."
              : "Votre abonnement expire demain. Renouvelez dès maintenant pour vos équipes.",
            action: {
              label: 'Renouveler d\'urgence',
              onClick: () => navigate('/mon-abonnement'),
            },
            duration: 10000,
          });
        } else if (daysLeft <= 3) {
          toast.warning(`Abonnement : Plus que ${daysLeft} jours !`, {
            description: `Votre abonnement (${plan || 'Établissement'}) arrive à échéance dans ${daysLeft} jours.`,
            action: {
              label: 'Prolonger',
              onClick: () => navigate('/mon-abonnement'),
            },
            duration: 8000,
          });
        } else {
          toast.info(`Rappel : Échéance d'abonnement dans ${daysLeft} jours`, {
            description: "Anticipez le renouvellement de votre formule pour garantir la continuité des soins.",
            action: {
              label: 'Voir l\'offre',
              onClick: () => navigate('/mon-abonnement'),
            },
            duration: 7000,
          });
        }
        sessionStorage.setItem(toastKey, 'true');
      }
    }
  }, [isAdmin, personnel?.role, subscriptionExpired, gracePeriodDaysLeft, daysLeft, plan, currentEtablissement?.id, navigate]);

  const handleDismiss = () => {
    setDismissed(true);
    if (sessionDismissKey) {
      sessionStorage.setItem(sessionDismissKey, 'true');
    }
  };

  // ── Déterminer si la bannière doit être affichée ──
  const isGraceAlert = subscriptionExpired && gracePeriodDaysLeft !== null && gracePeriodDaysLeft > 0;
  const isProactiveAlert = !subscriptionExpired && daysLeft !== null && daysLeft !== undefined && daysLeft <= alerteExpirationJours;

  if (dismissed || (!isGraceAlert && !isProactiveAlert)) {
    return null;
  }

  // Formatage de la date d'échéance si disponible
  const formattedEndDate = subscriptionEndsAt ? (() => {
    try {
      const d = new Date(subscriptionEndsAt);
      return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return null;
    }
  })() : null;

  // ── Configuration visuelle selon le niveau d'urgence ──
  let visualConfig = {
    containerClass: 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-md',
    badgeClass: 'bg-white/20 text-white border-white/30',
    badgeText: `J-${daysLeft}`,
    icon: <Clock className="h-5 w-5 flex-shrink-0 animate-pulse text-amber-100" />,
    title: `Abonnement : expiration dans ${daysLeft} jour${daysLeft > 1 ? 's' : ''}`,
    message: formattedEndDate
      ? `Votre formule expire le ${formattedEndDate}. Pensez à renouveler dès maintenant.`
      : `Il vous reste ${daysLeft} jour${daysLeft > 1 ? 's' : ''} pour renouveler votre accès sans coupure.`,
    buttonLabel: 'Renouveler maintenant',
    buttonClass: 'bg-white text-orange-700 hover:bg-orange-50 font-semibold shadow-sm',
  };

  if (isGraceAlert) {
    const isGraceLastDay = gracePeriodDaysLeft <= 1;
    visualConfig = {
      containerClass: 'bg-gradient-to-r from-red-700 via-rose-700 to-red-800 text-white shadow-lg border-b border-red-800',
      badgeClass: 'bg-red-900/40 text-red-100 border-red-300/40 font-bold',
      badgeText: isGraceLastDay ? 'GRÂCE - DERNIER JOUR' : `GRÂCE (${gracePeriodDaysLeft}j restants)`,
      icon: <ShieldAlert className="h-5 w-5 flex-shrink-0 text-red-200 animate-bounce" />,
      title: 'Abonnement expiré',
      message: isGraceLastDay
        ? "Dernier jour de grâce ! Vos accès aux modules seront complètement bloqués dès demain."
        : `Votre abonnement a expiré. Période de grâce active : il reste ${gracePeriodDaysLeft} jour(s) pour régulariser.`,
      buttonLabel: 'Régulariser d\'urgence',
      buttonClass: 'bg-white text-red-700 hover:bg-red-50 font-bold shadow-md',
    };
  } else if (daysLeft <= 1) {
    visualConfig = {
      containerClass: 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white shadow-lg border-b border-red-700',
      badgeClass: 'bg-white/25 text-white border-white/40 font-bold animate-pulse',
      badgeText: daysLeft === 0 ? "AUJOURD'HUI" : 'J-1 (DEMAIN)',
      icon: <AlertOctagon className="h-5 w-5 flex-shrink-0 text-red-100 animate-pulse" />,
      title: daysLeft === 0 ? "Votre abonnement expire aujourd'hui !" : "Dernier jour avant expiration !",
      message: "Renouvelez immédiatement votre formule pour éviter toute interruption d'accès pour vos équipes.",
      buttonLabel: 'Renouveler d\'urgence',
      buttonClass: 'bg-white text-red-700 hover:bg-red-50 font-bold shadow-sm',
    };
  } else if (daysLeft <= 3) {
    visualConfig = {
      containerClass: 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-md',
      badgeClass: 'bg-white/20 text-white border-white/30 font-semibold',
      badgeText: `J-${daysLeft}`,
      icon: <AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-100" />,
      title: `Échéance proche : plus que ${daysLeft} jours`,
      message: formattedEndDate
        ? `Votre accès prend fin le ${formattedEndDate}. Anticipez votre renouvellement.`
        : `Votre abonnement se termine dans ${daysLeft} jours.`,
      buttonLabel: 'Renouveler maintenant',
      buttonClass: 'bg-white text-orange-700 hover:bg-orange-50 font-semibold shadow-sm',
    };
  } else {
    // J-7 à J-4 (Alerte préventive)
    visualConfig = {
      containerClass: 'bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-white shadow-sm',
      badgeClass: 'bg-white/20 text-white border-white/30',
      badgeText: `J-${daysLeft}`,
      icon: <CalendarDays className="h-5 w-5 flex-shrink-0 text-amber-100" />,
      title: `Rappel d'échéance (${daysLeft} jours restants)`,
      message: formattedEndDate
        ? `Votre abonnement se termine le ${formattedEndDate}. Prolongez-le en toute sérénité.`
        : `Il vous reste ${daysLeft} jours avant l'échéance de votre abonnement.`,
      buttonLabel: 'Prolonger l\'abonnement',
      buttonClass: 'bg-white text-amber-800 hover:bg-amber-50 font-semibold shadow-sm',
    };
  }

  return (
    <aside
      className={`relative z-30 transition-all duration-200 ${visualConfig.containerClass}`}
      role="alert"
      aria-live="polite"
    >
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Contenu textuel & Icône */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-1 rounded-lg bg-black/10 shrink-0">
            {visualConfig.icon}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm">
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] uppercase tracking-wider border ${visualConfig.badgeClass}`}>
              {visualConfig.badgeText}
            </span>
            <strong className="font-semibold whitespace-nowrap">
              {visualConfig.title}
            </strong>
            <span className="hidden md:inline text-white/90">
              — {visualConfig.message}
            </span>
          </div>
        </div>

        {/* Bouton d'action & Fermeture */}
        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <Link
            to="/mon-abonnement"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm rounded-lg transition-all active:scale-95 ${visualConfig.buttonClass}`}
          >
            <span>{visualConfig.buttonLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            onClick={handleDismiss}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-black/15 transition-colors cursor-pointer"
            title="Masquer pour cette session"
            aria-label="Fermer la bannière"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
