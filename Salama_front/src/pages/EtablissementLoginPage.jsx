import { useState } from 'react';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';

export default function EtablissementLoginPage() {
  const { login } = useEtablissement();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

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
      const res = await login(email, password);
      if (res.success) {
        toast.success(`Bienvenue, ${res.etablissement.nom} !`);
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
          <img src="/logo.png" alt="Logo" className="h-12 w-auto mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-gray-900">Centre Médical</h1>
          <p className="text-gray-500 mt-1">Accès établissement</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Email <span className="text-red-500">*</span></Label>
            <Input type="email" value={email} onChange={e => { setEmail(e.target.value); if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined })); }}
              placeholder="votre@centre.mg" className={"mt-1" + (fieldErrors.email ? ' border-red-500' : '')} disabled={loading} />
            {fieldErrors.email && <p className="text-red-500 text-sm mt-1">{fieldErrors.email}</p>}
          </div>
          <div>
            <Label>Mot de passe <span className="text-red-500">*</span></Label>
            <Input type="password" value={password} onChange={e => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined })); }}
              placeholder="••••••••" className={"mt-1" + (fieldErrors.password ? ' border-red-500' : '')} disabled={loading} />
            {fieldErrors.password && <p className="text-red-500 text-sm mt-1">{fieldErrors.password}</p>}
          </div>
          <Button type="submit" loading={loading} className="w-full bg-teal-600 hover:bg-teal-700 text-white">
            Accéder au système
          </Button>
        </form>
        <p className="text-xs text-center text-gray-400 mt-6">
          Identifiants fournis par votre prestataire
        </p>
      </div>
    </div>
  );
}
