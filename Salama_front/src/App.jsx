import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { EtablissementProvider, useEtablissement } from './contexts/EtablissementContext.jsx';
import { PersonnelProvider, usePersonnel } from './contexts/PersonnelContext.jsx';
import { PatientTransferProvider } from './contexts/PatientTransferContext.jsx';
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import { SettingsProvider } from './contexts/SettingsContext.jsx';
import { AbonnementProvider } from './contexts/AbonnementContext.jsx';
import { LimitAlertProvider } from './contexts/LimitAlertContext.jsx';
import { ForcedLogoutProvider } from './contexts/ForcedLogoutContext.jsx';
import { Toaster } from 'sonner';
import ModuleGuard from './components/ModuleGuard.jsx';
import RoleGuard from './components/RoleGuard.jsx';
import LimitAlertHandler from './components/LimitAlertHandler.jsx';
import ForcedLogoutHandler from './components/ForcedLogoutHandler.jsx';
import LimitChecker from './components/LimitChecker.jsx';
import { Spinner } from './components/ui/Spinner.jsx';
import { normalizeRole, ROLE_ADMIN } from './constants/roles.js';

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
import TraitementPlanPage from './pages/TraitementPlanPage';
import PatientsPage from './pages/PatientsPage';
import WaitingQueuePage from './pages/WaitingQueuePage';

// Module pharmacie
import PharmacyPage from './pages/PharmacyPage';
import MedicinesPage from './pages/MedicinesPage';

// Module documents médicaux
import MedicalDocumentsPage from './pages/MedicalDocumentsPage';

// Module multi-sites
import MultiLocationPage from './pages/MultiLocationPage';

// Module rendez-vous
import RdvPage from './pages/RendezVousPage';

// Module statistiques
import StatisticsPage from './pages/StatisticsPage';

