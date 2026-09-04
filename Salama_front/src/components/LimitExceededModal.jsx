import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, 
  Users, 
  UserCog, 
  HardDrive, 
  Sparkles, 
  ArrowRight, 
  X,
  ShieldAlert
} from 'lucide-react';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';

/**
 * Modale d'alerte de limite d'abonnement affichée au premier plan (z-[9999]).
 * Instructions claires et précises sans superflu.
 * Le bouton de redirection vers l'abonnement n'apparaît que pour les rôles autorisés (admin, gérant, responsable, etc.).
 */
const LimitExceededModal = ({ 
  isOpen, 
  onClose, 
  limitType,
  limitName,
  currentUsage,
  limit,
  message,
  onUpgrade
}) => {
  const navigate = useNavigate();
  const { personnel } = usePersonnel();

  // Déterminer si le personnel connecté a le droit d'accéder au module abonnement
  const userPoste = (personnel?.poste || '').toLowerCase().trim();
  const canManageSubscription = !personnel || ['admin', 'gerant', 'responsable', 'directeur'].includes(userPoste);

  // Verrouiller le défilement quand la modale est active et fermer avec Échap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoToSubscription = () => {
    if (onUpgrade) {
      onUpgrade();
    } else {
      navigate('/mon-abonnement');
      onClose();
    }
  };

  // Nom d'affichage normalisé
  const getDisplayName = () => {
    if (limitName) return limitName;
    switch (limitType) {
      case 'patients':
        return 'patients';
      case 'staff':
        return 'membres du personnel';
      case 'storage':
        return 'espace de stockage';
      default:
        return 'quota';
    }
  };

  // Icône selon le type de limite
  const renderLimitIcon = () => {
    switch (limitType) {
      case 'patients':
        return <Users className="h-7 w-7 text-amber-600" />;
      case 'staff':
        return <UserCog className="h-7 w-7 text-amber-600" />;
      case 'storage':
        return <HardDrive className="h-7 w-7 text-amber-600" />;
      default:
        return <ShieldAlert className="h-7 w-7 text-amber-600" />;
    }
  };

  const displayName = getDisplayName();
  const usageNum = Number(currentUsage) || (limit ? Number(limit) : 0);
  const limitNum = Number(limit) || usageNum;
  const percentage = limitNum > 0 ? Math.min(Math.round((usageNum / limitNum) * 100), 100) : 100;

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="limit-modal-title"
    >
      <div 
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bouton fermeture */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Fermer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-7">
          {/* Header icône */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center shrink-0 shadow-xs">
              {renderLimitIcon()}
            </div>
            <div>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 uppercase tracking-wide">
                Abonnement
              </span>
              <h3 id="limit-modal-title" className="text-lg font-bold text-slate-900 leading-tight">
                Limite atteinte
              </h3>
            </div>
          </div>

          {/* Jauge d'utilisation */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 mb-4">
            <div className="flex justify-between items-center text-xs text-slate-600 mb-1.5">
              <span className="font-medium capitalize">{displayName}</span>
              <span className="font-bold text-slate-900 font-mono">
                {usageNum} / {limitNum} ({percentage}%)
              </span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-amber-500 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {/* Message clair et sans superflu */}
          <div className="text-sm text-slate-600 leading-relaxed mb-6">
            {canManageSubscription ? (
              <p>
                Vous avez atteint le quota maximal de <strong className="text-slate-800">{displayName}</strong> autorisé par votre formule. Mettez à niveau votre abonnement pour continuer à en ajouter.
              </p>
            ) : (
              <p>
                Le quota maximal de <strong className="text-slate-800">{displayName}</strong> a été atteint. Veuillez contacter un administrateur ou responsable de votre établissement pour mettre à niveau l'abonnement.
              </p>
            )}
          </div>

          {/* Actions conditionnelles selon le rôle */}
          <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5">
            {canManageSubscription ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-medium text-sm transition-colors text-center"
                >
                  Fermer
                </button>
                <button
                  type="button"
                  onClick={handleGoToSubscription}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm shadow-md shadow-teal-600/20 transition-all text-center"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Mon abonnement</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm transition-colors shadow-sm text-center"
              >
                J'ai compris
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LimitExceededModal;

