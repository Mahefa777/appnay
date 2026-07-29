import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { toast } from 'sonner';

export default function SuperAdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await authService.login({ email, password });
      if (result.success) {
        if (result.user.role !== 'superadmin') {
          authService.clearAuth();
          toast.error('Accès non autorisé');
          return;
        }
        navigate('/tritor52', { replace: true });
      } else {
        toast.error(result.message || 'Identifiants incorrects');
      }
    } catch {
      toast.error('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="bg-gray-800 rounded-2xl shadow-lg p-8 w-full max-w-md border border-gray-700">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-indigo-600 flex items-center justify-center">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Accès Super Admin</h1>
          <p className="text-gray-400 mt-1">Espace d'administration</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-gray-300">Email</Label>
            <Input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="superadmin@example.com"
              className="mt-1 bg-gray-700 border-gray-600 text-white placeholder:text-gray-500"
              disabled={loading}
              autoFocus
            />
          </div>
          <div>
            <Label className="text-gray-300">Mot de passe</Label>
            <Input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 bg-gray-700 border-gray-600 text-white placeholder:text-gray-500"
              disabled={loading}
            />
          </div>
          <Button
            type="submit"
            loading={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            Se connecter
          </Button>
        </form>
      </div>
    </div>
  );
}
