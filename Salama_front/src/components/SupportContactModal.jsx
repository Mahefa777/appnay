import React, { useState, useEffect } from 'react';
import { 
  Phone, 
  Mail, 
  MessageCircle, 
  Facebook, 
  Clock, 
  MapPin, 
  Globe, 
  Headphones, 
  X, 
  Copy, 
  Check, 
  ExternalLink,
  LifeBuoy
} from 'lucide-react';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

/**
 * Modale de contact du support technique / superadmin.
 * Affiche les informations officielles configurées dans les paramètres globaux de la plateforme.
 */
export default function SupportContactModal({ isOpen, onClose }) {
  const [supportInfo, setSupportInfo] = useState({
    app_name: 'Salama',
    email_support: 'support@salama.mg',
    telephone_support: '+261 34 00 000 00',
    whatsapp_number: '',
    facebook_url: '',
    heures_support: 'Lundi - Vendredi: 08h00 - 17h00',
    adresse_siege: 'Antananarivo, Madagascar',
    site_web: '',
  });
  const [loading, setLoading] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const loadInfo = async () => {
      setLoading(true);
      try {
        const res = await apiService.getPlatformInfo();
        if (res?.success && res?.data && isMounted) {
          setSupportInfo(prev => ({
            ...prev,
            ...res.data,
          }));
        }
      } catch (err) {
        console.warn('Impossible de charger les infos support:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadInfo();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      isMounted = false;
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success(`${fieldName} copié !`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Nettoyer les numéros pour liens tel: et wa.me
  const cleanPhone = (phone) => (phone || '').replace(/[^0-9+]/g, '');
  const cleanWhatsApp = (wa) => {
    let cleaned = (wa || '').replace(/[^0-9]/g, '');
    return cleaned;
  };

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
    >
      <div 
        className="relative w-full max-w-lg max-h-[90vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête avec couleur unie solide (sans aucun dégradé) */}
        <div className="bg-teal-700 px-5 sm:px-6 py-4 sm:py-5 text-white relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/20 shadow-xs">
              <Headphones className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="pr-6">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold bg-white/15 text-white uppercase tracking-wider mb-0.5">
                Assistance & Service Client
              </span>
              <h3 id="support-modal-title" className="text-lg sm:text-xl font-bold text-white leading-tight">
                Contacter le support {supportInfo.app_name}
              </h3>
            </div>
          </div>
          <p className="text-xs text-white/90 mt-2 sm:mt-2.5 leading-relaxed">
            Notre équipe est disponible pour vous accompagner dans l'utilisation de la plateforme, la gestion de votre abonnement ou toute assistance technique.
          </p>
        </div>

        {/* Corps de la modale avec défilement interne sécurisé */}
        <div className="p-4 sm:p-6 space-y-3.5 flex-1 overflow-y-auto min-h-0">
          {/* Ligne Téléphone */}
          {supportInfo.telephone_support && (
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-teal-100/70 text-teal-700 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-medium text-slate-500">Téléphone d'assistance</p>
                  <p className="text-sm font-semibold text-slate-900 font-mono truncate">{supportInfo.telephone_support}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <button
                  type="button"
                  onClick={() => handleCopy(supportInfo.telephone_support, 'Téléphone')}
                  className="p-2 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-slate-100 transition-colors"
                  title="Copier le numéro"
                >
                  {copiedField === 'Téléphone' ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                </button>
                <a
                  href={`tel:${cleanPhone(supportInfo.telephone_support)}`}
                  className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium transition-colors inline-flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Appeler</span>
                </a>
              </div>
            </div>
          )}

          {/* Ligne WhatsApp */}
          {(supportInfo.whatsapp_number || supportInfo.telephone_support) && (
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-emerald-200/70 bg-emerald-50/30 hover:bg-emerald-50/60 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-medium text-emerald-700">WhatsApp Support direct</p>
                  <p className="text-sm font-semibold text-slate-900 font-mono truncate">
                    {supportInfo.whatsapp_number || supportInfo.telephone_support}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <a
                  href={`https://wa.me/${cleanWhatsApp(supportInfo.whatsapp_number || supportInfo.telephone_support)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Discuter</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* Ligne Email */}
          {supportInfo.email_support && (
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-blue-100/70 text-blue-700 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-medium text-slate-500">Email support</p>
                  <p className="text-sm font-semibold text-slate-900 truncate">{supportInfo.email_support}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <button
                  type="button"
                  onClick={() => handleCopy(supportInfo.email_support, 'Email')}
                  className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                  title="Copier l'email"
                >
                  {copiedField === 'Email' ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                </button>
                <a
                  href={`mailto:${supportInfo.email_support}`}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors inline-flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Écrire</span>
                </a>
              </div>
            </div>
          )}

          {/* Ligne Page Facebook */}
          {supportInfo.facebook_url && (
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-indigo-200/70 bg-indigo-50/30 hover:bg-indigo-50/60 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <Facebook className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-medium text-indigo-700">Page Facebook officielle</p>
                  <p className="text-sm font-semibold text-slate-900 truncate">Salama Médical Cloud</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <a
                  href={supportInfo.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors inline-flex items-center gap-1"
                >
                  <Facebook className="w-3.5 h-3.5" />
                  <span>Consulter</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* Horaires d'ouverture */}
          {supportInfo.heures_support && (
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
              <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-slate-500">Horaires de disponibilité</p>
                <p className="text-xs font-semibold text-slate-800 mt-0.5">{supportInfo.heures_support}</p>
              </div>
            </div>
          )}

          {/* Adresse Siège / Localisation */}
          {supportInfo.adresse_siege && (
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
              <MapPin className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-slate-500">Siège social / Éditeur</p>
                <p className="text-xs font-semibold text-slate-800 mt-0.5">{supportInfo.adresse_siege}</p>
              </div>
            </div>
          )}
        </div>

        {/* Pied de page */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
            <LifeBuoy className="w-4 h-4 text-teal-600" />
            Support technique dédié
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium text-xs transition-colors shadow-2xs cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
