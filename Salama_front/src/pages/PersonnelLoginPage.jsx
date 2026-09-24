import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';
import { Eye, EyeOff, Building2, LogOut } from 'lucide-react';

export default function PersonnelLoginPage() {
  const { login } = usePersonnel();
  const { etablissement, forgetEtablissement } = useEtablissement();
  const navigate = useNavigate();
  const [nomComplet, setNomComplet] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const handleAccountDisabled = (e) => {
      setError(e.detail?.message || 'Votre compte a été désactivé');
      toast.error(e.detail?.message || 'Votre compte a été désactivé');
    };
    window.addEventListener('account:disabled', handleAccountDisabled);
    return () => window.removeEventListener('account:disabled', handleAccountDisabled);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const newErrors = {};
    if (!nomComplet.trim()) newErrors.nomComplet = 'Le nom complet est obligatoire';
    if (!password) newErrors.password = 'Le mot de passe est obligatoire';
    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await login(etablissement?.id, nomComplet, password);
      if (res.success) {
        toast.success(`Bienvenue, ${res.personnel.nom_complet} !`);
        navigate('/dashboard');
      } else {
        setError(res.message || 'Identifiants incorrects');
      }
    } catch {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchEtablissement = () => {
    if (window.confirm('Voulez-vous dissocier cet appareil de cet établissement pour en choisir un autre ?')) {
      forgetEtablissement();
      navigate('/etablissement-login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 sm:p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-teal-50 text-teal-600 mb-3 shadow-inner">
            <Building2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {etablissement ? etablissement.nom : 'Centre Médical'}
          </h1>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium mt-2">
            <span className="w-2 h-2 rounded-full bg-teal-500"></span>
            Poste mémorisé pour cet établissement
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-xs font-medium text-red-600 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-slate-700 font-medium">Nom complet ou Email <span className="text-red-500">*</span></Label>
            <Input
              value={nomComplet}
              onChange={e => { setNomComplet(e.target.value); setError(''); if (fieldErrors.nomComplet) setFieldErrors(prev => ({ ...prev, nomComplet: undefined })); }}
              placeholder="ex: Jean RAKOTO ou email@example.com"
              className={"mt-1 " + (fieldErrors.nomComplet ? 'border-red-500 ring-1 ring-red-500' : '')}
              disabled={loading}
              autoFocus
            />
            {fieldErrors.nomComplet && <p className="text-red-500 text-xs mt-1 font-medium">{fieldErrors.nomComplet}</p>}
          </div>
          <div>
            <Label className="text-slate-700 font-medium">Mot de passe <span className="text-red-500">*</span></Label>
            <div className="relative mt-1">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined })); }}
                placeholder="••••••••"
                className={fieldErrors.password ? 'border-red-500 pr-10 ring-1 ring-red-500' : 'pr-10'}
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
            {fieldErrors.password && <p className="text-red-500 text-xs mt-1 font-medium">{fieldErrors.password}</p>}
          </div>

          <Button type="submit" loading={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white h-11 text-sm font-semibold shadow-md shadow-teal-600/20">
            Se connecter
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col items-center gap-3">
          <p className="text-center text-xs text-slate-500">
            Première connexion ?{' '}
            <Link to="/register" className="text-teal-600 hover:underline font-semibold">
              Créer mon compte
            </Link>
          </p>

          <button
            type="button"
            onClick={handleSwitchEtablissement}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 hover:underline transition-colors mt-1"
          >
            <LogOut className="h-3.5 w-3.5" />
            Changer d'établissement sur cet appareil
          </button>
        </div>
      </div>
    </div>
  );
}
