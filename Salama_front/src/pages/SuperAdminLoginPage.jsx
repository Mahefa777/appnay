import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { usePlatform } from '../contexts/PlatformContext.jsx';
import authService from '../services/authService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function SuperAdminLoginPage() {
  const { login, logout, isAuthenticated, user } = useAuth();
  const { appName, appSlogan, appLogoUrl } = usePlatform();
  const navigate = useNavigate();

  useEffect(() => {
    const token = authService.getToken();
    if (isAuthenticated && token && (user?.role === 'superadmin' || user?.role === 'admin')) {
      navigate('/tritor52', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [logoFailed, setLogoFailed] = useState(false);

  const handleLogin = async (e) => {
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
      const result = await login({ email, password });

      if (result.success) {
        const authenticatedUser = authService.getUser();

        if (authenticatedUser?.role === 'superadmin' || authenticatedUser?.role === 'admin') {
          toast.success('Connexion réussie');
          navigate('/tritor52', { replace: true });
        } else {
          toast.error('Accès refusé : rôle non autorisé');
          await logout();
        }
      } else {
        toast.error(result.message || 'Identifiants incorrects');
      }
    } catch {
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 sm:p-8 w-full max-w-md">

        <div className="mb-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour à la connexion générale
          </Link>
        </div>

        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-teal-50 text-teal-600 mb-3 shadow-inner">
            {appLogoUrl && !logoFailed ? (
              <img
                src={appLogoUrl}
                alt={appName || 'Logo Salama'}
                className="h-8 w-8 object-contain"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <ShieldCheck className="h-8 w-8" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {appName || 'Salama'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {appSlogan || 'Administration de la plateforme'}
          </p>
          <p className="mt-2 inline-flex px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 text-[11px] font-semibold uppercase tracking-wider">
            Super Admin
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label className="text-slate-700 font-medium text-xs">
              Email administrateur <span className="text-red-500">*</span>
            </Label>
            <Input
              type="email"
              value={email}
              onChange={e => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
              }}
              placeholder="superadmin@example.com"
              className={`mt-1 ${fieldErrors.email ? 'border-red-500 ring-1 ring-red-500' : ''}`}
              disabled={loading}
              autoFocus
            />
            {fieldErrors.email && (
              <p className="text-red-500 text-xs mt-1 font-medium">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <Label className="text-slate-700 font-medium text-xs">
              Mot de passe <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
                }}
                placeholder="••••••••"
                className={fieldErrors.password ? 'border-red-500 pr-10 ring-1 ring-red-500' : 'pr-10'}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                disabled={loading}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-red-500 text-xs mt-1 font-medium">{fieldErrors.password}</p>
            )}
          </div>

          <Button
            type="submit"
            loading={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white h-11 text-sm font-semibold shadow-md shadow-teal-600/20"
          >
            <ShieldCheck className="h-4 w-4 mr-2" />
            Se connecter
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <p className="text-xs text-slate-500">
            Accès réservé aux administrateurs autorisés de la plateforme.
          </p>
        </div>
      </div>
    </div>
  );
}
