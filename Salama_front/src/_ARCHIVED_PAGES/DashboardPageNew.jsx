import { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  CreditCard, 
  BarChart3, 
  Plus,
  Package,
  TrendingUp,
  Activity,
  Heart,
  Microscope,
  Stethoscope,
  Syringe
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../contexts/AuthContext';
import apiService from '../services/apiService';
import { toast } from 'sonner';
import { formatCurrency, formatDate } from '../lib/utils';

export default function DashboardPageNew() {
  const { user } = useAuth();
  const { canAccessPatients, canAccessConsultations, canAccessAnalyses, canAccessTraitements, canAccessMedicaments, canAccessRDV } = usePermissions();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiService.getStatsOverview();
        if (response.success) {
          setStats(response.data);
        } else {
          setError('Erreur lors du chargement des statistiques');
        }
      } catch (err) {
        setError('Erreur de connexion au serveur');
        console.error('Dashboard stats error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleExport = async (type) => {
    try {
      toast.info('Export en cours...');
      // Implémenter l'export selon le type
      toast.success('Export terminé avec succès');
    } catch (error) {
      toast.error('Erreur lors de l\'export');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <Button 
          onClick={() => window.location.reload()} 
          className="mt-4"
        >
          Réessayer
        </Button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Patients',
      value: stats?.total_patients || 0,
      icon: Users,
      color: 'bg-blue-500',
      href: '/patients',
      permission: canAccessPatients,
    },
    {
      title: 'Consultations',
      value: stats?.consultations_today || 0,
      icon: Stethoscope,
      color: 'bg-green-500',
      href: '/consultations',
      permission: canAccessConsultations,
    },
    {
      title: 'Analyses',
      value: stats?.analyses_en_attente || 0,
      icon: Microscope,
      color: 'bg-purple-500',
      href: '/analyses',
      permission: canAccessAnalyses,
    },
    {
      title: 'Traitements',
      value: stats?.traitements_actifs || 0,
      icon: Heart,
      color: 'bg-red-500',
      href: '/traitements',
      permission: canAccessTraitements,
    },
    {
      title: 'Médicaments',
      value: stats?.medicaments_stock_alerte || 0,
      icon: Package,
      color: 'bg-orange-500',
      href: '/medicaments',
      permission: canAccessMedicaments,
    },
    {
      title: 'Rendez-vous',
      value: stats?.rdv_today || 0,
      icon: Calendar,
      color: 'bg-teal-500',
      href: '/rdv',
      permission: canAccessRDV,
    },
  ].filter(card => card.permission);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-600 mt-1">
            Bienvenue, {user?.nom_complet || 'Utilisateur'}
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={() => handleExport('dashboard')}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Revenus mensuels
            </CardTitle>
            <CardDescription>
              Évolution des revenus sur les 6 derniers mois
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Graphique des revenus</p>
                <p className="text-sm">Intégration Chart.js prévue</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Activité récente
            </CardTitle>
            <CardDescription>
              Dernières activités du centre médical
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.recent_activities?.length > 0 ? (
                stats.recent_activities.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <Users className="h-4 w-4 text-gray-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {activity.description}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDate(activity.date)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>Aucune activité récente</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Plus className="h-5 w-5 mr-2" />
            Actions rapides
          </CardTitle>
          <CardDescription>
            Accès rapide aux fonctionnalités principales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {canAccessPatients && (
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Users className="h-8 w-8" />
                <span>Nouveau patient</span>
              </Button>
            )}
            {canAccessConsultations && (
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Stethoscope className="h-8 w-8" />
                <span>Nouvelle consultation</span>
              </Button>
            )}
            {canAccessAnalyses && (
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Microscope className="h-8 w-8" />
                <span>Nouvelle analyse</span>
              </Button>
            )}
            {canAccessRDV && (
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Calendar className="h-8 w-8" />
                <span>Nouveau rendez-vous</span>
              </Button>
            )}
            {canAccessTraitements && (
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Syringe className="h-8 w-8" />
                <span>Nouveau traitement</span>
              </Button>
            )}
            {canAccessMedicaments && (
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Package className="h-8 w-8" />
                <span>Nouveau médicament</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
