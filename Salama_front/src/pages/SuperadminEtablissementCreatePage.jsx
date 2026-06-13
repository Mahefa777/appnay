import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';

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

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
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
            <Label>Clé secrète</Label>
            <Input
              type="password"
              placeholder="Clé secrète superadmin"
              value={form.secret_key}
              onChange={(e) => handleChange('secret_key', e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Nom de l’établissement</Label>
              <Input
                placeholder="Centre Médical Salama"
                value={form.nom}
                onChange={(e) => handleChange('nom', e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="contact@centre.mg"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                disabled={loading}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Mot de passe</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <Label>Confirmer le mot de passe</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={form.password_confirmation}
                onChange={(e) => handleChange('password_confirmation', e.target.value)}
                disabled={loading}
              />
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
            <Button type="submit" disabled={loading} className="bg-teal-600 hover:bg-teal-700 text-white">
              {loading ? 'Création...' : 'Créer l’établissement'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}