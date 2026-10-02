import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/App.jsx");import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=eac3edba"; const Fragment = __vite__cjsImport0_react_jsxDevRuntime["Fragment"]; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
var _s = $RefreshSig$(), _s2 = $RefreshSig$(), _s3 = $RefreshSig$(), _s4 = $RefreshSig$(), _s5 = $RefreshSig$();
import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate, useLocation } from "/node_modules/.vite/deps/react-router-dom.js?v=eac3edba";
import __vite__cjsImport2_react from "/node_modules/.vite/deps/react.js?v=eac3edba"; const useEffect = __vite__cjsImport2_react["useEffect"]; const useState = __vite__cjsImport2_react["useState"];
import { EtablissementProvider, useEtablissement } from "/src/contexts/EtablissementContext.jsx?t=1790864929375";
import { PersonnelProvider, usePersonnel } from "/src/contexts/PersonnelContext.jsx?t=1790864929375";
import { PatientTransferProvider } from "/src/contexts/PatientTransferContext.jsx";
import { AuthProvider, useAuth } from "/src/contexts/AuthContext.jsx";
import { SettingsProvider } from "/src/contexts/SettingsContext.jsx?t=1790864929375";
import { AbonnementProvider } from "/src/contexts/AbonnementContext.jsx?t=1790864929375";
import { LimitAlertProvider } from "/src/contexts/LimitAlertContext.jsx";
import { ForcedLogoutProvider } from "/src/contexts/ForcedLogoutContext.jsx";
import { Toaster } from "/node_modules/.vite/deps/sonner.js?v=eac3edba";
import ModuleGuard from "/src/components/ModuleGuard.jsx?t=1790864929375";
import LimitAlertHandler from "/src/components/LimitAlertHandler.jsx?t=1790864929375";
import ForcedLogoutHandler from "/src/components/ForcedLogoutHandler.jsx";
import LimitChecker from "/src/components/LimitChecker.jsx?t=1790864929375";
import { Spinner } from "/src/components/ui/Spinner.jsx";
import LayoutNew from "/src/components/LayoutNew.jsx?t=1790864929375";
import EtablissementLoginPage from "/src/pages/EtablissementLoginPage.jsx?t=1790864929375";
import PersonnelLoginPage from "/src/pages/PersonnelLoginPage.jsx?t=1790864929375";
import PersonnelRegisterPage from "/src/pages/PersonnelRegisterPage.jsx?t=1790864929375";
import SuperAdminDashboardPage from "/src/pages/SuperAdminDashboardPage.jsx?t=1790864929375";
import SuperAdminUsersPage from "/src/pages/SuperAdminUsersPage.jsx?t=1790864929375";
import SuperAdminSettingsPage from "/src/pages/SuperAdminSettingsPage.jsx?t=1790864929375";
import SuperadminEtablissementCreatePage from "/src/pages/SuperadminEtablissementCreatePage.jsx?t=1790864929375";
import SuperAdminLoginPage from "/src/pages/SuperAdminLoginPage.jsx";
import SubscriptionsManagementPage from "/src/pages/SubscriptionsManagementPage.jsx";
import EstablishmentSubscriptionPage from "/src/pages/EstablishmentSubscriptionPage.jsx?t=1790864929375";
import DashboardPageWorking from "/src/pages/DashboardPageWorking.jsx?t=1790880196282";
import ConsultationsPageDebug from "/src/pages/ConsultationsPageDebug.jsx?t=1790864929375";
import RegistrePfPage from "/src/pages/RegistrePfPage.jsx?t=1790864929375";
import RegistreCpnEchoPfPage from "/src/pages/RegistreCpnEchoPfPage.jsx?t=1790864929375";
import MaterielPage from "/src/pages/MaterielPage.jsx?t=1790864929375";
import AnalysesRegistrePage from "/src/pages/AnalysesRegistrePage.jsx?t=1790864929375";
import TraitementsPage from "/src/pages/TraitementsPage.jsx?t=1790864929375";
import TraitementPlanPage from "/src/pages/TraitementPlanPage.jsx?t=1790864929375";
import PatientsPage from "/src/pages/PatientsPage.jsx?t=1790864929375";
import WaitingQueuePage from "/src/pages/WaitingQueuePage.jsx?t=1790864929375";
import PharmacyPage from "/src/pages/PharmacyPage.jsx?t=1790864929375";
import MedicinesPage from "/src/pages/MedicinesPage.jsx?t=1790864929375";
import MedicalDocumentsPage from "/src/pages/MedicalDocumentsPage.jsx";
import MultiLocationPage from "/src/pages/MultiLocationPage.jsx";
import RdvPage from "/src/pages/RendezVousPage.jsx?t=1790864929375";
import StatisticsPage from "/src/pages/StatisticsPage.jsx?t=1790864929375";
import UsersPage from "/src/pages/UsersPage.jsx?t=1790864929375";
import SettingsPage from "/src/pages/SettingsPage.jsx?t=1790864929375";
import TransactionsPage from "/src/pages/TransactionsPage.jsx?t=1790864929375";
import PaymentsPage from "/src/pages/PaymentsPage.jsx?t=1790864929375";
import FinancialDashboardPage from "/src/pages/FinancialDashboardPage.jsx?t=1790864929375";
import CareSessionsPage from "/src/pages/CareSessionsPage.jsx?t=1790864929375";
import FinancialAuditPage from "/src/pages/FinancialAuditPage.jsx?t=1790864929375";
const EchoCpnPage = () => /* @__PURE__ */ jsxDEV("div", { className: "p-6", children: [
  /* @__PURE__ */ jsxDEV("h1", { className: "text-2xl font-bold mb-4", children: "Echo CPN" }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 70,
    columnNumber: 5
  }, this),
  /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600", children: "Page Echo CPN en cours de développement..." }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 71,
    columnNumber: 5
  }, this)
] }, void 0, true, {
  fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
  lineNumber: 69,
  columnNumber: 1
}, this);
_c = EchoCpnPage;
function AuthRedirectHandler() {
  _s();
  const navigate = useNavigate();
  useEffect(() => {
    const handler = () => {
      const path = window.location.pathname;
      if (path.startsWith("/tritor52")) {
        navigate("/tritor52/login", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    };
    window.addEventListener("auth:redirect-login", handler);
    return () => window.removeEventListener("auth:redirect-login", handler);
  }, [navigate]);
  return null;
}
_s(AuthRedirectHandler, "0pNeyzXk/ByIxyERsdaIrG6js9s=", false, function() {
  return [useNavigate];
});
_c2 = AuthRedirectHandler;
function EtablissementGuard() {
  _s2();
  const { isAuthenticated, loading } = useEtablissement();
  if (loading) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Spinner, { size: 32 }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 104,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 103,
      columnNumber: 7
    }, this);
  }
  if (!isAuthenticated) {
    return /* @__PURE__ */ jsxDEV(Navigate, { to: "/etablissement-login", replace: true }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 110,
      columnNumber: 12
    }, this);
  }
  return /* @__PURE__ */ jsxDEV(Outlet, {}, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 113,
    columnNumber: 10
  }, this);
}
_s2(EtablissementGuard, "HaeDdsH0SL0spR5/qkO45Fk3gCs=", false, function() {
  return [useEtablissement];
});
_c3 = EtablissementGuard;
function PersonnelGuard() {
  _s3();
  const { isAuthenticated, loading } = usePersonnel();
  if (loading) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Spinner, { size: 32 }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 126,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 125,
      columnNumber: 7
    }, this);
  }
  if (!isAuthenticated) {
    return /* @__PURE__ */ jsxDEV(Navigate, { to: "/login", replace: true }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 132,
      columnNumber: 12
    }, this);
  }
  return /* @__PURE__ */ jsxDEV(Outlet, {}, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 135,
    columnNumber: 10
  }, this);
}
_s3(PersonnelGuard, "PAvePvWUX2B2JdSc/Ecj7wtJ61A=", false, function() {
  return [usePersonnel];
});
_c4 = PersonnelGuard;
function SuperAdminGuard() {
  _s4();
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center bg-gray-900", children: /* @__PURE__ */ jsxDEV(Spinner, { size: 32 }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 144,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 143,
      columnNumber: 7
    }, this);
  }
  if (!isAuthenticated || user?.role !== "superadmin" && user?.role !== "admin") {
    return /* @__PURE__ */ jsxDEV(Navigate, { to: "/tritor52/login", replace: true }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 150,
      columnNumber: 12
    }, this);
  }
  return /* @__PURE__ */ jsxDEV(Outlet, {}, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 153,
    columnNumber: 10
  }, this);
}
_s4(SuperAdminGuard, "7q0flPEpi0wJibJzdagPdtYRDq8=", false, function() {
  return [useAuth];
});
_c5 = SuperAdminGuard;
function AppRouter() {
  _s5();
  const etablissementCtx = useEtablissement();
  const personnelCtx = usePersonnel();
  const location = useLocation();
  const personnel = personnelCtx?.personnel;
  const navigate = useNavigate();
  const [secretRouteEnabled, setSecretRouteEnabled] = useState(false);
  const fromEtablissementLogin = localStorage.getItem("from_etablissement_login") === "true";
  useEffect(() => {
    if (fromEtablissementLogin) {
      localStorage.removeItem("from_etablissement_login");
    }
  }, [fromEtablissementLogin]);
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.code === "Space" && event.shiftKey) {
        event.preventDefault();
        setSecretRouteEnabled(true);
        if (personnel && ["admin", "gerant", "superadmin"].includes(personnel.poste)) {
          const prefill = {
            nom: personnel.nom || personnel.name || personnel.fullname || "",
            email: personnel.email || "",
            personnel_id: personnel.id || personnel.personnel_id || null
          };
          navigate("/tritor52", { state: { prefill } });
        } else {
          navigate("/tritor52");
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate, personnel]);
  const personnelPrefill = personnel ? {
    nom: personnel.nom || personnel.name || personnel.fullname || "",
    email: personnel.email || "",
    personnel_id: personnel.id || personnel.personnel_id || null
  } : null;
  if (!etablissementCtx || !personnelCtx || etablissementCtx.loading || personnelCtx.loading) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex flex-col items-center justify-center bg-slate-50", children: [
      /* @__PURE__ */ jsxDEV(Spinner, { size: 40, className: "mb-3" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 215,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-slate-500 text-xs font-medium", children: "Chargement ..." }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 216,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 214,
      columnNumber: 7
    }, this);
  }
  const { isAuthenticated: etablissementAuth, needsEtablissementReauth } = etablissementCtx;
  const { isAuthenticated: personnelAuth } = personnelCtx;
  const etablissementReady = etablissementAuth && !needsEtablissementReauth;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(AuthRedirectHandler, {}, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 230,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Routes, { children: [
      /* @__PURE__ */ jsxDEV(Route, { path: "/tritor52/login", element: /* @__PURE__ */ jsxDEV(SuperAdminLoginPage, {}, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 234,
        columnNumber: 48
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 234,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(Route, { path: "/tritor52", element: /* @__PURE__ */ jsxDEV(SuperAdminGuard, {}, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 237,
        columnNumber: 42
      }, this), children: [
        /* @__PURE__ */ jsxDEV(Route, { index: true, element: /* @__PURE__ */ jsxDEV(SuperAdminDashboardPage, {}, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 238,
          columnNumber: 33
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 238,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(Route, { path: "utilisateurs", element: /* @__PURE__ */ jsxDEV(SuperAdminUsersPage, {}, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 239,
          columnNumber: 47
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 239,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(Route, { path: "abonnements", element: /* @__PURE__ */ jsxDEV(SubscriptionsManagementPage, {}, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 240,
          columnNumber: 46
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 240,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(Route, { path: "parametres", element: /* @__PURE__ */ jsxDEV(SuperAdminSettingsPage, {}, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 241,
          columnNumber: 45
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 241,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "etablissements/create",
            element: /* @__PURE__ */ jsxDEV(SuperadminEtablissementCreatePage, { enabled: secretRouteEnabled, prefill: personnelPrefill }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 244,
              columnNumber: 22
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 242,
            columnNumber: 11
          },
          this
        )
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 237,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(
        Route,
        {
          path: "/etablissement-login",
          element: etablissementReady ? /* @__PURE__ */ jsxDEV(Navigate, { to: "/login", replace: true }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 253,
            columnNumber: 11
          }, this) : /* @__PURE__ */ jsxDEV(EtablissementLoginPage, {}, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 255,
            columnNumber: 11
          }, this)
        },
        void 0,
        false,
        {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 249,
          columnNumber: 9
        },
        this
      ),
      /* @__PURE__ */ jsxDEV(
        Route,
        {
          path: "/login",
          element: fromEtablissementLogin ? (
            // Si vient de la connexion établissement, toujours afficher la page login personnel
            /* @__PURE__ */ jsxDEV(PersonnelLoginPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 266,
              columnNumber: 11
            }, this)
          ) : etablissementReady ? personnelAuth ? /* @__PURE__ */ jsxDEV(Navigate, { to: "/dashboard", replace: true }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 269,
            columnNumber: 11
          }, this) : /* @__PURE__ */ jsxDEV(PersonnelLoginPage, {}, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 271,
            columnNumber: 11
          }, this) : /* @__PURE__ */ jsxDEV(EtablissementLoginPage, {}, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 274,
            columnNumber: 11
          }, this)
        },
        void 0,
        false,
        {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 261,
          columnNumber: 9
        },
        this
      ),
      /* @__PURE__ */ jsxDEV(
        Route,
        {
          path: "/register",
          element: etablissementReady ? personnelAuth ? /* @__PURE__ */ jsxDEV(Navigate, { to: "/dashboard", replace: true }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 285,
            columnNumber: 11
          }, this) : /* @__PURE__ */ jsxDEV(PersonnelRegisterPage, {}, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 287,
            columnNumber: 11
          }, this) : /* @__PURE__ */ jsxDEV(Navigate, { to: "/etablissement-login", replace: true }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 290,
            columnNumber: 11
          }, this)
        },
        void 0,
        false,
        {
          fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
          lineNumber: 280,
          columnNumber: 9
        },
        this
      ),
      /* @__PURE__ */ jsxDEV(Route, { element: /* @__PURE__ */ jsxDEV(PersonnelGuard, {}, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 296,
        columnNumber: 25
      }, this), children: /* @__PURE__ */ jsxDEV(Route, { element: /* @__PURE__ */ jsxDEV(LayoutNew, {}, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 299,
        columnNumber: 27
      }, this), children: [
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/dashboard",
            element: /* @__PURE__ */ jsxDEV(DashboardPageWorking, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 303,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 301,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/patients",
            element: /* @__PURE__ */ jsxDEV(PatientsPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 308,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 306,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/waiting-queue",
            element: /* @__PURE__ */ jsxDEV(WaitingQueuePage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 313,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 311,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/consultations",
            element: /* @__PURE__ */ jsxDEV(ConsultationsPageDebug, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 318,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 316,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/consultations/:id",
            element: /* @__PURE__ */ jsxDEV(ConsultationsPageDebug, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 323,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 321,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/registre-pf",
            element: /* @__PURE__ */ jsxDEV(RegistrePfPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 328,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 326,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/analyses",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "laboratory", children: /* @__PURE__ */ jsxDEV(AnalysesRegistrePage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 335,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 334,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 331,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/traitements",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "treatments", children: /* @__PURE__ */ jsxDEV(TraitementsPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 344,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 343,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 340,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/traitements/:id/plan",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "treatments", children: /* @__PURE__ */ jsxDEV(TraitementPlanPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 354,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 353,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 350,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/pharmacies",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "pharmacy", children: /* @__PURE__ */ jsxDEV(PharmacyPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 363,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 362,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 359,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/medicaments",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "pharmacy", children: /* @__PURE__ */ jsxDEV(MedicinesPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 372,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 371,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 368,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/medicines",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "pharmacy", children: /* @__PURE__ */ jsxDEV(MedicinesPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 381,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 380,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 377,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/materiel",
            element: /* @__PURE__ */ jsxDEV(MaterielPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 389,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 387,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/rdv",
            element: /* @__PURE__ */ jsxDEV(RdvPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 394,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 392,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/echo-cpn",
            element: /* @__PURE__ */ jsxDEV(EchoCpnPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 399,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 397,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/registre-cpn-echo-pf",
            element: /* @__PURE__ */ jsxDEV(RegistreCpnEchoPfPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 404,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 402,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/statistics",
            element: /* @__PURE__ */ jsxDEV(StatisticsPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 409,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 407,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/users",
            element: /* @__PURE__ */ jsxDEV(UsersPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 414,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 412,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/settings",
            element: /* @__PURE__ */ jsxDEV(SettingsPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 419,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 417,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/transactions",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "billing", children: /* @__PURE__ */ jsxDEV(TransactionsPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 426,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 425,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 422,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/transactions/dashboard",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "billing", children: /* @__PURE__ */ jsxDEV(FinancialDashboardPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 435,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 434,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 431,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/care-sessions",
            element: /* @__PURE__ */ jsxDEV(CareSessionsPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 442,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 440,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/billing-catalog",
            element: /* @__PURE__ */ jsxDEV(Navigate, { to: "/settings?onglet=tarifs", replace: true }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 447,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 445,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/financial-audit",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "billing", children: /* @__PURE__ */ jsxDEV(FinancialAuditPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 454,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 453,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 450,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/payments",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "billing", children: /* @__PURE__ */ jsxDEV(PaymentsPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 463,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 462,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 459,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/medical-documents",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "medical_documents", children: /* @__PURE__ */ jsxDEV(MedicalDocumentsPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 472,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 471,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 468,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/multi-location",
            element: /* @__PURE__ */ jsxDEV(ModuleGuard, { module: "multi_location", children: /* @__PURE__ */ jsxDEV(MultiLocationPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 481,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 480,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 477,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/mon-abonnement",
            element: /* @__PURE__ */ jsxDEV(EstablishmentSubscriptionPage, {}, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 488,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 486,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Route,
          {
            path: "/",
            element: /* @__PURE__ */ jsxDEV(Navigate, { to: "/dashboard", replace: true }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
              lineNumber: 493,
              columnNumber: 24
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
            lineNumber: 491,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 299,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
        lineNumber: 296,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 231,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 229,
    columnNumber: 5
  }, this);
}
_s5(AppRouter, "v7Chq3UlZdpfpuxKNn02He5BDts=", false, function() {
  return [useEtablissement, usePersonnel, useLocation, useNavigate];
});
_c6 = AppRouter;
export default function App() {
  return /* @__PURE__ */ jsxDEV(AuthProvider, { children: /* @__PURE__ */ jsxDEV(PatientTransferProvider, { children: /* @__PURE__ */ jsxDEV(EtablissementProvider, { children: /* @__PURE__ */ jsxDEV(PersonnelProvider, { children: /* @__PURE__ */ jsxDEV(AbonnementProvider, { children: /* @__PURE__ */ jsxDEV(SettingsProvider, { children: /* @__PURE__ */ jsxDEV(LimitAlertProvider, { children: /* @__PURE__ */ jsxDEV(ForcedLogoutProvider, { children: /* @__PURE__ */ jsxDEV(BrowserRouter, { children: [
    /* @__PURE__ */ jsxDEV(Toaster, { position: "top-right" }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 519,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV(LimitAlertHandler, {}, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 520,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV(ForcedLogoutHandler, {}, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 521,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV(LimitChecker, {}, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 522,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV(AppRouter, {}, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
      lineNumber: 523,
      columnNumber: 11
    }, this)
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 518,
    columnNumber: 9
  }, this) }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 517,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 516,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 515,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 514,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 513,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 512,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 511,
    columnNumber: 5
  }, this) }, void 0, false, {
    fileName: "D:/www/Rossini/Salama_front/src/App.jsx",
    lineNumber: 510,
    columnNumber: 5
  }, this);
}
_c7 = App;
var _c, _c2, _c3, _c4, _c5, _c6, _c7;
$RefreshReg$(_c, "EchoCpnPage");
$RefreshReg$(_c2, "AuthRedirectHandler");
$RefreshReg$(_c3, "EtablissementGuard");
$RefreshReg$(_c4, "PersonnelGuard");
$RefreshReg$(_c5, "SuperAdminGuard");
$RefreshReg$(_c6, "AppRouter");
$RefreshReg$(_c7, "App");
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }
  RefreshRuntime.__hmr_import(import.meta.url).then((currentExports) => {
    RefreshRuntime.registerExportsForReactRefresh("D:/www/Rossini/Salama_front/src/App.jsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("D:/www/Rossini/Salama_front/src/App.jsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
function $RefreshReg$(type, id) {
  return RefreshRuntime.register(type, "D:/www/Rossini/Salama_front/src/App.jsx " + id);
}
function $RefreshSig$() {
  return RefreshRuntime.createSignatureFunctionForTransform();
}

//# sourceMappingURL=data:application/json;base64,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QXZELElBQUE7QUFBQSxhQUFBd0QsS0FBQTtBQUFBLGFBQUFDLEtBQUE7QUFBQSxhQUFBQyxLQUFBO0FBQUEsYUFBQUMsS0FBQTtBQUFBLGFBQUFDLEtBQUE7QUFBQSxhQUFBTCxLQUFBIiwibmFtZXMiOlsiQnJvd3NlclJvdXRlciIsIlJvdXRlcyIsIlJvdXRlIiwiTmF2aWdhdGUiLCJPdXRsZXQiLCJ1c2VOYXZpZ2F0ZSIsInVzZUxvY2F0aW9uIiwidXNlRWZmZWN0IiwidXNlU3RhdGUiLCJFdGFibGlzc2VtZW50UHJvdmlkZXIiLCJ1c2VFdGFibGlzc2VtZW50IiwiUGVyc29ubmVsUHJvdmlkZXIiLCJ1c2VQZXJzb25uZWwiLCJQYXRpZW50VHJhbnNmZXJQcm92aWRlciIsIkF1dGhQcm92aWRlciIsInVzZUF1dGgiLCJTZXR0aW5nc1Byb3ZpZGVyIiwiQWJvbm5lbWVudFByb3ZpZGVyIiwiTGltaXRBbGVydFByb3ZpZGVyIiwiRm9yY2VkTG9nb3V0UHJvdmlkZXIiLCJUb2FzdGVyIiwiTW9kdWxlR3VhcmQiLCJMaW1pdEFsZXJ0SGFuZGxlciIsIkZvcmNlZExvZ291dEhhbmRsZXIiLCJMaW1pdENoZWNrZXIiLCJTcGlubmVyIiwiTGF5b3V0TmV3IiwiRXRhYmxpc3NlbWVudExvZ2luUGFnZSIsIlBlcnNvbm5lbExvZ2luUGFnZSIsIlBlcnNvbm5lbFJlZ2lzdGVyUGFnZSIsIlN1cGVyQWRtaW5EYXNoYm9hcmRQYWdlIiwiU3VwZXJBZG1pblVzZXJzUGFnZSIsIlN1cGVyQWRtaW5TZXR0aW5nc1BhZ2UiLCJTdXBlcmFkbWluRXRhYmxpc3NlbWVudENyZWF0ZVBhZ2UiLCJTdXBlckFkbWluTG9naW5QYWdlIiwiU3Vic2NyaXB0aW9uc01hbmFnZW1lbnRQYWdlIiwiRXN0YWJsaXNobWVudFN1YnNjcmlwdGlvblBhZ2UiLCJEYXNoYm9hcmRQYWdlV29ya2luZyIsIkNvbnN1bHRhdGlvbnNQYWdlRGVidWciLCJSZWdpc3RyZVBmUGFnZSIsIlJlZ2lzdHJlQ3BuRWNob1BmUGFnZSIsIk1hdGVyaWVsUGFnZSIsIkFuYWx5c2VzUmVnaXN0cmVQYWdlIiwiVHJhaXRlbWVudHNQYWdlIiwiVHJhaXRlbWVudFBsYW5QYWdlIiwiUGF0aWVudHNQYWdlIiwiV2FpdGluZ1F1ZXVlUGFnZSIsIlBoYXJtYWN5UGFnZSIsIk1lZGljaW5lc1BhZ2UiLCJNZWRpY2FsRG9jdW1lbnRzUGFnZSIsIk11bHRpTG9jYXRpb25QYWdlIiwiUmR2UGFnZSIsIlN0YXRpc3RpY3NQYWdlIiwiVXNlcnNQYWdlIiwiU2V0dGluZ3NQYWdlIiwiVHJhbnNhY3Rpb25zUGFnZSIsIlBheW1lbnRzUGFnZSIsIkZpbmFuY2lhbERhc2hib2FyZFBhZ2UiLCJDYXJlU2Vzc2lvbnNQYWdlIiwiRmluYW5jaWFsQXVkaXRQYWdlIiwiRWNob0NwblBhZ2UiLCJfYyIsIkF1dGhSZWRpcmVjdEhhbmRsZXIiLCJfcyIsIm5hdmlnYXRlIiwiaGFuZGxlciIsInBhdGgiLCJ3aW5kb3ciLCJsb2NhdGlvbiIsInBhdGhuYW1lIiwic3RhcnRzV2l0aCIsInJlcGxhY2UiLCJhZGRFdmVudExpc3RlbmVyIiwicmVtb3ZlRXZlbnRMaXN0ZW5lciIsIkV0YWJsaXNzZW1lbnRHdWFyZCIsIl9zMiIsImlzQXV0aGVudGljYXRlZCIsImxvYWRpbmciLCJQZXJzb25uZWxHdWFyZCIsIl9zMyIsIlN1cGVyQWRtaW5HdWFyZCIsIl9zNCIsInVzZXIiLCJyb2xlIiwiQXBwUm91dGVyIiwiX3M1IiwiZXRhYmxpc3NlbWVudEN0eCIsInBlcnNvbm5lbEN0eCIsInBlcnNvbm5lbCIsInNlY3JldFJvdXRlRW5hYmxlZCIsInNldFNlY3JldFJvdXRlRW5hYmxlZCIsImZyb21FdGFibGlzc2VtZW50TG9naW4iLCJsb2NhbFN0b3JhZ2UiLCJnZXRJdGVtIiwicmVtb3ZlSXRlbSIsImhhbmRsZUtleURvd24iLCJldmVudCIsImNvZGUiLCJzaGlmdEtleSIsInByZXZlbnREZWZhdWx0IiwiaW5jbHVkZXMiLCJwb3N0ZSIsInByZWZpbGwiLCJub20iLCJuYW1lIiwiZnVsbG5hbWUiLCJlbWFpbCIsInBlcnNvbm5lbF9pZCIsImlkIiwic3RhdGUiLCJwZXJzb25uZWxQcmVmaWxsIiwiZXRhYmxpc3NlbWVudEF1dGgiLCJuZWVkc0V0YWJsaXNzZW1lbnRSZWF1dGgiLCJwZXJzb25uZWxBdXRoIiwiZXRhYmxpc3NlbWVudFJlYWR5IiwiQXBwIiwiX2M3IiwiX2MyIiwiX2MzIiwiX2M0IiwiX2M1IiwiX2M2Il0sImlnbm9yZUxpc3QiOltdLCJzb3VyY2VzIjpbIkFwcC5qc3giXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgQnJvd3NlclJvdXRlciwgUm91dGVzLCBSb3V0ZSwgTmF2aWdhdGUsIE91dGxldCwgdXNlTmF2aWdhdGUsIHVzZUxvY2F0aW9uIH0gZnJvbSAncmVhY3Qtcm91dGVyLWRvbSc7XHJcbmltcG9ydCB7IHVzZUVmZmVjdCwgdXNlU3RhdGUgfSBmcm9tICdyZWFjdCc7XHJcbmltcG9ydCB7IEV0YWJsaXNzZW1lbnRQcm92aWRlciwgdXNlRXRhYmxpc3NlbWVudCB9IGZyb20gJy4vY29udGV4dHMvRXRhYmxpc3NlbWVudENvbnRleHQuanN4JztcclxuaW1wb3J0IHsgUGVyc29ubmVsUHJvdmlkZXIsIHVzZVBlcnNvbm5lbCB9IGZyb20gJy4vY29udGV4dHMvUGVyc29ubmVsQ29udGV4dC5qc3gnO1xyXG5pbXBvcnQgeyBQYXRpZW50VHJhbnNmZXJQcm92aWRlciB9IGZyb20gJy4vY29udGV4dHMvUGF0aWVudFRyYW5zZmVyQ29udGV4dC5qc3gnO1xyXG5pbXBvcnQgeyBBdXRoUHJvdmlkZXIsIHVzZUF1dGggfSBmcm9tICcuL2NvbnRleHRzL0F1dGhDb250ZXh0LmpzeCc7XHJcbmltcG9ydCB7IFNldHRpbmdzUHJvdmlkZXIgfSBmcm9tICcuL2NvbnRleHRzL1NldHRpbmdzQ29udGV4dC5qc3gnO1xyXG5pbXBvcnQgeyBBYm9ubmVtZW50UHJvdmlkZXIgfSBmcm9tICcuL2NvbnRleHRzL0Fib25uZW1lbnRDb250ZXh0LmpzeCc7XHJcbmltcG9ydCB7IExpbWl0QWxlcnRQcm92aWRlciB9IGZyb20gJy4vY29udGV4dHMvTGltaXRBbGVydENvbnRleHQuanN4JztcclxuaW1wb3J0IHsgRm9yY2VkTG9nb3V0UHJvdmlkZXIgfSBmcm9tICcuL2NvbnRleHRzL0ZvcmNlZExvZ291dENvbnRleHQuanN4JztcclxuaW1wb3J0IHsgVG9hc3RlciB9IGZyb20gJ3Nvbm5lcic7XHJcbmltcG9ydCBNb2R1bGVHdWFyZCBmcm9tICcuL2NvbXBvbmVudHMvTW9kdWxlR3VhcmQuanN4JztcclxuaW1wb3J0IExpbWl0QWxlcnRIYW5kbGVyIGZyb20gJy4vY29tcG9uZW50cy9MaW1pdEFsZXJ0SGFuZGxlci5qc3gnO1xyXG5pbXBvcnQgRm9yY2VkTG9nb3V0SGFuZGxlciBmcm9tICcuL2NvbXBvbmVudHMvRm9yY2VkTG9nb3V0SGFuZGxlci5qc3gnO1xyXG5pbXBvcnQgTGltaXRDaGVja2VyIGZyb20gJy4vY29tcG9uZW50cy9MaW1pdENoZWNrZXIuanN4JztcclxuaW1wb3J0IHsgU3Bpbm5lciB9IGZyb20gJy4vY29tcG9uZW50cy91aS9TcGlubmVyLmpzeCc7XHJcblxyXG5pbXBvcnQgTGF5b3V0TmV3IGZyb20gJy4vY29tcG9uZW50cy9MYXlvdXROZXcnO1xyXG5cclxuaW1wb3J0IEV0YWJsaXNzZW1lbnRMb2dpblBhZ2UgZnJvbSAnLi9wYWdlcy9FdGFibGlzc2VtZW50TG9naW5QYWdlLmpzeCc7XHJcbmltcG9ydCBQZXJzb25uZWxMb2dpblBhZ2UgZnJvbSAnLi9wYWdlcy9QZXJzb25uZWxMb2dpblBhZ2UuanN4JztcclxuaW1wb3J0IFBlcnNvbm5lbFJlZ2lzdGVyUGFnZSBmcm9tICcuL3BhZ2VzL1BlcnNvbm5lbFJlZ2lzdGVyUGFnZS5qc3gnO1xyXG5pbXBvcnQgU3VwZXJBZG1pbkRhc2hib2FyZFBhZ2UgZnJvbSAnLi9wYWdlcy9TdXBlckFkbWluRGFzaGJvYXJkUGFnZS5qc3gnO1xyXG5pbXBvcnQgU3VwZXJBZG1pblVzZXJzUGFnZSBmcm9tICcuL3BhZ2VzL1N1cGVyQWRtaW5Vc2Vyc1BhZ2UuanN4JztcclxuaW1wb3J0IFN1cGVyQWRtaW5TZXR0aW5nc1BhZ2UgZnJvbSAnLi9wYWdlcy9TdXBlckFkbWluU2V0dGluZ3NQYWdlLmpzeCc7XHJcbmltcG9ydCBTdXBlcmFkbWluRXRhYmxpc3NlbWVudENyZWF0ZVBhZ2UgZnJvbSAnLi9wYWdlcy9TdXBlcmFkbWluRXRhYmxpc3NlbWVudENyZWF0ZVBhZ2UuanN4JztcclxuaW1wb3J0IFN1cGVyQWRtaW5Mb2dpblBhZ2UgZnJvbSAnLi9wYWdlcy9TdXBlckFkbWluTG9naW5QYWdlLmpzeCc7XHJcbmltcG9ydCBTdWJzY3JpcHRpb25zTWFuYWdlbWVudFBhZ2UgZnJvbSAnLi9wYWdlcy9TdWJzY3JpcHRpb25zTWFuYWdlbWVudFBhZ2UuanN4JztcclxuaW1wb3J0IEVzdGFibGlzaG1lbnRTdWJzY3JpcHRpb25QYWdlIGZyb20gJy4vcGFnZXMvRXN0YWJsaXNobWVudFN1YnNjcmlwdGlvblBhZ2UuanN4JztcclxuXHJcbi8vIFBhZ2VzIGV4aXN0YW50ZXNcclxuaW1wb3J0IERhc2hib2FyZFBhZ2VXb3JraW5nIGZyb20gJy4vcGFnZXMvRGFzaGJvYXJkUGFnZVdvcmtpbmcnO1xyXG5pbXBvcnQgQ29uc3VsdGF0aW9uc1BhZ2VEZWJ1ZyBmcm9tICcuL3BhZ2VzL0NvbnN1bHRhdGlvbnNQYWdlRGVidWcnO1xyXG5pbXBvcnQgUmVnaXN0cmVQZlBhZ2UgZnJvbSAnLi9wYWdlcy9SZWdpc3RyZVBmUGFnZSc7XHJcbmltcG9ydCBSZWdpc3RyZUNwbkVjaG9QZlBhZ2UgZnJvbSAnLi9wYWdlcy9SZWdpc3RyZUNwbkVjaG9QZlBhZ2UnO1xyXG5pbXBvcnQgTWF0ZXJpZWxQYWdlIGZyb20gJy4vcGFnZXMvTWF0ZXJpZWxQYWdlJztcclxuaW1wb3J0IEFuYWx5c2VzUmVnaXN0cmVQYWdlIGZyb20gJy4vcGFnZXMvQW5hbHlzZXNSZWdpc3RyZVBhZ2UnO1xyXG5pbXBvcnQgVHJhaXRlbWVudHNQYWdlIGZyb20gJy4vcGFnZXMvVHJhaXRlbWVudHNQYWdlJztcclxuaW1wb3J0IFRyYWl0ZW1lbnRQbGFuUGFnZSBmcm9tICcuL3BhZ2VzL1RyYWl0ZW1lbnRQbGFuUGFnZSc7XHJcbmltcG9ydCBQYXRpZW50c1BhZ2UgZnJvbSAnLi9wYWdlcy9QYXRpZW50c1BhZ2UnO1xyXG5pbXBvcnQgV2FpdGluZ1F1ZXVlUGFnZSBmcm9tICcuL3BhZ2VzL1dhaXRpbmdRdWV1ZVBhZ2UnO1xyXG5cclxuLy8gTW9kdWxlIHBoYXJtYWNpZVxyXG5pbXBvcnQgUGhhcm1hY3lQYWdlIGZyb20gJy4vcGFnZXMvUGhhcm1hY3lQYWdlJztcclxuaW1wb3J0IE1lZGljaW5lc1BhZ2UgZnJvbSAnLi9wYWdlcy9NZWRpY2luZXNQYWdlJztcclxuXHJcbi8vIE1vZHVsZSBkb2N1bWVudHMgbcOpZGljYXV4XHJcbmltcG9ydCBNZWRpY2FsRG9jdW1lbnRzUGFnZSBmcm9tICcuL3BhZ2VzL01lZGljYWxEb2N1bWVudHNQYWdlJztcclxuXHJcbi8vIE1vZHVsZSBtdWx0aS1zaXRlc1xyXG5pbXBvcnQgTXVsdGlMb2NhdGlvblBhZ2UgZnJvbSAnLi9wYWdlcy9NdWx0aUxvY2F0aW9uUGFnZSc7XHJcblxyXG4vLyBNb2R1bGUgcmVuZGV6LXZvdXNcclxuaW1wb3J0IFJkdlBhZ2UgZnJvbSAnLi9wYWdlcy9SZW5kZXpWb3VzUGFnZSc7XHJcblxyXG4vLyBNb2R1bGUgc3RhdGlzdGlxdWVzXHJcbmltcG9ydCBTdGF0aXN0aWNzUGFnZSBmcm9tICcuL3BhZ2VzL1N0YXRpc3RpY3NQYWdlJztcclxuXHJcbi8vIFBhZ2VzIGFkbWluICYgZmluYW5jZXNcclxuaW1wb3J0IFVzZXJzUGFnZSBmcm9tICcuL3BhZ2VzL1VzZXJzUGFnZSc7XHJcbmltcG9ydCBTZXR0aW5nc1BhZ2UgZnJvbSAnLi9wYWdlcy9TZXR0aW5nc1BhZ2UnO1xyXG5pbXBvcnQgVHJhbnNhY3Rpb25zUGFnZSBmcm9tICcuL3BhZ2VzL1RyYW5zYWN0aW9uc1BhZ2UnO1xyXG5pbXBvcnQgUGF5bWVudHNQYWdlIGZyb20gJy4vcGFnZXMvUGF5bWVudHNQYWdlJztcclxuaW1wb3J0IEZpbmFuY2lhbERhc2hib2FyZFBhZ2UgZnJvbSAnLi9wYWdlcy9GaW5hbmNpYWxEYXNoYm9hcmRQYWdlJztcclxuaW1wb3J0IENhcmVTZXNzaW9uc1BhZ2UgZnJvbSAnLi9wYWdlcy9DYXJlU2Vzc2lvbnNQYWdlJztcclxuaW1wb3J0IEZpbmFuY2lhbEF1ZGl0UGFnZSBmcm9tICcuL3BhZ2VzL0ZpbmFuY2lhbEF1ZGl0UGFnZSc7XHJcblxyXG5jb25zdCBFY2hvQ3BuUGFnZSA9ICgpID0+IChcclxuICA8ZGl2IGNsYXNzTmFtZT1cInAtNlwiPlxyXG4gICAgPGgxIGNsYXNzTmFtZT1cInRleHQtMnhsIGZvbnQtYm9sZCBtYi00XCI+RWNobyBDUE48L2gxPlxyXG4gICAgPHAgY2xhc3NOYW1lPVwidGV4dC1ncmF5LTYwMFwiPlBhZ2UgRWNobyBDUE4gZW4gY291cnMgZGUgZMOpdmVsb3BwZW1lbnQuLi48L3A+XHJcbiAgPC9kaXY+XHJcbik7XHJcblxyXG4vLyDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIBcclxuLy8gR3VhcmQgw6l0YWJsaXNzZW1lbnRcclxuLy8g4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSAXHJcblxyXG5mdW5jdGlvbiBBdXRoUmVkaXJlY3RIYW5kbGVyKCkge1xyXG4gIGNvbnN0IG5hdmlnYXRlID0gdXNlTmF2aWdhdGUoKTtcclxuXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIGNvbnN0IGhhbmRsZXIgPSAoKSA9PiB7XHJcbiAgICAgIGNvbnN0IHBhdGggPSB3aW5kb3cubG9jYXRpb24ucGF0aG5hbWU7XHJcbiAgICAgIGlmIChwYXRoLnN0YXJ0c1dpdGgoJy90cml0b3I1MicpKSB7XHJcbiAgICAgICAgbmF2aWdhdGUoJy90cml0b3I1Mi9sb2dpbicsIHsgcmVwbGFjZTogdHJ1ZSB9KTtcclxuICAgICAgfSBlbHNlIHtcclxuICAgICAgICBuYXZpZ2F0ZSgnL2xvZ2luJywgeyByZXBsYWNlOiB0cnVlIH0pO1xyXG4gICAgICB9XHJcbiAgICB9O1xyXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2F1dGg6cmVkaXJlY3QtbG9naW4nLCBoYW5kbGVyKTtcclxuICAgIHJldHVybiAoKSA9PiB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcignYXV0aDpyZWRpcmVjdC1sb2dpbicsIGhhbmRsZXIpO1xyXG4gIH0sIFtuYXZpZ2F0ZV0pO1xyXG5cclxuICByZXR1cm4gbnVsbDtcclxufVxyXG5cclxuZnVuY3Rpb24gRXRhYmxpc3NlbWVudEd1YXJkKCkge1xyXG4gIGNvbnN0IHsgaXNBdXRoZW50aWNhdGVkLCBsb2FkaW5nIH0gPSB1c2VFdGFibGlzc2VtZW50KCk7XHJcblxyXG4gIGlmIChsb2FkaW5nKSB7XHJcbiAgICByZXR1cm4gKFxyXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cIm1pbi1oLXNjcmVlbiBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlclwiPlxyXG4gICAgICAgIDxTcGlubmVyIHNpemU9ezMyfSAvPlxyXG4gICAgICA8L2Rpdj5cclxuICAgICk7XHJcbiAgfVxyXG5cclxuICBpZiAoIWlzQXV0aGVudGljYXRlZCkge1xyXG4gICAgcmV0dXJuIDxOYXZpZ2F0ZSB0bz1cIi9ldGFibGlzc2VtZW50LWxvZ2luXCIgcmVwbGFjZSAvPjtcclxuICB9XHJcblxyXG4gIHJldHVybiA8T3V0bGV0IC8+O1xyXG59XHJcblxyXG4vLyDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIBcclxuLy8gR3VhcmQgcGVyc29ubmVsXHJcbi8vIOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgFxyXG5cclxuZnVuY3Rpb24gUGVyc29ubmVsR3VhcmQoKSB7XHJcbiAgY29uc3QgeyBpc0F1dGhlbnRpY2F0ZWQsIGxvYWRpbmcgfSA9IHVzZVBlcnNvbm5lbCgpO1xyXG5cclxuICBpZiAobG9hZGluZykge1xyXG4gICAgcmV0dXJuIChcclxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJtaW4taC1zY3JlZW4gZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXJcIj5cclxuICAgICAgICA8U3Bpbm5lciBzaXplPXszMn0gLz5cclxuICAgICAgPC9kaXY+XHJcbiAgICApO1xyXG4gIH1cclxuXHJcbiAgaWYgKCFpc0F1dGhlbnRpY2F0ZWQpIHtcclxuICAgIHJldHVybiA8TmF2aWdhdGUgdG89XCIvbG9naW5cIiByZXBsYWNlIC8+O1xyXG4gIH1cclxuXHJcbiAgcmV0dXJuIDxPdXRsZXQgLz47XHJcbn1cclxuXHJcbmZ1bmN0aW9uIFN1cGVyQWRtaW5HdWFyZCgpIHtcclxuICBjb25zdCB7IGlzQXV0aGVudGljYXRlZCwgdXNlciwgbG9hZGluZyB9ID0gdXNlQXV0aCgpO1xyXG5cclxuICBpZiAobG9hZGluZykge1xyXG4gICAgcmV0dXJuIChcclxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJtaW4taC1zY3JlZW4gZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgYmctZ3JheS05MDBcIj5cclxuICAgICAgICA8U3Bpbm5lciBzaXplPXszMn0gLz5cclxuICAgICAgPC9kaXY+XHJcbiAgICApO1xyXG4gIH1cclxuXHJcbiAgaWYgKCFpc0F1dGhlbnRpY2F0ZWQgfHwgKHVzZXI/LnJvbGUgIT09ICdzdXBlcmFkbWluJyAmJiB1c2VyPy5yb2xlICE9PSAnYWRtaW4nKSkge1xyXG4gICAgcmV0dXJuIDxOYXZpZ2F0ZSB0bz1cIi90cml0b3I1Mi9sb2dpblwiIHJlcGxhY2UgLz47XHJcbiAgfVxyXG5cclxuICByZXR1cm4gPE91dGxldCAvPjtcclxufVxyXG5cclxuLy8g4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSAXHJcbi8vIFJvdXRlciBwcmluY2lwYWxcclxuLy8g4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSAXHJcblxyXG5mdW5jdGlvbiBBcHBSb3V0ZXIoKSB7XHJcbiAgY29uc3QgZXRhYmxpc3NlbWVudEN0eCA9IHVzZUV0YWJsaXNzZW1lbnQoKTtcclxuICBjb25zdCBwZXJzb25uZWxDdHggPSB1c2VQZXJzb25uZWwoKTtcclxuICBjb25zdCBsb2NhdGlvbiA9IHVzZUxvY2F0aW9uKCk7XHJcblxyXG4gIC8vIOKaoO+4jyBSw6hnbGUgZGVzIEhvb2tzIDogYXVjdW4gYHJldHVybmAgYW50aWNpcMOpIG5lIGRvaXQgcHLDqWPDqWRlciB1biBhcHBlbCBkZSBob29rLlxyXG4gIC8vIExlIHNwaW5uZXIgZGUgc2Vzc2lvbiBlc3QgZG9uYyBkZXNjZW5kdSBzb3VzIGxlcyB1c2VTdGF0ZS91c2VFZmZlY3QgY2ktZGVzc291c1xyXG4gIC8vIChzaW5vbiBsZXMgaG9va3MgYXBwYXJhaXNzYWllbnQvZGlzcGFyYWlzc2FpZW50IGQndW4gcmVuZHUgw6AgbCdhdXRyZSkuXHJcbiAgY29uc3QgcGVyc29ubmVsID0gcGVyc29ubmVsQ3R4Py5wZXJzb25uZWw7XHJcbiAgY29uc3QgbmF2aWdhdGUgPSB1c2VOYXZpZ2F0ZSgpO1xyXG4gIGNvbnN0IFtzZWNyZXRSb3V0ZUVuYWJsZWQsIHNldFNlY3JldFJvdXRlRW5hYmxlZF0gPSB1c2VTdGF0ZShmYWxzZSk7XHJcbiAgXHJcbiAgLy8gVsOpcmlmaWVyIHNpIGwndXRpbGlzYXRldXIgdmllbnQgZGUgbGEgY29ubmV4aW9uIMOpdGFibGlzc2VtZW50IHZpYSBsb2NhbFN0b3JhZ2VcclxuICBjb25zdCBmcm9tRXRhYmxpc3NlbWVudExvZ2luID0gbG9jYWxTdG9yYWdlLmdldEl0ZW0oJ2Zyb21fZXRhYmxpc3NlbWVudF9sb2dpbicpID09PSAndHJ1ZSc7XHJcbiAgXHJcbiAgLy8gTmV0dG95ZXIgbGUgZmxhZyBhcHLDqHMgbCdhdm9pciBsdVxyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBpZiAoZnJvbUV0YWJsaXNzZW1lbnRMb2dpbikge1xyXG4gICAgICBsb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbSgnZnJvbV9ldGFibGlzc2VtZW50X2xvZ2luJyk7XHJcbiAgICB9XHJcbiAgfSwgW2Zyb21FdGFibGlzc2VtZW50TG9naW5dKTtcclxuXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIGNvbnN0IGhhbmRsZUtleURvd24gPSAoZXZlbnQpID0+IHtcclxuICAgICAgaWYgKGV2ZW50LmNvZGUgPT09ICdTcGFjZScgJiYgZXZlbnQuc2hpZnRLZXkpIHtcclxuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xyXG4gICAgICAgIHNldFNlY3JldFJvdXRlRW5hYmxlZCh0cnVlKTtcclxuXHJcbiAgICAgICAgaWYgKHBlcnNvbm5lbCAmJiBbJ2FkbWluJywgJ2dlcmFudCcsICdzdXBlcmFkbWluJ10uaW5jbHVkZXMocGVyc29ubmVsLnBvc3RlKSkge1xyXG4gICAgICAgICAgY29uc3QgcHJlZmlsbCA9IHtcclxuICAgICAgICAgICAgbm9tOiBwZXJzb25uZWwubm9tIHx8IHBlcnNvbm5lbC5uYW1lIHx8IHBlcnNvbm5lbC5mdWxsbmFtZSB8fCAnJyxcclxuICAgICAgICAgICAgZW1haWw6IHBlcnNvbm5lbC5lbWFpbCB8fCAnJyxcclxuICAgICAgICAgICAgcGVyc29ubmVsX2lkOiBwZXJzb25uZWwuaWQgfHwgcGVyc29ubmVsLnBlcnNvbm5lbF9pZCB8fCBudWxsLFxyXG4gICAgICAgICAgfTtcclxuICAgICAgICAgIG5hdmlnYXRlKCcvdHJpdG9yNTInLCB7IHN0YXRlOiB7IHByZWZpbGwgfSB9KTtcclxuICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgbmF2aWdhdGUoJy90cml0b3I1MicpO1xyXG4gICAgICAgIH1cclxuICAgICAgfVxyXG4gICAgfTtcclxuXHJcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIGhhbmRsZUtleURvd24pO1xyXG4gICAgcmV0dXJuICgpID0+IHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgaGFuZGxlS2V5RG93bik7XHJcbiAgfSwgW25hdmlnYXRlLCBwZXJzb25uZWxdKTtcclxuXHJcbiAgY29uc3QgcGVyc29ubmVsUHJlZmlsbCA9IHBlcnNvbm5lbCA/IHtcclxuICAgIG5vbTogcGVyc29ubmVsLm5vbSB8fCBwZXJzb25uZWwubmFtZSB8fCBwZXJzb25uZWwuZnVsbG5hbWUgfHwgJycsXHJcbiAgICBlbWFpbDogcGVyc29ubmVsLmVtYWlsIHx8ICcnLFxyXG4gICAgcGVyc29ubmVsX2lkOiBwZXJzb25uZWwuaWQgfHwgcGVyc29ubmVsLnBlcnNvbm5lbF9pZCB8fCBudWxsLFxyXG4gIH0gOiBudWxsO1xyXG5cclxuICAvLyBDaGFyZ2VtZW50IGRlIGxhIHNlc3Npb24g4oCUIGRvaXQgcmVzdGVyIEFQUsOIUyB0b3VzIGxlcyBob29rcyBkdSBjb21wb3NhbnQuXHJcbiAgaWYgKCFldGFibGlzc2VtZW50Q3R4IHx8ICFwZXJzb25uZWxDdHggfHwgZXRhYmxpc3NlbWVudEN0eC5sb2FkaW5nIHx8IHBlcnNvbm5lbEN0eC5sb2FkaW5nKSB7XHJcbiAgICByZXR1cm4gKFxyXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cIm1pbi1oLXNjcmVlbiBmbGV4IGZsZXgtY29sIGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciBiZy1zbGF0ZS01MFwiPlxyXG4gICAgICAgIDxTcGlubmVyIHNpemU9ezQwfSBjbGFzc05hbWU9XCJtYi0zXCIgLz5cclxuICAgICAgICA8cCBjbGFzc05hbWU9XCJ0ZXh0LXNsYXRlLTUwMCB0ZXh0LXhzIGZvbnQtbWVkaXVtXCI+Q2hhcmdlbWVudCAuLi48L3A+XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgKTtcclxuICB9XHJcblxyXG4gIGNvbnN0IHsgaXNBdXRoZW50aWNhdGVkOiBldGFibGlzc2VtZW50QXV0aCwgbmVlZHNFdGFibGlzc2VtZW50UmVhdXRoIH0gPSBldGFibGlzc2VtZW50Q3R4O1xyXG4gIGNvbnN0IHsgaXNBdXRoZW50aWNhdGVkOiBwZXJzb25uZWxBdXRoIH0gPSBwZXJzb25uZWxDdHg7XHJcblxyXG4gIC8vIEFwcGFyZWlsIGxpZSBhIHVuIGV0YWJsaXNzZW1lbnQgRVQgY3JlZGVudGlhbCBlbmNvcmUgdmFsYWJsZS4gQydlc3QgbGUgc2V1bFxyXG4gIC8vIGV0YXQgcXVpIGF1dG9yaXNlIGRpcmVjdGVtZW50IGwnZWNyYW4gZGUgY29ubmV4aW9uIHBlcnNvbm5lbC5cclxuICBjb25zdCBldGFibGlzc2VtZW50UmVhZHkgPSBldGFibGlzc2VtZW50QXV0aCAmJiAhbmVlZHNFdGFibGlzc2VtZW50UmVhdXRoO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgICA8PlxyXG4gICAgICA8QXV0aFJlZGlyZWN0SGFuZGxlciAvPlxyXG4gICAgICA8Um91dGVzPlxyXG5cclxuICAgICAgICB7LyogU3VwZXIgQWRtaW4gbG9naW4gKi99XHJcbiAgICAgICAgPFJvdXRlIHBhdGg9XCIvdHJpdG9yNTIvbG9naW5cIiBlbGVtZW50PXs8U3VwZXJBZG1pbkxvZ2luUGFnZSAvPn0gLz5cclxuXHJcbiAgICAgICAgey8qIFN1cGVyIEFkbWluIGRhc2hib2FyZCAmIHN1Yi1yb3V0ZXMgLSBwcm90w6lnw6kgcGFyIFN1cGVyQWRtaW5HdWFyZCAqL31cclxuICAgICAgICA8Um91dGUgcGF0aD1cIi90cml0b3I1MlwiIGVsZW1lbnQ9ezxTdXBlckFkbWluR3VhcmQgLz59PlxyXG4gICAgICAgICAgPFJvdXRlIGluZGV4IGVsZW1lbnQ9ezxTdXBlckFkbWluRGFzaGJvYXJkUGFnZSAvPn0gLz5cclxuICAgICAgICAgIDxSb3V0ZSBwYXRoPVwidXRpbGlzYXRldXJzXCIgZWxlbWVudD17PFN1cGVyQWRtaW5Vc2Vyc1BhZ2UgLz59IC8+XHJcbiAgICAgICAgICA8Um91dGUgcGF0aD1cImFib25uZW1lbnRzXCIgZWxlbWVudD17PFN1YnNjcmlwdGlvbnNNYW5hZ2VtZW50UGFnZSAvPn0gLz5cclxuICAgICAgICAgIDxSb3V0ZSBwYXRoPVwicGFyYW1ldHJlc1wiIGVsZW1lbnQ9ezxTdXBlckFkbWluU2V0dGluZ3NQYWdlIC8+fSAvPlxyXG4gICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgIHBhdGg9XCJldGFibGlzc2VtZW50cy9jcmVhdGVcIlxyXG4gICAgICAgICAgICBlbGVtZW50PXs8U3VwZXJhZG1pbkV0YWJsaXNzZW1lbnRDcmVhdGVQYWdlIGVuYWJsZWQ9e3NlY3JldFJvdXRlRW5hYmxlZH0gcHJlZmlsbD17cGVyc29ubmVsUHJlZmlsbH0gLz59XHJcbiAgICAgICAgICAvPlxyXG4gICAgICAgIDwvUm91dGU+XHJcblxyXG4gICAgICAgIHsvKiBMb2dpbiDDqXRhYmxpc3NlbWVudCAqL31cclxuICAgICAgICA8Um91dGVcclxuICAgICAgICAgIHBhdGg9XCIvZXRhYmxpc3NlbWVudC1sb2dpblwiXHJcbiAgICAgICAgICBlbGVtZW50PXtcclxuICAgICAgICAgICAgZXRhYmxpc3NlbWVudFJlYWR5ID8gKFxyXG4gICAgICAgICAgICAgIDxOYXZpZ2F0ZSB0bz1cIi9sb2dpblwiIHJlcGxhY2UgLz5cclxuICAgICAgICAgICAgKSA6IChcclxuICAgICAgICAgICAgICA8RXRhYmxpc3NlbWVudExvZ2luUGFnZSAvPlxyXG4gICAgICAgICAgICApXHJcbiAgICAgICAgICB9XHJcbiAgICAgICAgLz5cclxuXHJcbiAgICAgICAgey8qIExvZ2luIHBlcnNvbm5lbCAqL31cclxuICAgICAgICA8Um91dGVcclxuICAgICAgICAgIHBhdGg9XCIvbG9naW5cIlxyXG4gICAgICAgICAgZWxlbWVudD17XHJcbiAgICAgICAgICAgIGZyb21FdGFibGlzc2VtZW50TG9naW4gPyAoXHJcbiAgICAgICAgICAgICAgLy8gU2kgdmllbnQgZGUgbGEgY29ubmV4aW9uIMOpdGFibGlzc2VtZW50LCB0b3Vqb3VycyBhZmZpY2hlciBsYSBwYWdlIGxvZ2luIHBlcnNvbm5lbFxyXG4gICAgICAgICAgICAgIDxQZXJzb25uZWxMb2dpblBhZ2UgLz5cclxuICAgICAgICAgICAgKSA6IGV0YWJsaXNzZW1lbnRSZWFkeSA/IChcclxuICAgICAgICAgICAgICBwZXJzb25uZWxBdXRoID8gKFxyXG4gICAgICAgICAgICAgICAgPE5hdmlnYXRlIHRvPVwiL2Rhc2hib2FyZFwiIHJlcGxhY2UgLz5cclxuICAgICAgICAgICAgICApIDogKFxyXG4gICAgICAgICAgICAgICAgPFBlcnNvbm5lbExvZ2luUGFnZSAvPlxyXG4gICAgICAgICAgICAgIClcclxuICAgICAgICAgICAgKSA6IChcclxuICAgICAgICAgICAgICA8RXRhYmxpc3NlbWVudExvZ2luUGFnZSAvPlxyXG4gICAgICAgICAgICApXHJcbiAgICAgICAgICB9XHJcbiAgICAgICAgLz5cclxuXHJcbiAgICAgICAgey8qIFJlZ2lzdGVyIHBlcnNvbm5lbCAqL31cclxuICAgICAgICA8Um91dGVcclxuICAgICAgICAgIHBhdGg9XCIvcmVnaXN0ZXJcIlxyXG4gICAgICAgICAgZWxlbWVudD17XHJcbiAgICAgICAgICAgIGV0YWJsaXNzZW1lbnRSZWFkeSA/IChcclxuICAgICAgICAgICAgICBwZXJzb25uZWxBdXRoID8gKFxyXG4gICAgICAgICAgICAgICAgPE5hdmlnYXRlIHRvPVwiL2Rhc2hib2FyZFwiIHJlcGxhY2UgLz5cclxuICAgICAgICAgICAgICApIDogKFxyXG4gICAgICAgICAgICAgICAgPFBlcnNvbm5lbFJlZ2lzdGVyUGFnZSAvPlxyXG4gICAgICAgICAgICAgIClcclxuICAgICAgICAgICAgKSA6IChcclxuICAgICAgICAgICAgICA8TmF2aWdhdGUgdG89XCIvZXRhYmxpc3NlbWVudC1sb2dpblwiIHJlcGxhY2UgLz5cclxuICAgICAgICAgICAgKVxyXG4gICAgICAgICAgfVxyXG4gICAgICAgIC8+XHJcblxyXG4gICAgICAgIHsvKiBQcm90ZWN0aW9uIHBlcnNvbm5lbCB1bmlxdWVtZW50IC0gbCfDqXRhYmxpc3NlbWVudCBkb2l0IMOqdHJlIGNvbm5lY3TDqSB2aWEgbGUgbG9naW4gcGVyc29ubmVsICovfVxyXG4gICAgICAgIDxSb3V0ZSBlbGVtZW50PXs8UGVyc29ubmVsR3VhcmQgLz59PlxyXG5cclxuICAgICAgICAgIHsvKiBMYXlvdXQgcHJpbmNpcGFsICovfVxyXG4gICAgICAgICAgPFJvdXRlIGVsZW1lbnQ9ezxMYXlvdXROZXcgLz59PlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9kYXNoYm9hcmRcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9ezxEYXNoYm9hcmRQYWdlV29ya2luZyAvPn1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvcGF0aWVudHNcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9ezxQYXRpZW50c1BhZ2UgLz59XHJcbiAgICAgICAgICAgIC8+XHJcblxyXG4gICAgICAgICAgICA8Um91dGVcclxuICAgICAgICAgICAgICBwYXRoPVwiL3dhaXRpbmctcXVldWVcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9ezxXYWl0aW5nUXVldWVQYWdlIC8+fVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9jb25zdWx0YXRpb25zXCJcclxuICAgICAgICAgICAgICBlbGVtZW50PXs8Q29uc3VsdGF0aW9uc1BhZ2VEZWJ1ZyAvPn1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvY29uc3VsdGF0aW9ucy86aWRcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9ezxDb25zdWx0YXRpb25zUGFnZURlYnVnIC8+fVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9yZWdpc3RyZS1wZlwiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17PFJlZ2lzdHJlUGZQYWdlIC8+fVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9hbmFseXNlc1wiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17XHJcbiAgICAgICAgICAgICAgICA8TW9kdWxlR3VhcmQgbW9kdWxlPVwibGFib3JhdG9yeVwiPlxyXG4gICAgICAgICAgICAgICAgICA8QW5hbHlzZXNSZWdpc3RyZVBhZ2UgLz5cclxuICAgICAgICAgICAgICAgIDwvTW9kdWxlR3VhcmQ+XHJcbiAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi90cmFpdGVtZW50c1wiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17XHJcbiAgICAgICAgICAgICAgICA8TW9kdWxlR3VhcmQgbW9kdWxlPVwidHJlYXRtZW50c1wiPlxyXG4gICAgICAgICAgICAgICAgICA8VHJhaXRlbWVudHNQYWdlIC8+XHJcbiAgICAgICAgICAgICAgICA8L01vZHVsZUd1YXJkPlxyXG4gICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIHsvKiBQbGFuIGRlIHRyYWl0ZW1lbnQgOiDDqWRpdGlvbiBkdSBwbGFuICsgc3VpdmkgZGVzIGNvbnN0YW50ZXMgKi99XHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvdHJhaXRlbWVudHMvOmlkL3BsYW5cIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9e1xyXG4gICAgICAgICAgICAgICAgPE1vZHVsZUd1YXJkIG1vZHVsZT1cInRyZWF0bWVudHNcIj5cclxuICAgICAgICAgICAgICAgICAgPFRyYWl0ZW1lbnRQbGFuUGFnZSAvPlxyXG4gICAgICAgICAgICAgICAgPC9Nb2R1bGVHdWFyZD5cclxuICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIC8+XHJcblxyXG4gICAgICAgICAgICA8Um91dGVcclxuICAgICAgICAgICAgICBwYXRoPVwiL3BoYXJtYWNpZXNcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9e1xyXG4gICAgICAgICAgICAgICAgPE1vZHVsZUd1YXJkIG1vZHVsZT1cInBoYXJtYWN5XCI+XHJcbiAgICAgICAgICAgICAgICAgIDxQaGFybWFjeVBhZ2UgLz5cclxuICAgICAgICAgICAgICAgIDwvTW9kdWxlR3VhcmQ+XHJcbiAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9tZWRpY2FtZW50c1wiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17XHJcbiAgICAgICAgICAgICAgICA8TW9kdWxlR3VhcmQgbW9kdWxlPVwicGhhcm1hY3lcIj5cclxuICAgICAgICAgICAgICAgICAgPE1lZGljaW5lc1BhZ2UgLz5cclxuICAgICAgICAgICAgICAgIDwvTW9kdWxlR3VhcmQ+XHJcbiAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9tZWRpY2luZXNcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9e1xyXG4gICAgICAgICAgICAgICAgPE1vZHVsZUd1YXJkIG1vZHVsZT1cInBoYXJtYWN5XCI+XHJcbiAgICAgICAgICAgICAgICAgIDxNZWRpY2luZXNQYWdlIC8+XHJcbiAgICAgICAgICAgICAgICA8L01vZHVsZUd1YXJkPlxyXG4gICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgLz5cclxuXHJcblxyXG4gICAgICAgICAgICA8Um91dGVcclxuICAgICAgICAgICAgICBwYXRoPVwiL21hdGVyaWVsXCJcclxuICAgICAgICAgICAgICBlbGVtZW50PXs8TWF0ZXJpZWxQYWdlIC8+fVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9yZHZcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9ezxSZHZQYWdlIC8+fVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9lY2hvLWNwblwiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17PEVjaG9DcG5QYWdlIC8+fVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9yZWdpc3RyZS1jcG4tZWNoby1wZlwiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17PFJlZ2lzdHJlQ3BuRWNob1BmUGFnZSAvPn1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvc3RhdGlzdGljc1wiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17PFN0YXRpc3RpY3NQYWdlIC8+fVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi91c2Vyc1wiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17PFVzZXJzUGFnZSAvPn1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvc2V0dGluZ3NcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9ezxTZXR0aW5nc1BhZ2UgLz59XHJcbiAgICAgICAgICAgIC8+XHJcblxyXG4gICAgICAgICAgICA8Um91dGVcclxuICAgICAgICAgICAgICBwYXRoPVwiL3RyYW5zYWN0aW9uc1wiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17XHJcbiAgICAgICAgICAgICAgICA8TW9kdWxlR3VhcmQgbW9kdWxlPVwiYmlsbGluZ1wiPlxyXG4gICAgICAgICAgICAgICAgICA8VHJhbnNhY3Rpb25zUGFnZSAvPlxyXG4gICAgICAgICAgICAgICAgPC9Nb2R1bGVHdWFyZD5cclxuICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIC8+XHJcblxyXG4gICAgICAgICAgICA8Um91dGVcclxuICAgICAgICAgICAgICBwYXRoPVwiL3RyYW5zYWN0aW9ucy9kYXNoYm9hcmRcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9e1xyXG4gICAgICAgICAgICAgICAgPE1vZHVsZUd1YXJkIG1vZHVsZT1cImJpbGxpbmdcIj5cclxuICAgICAgICAgICAgICAgICAgPEZpbmFuY2lhbERhc2hib2FyZFBhZ2UgLz5cclxuICAgICAgICAgICAgICAgIDwvTW9kdWxlR3VhcmQ+XHJcbiAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9jYXJlLXNlc3Npb25zXCJcclxuICAgICAgICAgICAgICBlbGVtZW50PXs8Q2FyZVNlc3Npb25zUGFnZSAvPn1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvYmlsbGluZy1jYXRhbG9nXCJcclxuICAgICAgICAgICAgICBlbGVtZW50PXs8TmF2aWdhdGUgdG89XCIvc2V0dGluZ3M/b25nbGV0PXRhcmlmc1wiIHJlcGxhY2UgLz59XHJcbiAgICAgICAgICAgIC8+XHJcblxyXG4gICAgICAgICAgICA8Um91dGVcclxuICAgICAgICAgICAgICBwYXRoPVwiL2ZpbmFuY2lhbC1hdWRpdFwiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17XHJcbiAgICAgICAgICAgICAgICA8TW9kdWxlR3VhcmQgbW9kdWxlPVwiYmlsbGluZ1wiPlxyXG4gICAgICAgICAgICAgICAgICA8RmluYW5jaWFsQXVkaXRQYWdlIC8+XHJcbiAgICAgICAgICAgICAgICA8L01vZHVsZUd1YXJkPlxyXG4gICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvcGF5bWVudHNcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9e1xyXG4gICAgICAgICAgICAgICAgPE1vZHVsZUd1YXJkIG1vZHVsZT1cImJpbGxpbmdcIj5cclxuICAgICAgICAgICAgICAgICAgPFBheW1lbnRzUGFnZSAvPlxyXG4gICAgICAgICAgICAgICAgPC9Nb2R1bGVHdWFyZD5cclxuICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIC8+XHJcblxyXG4gICAgICAgICAgICA8Um91dGVcclxuICAgICAgICAgICAgICBwYXRoPVwiL21lZGljYWwtZG9jdW1lbnRzXCJcclxuICAgICAgICAgICAgICBlbGVtZW50PXtcclxuICAgICAgICAgICAgICAgIDxNb2R1bGVHdWFyZCBtb2R1bGU9XCJtZWRpY2FsX2RvY3VtZW50c1wiPlxyXG4gICAgICAgICAgICAgICAgICA8TWVkaWNhbERvY3VtZW50c1BhZ2UgLz5cclxuICAgICAgICAgICAgICAgIDwvTW9kdWxlR3VhcmQ+XHJcbiAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAvPlxyXG5cclxuICAgICAgICAgICAgPFJvdXRlXHJcbiAgICAgICAgICAgICAgcGF0aD1cIi9tdWx0aS1sb2NhdGlvblwiXHJcbiAgICAgICAgICAgICAgZWxlbWVudD17XHJcbiAgICAgICAgICAgICAgICA8TW9kdWxlR3VhcmQgbW9kdWxlPVwibXVsdGlfbG9jYXRpb25cIj5cclxuICAgICAgICAgICAgICAgICAgPE11bHRpTG9jYXRpb25QYWdlIC8+XHJcbiAgICAgICAgICAgICAgICA8L01vZHVsZUd1YXJkPlxyXG4gICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvbW9uLWFib25uZW1lbnRcIlxyXG4gICAgICAgICAgICAgIGVsZW1lbnQ9ezxFc3RhYmxpc2htZW50U3Vic2NyaXB0aW9uUGFnZSAvPn1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICAgIDxSb3V0ZVxyXG4gICAgICAgICAgICAgIHBhdGg9XCIvXCJcclxuICAgICAgICAgICAgICBlbGVtZW50PXs8TmF2aWdhdGUgdG89XCIvZGFzaGJvYXJkXCIgcmVwbGFjZSAvPn1cclxuICAgICAgICAgICAgLz5cclxuXHJcbiAgICAgICAgICA8L1JvdXRlPlxyXG4gICAgICAgIDwvUm91dGU+XHJcblxyXG4gICAgICA8L1JvdXRlcz5cclxuICAgICAgPC8+XHJcbiAgKTtcclxufVxyXG5cclxuLy8g4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSAXHJcbi8vIEFwcCBwcmluY2lwYWxlXHJcbi8vIOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgFxyXG5cclxuZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gQXBwKCkge1xyXG4gIHJldHVybiAoXHJcbiAgICA8QXV0aFByb3ZpZGVyPlxyXG4gICAgPFBhdGllbnRUcmFuc2ZlclByb3ZpZGVyPlxyXG4gICAgICA8RXRhYmxpc3NlbWVudFByb3ZpZGVyPlxyXG4gICAgICA8UGVyc29ubmVsUHJvdmlkZXI+XHJcbiAgICAgIDxBYm9ubmVtZW50UHJvdmlkZXI+XHJcbiAgICAgIDxTZXR0aW5nc1Byb3ZpZGVyPlxyXG4gICAgICA8TGltaXRBbGVydFByb3ZpZGVyPlxyXG4gICAgICA8Rm9yY2VkTG9nb3V0UHJvdmlkZXI+XHJcbiAgICAgICAgPEJyb3dzZXJSb3V0ZXI+XHJcbiAgICAgICAgICA8VG9hc3RlciBwb3NpdGlvbj1cInRvcC1yaWdodFwiIC8+XHJcbiAgICAgICAgICA8TGltaXRBbGVydEhhbmRsZXIgLz5cclxuICAgICAgICAgIDxGb3JjZWRMb2dvdXRIYW5kbGVyIC8+XHJcbiAgICAgICAgICA8TGltaXRDaGVja2VyIC8+XHJcbiAgICAgICAgICA8QXBwUm91dGVyIC8+XHJcbiAgICAgICAgPC9Ccm93c2VyUm91dGVyPlxyXG4gICAgICA8L0ZvcmNlZExvZ291dFByb3ZpZGVyPlxyXG4gICAgICA8L0xpbWl0QWxlcnRQcm92aWRlcj5cclxuICAgICAgPC9TZXR0aW5nc1Byb3ZpZGVyPlxyXG4gICAgICA8L0Fib25uZW1lbnRQcm92aWRlcj5cclxuICAgICAgPC9QZXJzb25uZWxQcm92aWRlcj5cclxuICAgIDwvRXRhYmxpc3NlbWVudFByb3ZpZGVyPlxyXG4gICAgPC9QYXRpZW50VHJhbnNmZXJQcm92aWRlcj5cclxuICAgIDwvQXV0aFByb3ZpZGVyPlxyXG4gICk7XHJcbn0iXSwiZmlsZSI6IkQ6L3d3dy9Sb3NzaW5pL1NhbGFtYV9mcm9udC9zcmMvQXBwLmpzeCJ9