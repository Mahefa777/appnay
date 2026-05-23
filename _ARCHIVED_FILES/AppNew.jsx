import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Toaster } from 'sonner';
import ProtectedRoute from './components/ProtectedRoute';
import LayoutNew from './components/LayoutNew';
import LoginPageNew from './pages/LoginPageNew';

// Import pages (à créer)
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/PatientsPage';
import ConsultationsPage from './pages/ConsultationsPage';
import AnalysesPage from './pages/AnalysesPage';
import TraitementsPage from './pages/TraitementsPage';
import MedicamentsPage from './pages/MedicamentsPage';
import RdvPage from './pages/RdvPage';
import EchoCpnPage from './pages/EchoCpnPage';
import StatisticsPage from './pages/StatisticsPage';
import UsersPage from './pages/UsersPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster position="top-right" />
          
          <Routes>
            {/* Route publique - Login */}
            <Route path="/login" element={<LoginPageNew />} />
            
            {/* Routes protégées */}
            <Route path="/" element={
              <ProtectedRoute>
                <LayoutNew />
              </ProtectedRoute>
            }>
              {/* Redirect root to dashboard */}
              <Route index element={<Navigate to="/dashboard" replace />} />
              
              {/* Dashboard */}
              <Route path="dashboard" element={<DashboardPage />} />
              
              {/* Patients */}
              <Route path="patients" element={<PatientsPage />} />
              <Route path="patients/:id" element={<PatientsPage />} />
              
              {/* Consultations */}
              <Route path="consultations" element={<ConsultationsPage />} />
              <Route path="consultations/:id" element={<ConsultationsPage />} />
              
              {/* Analyses */}
              <Route path="analyses" element={<AnalysesPage />} />
              <Route path="analyses/:id" element={<AnalysesPage />} />
              
              {/* Traitements */}
              <Route path="traitements" element={<TraitementsPage />} />
              <Route path="traitements/:id" element={<TraitementsPage />} />
              
              {/* Médicaments */}
              <Route path="medicaments" element={<MedicamentsPage />} />
              <Route path="medicaments/:id" element={<MedicamentsPage />} />
              
              {/* Rendez-vous */}
              <Route path="rdv" element={<RdvPage />} />
              <Route path="rdv/:id" element={<RdvPage />} />
              
              {/* Echo CPN */}
              <Route path="echo-cpn" element={<EchoCpnPage />} />
              <Route path="echo-cpn/:id" element={<EchoCpnPage />} />
              
              {/* Statistiques */}
              <Route path="statistics" element={<StatisticsPage />} />
              
              {/* Utilisateurs (Admin seulement) */}
              <Route path="users" element={<UsersPage />} />
              <Route path="users/:id" element={<UsersPage />} />
            </Route>
            
            {/* Page 404 */}
            <Route path="*" element={
              <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                  <p className="text-gray-600 mb-8">Page non trouvée</p>
                  <Button onClick={() => window.history.back()}>
                    Retour
                  </Button>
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
