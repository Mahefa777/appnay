import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

const POSTES = [
  // { value: 'admin', label: 'Administrateur' },
  // { value: 'gerant', label: 'Gérant' },
  // { value: 'responsable', label: 'Responsable' },
  { value: 'medecin', label: 'Médecin' },
  { value: 'docteur', label: 'Docteur' },
  { value: 'infirmiere', label: 'Infirmière / Infirmier' },
  { value: 'pharmacien', label: 'Pharmacien' },
];

export default function PersonnelRegisterPage() {
  const { etablissement } = useEtablissement();
  const { login } = usePersonnel();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nom: '', prenom: '', poste: '', password: '', password_confirmation: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError('');
    if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const newErrors = {};
    if (!form.prenom.trim()) newErrors.prenom = 'Le prénom est obligatoire';
    if (!form.nom.trim()) newErrors.nom = 'Le nom est obligatoire';
    if (!form.poste) newErrors.poste = 'Le poste est obligatoire';
    if (!form.password) newErrors.password = 'Le mot de passe est obligatoire';
    if (!form.password_confirmation) newErrors.password_confirmation = 'La confirmation du mot de passe est obligatoire';
    if (form.password !== form.password_confirmation) newErrors.password_confirmation = 'Les mots de passe ne correspondent pas';
    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }
    setFieldErrors({});

    setLoading(true);
    try {
      const res = await apiService.registerPersonnel({
        etablissement_id: etablissement.id,
        nom: form.nom,
        prenom: form.prenom,
        poste: form.poste,
        password: form.password,
        password_confirmation: form.password_confirmation,
      });

      if (res.success) {
        const loginRes = await login(etablissement.id, `${form.prenom} ${form.nom}`, form.password);
        if (loginRes.success) {
          toast.success('Inscription réussie !');
          navigate('/dashboard');
        } else {
          toast.success('Inscription réussie ! Connectez-vous.');
          navigate('/login');
        }
      } else {
        setError(res.message || 'Erreur lors de l\'inscription');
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
            {etablissement?.nom || 'Centre Médical'}
          </h1>
          <p className="text-gray-500 mt-1">Inscription personnel</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <p className="text-red-600 text-sm text-center">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Prénom <span className="text-red-500">*</span></Label>
              <Input placeholder="Jean" className={"mt-1" + (fieldErrors.prenom ? ' border-red-500' : '')}
                value={form.prenom} onChange={e => handleChange('prenom', e.target.value)}
                disabled={loading} />
              {fieldErrors.prenom && <p className="text-red-500 text-sm mt-1">{fieldErrors.prenom}</p>}
            </div>
            <div>
              <Label>Nom <span className="text-red-500">*</span></Label>
              <Input placeholder="RAKOTO" className={"mt-1" + (fieldErrors.nom ? ' border-red-500' : '')}
                value={form.nom} onChange={e => handleChange('nom', e.target.value)}
                disabled={loading} />
              {fieldErrors.nom && <p className="text-red-500 text-sm mt-1">{fieldErrors.nom}</p>}
            </div>
          </div>

          <div>
            <Label>Poste <span className="text-red-500">*</span></Label>
            <select
              value={form.poste}
              onChange={e => handleChange('poste', e.target.value)}
              disabled={loading}
              className={"mt-1 w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" + (fieldErrors.poste ? ' border-red-500' : ' border-gray-300')}
            >
              <option value="">Sélectionner un poste</option>
              {POSTES.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            {fieldErrors.poste && <p className="text-red-500 text-sm mt-1">{fieldErrors.poste}</p>}
          </div>

          <div>
            <Label>Mot de passe <span className="text-red-500">*</span></Label>
            <div className="relative mt-1">
              <Input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••" 
                className={fieldErrors.password ? 'border-red-500 pr-10' : 'pr-10'}
                value={form.password} onChange={e => handleChange('password', e.target.value)}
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

          <div>
            <Label>Confirmer le mot de passe <span className="text-red-500">*</span></Label>
            <div className="relative mt-1">
              <Input 
                type={showPasswordConfirm ? 'text' : 'password'} 
                placeholder="••••••••" 
                className={fieldErrors.password_confirmation ? 'border-red-500 pr-10' : 'pr-10'}
                value={form.password_confirmation}
                onChange={e => handleChange('password_confirmation', e.target.value)}
                disabled={loading} 
              />
              <button
                type="button"
                onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                disabled={loading}
              >
                {showPasswordConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password_confirmation && <p className="text-red-500 text-sm mt-1">{fieldErrors.password_confirmation}</p>}
          </div>

          <Button type="submit" loading={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white">
            Créer mon compte
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Déjà inscrit ?{' '}
          <Link to="/login" className="text-teal-600 hover:underline font-medium">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