// Pages admin & finances
import UsersPage from './pages/UsersPage';
import SettingsPage from './pages/SettingsPage';
import TransactionsPage from './pages/TransactionsPage';
import PaymentsPage from './pages/PaymentsPage';
import FinancialDashboardPage from './pages/FinancialDashboardPage';
import CareSessionsPage from './pages/CareSessionsPage';
import FinancialAuditPage from './pages/FinancialAuditPage';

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
      const path = window.location.pathname;
      if (path.startsWith('/tritor52')) {
        navigate('/tritor52/login', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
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
        <Spinner size={32} />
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
        <Spinner size={32} />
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
        <Spinner size={32} />
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'superadmin' && user?.role !== 'admin')) {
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
  const location = useLocation();

  // ⚠️ Règle des Hooks : aucun `return` anticipé ne doit précéder un appel de hook.
  // Le spinner de session est donc descendu sous les useState/useEffect ci-dessous
  // (sinon les hooks apparaissaient/disparaissaient d'un rendu à l'autre).
  const personnel = personnelCtx?.personnel;
  const navigate = useNavigate();
  const [secretRouteEnabled, setSecretRouteEnabled] = useState(false);
  
  // Vérifier si l'utilisateur vient de la connexion établissement via localStorage
  const fromEtablissementLogin = localStorage.getItem('from_etablissement_login') === 'true';
  
  // Nettoyer le flag après l'avoir lu
  useEffect(() => {
    if (fromEtablissementLogin) {
      localStorage.removeItem('from_etablissement_login');
    }
  }, [fromEtablissementLogin]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.code === 'Space' && event.shiftKey) {
        event.preventDefault();
        setSecretRouteEnabled(true);

        if (personnel && (normalizeRole(personnel.poste) === ROLE_ADMIN || personnel.poste === 'superadmin')) {
          const prefill = {
            nom: personnel.nom || personnel.name || personnel.fullname || '',
            email: personnel.email || '',
            personnel_id: personnel.id || personnel.personnel_id || null,
          };
          navigate('/tritor52', { state: { prefill } });
        } else {
          navigate('/tritor52');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, personnel]);

  const personnelPrefill = personnel ? {
    nom: personnel.nom || personnel.name || personnel.fullname || '',
    email: personnel.email || '',
    personnel_id: personnel.id || personnel.personnel_id || null,
  } : null;

  // Chargement de la session — doit rester APRÈS tous les hooks du composant.
  if (!etablissementCtx || !personnelCtx || etablissementCtx.loading || personnelCtx.loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Spinner size={40} className="mb-3" />
        <p className="text-slate-500 text-xs font-medium">Chargement ...</p>
      </div>
    );
  }

  const { isAuthenticated: etablissementAuth, needsEtablissementReauth } = etablissementCtx;
  const { isAuthenticated: personnelAuth } = personnelCtx;

  // Appareil lie a un etablissement ET credential encore valable. C'est le seul
  // etat qui autorise directement l'ecran de connexion personnel.
  const etablissementReady = etablissementAuth && !needsEtablissementReauth;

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
            etablissementReady ? (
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
            fromEtablissementLogin ? (
              // Si vient de la connexion établissement, toujours afficher la page login personnel
              <PersonnelLoginPage />
            ) : etablissementReady ? (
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
            etablissementReady ? (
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

        {/* Protection personnel uniquement - l'établissement doit être connecté via le login personnel */}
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
              element={
                <ModuleGuard module="laboratory">
                  <AnalysesRegistrePage />
                </ModuleGuard>
              }
            />

            <Route
              path="/traitements"
              element={
                <ModuleGuard module="treatments">
                  <TraitementsPage />
                </ModuleGuard>
              }
            />

            {/* Plan de traitement : édition du plan + suivi des constantes */}
            <Route
              path="/traitements/:id/plan"
              element={
                <ModuleGuard module="treatments">
                  <TraitementPlanPage />
                </ModuleGuard>
              }
            />

            <Route
              path="/pharmacies"
              element={
                <ModuleGuard module="pharmacy">
                  <PharmacyPage />
                </ModuleGuard>
              }
            />

            <Route
              path="/medicaments"
              element={
                <ModuleGuard module="pharmacy">
                  <MedicinesPage />
                </ModuleGuard>
              }
            />

            <Route
              path="/medicines"
              element={
                <ModuleGuard module="pharmacy">
                  <MedicinesPage />
                </ModuleGuard>
              }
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
              element={
                <RoleGuard roles={['admin']}>
                  <UsersPage />
                </RoleGuard>
              }
            />

            <Route
              path="/settings"
              element={
                <RoleGuard roles={['admin']}>
                  <SettingsPage />
                </RoleGuard>
              }
            />

            <Route
              path="/transactions"
              element={
                <ModuleGuard module="billing">
                  <RoleGuard roles={['admin']}>
                    <TransactionsPage />
                  </RoleGuard>
                </ModuleGuard>
              }
            />

            <Route
              path="/transactions/dashboard"
              element={
                <ModuleGuard module="billing">
                  <RoleGuard roles={['admin']}>
                    <FinancialDashboardPage />
                  </RoleGuard>
                </ModuleGuard>
              }
            />

            <Route
              path="/care-sessions"
              element={<CareSessionsPage />}
            />

            <Route
              path="/billing-catalog"
              element={<Navigate to="/settings?onglet=tarifs" replace />}
            />

            <Route
              path="/financial-audit"
              element={
                <ModuleGuard module="billing">
                  <RoleGuard roles={['admin']}>
                    <FinancialAuditPage />
                  </RoleGuard>
                </ModuleGuard>
              }
            />

            <Route
              path="/payments"
              element={
                <ModuleGuard module="billing">
                  <RoleGuard roles={['admin']}>
                    <PaymentsPage />
                  </RoleGuard>
                </ModuleGuard>
              }
            />

            <Route
              path="/medical-documents"
              element={
                <ModuleGuard module="medical_documents">
                  <MedicalDocumentsPage />
                </ModuleGuard>
              }
            />

            <Route
              path="/multi-location"
              element={
                <ModuleGuard module="multi_location">
                  <RoleGuard roles={['admin']}>
                    <MultiLocationPage />
                  </RoleGuard>
                </ModuleGuard>
              }
            />

            <Route
              path="/mon-abonnement"
              element={
                <RoleGuard roles={['admin']}>
                  <EstablishmentSubscriptionPage />
                </RoleGuard>
              }
            />

            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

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
      <AbonnementProvider>
      <SettingsProvider>
      <LimitAlertProvider>
      <ForcedLogoutProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <LimitAlertHandler />
          <ForcedLogoutHandler />
          <LimitChecker />
          <AppRouter />
        </BrowserRouter>
      </ForcedLogoutProvider>
      </LimitAlertProvider>
      </SettingsProvider>
      </AbonnementProvider>
      </PersonnelProvider>
    </EtablissementProvider>
    </PatientTransferProvider>
    </AuthProvider>
  );
}