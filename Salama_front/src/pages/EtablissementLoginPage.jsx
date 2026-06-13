import { useState } from 'react';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';

export default function EtablissementLoginPage({ onSuccess }) {
  const { login } = useEtablissement();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // const login = async (email, password) => {
  //   const res = await apiService.loginEtablissement({ email, password });
  //   if (res.success) {
  //     localStorage.setItem('etablissement_token', res.token);
  //     localStorage.setItem('etablissement_data', JSON.stringify(res.etablissement));
  //     setEtablissement(res.etablissement);
  //     setIsAuthenticated(true);
  //   }
  //   return res;
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        toast.success(`Bienvenue, ${res.etablissement.nom} !`);
        onSuccess();
      } else {
        toast.error(res.message || 'Identifiants incorrects');
      }
    } catch {
      toast.error('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Centre Médical</h1>
          <p className="text-gray-500 mt-1">Accès établissement</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Email</Label>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="votre@centre.mg" className="mt-1" disabled={loading} />
          </div>
          <div>
            <Label>Mot de passe</Label>
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" className="mt-1" disabled={loading} />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-teal-600 hover:bg-teal-700 text-white">
            {loading
              ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mx-auto" />
              : 'Accéder au système'
            }
          </Button>
        </form>
        <p className="text-xs text-center text-gray-400 mt-6">
          Identifiants fournis par votre prestataire
        </p>
      </div>
    </div>
  );
}
