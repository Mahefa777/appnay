import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useAbonnement } from '../contexts/AbonnementContext.jsx';
import { usePlatform } from '../contexts/PlatformContext.jsx';
import { useSubscriptionGuard } from '../hooks/useSubscriptionGuard.js';
import { Phone, Mail, MessageCircle, ShieldAlert, CalendarX, LogOut } from 'lucide-react';

/**
 * Overlay de verrouillage total lorsque l'abonnement est expiré
 * Bloque l'application et guide l'établissement vers le support ou l'administrateur
 */
export default function SubscriptionExpiredOverlay() {
  const { logout } = usePersonnel();
  const { subscriptionEndsAt, plan } = useAbonnement();
  const { isFullyBlocked } = useSubscriptionGuard();
  const { support } = usePlatform();

  if (!isFullyBlocked) return null;

  // Récupérer le nom de l'établissement depuis la session
  let etabNom = null;
  try {
    const etabData = localStorage.getItem('etablissement_data');
    if (etabData) {
      const parsed = JSON.parse(etabData);
      etabNom = parsed.nom || null;
    }
  } catch {
    etabNom = null;
  }

  // Formater la date d'expiration
  const formattedDate = subscriptionEndsAt
    ? new Date(subscriptionEndsAt).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  const handleLogout = () => {
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    localStorage.removeItem('etablissement_token');
    localStorage.removeItem('etablissement_data');
    window.location.href = '/login?reason=subscription_expired';
  };

  const whatsappClean = (support?.whatsapp || '').replace(/[^0-9]/g, '');

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 sm:p-8 text-center animate-in fade-in zoom-in-95 duration-200">
        
        {/* Badge Icône */}
        <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="h-8 w-8" />
        </div>

        {/* Titre */}
        <h1 className="text-2xl font-bold text-slate-900 mb-1">
          Abonnement Expiré
        </h1>
        <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-4">
          Accès à la plateforme suspendu
        </p>

        {/* Détails Établissement & Date */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-left space-y-2 mb-6">
          {etabNom && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Établissement :</span>
              <span className="font-semibold text-slate-900">{etabNom}</span>
            </div>
          )}
          {plan && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Plan d'abonnement :</span>
              <span className="font-medium text-slate-700">{plan}</span>
            </div>
          )}
          {formattedDate && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Date d'échéance :</span>
              <span className="font-semibold text-red-600 flex items-center gap-1">
                <CalendarX className="w-3.5 h-3.5" />
                {formattedDate}
              </span>
            </div>
          )}
          <div className="pt-2 border-t border-slate-200 text-slate-600 text-[11px] leading-relaxed">
            L'abonnement de votre établissement est arrivé à son terme. Toutes les fonctionnalités de gestion, consultations et saisies de dossiers sont verrouillées.
          </div>
        </div>

        {/* Actions Support */}
        <div className="space-y-2.5 mb-6 text-left">
          <p className="text-xs font-semibold text-slate-700">
            Pour réactiver votre abonnement :
          </p>

          {/* Téléphone */}
          {support?.telephone && (
            <a
              href={`tel:${support.telephone}`}
              className="flex items-center justify-center gap-2 w-full h-11 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Phone className="h-4 w-4" />
              <span>Appeler le support : {support.telephone}</span>
            </a>
          )}

          {/* WhatsApp */}
          {support?.whatsapp && (
            <a
              href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent("Bonjour, l'abonnement de notre établissement " + (etabNom || '') + " est expiré. Nous souhaitons le renouveler.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Contacter sur WhatsApp ({support.whatsapp})</span>
            </a>
          )}

          {/* Email */}
          {support?.email && (
            <a
              href={`mailto:${support.email}?subject=${encodeURIComponent("Renouvellement d'abonnement - " + (etabNom || ''))}`}
              className="flex items-center justify-center gap-2 w-full h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
            >
              <Mail className="h-4 w-4 text-slate-500" />
              <span>Envoyer un email : {support.email}</span>
            </a>
          )}
        </div>

        {/* Déconnexion */}
        <div className="pt-4 border-t border-slate-100 flex justify-center">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-red-600 font-medium transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Se déconnecter de cette session</span>
          </button>
        </div>

      </div>
    </div>
  );
}
