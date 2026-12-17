import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';
import { Eye, EyeOff, Building2, Lock, ArrowLeft } from 'lucide-react';

export default function EtablissementLoginPage() {
  const { login } = useEtablissement();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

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
        
        {/* Navigation retour */}
        <div className="mb-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour à la connexion générale
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-teal-50 text-teal-600 mb-3 shadow-inner">
            <Building2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Espace Établissement</h1>
          <p className="text-slate-500 text-sm mt-1">Connexion de l'établissement</p>
        </div>

        {/* Formulaire Identifiants Établissement */}
        <form onSubmit={handleCredentialsSubmit} className="space-y-4">
          <div>
            <Label className="text-slate-700 font-medium text-xs">Email établissement <span className="text-red-500">*</span></Label>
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
              autoFocus
            />
            {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
          </div>

          <div>
            <Label className="text-slate-700 font-medium text-xs">Mot de passe <span className="text-red-500">*</span></Label>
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
            <Lock className="h-4 w-4 mr-2" />
            Accéder à l'établissement
          </Button>
        </form>

        {/* Footer info */}
        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <p className="text-xs text-slate-500">
            Pour créer un nouvel établissement, contactez votre administrateur.
          </p>
        </div>
      </div>
    </div>
  );
}
