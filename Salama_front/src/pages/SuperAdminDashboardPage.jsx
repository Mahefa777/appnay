import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiService from '../services/apiService.js';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Building2, Users, Settings, ArrowLeft, Hash, Activity } from 'lucide-react';

export default function SuperAdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await apiService.get('/admin/stats');
      if (res.success) {
        setStats(res.data);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const modules = [
    {
      title: 'Créer un établissement',
      description: 'Ajouter un nouveau centre médical dans le système',
      icon: Building2,
      color: 'bg-teal-500',
      hoverColor: 'hover:bg-teal-600',
      path: '/tritor52/etablissements/create',
    },
    {
      title: 'Gérer les utilisateurs',
      description: 'Administrer les comptes et les rôles des utilisateurs',
      icon: Users,
      color: 'bg-blue-500',
      hoverColor: 'hover:bg-blue-600',
      path: '/tritor52/utilisateurs',
    },
    {
      title: 'Paramètres du centre',
      description: 'Configurer les informations de l\'établissement',
      icon: Settings,
      color: 'bg-amber-500',
      hoverColor: 'hover:bg-amber-600',
      path: '/tritor52/parametres',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <Hash className="h-4 w-4" />
              <span>Super Admin</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
            <p className="text-gray-500 mt-1">Gestion centralisée du système médical</p>
          </div>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à l'application
          </Link>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Établissements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100">
                  <Building2 className="h-5 w-5 text-teal-600" />
                </div>
                <span className="text-3xl font-bold text-gray-900">
                  {loading ? '...' : stats?.etablissements ?? '-'}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Utilisateurs système</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <span className="text-3xl font-bold text-gray-900">
                  {loading ? '...' : stats?.utilisateurs ?? '-'}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Personnel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                  <Activity className="h-5 w-5 text-amber-600" />
                </div>
                <span className="text-3xl font-bold text-gray-900">
                  {loading ? '...' : stats?.personnel ?? '-'}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Module cards */}
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Modules d'administration</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {modules.map((module) => {
            const Icon = module.icon;
            return (
              <button
                key={module.path}
                onClick={() => navigate(module.path)}
                className="group text-left"
              >
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md hover:border-teal-200 transition-all duration-200">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${module.color} text-white mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{module.title}</h3>
                  <p className="text-sm text-gray-500">{module.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="mt-12 pt-6 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-400">
            Page accessible via le raccourci secret Ctrl+Tab puis A
          </p>
        </div>
      </div>
    </div>
  );
}
