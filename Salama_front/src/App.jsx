import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Toaster } from 'sonner';
import ProtectedRoute from './components/ProtectedRoute';
import LayoutNew from './components/LayoutNew';
import LoginPage from './pages/LoginPage';

// Import pages existantes
import DashboardPageWorking from './pages/DashboardPageWorking';
import ConsultationsPageDebug from './pages/ConsultationsPageDebug';
import RegistrePfPage from './pages/RegistrePfPage';
import RegistreCpnEchoPfPage from './pages/RegistreCpnEchoPfPage';
import MaterielPage from './pages/MaterielPage';
import AnalysesRegistrePage from './pages/AnalysesRegistrePage';
import TraitementsPage from './pages/TraitementsPage';

// Import pages du module pharmacie
import PharmacyPage from './pages/PharmacyPage';
import MedicinesPage from './pages/MedicinesPage';

// Pages placeholder pour les routes manquantes
const PatientsPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Patients</h1>
    <p className="text-gray-600">Page Patients en cours de développement...</p>
  </div>
);

const AnalysesPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Analyses</h1>
    <p className="text-gray-600">Page Analyses en cours de développement...</p>
  </div>
);

const MedicamentsPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Médicaments</h1>
    <p className="text-gray-600">Page Médicaments en cours de développement...</p>
  </div>
);

const RdvPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Rendez-vous</h1>
    <p className="text-gray-600">Page Rendez-vous en cours de développement...</p>
  </div>
);

const EchoCpnPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Echo CPN</h1>
    <p className="text-gray-600">Page Echo CPN en cours de développement...</p>
  </div>
);

const StatisticsPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Statistiques</h1>
    <p className="text-gray-600">Page Statistiques en cours de développement...</p>
  </div>
);

const UsersPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Utilisateurs</h1>
    <p className="text-gray-600">Page Utilisateurs en cours de développement...</p>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster position="top-right" />
          
          <Routes>
            {/* Route publique - Login */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Routes protégées */}
            <Route path="/" element={
              <ProtectedRoute>
                <LayoutNew />
              </ProtectedRoute>
            }>
              {/* Redirect root to dashboard */}
              <Route index element={<Navigate to="/dashboard" replace />} />
              
              {/* Dashboard */}
              <Route path="dashboard" element={<DashboardPageWorking />} />
              
              {/* Patients */}
              <Route path="patients" element={<PatientsPage />} />
              
              {/* Consultations */}
              <Route path="consultations" element={<ConsultationsPageDebug />} />
              <Route path="consultations/:id" element={<ConsultationsPageDebug />} />
              
              {/* Registre PF */}
              <Route path="registre-pf" element={<RegistrePfPage />} />
              
              {/* Analyses */}
              <Route path="analyses" element={<AnalysesRegistrePage />} />
              
              {/* Traitements */}
              <Route path="traitements" element={<TraitementsPage />} />
              
              {/* Pharmacies */}
              <Route path="pharmacies" element={<PharmacyPage />} />
              
              {/* Médicaments */}
              <Route path="medicaments" element={<MedicinesPage />} />
              
              {/* Matériel */}
              <Route path="materiel" element={<MaterielPage />} />
              
              {/* Rendez-vous */}
              <Route path="rdv" element={<RdvPage />} />
              
              {/* Echo CPN */}
              <Route path="echo-cpn" element={<EchoCpnPage />} />
              
              {/* Registre CPN/Echo/PF */}
              <Route path="registre-cpn-echo-pf" element={<RegistreCpnEchoPfPage />} />
              
              {/* Statistiques */}
              <Route path="statistics" element={<StatisticsPage />} />
              
              {/* Utilisateurs */}
              <Route path="users" element={<UsersPage />} />
            </Route>
            
            {/* Page 404 */}
            <Route path="*" element={
              <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                  <p className="text-gray-600 mb-8">Page non trouvée</p>
                  <button 
                    onClick={() => window.history.back()}
                    className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
                  >
                    Retour
                  </button>
                </div>
              </div>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
