import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { usePlatform } from '../contexts/PlatformContext.jsx';
import { toast } from 'sonner';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ShieldCheck, HeartPulse, Phone, MessageCircle, ShieldAlert, CalendarX } from 'lucide-react';

export default function LoginPage() {
  const { appName, appSlogan, appLogoUrl, support, legal } = usePlatform();
  const { login } = usePersonnel();
  const navigate = useNavigate();

  const [identifiant, setIdentifiant] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [logoFailed, setLogoFailed] = useState(false);
  const [subscriptionExpiredInfo, setSubscriptionExpiredInfo] = useState(null);

  useEffect(() => {
    const handleAccountDisabled = (e) => {
      setError(e.detail?.message || 'Votre compte a été désactivé');
      toast.error(e.detail?.message || 'Votre compte a été désactivé');
    };
    window.addEventListener('account:disabled', handleAccountDisabled);

    const params = new URLSearchParams(window.location.search);
    const reason = params.get('reason');
    if (reason === 'subscription_expired') {
      setSubscriptionExpiredInfo({
        message: "L'abonnement de votre établissement a expiré. L'accès à la plateforme est suspendu.",
        support: support,
      });
    } else if (reason === 'inactivity') {
      setError("Votre session s'est fermée suite à une période d'inactivité.");
    }

    return () => window.removeEventListener('account:disabled', handleAccountDisabled);
  }, [support]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubscriptionExpiredInfo(null);
    const newErrors = {};
    if (!identifiant.trim()) newErrors.identifiant = "L'email ou identifiant est obligatoire";
    if (!password) newErrors.password = 'Le mot de passe est obligatoire';
    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await login(identifiant.trim(), password);
      if (res.success) {
        toast.success('Connexion réussie');
        navigate('/dashboard', { replace: true });
      } else if (res.code === 'SUBSCRIPTION_EXPIRED' || res.subscription_expired) {
        setSubscriptionExpiredInfo({
          etablissement: res.etablissement,
          ends_at: res.ends_at,
          message: res.message,
          support: res.support || support,
        });
      } else {
        setError(res.message || 'Identifiants incorrects. Vérifiez votre email et mot de passe.');
      }
    } catch {
      setError('Erreur de connexion au serveur. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  };

  const currentSupport = subscriptionExpiredInfo?.support || support;
  const whatsappClean = (currentSupport?.whatsapp || '').replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex items-center justify-center p-4 sm:p-6 lg:p-8 antialiased">
      <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row">
        
        {/* Section Gauche : Informations Salama */}
        <div className="w-full md:w-1/2 bg-slate-900 text-slate-200 p-6 sm:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800">
          <div>
            {/* Logo et Nom */}
            <div className="flex items-center gap-3 mb-6">
              {appLogoUrl && !logoFailed ? (
                <div className="p-2 bg-white rounded-xl shadow-xs">
                  <img
                    src={appLogoUrl}
                    alt={appName || 'Logo'}
                    className="h-9 w-auto max-w-[120px] object-contain"
                    onError={() => setLogoFailed(true)}
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
                  <HeartPulse className="w-5 h-5 stroke-[2.2]" />
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white leading-tight">
                  {appName || 'Salama'}
                </h1>
                <p className="text-xs text-slate-400">
                  {appSlogan || 'Gestion de centre médical'}
                </p>
              </div>
            </div>

            {/* Modules & Informations fonctionnelles */}
            <div className="space-y-3 mb-6">
              <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-800 text-xs">
                <p className="font-semibold text-slate-200 mb-1">Dossiers patients & Consultations</p>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Suivi clinique, antécédents médicaux, prescriptions et constantes vitales.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-800 text-xs">
                <p className="font-semibold text-slate-200 mb-1">Caisse & Facturation</p>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Facturation centralisée, paiements, reçus et suivi des mouvements financiers.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-800 text-xs">
                <p className="font-semibold text-slate-200 mb-1">Pharmacie & Laboratoire</p>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Gestion des stocks de médicaments, ordonnances et registres d'analyses.
                </p>
              </div>
            </div>

            {/* Assistance et support direct */}
            {(currentSupport?.telephone || currentSupport?.whatsapp || currentSupport?.email) && (
              <div className="pt-4 border-t border-slate-800 text-xs">
                <p className="text-slate-400 font-medium mb-2 text-[11px] uppercase tracking-wider">
                  Assistance technique
                </p>
                <div className="space-y-1.5 text-slate-300 text-xs">
                  {currentSupport.telephone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span>{currentSupport.telephone}</span>
                    </div>
                  )}
                  {currentSupport.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span>{currentSupport.email}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Pied de section gauche : Mentions légales & copyright */}
          <div className="mt-8 pt-4 border-t border-slate-800 text-[11px] text-slate-400 space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {legal?.cguUrl && (
                <a 
                  href={legal.cguUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-slate-200 transition-colors"
                >
                  Conditions générales
                </a>
              )}
              {legal?.confidentialiteUrl && (
                <a 
                  href={legal.confidentialiteUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-slate-200 transition-colors"
                >
                  Confidentialité
                </a>
              )}
            </div>
            <p className="text-slate-500">
              {legal?.mentionsLegales || `© ${new Date().getFullYear()} ${appName || 'Salama'}. Tous droits réservés.`}
            </p>
          </div>
        </div>

        {/* Section Droite : Champs de connexion (centrés) */}
        <div className="w-full md:w-1/2 p-6 sm:p-10 flex flex-col justify-center items-center bg-white">
          <div className="w-full max-w-sm my-auto">
            {subscriptionExpiredInfo ? (
              /* Blocage Expiration d'Abonnement */
              <div className="animate-in fade-in duration-200">
                <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mb-4 mx-auto">
                  <ShieldAlert className="w-6 h-6" />
                </div>

                <div className="text-center mb-4">
                  <h2 className="text-xl font-bold text-slate-900 mb-1">
                    Abonnement expiré
                  </h2>
                  <p className="text-xs font-semibold text-red-600 uppercase tracking-wider">
                    Accès à la plateforme suspendu
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2 mb-5">
                  {subscriptionExpiredInfo.etablissement?.nom && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Établissement :</span>
                      <span className="font-semibold text-slate-900">{subscriptionExpiredInfo.etablissement.nom}</span>
                    </div>
                  )}
                  {subscriptionExpiredInfo.ends_at && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Échu depuis le :</span>
                      <span className="font-semibold text-red-600 flex items-center gap-1">
                        <CalendarX className="w-3.5 h-3.5" />
                        {new Date(subscriptionExpiredInfo.ends_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                  )}
                  <p className="pt-2 border-t border-slate-200 text-slate-600 text-[11px] leading-relaxed">
                    L'abonnement de cet établissement est arrivé à son terme. Toutes les fonctionnalités de l'application sont verrouillées. Veuillez contacter le support pour régulariser ou activer votre abonnement.
                  </p>
                </div>

                <div className="space-y-2 mb-4">
                  {currentSupport?.telephone && (
                    <a
                      href={`tel:${currentSupport.telephone}`}
                      className="w-full flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors shadow-sm"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Appeler : {currentSupport.telephone}</span>
                    </a>
                  )}

                  {currentSupport?.whatsapp && (
                    <a
                      href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent("Bonjour, l'abonnement de notre établissement " + (subscriptionExpiredInfo.etablissement?.nom || '') + " est expiré. Nous souhaitons le renouveler.")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp : {currentSupport.whatsapp}</span>
                    </a>
                  )}

                  {currentSupport?.email && (
                    <a
                      href={`mailto:${currentSupport.email}?subject=${encodeURIComponent("Renouvellement abonnement - " + (subscriptionExpiredInfo.etablissement?.nom || ''))}`}
                      className="w-full flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors border border-slate-200"
                    >
                      <Mail className="w-4 h-4 text-slate-500" />
                      <span>Email : {currentSupport.email}</span>
                    </a>
                  )}
                </div>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSubscriptionExpiredInfo(null);
                      setError('');
                    }}
                    className="text-xs text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    ← Retour au formulaire de connexion
                  </button>
                </div>
              </div>
            ) : (
              /* Formulaire de connexion standard */
              <div>
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">Connexion</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Accédez à votre espace professionnel.
                  </p>
                </div>

                {error && (
                  <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3 text-xs text-red-700 leading-relaxed font-medium">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Champ Email / Identifiant */}
                  <div>
                    <label 
                      htmlFor="identifiant" 
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Identifiant ou adresse email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="h-4 w-4" />
                      </div>
                      <input
                        id="identifiant"
                        type="text"
                        value={identifiant}
                        onChange={(e) => {
                          setIdentifiant(e.target.value);
                          setFieldErrors((prev) => ({ ...prev, identifiant: undefined }));
                        }}
                        placeholder="nom@centre-medical.com"
                        autoComplete="username"
                        autoFocus
                        className={`w-full pl-10 pr-3.5 py-2.5 bg-white border rounded-lg text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600/15 focus:border-teal-600 ${
                          fieldErrors.identifiant 
                            ? 'border-red-400 bg-red-50/20 focus:ring-red-400/20 focus:border-red-500' 
                            : 'border-slate-300 hover:border-slate-400'
                        }`}
                      />
                    </div>
                    {fieldErrors.identifiant && (
                      <p className="text-red-600 text-xs mt-1.5 font-medium">{fieldErrors.identifiant}</p>
                    )}
                  </div>

                  {/* Champ Mot de passe */}
                  <div>
                    <label 
                      htmlFor="password" 
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Mot de passe
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setFieldErrors((prev) => ({ ...prev, password: undefined }));
                        }}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        className={`w-full pl-10 pr-10 py-2.5 bg-white border rounded-lg text-sm text-slate-900 placeholder-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600/15 focus:border-teal-600 ${
                          fieldErrors.password 
                            ? 'border-red-400 bg-red-50/20 focus:ring-red-400/20 focus:border-red-500' 
                            : 'border-slate-300 hover:border-slate-400'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                        aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="text-red-600 text-xs mt-1.5 font-medium">{fieldErrors.password}</p>
                    )}
                  </div>

                  {/* Bouton de soumission */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-2 inline-flex items-center justify-center h-10 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white font-medium text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-teal-700/30 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Connexion en cours...</span>
                      </div>
                    ) : (
                      'Se connecter'
                    )}
                  </button>
                </form>

                {/* Note de sécurité */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                    Espace sécurisé
                  </span>
                  {currentSupport?.email && (
                    <a 
                      href={`mailto:${currentSupport.email}`} 
                      className="text-slate-500 hover:text-teal-700 transition-colors"
                    >
                      Aide de connexion
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
