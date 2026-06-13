import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { EtablissementProvider, useEtablissement } from './contexts/EtablissementContext.jsx';
import { PersonnelProvider, usePersonnel } from './contexts/PersonnelContext.jsx';
import { PatientTransferProvider } from './contexts/PatientTransferContext.jsx';
import { Toaster } from 'sonner';

import LayoutNew from './components/LayoutNew';

import EtablissementLoginPage from './pages/EtablissementLoginPage.jsx';
import PersonnelLoginPage from './pages/PersonnelLoginPage.jsx';
import PersonnelRegisterPage from './pages/PersonnelRegisterPage.jsx';

// Pages existantes
import DashboardPageWorking from './pages/DashboardPageWorking';
import ConsultationsPageDebug from './pages/ConsultationsPageDebug';
import RegistrePfPage from './pages/RegistrePfPage';
import RegistreCpnEchoPfPage from './pages/RegistreCpnEchoPfPage';
import MaterielPage from './pages/MaterielPage';
import AnalysesRegistrePage from './pages/AnalysesRegistrePage';
import TraitementsPage from './pages/TraitementsPage';

// Module pharmacie
import PharmacyPage from './pages/PharmacyPage';
import MedicinesPage from './pages/MedicinesPage';

// ─────────────────────────────────────────────────────────────
// Pages temporaires
// ─────────────────────────────────────────────────────────────

const PatientsPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Patients</h1>
    <p className="text-gray-600">Page Patients en cours de développement...</p>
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

// ─────────────────────────────────────────────────────────────
// Guard établissement
// ─────────────────────────────────────────────────────────────

function EtablissementGuard() {
  const { isAuthenticated, loading } = useEtablissement();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <EtablissementLoginPage
        onSuccess={() => window.location.reload()}
      />
    );
  }

  return <Outlet />;
}

// ─────────────────────────────────────────────────────────────
// Guard personnel
// ─────────────────────────────────────────────────────────────

function PersonnelGuard() {
  const { isAuthenticated, loading } = usePersonnel();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

// ─────────────────────────────────────────────────────────────
// Router principal
// ─────────────────────────────────────────────────────────────

function AppRouter() {
  const { isAuthenticated: etablissementAuth } = useEtablissement();
  const { isAuthenticated: personnelAuth } = usePersonnel();

  return (
    <BrowserRouter>
      <Routes>

        {/* Login personnel */}
        <Route
          path="/login"
          element={
            etablissementAuth ? (
              personnelAuth ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <PersonnelLoginPage />
              )
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Register personnel */}
        <Route
          path="/register"
          element={
            etablissementAuth ? (
              personnelAuth ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <PersonnelRegisterPage />
              )
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Protection établissement */}
        <Route element={<EtablissementGuard />}>

          {/* Protection personnel */}
          <Route element={<PersonnelGuard />}>

            {/* Layout principal */}
            <Route element={<LayoutNew />}>

              <Route
                path="/dashboard"
                element={<DashboardPageWorking />}
              />

              <Route
                path="/patients"
                element={<PatientsPage />}
              />

              <Route
                path="/consultations"
                element={<ConsultationsPageDebug />}
              />

              <Route
                path="/consultations/:id"
                element={<ConsultationsPageDebug />}
              />

              <Route
                path="/registre-pf"
                element={<RegistrePfPage />}
              />

              <Route
                path="/analyses"
                element={<AnalysesRegistrePage />}
              />

              <Route
                path="/traitements"
                element={<TraitementsPage />}
              />

              <Route
                path="/pharmacies"
                element={<PharmacyPage />}
              />

              <Route
                path="/medicaments"
                element={<MedicinesPage />}
              />

              <Route
                path="/materiel"
                element={<MaterielPage />}
              />

              <Route
                path="/rdv"
                element={<RdvPage />}
              />

              <Route
                path="/echo-cpn"
                element={<EchoCpnPage />}
              />

              <Route
                path="/registre-cpn-echo-pf"
                element={<RegistreCpnEchoPfPage />}
              />

              <Route
                path="/statistics"
                element={<StatisticsPage />}
              />

              <Route
                path="/users"
                element={<UsersPage />}
              />

              <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
              />

            </Route>
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

// ─────────────────────────────────────────────────────────────
// App principale
// ─────────────────────────────────────────────────────────────

export default function App() {
  return (
    <PatientTransferProvider>
      <EtablissementProvider>
      <PersonnelProvider>
        <Toaster position="top-right" />
        <AppRouter />
      </PersonnelProvider>
    </EtablissementProvider>
    </PatientTransferProvider>
  );
}