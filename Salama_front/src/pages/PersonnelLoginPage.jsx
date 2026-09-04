import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

export default function PersonnelLoginPage() {
  const { login } = usePersonnel();
  const { etablissement } = useEtablissement();
  const navigate = useNavigate();
  const [nomComplet, setNomComplet] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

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
      const res = await login(etablissement.id, nomComplet, password);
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Logo" className="h-12 w-auto mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-gray-900">
            {etablissement ? etablissement.nom : 'Chargement...'}
          </h1>
          <p className="text-gray-500 mt-1">Connexion personnel</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <p className="text-red-600 text-sm text-center">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Nom complet ou Email <span className="text-red-500">*</span></Label>
            <Input
              value={nomComplet}
              onChange={e => { setNomComplet(e.target.value); setError(''); if (fieldErrors.nomComplet) setFieldErrors(prev => ({ ...prev, nomComplet: undefined })); }}
              placeholder="ex: Jean RAKOTO ou email@example.com"
              className={"mt-1" + (fieldErrors.nomComplet ? ' border-red-500' : '')}
              disabled={loading}
            />
            {fieldErrors.nomComplet && <p className="text-red-500 text-sm mt-1">{fieldErrors.nomComplet}</p>}
          </div>
          <div>
            <Label>Mot de passe <span className="text-red-500">*</span></Label>
            <div className="relative mt-1">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined })); }}
                placeholder="••••••••"
                className={fieldErrors.password ? 'border-red-500 pr-10' : 'pr-10'}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                disabled={loading}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && <p className="text-red-500 text-sm mt-1">{fieldErrors.password}</p>}
          </div>
          <Button type="submit" loading={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white">
            Se connecter
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Première connexion ?{' '}
          <Link to="/register" className="text-teal-600 hover:underline font-medium">
            Créer mon compte
          </Link>
        </p>
      </div>
    </div>
  );
}
