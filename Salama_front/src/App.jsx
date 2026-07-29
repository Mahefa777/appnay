import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { EtablissementProvider, useEtablissement } from './contexts/EtablissementContext.jsx';
import { PersonnelProvider, usePersonnel } from './contexts/PersonnelContext.jsx';
import { PatientTransferProvider } from './contexts/PatientTransferContext.jsx';
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import { SettingsProvider } from './contexts/SettingsContext.jsx';
import { Toaster } from 'sonner';

import LayoutNew from './components/LayoutNew';

import EtablissementLoginPage from './pages/EtablissementLoginPage.jsx';
import PersonnelLoginPage from './pages/PersonnelLoginPage.jsx';
import PersonnelRegisterPage from './pages/PersonnelRegisterPage.jsx';
import SuperAdminDashboardPage from './pages/SuperAdminDashboardPage.jsx';
import SuperAdminUsersPage from './pages/SuperAdminUsersPage.jsx';
import SuperAdminSettingsPage from './pages/SuperAdminSettingsPage.jsx';
import SuperadminEtablissementCreatePage from './pages/SuperadminEtablissementCreatePage.jsx';
import SuperAdminLoginPage from './pages/SuperAdminLoginPage.jsx';
import SubscriptionsManagementPage from './pages/SubscriptionsManagementPage.jsx';
import EstablishmentSubscriptionPage from './pages/EstablishmentSubscriptionPage.jsx';

// Pages existantes
import DashboardPageWorking from './pages/DashboardPageWorking';
import ConsultationsPageDebug from './pages/ConsultationsPageDebug';
import RegistrePfPage from './pages/RegistrePfPage';
import RegistreCpnEchoPfPage from './pages/RegistreCpnEchoPfPage';
import MaterielPage from './pages/MaterielPage';
import AnalysesRegistrePage from './pages/AnalysesRegistrePage';
import TraitementsPage from './pages/TraitementsPage';
import PatientsPage from './pages/PatientsPage';
import WaitingQueuePage from './pages/WaitingQueuePage';

// Module pharmacie
import PharmacyPage from './pages/PharmacyPage';
import MedicinesPage from './pages/MedicinesPage';

// Module rendez-vous
import RdvPage from './pages/RendezVousPage';

// Module statistiques
import StatisticsPage from './pages/StatisticsPage';

// Pages admin
import UsersPage from './pages/UsersPage';
import SettingsPage from './pages/SettingsPage';
import TransactionsPage from './pages/TransactionsPage';
import PaymentsPage from './pages/PaymentsPage';
import InsurancesPage from './pages/InsurancesPage';
import FinancialDashboardPage from './pages/FinancialDashboardPage';

const EchoCpnPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Echo CPN</h1>
    <p className="text-gray-600">Page Echo CPN en cours de développement...</p>
  </div>
);

// ─────────────────────────────────────────────────────────────
// Guard établissement
// ─────────────────────────────────────────────────────────────

function AuthRedirectHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => {
      navigate('/login', { replace: true });
    };
    window.addEventListener('auth:redirect-login', handler);
    return () => window.removeEventListener('auth:redirect-login', handler);
  }, [navigate]);

  return null;
}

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
    return <Navigate to="/etablissement-login" replace />;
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

function SuperAdminGuard() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'superadmin') {
    return <Navigate to="/tritor52/login" replace />;
  }

  return <Outlet />;
}

// ─────────────────────────────────────────────────────────────
// Router principal
// ─────────────────────────────────────────────────────────────

function AppRouter() {
  const etablissementCtx = useEtablissement();
  const personnelCtx = usePersonnel();

  if (!etablissementCtx || !personnelCtx) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" /></div>;
  }

  const { isAuthenticated: etablissementAuth } = etablissementCtx;
  const { isAuthenticated: personnelAuth, personnel } = personnelCtx;
  const navigate = useNavigate();
  const [secretRouteEnabled, setSecretRouteEnabled] = useState(false);

  useEffect(() => {
    let awaitingA = false;
    let timer = null;

    const handleKeyDown = (event) => {
      const key = event.key;

      // Step 1: detect Ctrl+Tab
      if (event.ctrlKey && key === 'Tab') {
        awaitingA = true;
        // prevent browser tab switch when possible
        try { event.preventDefault(); } catch (e) {}
        window.clearTimeout(timer);
        timer = window.setTimeout(() => { awaitingA = false; }, 1500);
        return;
      }

      // Step 2: if we are awaiting 'a' and the user presses 'a', activate
      if (awaitingA && key && key.toLowerCase() === 'a') {
        awaitingA = false;
        window.clearTimeout(timer);
        setSecretRouteEnabled(true);

        if (personnel && ['admin', 'gerant', 'superadmin'].includes(personnel.poste)) {
          // build a small prefill object with available personnel info
          const prefill = {
            nom: personnel.nom || personnel.name || personnel.fullname || '',
            email: personnel.email || '',
            personnel_id: personnel.id || personnel.personnel_id || null,
          };

          // navigate and pass the prefill data in navigation state
          navigate('/tritor52', { state: { prefill } });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [navigate, personnel]);

  const personnelPrefill = personnel ? {
    nom: personnel.nom || personnel.name || personnel.fullname || '',
    email: personnel.email || '',
    personnel_id: personnel.id || personnel.personnel_id || null,
  } : null;

  return (
      <>
      <AuthRedirectHandler />
      <Routes>

        {/* Super Admin login */}
        <Route path="/tritor52/login" element={<SuperAdminLoginPage />} />

        {/* Super Admin dashboard & sub-routes - protégé par SuperAdminGuard */}
        <Route path="/tritor52" element={<SuperAdminGuard />}>
          <Route index element={<SuperAdminDashboardPage />} />
          <Route path="utilisateurs" element={<SuperAdminUsersPage />} />
          <Route path="abonnements" element={<SubscriptionsManagementPage />} />
          <Route path="parametres" element={<SuperAdminSettingsPage />} />
          <Route
            path="etablissements/create"
            element={<SuperadminEtablissementCreatePage enabled={secretRouteEnabled} prefill={personnelPrefill} />}
          />
        </Route>

        {/* Login établissement */}
        <Route
          path="/etablissement-login"
          element={
            etablissementAuth ? (
              <Navigate to="/login" replace />
            ) : (
              <EtablissementLoginPage />
            )
          }
        />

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
              <EtablissementLoginPage />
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
              <Navigate to="/etablissement-login" replace />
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
                path="/waiting-queue"
                element={<WaitingQueuePage />}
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
                path="/settings"
                element={<SettingsPage />}
              />

              <Route
                path="/transactions"
                element={<TransactionsPage />}
              />

              <Route
                path="/transactions/dashboard"
                element={<FinancialDashboardPage />}
              />

              <Route
                path="/payments"
                element={<PaymentsPage />}
              />

              <Route
                path="/assurances"
                element={<InsurancesPage />}
              />

              <Route
                path="/mon-abonnement"
                element={<EstablishmentSubscriptionPage />}
              />

              <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
              />

            </Route>
          </Route>
        </Route>

      </Routes>
      </>
  );
}

// ─────────────────────────────────────────────────────────────
// App principale
// ─────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
    <PatientTransferProvider>
      <EtablissementProvider>
      <PersonnelProvider>
      <SettingsProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <AppRouter />
        </BrowserRouter>
      </SettingsProvider>
      </PersonnelProvider>
    </EtablissementProvider>
    </PatientTransferProvider>
    </AuthProvider>
  );
}