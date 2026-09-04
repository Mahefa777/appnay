import { useState } from 'react';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';
import { Eye, EyeOff, KeyRound, Lock, Building2, ShieldCheck, Laptop } from 'lucide-react';

export default function EtablissementLoginPage() {
  const { login, loginWithCode } = useEtablissement();
  const [authMode, setAuthMode] = useState('code'); // 'code' | 'credentials'

  // Formulaire Code
  const [invitationCode, setInvitationCode] = useState('');
  
  // Formulaire Identifiants
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // Soumission via Code d'invitation
  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = invitationCode.trim().toUpperCase();
    if (!cleanCode) {
      setFieldErrors({ code: "Veuillez saisir le code d'invitation" });
      return;
    }
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await loginWithCode(cleanCode);
      if (res.success) {
        toast.success(`Poste connecté avec succès à ${res.etablissement?.nom || "l'établissement"} !`);
        localStorage.setItem('from_etablissement_login', 'true');
        localStorage.removeItem('personnel_token');
        localStorage.removeItem('personnel_data');
        window.location.href = '/login';
      } else {
        toast.error(res.message || "Code d'invitation invalide");
      }
    } catch {
      toast.error('Erreur lors de la connexion via code');
    } finally {
      setLoading(false);
    }
  };

  // Soumission via Identifiants
  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!email.trim()) newErrors.email = "L'email est obligatoire";
    if (!password) newErrors.password = 'Le mot de passe est obligatoire';
    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        toast.success(`Bienvenue, ${res.etablissement.nom} !`);
        localStorage.setItem('from_etablissement_login', 'true');
        localStorage.removeItem('personnel_token');
        localStorage.removeItem('personnel_data');
        window.location.href = '/login';
      } else {
        toast.error(res.message || 'Identifiants incorrects');
      }
    } catch {
      toast.error('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 sm:p-8 w-full max-w-md">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-teal-50 text-teal-600 mb-3 shadow-inner">
            <Building2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Centre Médical Salama</h1>
          <p className="text-slate-500 text-sm mt-1">Connexion de l'établissement sur ce poste</p>
        </div>

        {/* Sélecteur de mode (Tabs) */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl mb-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => { setAuthMode('code'); setFieldErrors({}); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${
              authMode === 'code'
                ? 'bg-white text-teal-700 font-semibold shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <KeyRound className="h-4 w-4" />
            Code d'invitation
          </button>
          <button
            type="button"
            onClick={() => { setAuthMode('credentials'); setFieldErrors({}); }}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${
              authMode === 'credentials'
                ? 'bg-white text-teal-700 font-semibold shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lock className="h-4 w-4" />
            Compte Admin
          </button>
        </div>

        {/* Mode 1: Code d'invitation (Nouveaux PC / Personnel) */}
        {authMode === 'code' && (
          <form onSubmit={handleCodeSubmit} className="space-y-4">
            <div className="bg-teal-50/70 border border-teal-100 rounded-xl p-3.5 text-xs text-teal-900 flex items-start gap-2.5">
              <Laptop className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-semibold">Nouveau PC ou poste de travail :</span> Entrez le code généré par l'administrateur de votre établissement pour lier cet appareil.
              </div>
            </div>

            <div>
              <Label htmlFor="invitationCode" className="text-slate-700 font-medium">
                Code d'invitation <span className="text-red-500">*</span>
              </Label>
              <div className="relative mt-1">
                <Input
                  id="invitationCode"
                  type="text"
                  value={invitationCode}
                  onChange={(e) => {
                    setInvitationCode(e.target.value.toUpperCase());
                    if (fieldErrors.code) setFieldErrors(prev => ({ ...prev, code: undefined }));
                  }}
                  placeholder="ex: SAL-7K92-P4TX"
                  className={`text-center tracking-widest font-mono text-base uppercase font-semibold h-12 ${
                    fieldErrors.code ? 'border-red-500 ring-1 ring-red-500' : 'focus:border-teal-500'
                  }`}
                  disabled={loading}
                  autoFocus
                />
              </div>
              {fieldErrors.code && (
                <p className="text-red-500 text-xs mt-1.5 font-medium">{fieldErrors.code}</p>
              )}
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white h-11 text-sm font-semibold shadow-md shadow-teal-600/20"
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Lier cet ordinateur
            </Button>
          </form>
        )}

        {/* Mode 2: Identifiants Établissement (Email & Mot de passe) */}
        {authMode === 'credentials' && (
          <form onSubmit={handleCredentialsSubmit} className="space-y-4">
            <div>
              <Label className="text-slate-700 font-medium">Email établissement <span className="text-red-500">*</span></Label>
              <Input
                type="email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
                }}
                placeholder="centre@medical.mg"
                className={`mt-1 ${fieldErrors.email ? 'border-red-500' : ''}`}
                disabled={loading}
              />
              {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <Label className="text-slate-700 font-medium">Mot de passe <span className="text-red-500">*</span></Label>
              <div className="relative mt-1">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
                  }}
                  placeholder="••••••••"
                  className={fieldErrors.password ? 'border-red-500 pr-10' : 'pr-10'}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>}
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white h-11 text-sm font-semibold shadow-md shadow-teal-600/20"
            >
              Accéder au système
            </Button>
          </form>
        )}

        {/* Footer info */}
        <p className="text-xs text-center text-slate-400 mt-6 border-t border-slate-100 pt-4">
          Le code d'invitation est généré par l'administrateur dans l'espace <strong>Gestion du personnel</strong>.
        </p>
      </div>
    </div>
  );
}
