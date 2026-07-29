import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

const POSTES = [
  { value: 'admin', label: 'Administrateur' },
  { value: 'gerant', label: 'Gérant' },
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.password_confirmation) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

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
              <Label>Prénom *</Label>
              <Input placeholder="Jean" className="mt-1"
                value={form.prenom} onChange={e => handleChange('prenom', e.target.value)}
                disabled={loading} />
            </div>
            <div>
              <Label>Nom *</Label>
              <Input placeholder="RAKOTO" className="mt-1"
                value={form.nom} onChange={e => handleChange('nom', e.target.value)}
                disabled={loading} />
            </div>
          </div>

          <div>
            <Label>Poste *</Label>
            <select
              value={form.poste}
              onChange={e => handleChange('poste', e.target.value)}
              disabled={loading}
              className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Sélectionner un poste</option>
              {POSTES.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          <div>
            <Label>Mot de passe *</Label>
            <Input type="password" placeholder="••••••••" className="mt-1"
              value={form.password} onChange={e => handleChange('password', e.target.value)}
              disabled={loading} />
          </div>

          <div>
            <Label>Confirmer le mot de passe *</Label>
            <Input type="password" placeholder="••••••••" className="mt-1"
              value={form.password_confirmation}
              onChange={e => handleChange('password_confirmation', e.target.value)}
              disabled={loading} />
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
