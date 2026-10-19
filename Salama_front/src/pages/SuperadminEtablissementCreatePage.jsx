import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function SuperadminEtablissementCreatePage({ enabled = false }) {
  const [form, setForm] = useState({
    secret_key: '',
    nom: '',
    email: '',
    password: '',
    password_confirmation: '',
    telephone: '',
    adresse: '',
    ville: '',
  });
  const location = useLocation();
  const prefill = location?.state?.prefill || null;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
    if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    const newErrors = {};
    if (!form.secret_key.trim()) newErrors.secret_key = 'La clé secrète est obligatoire';
    if (!form.nom.trim()) newErrors.nom = "Le nom de l'établissement est obligatoire";
    if (!form.email.trim()) newErrors.email = "L'email est obligatoire";
    if (!form.password) newErrors.password = 'Le mot de passe est obligatoire';
    else if (form.password.length < 6) newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    if (!form.password_confirmation) newErrors.password_confirmation = 'La confirmation du mot de passe est obligatoire';
    if (form.password !== form.password_confirmation) newErrors.password_confirmation = 'Les mots de passe ne correspondent pas';
    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await apiService.createEtablissement(form);
      if (res.success) {
        toast.success('Établissement créé avec succès');
        setForm({
          secret_key: '',
          nom: '',
          email: '',
          password: '',
          password_confirmation: '',
          telephone: '',
          adresse: '',
          ville: '',
        });
      } else {
        setError(res.message || 'Impossible de créer l’établissement');
      }
    } catch (error) {
      setError(error.message || 'Erreur de création');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (prefill) {
      setForm((prev) => ({
        ...prev,
        nom: prefill.nom || prev.nom,
        email: prefill.email || prev.email,
        // keep secret_key empty for security; personnel id included only as meta
        personnel_id: prefill.personnel_id || prev.personnel_id || null,
      }));
    }
  }, [prefill]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-lg p-8">
        <div className="mb-8">
          <Link
            to="/tritor52"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-gray-700 bg-white rounded-lg border border-gray-300 hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
        </div>
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Créer un établissement</h1>
          <p className="text-gray-500 mt-2">
            Cette page est accessible uniquement via le raccourci secret (Ctrl+Tab puis A).
          </p>
          {prefill && (
            <p className="text-sm text-teal-600 mt-2">Formulaire prérempli avec vos informations.</p>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-6">
          <div>
            <Label>Clé secrète <span className="text-red-500">*</span></Label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Clé secrète superadmin"
                value={form.secret_key}
                onChange={(e) => handleChange('secret_key', e.target.value)}
                disabled={loading}
                className={fieldErrors.secret_key ? 'border-red-500 pr-10' : 'pr-10'}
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
            {fieldErrors.secret_key && <p className="text-red-500 text-sm mt-1">{fieldErrors.secret_key}</p>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Nom de l’établissement <span className="text-red-500">*</span></Label>
              <Input
                placeholder="Centre Médical Salama"
                value={form.nom}
                onChange={(e) => handleChange('nom', e.target.value)}
                disabled={loading}
                className={fieldErrors.nom ? 'border-red-500' : ''}
              />
              {fieldErrors.nom && <p className="text-red-500 text-sm mt-1">{fieldErrors.nom}</p>}
            </div>
            <div>
              <Label>Email <span className="text-red-500">*</span></Label>
              <Input
                type="email"
                placeholder="contact@centre.mg"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                disabled={loading}
                className={fieldErrors.email ? 'border-red-500' : ''}
              />
              {fieldErrors.email && <p className="text-red-500 text-sm mt-1">{fieldErrors.email}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Mot de passe <span className="text-red-500">*</span></Label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  disabled={loading}
                  className={fieldErrors.password ? 'border-red-500 pr-10' : 'pr-10'}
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
              <div className="relative">
                <Input
                  type={showPasswordConfirm ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password_confirmation}
                  onChange={(e) => handleChange('password_confirmation', e.target.value)}
                  disabled={loading}
                  className={fieldErrors.password_confirmation ? 'border-red-500 pr-10' : 'pr-10'}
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
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Téléphone</Label>
              <Input
                placeholder="034 00 000 00"
                value={form.telephone}
                onChange={(e) => handleChange('telephone', e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <Label>Ville</Label>
              <Input
                placeholder="Antananarivo"
                value={form.ville}
                onChange={(e) => handleChange('ville', e.target.value)}
                disabled={loading}
              />
            </div>
          </div>
          <div>
            <Label>Adresse</Label>
            <Input
              placeholder="Rue Exemple, Antananarivo"
              value={form.adresse}
              onChange={(e) => handleChange('adresse', e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={loading} className="bg-teal-600 hover:bg-teal-700 text-white">
              Créer l'établissement
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}