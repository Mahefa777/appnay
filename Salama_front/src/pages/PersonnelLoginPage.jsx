import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';

export default function PersonnelLoginPage() {
  const { login } = usePersonnel();
  const { etablissement } = useEtablissement();
  const navigate = useNavigate();
  const [nomComplet, setNomComplet] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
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
          <h1 className="text-2xl font-bold text-gray-900">
            Établissement: <b>{etablissement ? etablissement.nom : 'Chargement...'}</b>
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
            <Label>Nom complet</Label>
            <Input
              value={nomComplet}
              onChange={e => { setNomComplet(e.target.value); setError(''); }}
              placeholder="Prénom NOM (ex: Jean RAKOTO)"
              className="mt-1"
              disabled={loading}
            />
          </div>
          <div>
            <Label>Mot de passe</Label>
            <Input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              placeholder="••••••••"
              className="mt-1"
              disabled={loading}
            />
          </div>
          <Button type="submit" disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white">
            {loading
              ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mx-auto" />
              : 'Se connecter'
            }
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
