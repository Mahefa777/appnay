import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';
import { Eye, EyeOff, ArrowLeft, Building2, CheckCircle2, ShieldCheck, LogOut } from 'lucide-react';

export default function SuperadminEtablissementCreatePage() {
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error(e);
    } finally {
      toast.success('Déconnexion réussie');
      navigate('/tritor52/login', { replace: true });
    }
  };
  const location = useLocation();
  const navigate = useNavigate();
  const prefill = location?.state?.prefill || null;

  const [form, setForm] = useState({
    nom: '',
    email: '',
    password: '',
    password_confirmation: '',
    telephone: '',
    adresse: '',
    ville: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [createdSuccess, setCreatedSuccess] = useState(null);

  useEffect(() => {
    if (prefill) {
      setForm((prev) => ({
        ...prev,
        nom: prefill.nom || prev.nom,
        email: prefill.email || prev.email,
      }));
    }
  }, [prefill]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
    if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    const newErrors = {};
    if (!form.nom.trim()) newErrors.nom = "Le nom de l'établissement est obligatoire";
    if (!form.email.trim()) newErrors.email = "L'adresse email est obligatoire";
    if (!form.password) newErrors.password = "Le mot de passe est obligatoire";
    else if (form.password.length < 6) newErrors.password = "Le mot de passe doit contenir au moins 6 caractères";
    if (!form.password_confirmation) newErrors.password_confirmation = "La confirmation est obligatoire";
    if (form.password !== form.password_confirmation) newErrors.password_confirmation = "Les mots de passe ne correspondent pas";

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await apiService.createEtablissement(form);
      if (res.success) {
        toast.success('Établissement créé avec succès !');
        setCreatedSuccess({ nom: form.nom, email: form.email });
        setForm({ nom: '', email: '', password: '', password_confirmation: '', telephone: '', adresse: '', ville: '' });
      } else {
        setError(res.message || "Impossible de créer l'établissement");
      }
    } catch (err) {
      setError(err.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 antialiased">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-10">
        {/* En-tête */}
        <div className="mb-6 flex items-center justify-end">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            Superadmin
          </div>
        </div>

        {/* Succès */}
        {createdSuccess && (
          <div className="mb-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 flex items-start gap-4 animate-in fade-in duration-200">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-teal-900 text-sm">Établissement créé avec succès !</p>
              <p className="text-teal-700 text-xs mt-0.5">
                <span className="font-medium">{createdSuccess.nom}</span> — Compte admin :{' '}
                <span className="font-mono bg-teal-100 px-1.5 py-0.5 rounded">{createdSuccess.email}</span>
              </p>
              <p className="text-teal-600 text-xs mt-1">Abonnement d'essai de 14 jours activé automatiquement.</p>
            </div>
            <button
              type="button"
              onClick={() => setCreatedSuccess(null)}
              className="ml-auto text-teal-400 hover:text-teal-700 text-lg leading-none flex-shrink-0"
            >
              ×
            </button>
          </div>
        )}

        <div className="mb-8 text-center">
          <div className="inline-flex p-3 rounded-2xl bg-teal-50 text-teal-600 mb-3 shadow-inner">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Créer un nouvel établissement
          </h1>
          <p className="text-slate-500 text-sm mt-1.5 max-w-md mx-auto">
            Un compte administrateur et un abonnement d'essai de 14 jours seront générés automatiquement.
          </p>
          {prefill && (
            <p className="text-xs text-teal-600 mt-2 font-medium bg-teal-50 py-1 px-3 rounded-full inline-block">
              Formulaire prérempli
            </p>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Label className="text-slate-700 font-medium text-xs">
                Nom de l'établissement <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="Centre Médical Salama"
                value={form.nom}
                onChange={(e) => handleChange('nom', e.target.value)}
                disabled={loading}
                className={`mt-1 ${fieldErrors.nom ? 'border-red-500' : ''}`}
              />
              {fieldErrors.nom && <p className="text-red-500 text-xs mt-1">{fieldErrors.nom}</p>}
            </div>

            <div>
              <Label className="text-slate-700 font-medium text-xs">
                Email admin (identifiant de connexion) <span className="text-red-500">*</span>
              </Label>
              <Input
                type="email"
                placeholder="contact@centre.mg"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                disabled={loading}
                className={`mt-1 ${fieldErrors.email ? 'border-red-500' : ''}`}
              />
              {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Label className="text-slate-700 font-medium text-xs">
                Mot de passe admin <span className="text-red-500">*</span>
              </Label>
              <div className="relative mt-1">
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>}
            </div>

            <div>
              <Label className="text-slate-700 font-medium text-xs">
                Confirmer le mot de passe <span className="text-red-500">*</span>
              </Label>
              <div className="relative mt-1">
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  disabled={loading}
                >
                  {showPasswordConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password_confirmation && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.password_confirmation}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Label className="text-slate-700 font-medium text-xs">Téléphone</Label>
              <Input
                placeholder="034 00 000 00"
                value={form.telephone}
                onChange={(e) => handleChange('telephone', e.target.value)}
                disabled={loading}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-slate-700 font-medium text-xs">Ville</Label>
              <Input
                placeholder="Antananarivo"
                value={form.ville}
                onChange={(e) => handleChange('ville', e.target.value)}
                disabled={loading}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label className="text-slate-700 font-medium text-xs">Adresse</Label>
            <Input
              placeholder="Rue Exemple, Antananarivo"
              value={form.adresse}
              onChange={(e) => handleChange('adresse', e.target.value)}
              disabled={loading}
              className="mt-1"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              type="submit"
              loading={loading}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 h-11 text-sm font-semibold shadow-md shadow-teal-600/20"
            >
              Créer l'établissement
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
