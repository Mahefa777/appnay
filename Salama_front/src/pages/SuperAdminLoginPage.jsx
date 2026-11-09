import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import authService from '../services/authService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function SuperAdminLoginPage() {
  const { login, logout, isAuthenticated, user } = useAuth();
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    const newErrors = {};
    if (!email.trim()) newErrors.email = "L'email est obligatoire";
    if (!password)     newErrors.password = 'Le mot de passe est obligatoire';
    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      // AuthContext.login() appelle authService.login()
      // qui stocke automatiquement le token sous 'jwt_token'
      const result = await login({ email, password });

      if (result.success) {
        const user = authService.getUser();

        // Vérifier que l'utilisateur a le rôle superadmin ou admin
        if (user?.role === 'superadmin' || user?.role === 'admin') {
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
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 sm:p-8">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 sm:p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-blue-50 text-blue-600 mb-3 shadow-inner">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Accès Super Admin</h1>
          <p className="text-sm text-slate-500 mt-1">Espace d'administration</p>
        </div>

        {fieldErrors._form && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-xs font-medium text-red-600 text-center">
            {fieldErrors._form}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-slate-700 font-medium block">
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              type="email"
              value={email}
              onChange={e => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors(prev => ({ ...prev, email: undefined }));
                }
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
            <Label className="text-slate-700 font-medium block">
              Mot de passe <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors(prev => ({ ...prev, password: undefined }));
                  }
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
            className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 text-sm font-semibold shadow-md shadow-blue-600/20"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </Button>
        </form>
      </div>
    </div>
  );
}
