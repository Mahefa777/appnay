import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/pages/TraitementPlanPage.jsx");import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=eac3edba"; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
var _s = $RefreshSig$();
import __vite__cjsImport1_react from "/node_modules/.vite/deps/react.js?v=eac3edba"; const useCallback = __vite__cjsImport1_react["useCallback"]; const useEffect = __vite__cjsImport1_react["useEffect"]; const useState = __vite__cjsImport1_react["useState"];
import { useNavigate, useParams } from "/node_modules/.vite/deps/react-router-dom.js?v=eac3edba";
import { ArrowLeft, Activity, ClipboardList } from "/node_modules/.vite/deps/lucide-react.js?v=eac3edba";
import { Button } from "/src/components/ui/Button.jsx";
import { Badge } from "/src/components/ui/Badge.jsx";
import { Card, CardContent } from "/src/components/ui/Card.jsx";
import { Spinner } from "/src/components/ui/Spinner.jsx";
import TraitementPlanView from "/src/components/traitement/TraitementPlanView.jsx?t=1790864929375";
import apiService from "/src/services/apiService.js?t=1790864929375";
import { toast } from "/node_modules/.vite/deps/sonner.js?v=eac3edba";
import {
  construirePlanDepuisDossier,
  serialiserPlanPourApi,
  verifierStockDuPlan
} from "/src/utils/traitementPlanUtils.js";
const LIBELLE_STATUT = {
  hospitalise: { texte: "Hospitalisé", classe: "bg-blue-100 text-blue-700 border-blue-200" },
  observation: { texte: "Observation", classe: "bg-orange-100 text-orange-700 border-orange-200" },
  echographie: { texte: "Échographie", classe: "bg-purple-100 text-purple-700 border-purple-200" },
  traitement_continue: { texte: "Traitement continu", classe: "bg-teal-100 text-teal-700 border-teal-200" }
};
export default function TraitementPlanPage() {
  _s();
  const { id } = useParams();
  const navigate = useNavigate();
  const [dossier, setDossier] = useState(null);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erreur, setErreur] = useState("");
  const chargerDossier = useCallback(async () => {
    try {
      const res = await apiService.getTraitement(id);
      const data = res?.data?.data ?? res?.data ?? null;
      if (!res?.success || !data) {
        setErreur(res?.message || "Dossier de traitement introuvable");
        return;
      }
      setErreur("");
      setDossier(data);
      setPlan(construirePlanDepuisDossier(data));
    } catch (e) {
      setErreur(e?.message || "Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    chargerDossier();
  }, [chargerDossier]);
  const enregistrerPlan = async (planARenvoyer) => {
    if (!id) return;
    const alertes = verifierStockDuPlan(planARenvoyer);
    if (alertes.length > 0) {
      toast.error("Stock insuffisant :\n" + alertes.join("\n"), { duration: 6e3 });
      return;
    }
    setSaving(true);
    try {
      const res = await apiService.updateTraitement(id, serialiserPlanPourApi(planARenvoyer));
      if (res.success) {
        toast.success("Plan de traitement mis à jour");
        await chargerDossier();
      } else {
        toast.error(res.message || "Erreur lors de la sauvegarde du plan");
      }
    } catch (e) {
      toast.error(e?.message || "Erreur de connexion au serveur");
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return /* @__PURE__ */ jsxDEV("div", { className: "flex flex-col items-center justify-center py-16 gap-3", children: [
      /* @__PURE__ */ jsxDEV(Spinner, { size: 32 }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 92,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 text-sm", children: "Chargement du plan de traitement…" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 93,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
      lineNumber: 91,
      columnNumber: 7
    }, this);
  }
  if (erreur || !plan) {
    return /* @__PURE__ */ jsxDEV("div", { className: "max-w-3xl mx-auto px-6 py-10 space-y-4", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "text-red-600", children: erreur || "Dossier introuvable" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 101,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => navigate("/traitements"), className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV(ArrowLeft, { className: "h-4 w-4" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
          lineNumber: 103,
          columnNumber: 11
        }, this),
        " Retour au registre"
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 102,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
      lineNumber: 100,
      columnNumber: 7
    }, this);
  }
  const statut = LIBELLE_STATUT[dossier?.statut] || LIBELLE_STATUT.traitement_continue;
  const constantes = [
    { label: "TA", valeur: dossier?.ta },
    { label: "T°", valeur: dossier?.temperature ? `${dossier.temperature} °C` : null },
    { label: "SpO2", valeur: dossier?.spo2 ? `${dossier.spo2} %` : null },
    { label: "FC", valeur: dossier?.fc ? `${dossier.fc} bpm` : null },
    { label: "Glycémie", valeur: dossier?.glycemie }
  ];
  return /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex flex-wrap items-center gap-3", children: [
      /* @__PURE__ */ jsxDEV(
        Button,
        {
          variant: "outline",
          size: "sm",
          onClick: () => navigate("/traitements"),
          className: "flex items-center gap-2",
          children: [
            /* @__PURE__ */ jsxDEV(ArrowLeft, { className: "h-4 w-4" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
              lineNumber: 123,
              columnNumber: 11
            }, this),
            " Registre des traitements"
          ]
        },
        void 0,
        true,
        {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
          lineNumber: 121,
          columnNumber: 9
        },
        this
      ),
      /* @__PURE__ */ jsxDEV(Badge, { className: statut.classe, children: statut.texte }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 125,
        columnNumber: 9
      }, this),
      dossier?.patient_id && /* @__PURE__ */ jsxDEV("span", { className: "text-sm text-gray-500", children: [
        "Fiche patient nº ",
        dossier.patient_id
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 127,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
      lineNumber: 120,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Card, { children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4 flex flex-wrap items-center gap-x-6 gap-y-2", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "flex items-center gap-2 text-sm font-medium text-gray-700", children: [
        /* @__PURE__ */ jsxDEV(Activity, { className: "h-4 w-4 text-teal-600" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
          lineNumber: 135,
          columnNumber: 13
        }, this),
        " Dernières constantes"
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 134,
        columnNumber: 11
      }, this),
      constantes.map(
        ({ label, valeur }) => /* @__PURE__ */ jsxDEV("span", { className: "text-sm text-gray-600", children: [
          /* @__PURE__ */ jsxDEV("span", { className: "text-gray-400", children: [
            label,
            " : "
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
            lineNumber: 139,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("span", { className: "font-medium text-gray-800", children: valeur || "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
            lineNumber: 140,
            columnNumber: 15
          }, this)
        ] }, label, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
          lineNumber: 138,
          columnNumber: 11
        }, this)
      )
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
      lineNumber: 133,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
      lineNumber: 132,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(
      TraitementPlanView,
      {
        patient: plan.patient,
        joursExistants: plan.jours,
        onRetour: () => navigate("/traitements"),
        onSave: enregistrerPlan,
        saving,
        statut: dossier?.statut || "traitement_continue",
        onConstantesChange: chargerDossier
      },
      void 0,
      false,
      {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 146,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("p", { className: "flex items-center gap-2 text-xs text-gray-400", children: [
      /* @__PURE__ */ jsxDEV(ClipboardList, { className: "h-3 w-3" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
        lineNumber: 157,
        columnNumber: 9
      }, this),
      "Le plan et les prises de constantes sont enregistrés séparément : chaque test conserve son heure de mesure dans l'historique."
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
      lineNumber: 156,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx",
    lineNumber: 119,
    columnNumber: 5
  }, this);
}
_s(TraitementPlanPage, "Ca4d6vq8GeKXzfaB0ek11QxinCM=", false, function() {
  return [useParams, useNavigate];
});
_c = TraitementPlanPage;
var _c;
$RefreshReg$(_c, "TraitementPlanPage");
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }
  RefreshRuntime.__hmr_import(import.meta.url).then((currentExports) => {
    RefreshRuntime.registerExportsForReactRefresh("D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
function $RefreshReg$(type, id) {
  return RefreshRuntime.register(type, "D:/www/Rossini/Salama_front/src/pages/TraitementPlanPage.jsx " + id);
}
function $RefreshSig$() {
  return RefreshRuntime.createSignatureFunctionForTransform();
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJtYXBwaW5ncyI6IkFBMkZROztBQTNGUixTQUFTQSxhQUFhQyxXQUFXQyxnQkFBZ0I7QUFDakQsU0FBU0MsYUFBYUMsaUJBQWlCO0FBQ3ZDLFNBQVNDLFdBQVdDLFVBQVVDLHFCQUFxQjtBQUNuRCxTQUFTQyxjQUFjO0FBQ3ZCLFNBQVNDLGFBQWE7QUFDdEIsU0FBU0MsTUFBTUMsbUJBQW1CO0FBQ2xDLFNBQVNDLGVBQWU7QUFDeEIsT0FBT0Msd0JBQXdCO0FBQy9CLE9BQU9DLGdCQUFnQjtBQUN2QixTQUFTQyxhQUFhO0FBQ3RCO0FBQUEsRUFDRUM7QUFBQUEsRUFDQUM7QUFBQUEsRUFDQUM7QUFBQUEsT0FDSztBQUVQLE1BQU1DLGlCQUFpQjtBQUFBLEVBQ3JCQyxhQUFhLEVBQUVDLE9BQU8sZUFBZUMsUUFBUSw0Q0FBNEM7QUFBQSxFQUN6RkMsYUFBYSxFQUFFRixPQUFPLGVBQWVDLFFBQVEsa0RBQWtEO0FBQUEsRUFDL0ZFLGFBQWEsRUFBRUgsT0FBTyxlQUFlQyxRQUFRLGtEQUFrRDtBQUFBLEVBQy9GRyxxQkFBcUIsRUFBRUosT0FBTyxzQkFBc0JDLFFBQVEsNENBQTRDO0FBQzFHO0FBT0Esd0JBQXdCSSxxQkFBcUI7QUFBQUMsS0FBQTtBQUMzQyxRQUFNLEVBQUVDLEdBQUcsSUFBSXhCLFVBQVU7QUFDekIsUUFBTXlCLFdBQVcxQixZQUFZO0FBRTdCLFFBQU0sQ0FBQzJCLFNBQVNDLFVBQVUsSUFBSTdCLFNBQVMsSUFBSTtBQUMzQyxRQUFNLENBQUM4QixNQUFNQyxPQUFPLElBQUkvQixTQUFTLElBQUk7QUFDckMsUUFBTSxDQUFDZ0MsU0FBU0MsVUFBVSxJQUFJakMsU0FBUyxJQUFJO0FBQzNDLFFBQU0sQ0FBQ2tDLFFBQVFDLFNBQVMsSUFBSW5DLFNBQVMsS0FBSztBQUMxQyxRQUFNLENBQUNvQyxRQUFRQyxTQUFTLElBQUlyQyxTQUFTLEVBQUU7QUFFdkMsUUFBTXNDLGlCQUFpQnhDLFlBQVksWUFBWTtBQUM3QyxRQUFJO0FBQ0YsWUFBTXlDLE1BQU0sTUFBTTNCLFdBQVc0QixjQUFjZCxFQUFFO0FBQzdDLFlBQU1lLE9BQU9GLEtBQUtFLE1BQU1BLFFBQVFGLEtBQUtFLFFBQVE7QUFFN0MsVUFBSSxDQUFDRixLQUFLRyxXQUFXLENBQUNELE1BQU07QUFDMUJKLGtCQUFVRSxLQUFLSSxXQUFXLG1DQUFtQztBQUM3RDtBQUFBLE1BQ0Y7QUFFQU4sZ0JBQVUsRUFBRTtBQUNaUixpQkFBV1ksSUFBSTtBQUNmVixjQUFRakIsNEJBQTRCMkIsSUFBSSxDQUFDO0FBQUEsSUFDM0MsU0FBU0csR0FBRztBQUNWUCxnQkFBVU8sR0FBR0QsV0FBVyxnQ0FBZ0M7QUFBQSxJQUMxRCxVQUFDO0FBQ0NWLGlCQUFXLEtBQUs7QUFBQSxJQUNsQjtBQUFBLEVBQ0YsR0FBRyxDQUFDUCxFQUFFLENBQUM7QUFFUDNCLFlBQVUsTUFBTTtBQUNkdUMsbUJBQWU7QUFBQSxFQUNqQixHQUFHLENBQUNBLGNBQWMsQ0FBQztBQUVuQixRQUFNTyxrQkFBa0IsT0FBT0Msa0JBQWtCO0FBQy9DLFFBQUksQ0FBQ3BCLEdBQUk7QUFHVCxVQUFNcUIsVUFBVS9CLG9CQUFvQjhCLGFBQWE7QUFDakQsUUFBSUMsUUFBUUMsU0FBUyxHQUFHO0FBQ3RCbkMsWUFBTW9DLE1BQU0sMEJBQTBCRixRQUFRRyxLQUFLLElBQUksR0FBRyxFQUFFQyxVQUFVLElBQUssQ0FBQztBQUM1RTtBQUFBLElBQ0Y7QUFFQWhCLGNBQVUsSUFBSTtBQUNkLFFBQUk7QUFDRixZQUFNSSxNQUFNLE1BQU0zQixXQUFXd0MsaUJBQWlCMUIsSUFBSVgsc0JBQXNCK0IsYUFBYSxDQUFDO0FBRXRGLFVBQUlQLElBQUlHLFNBQVM7QUFDZjdCLGNBQU02QixRQUFRLCtCQUErQjtBQUM3QyxjQUFNSixlQUFlO0FBQUEsTUFDdkIsT0FBTztBQUNMekIsY0FBTW9DLE1BQU1WLElBQUlJLFdBQVcsc0NBQXNDO0FBQUEsTUFDbkU7QUFBQSxJQUNGLFNBQVNDLEdBQUc7QUFDVi9CLFlBQU1vQyxNQUFNTCxHQUFHRCxXQUFXLGdDQUFnQztBQUFBLElBQzVELFVBQUM7QUFDQ1IsZ0JBQVUsS0FBSztBQUFBLElBQ2pCO0FBQUEsRUFDRjtBQUNGLE1BQUlILFNBQVM7QUFDVCxXQUNFLHVCQUFDLFNBQUksV0FBVSx5REFDYjtBQUFBLDZCQUFDLFdBQVEsTUFBTSxNQUFmO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFBa0I7QUFBQSxNQUNsQix1QkFBQyxPQUFFLFdBQVUseUJBQXdCLGlEQUFyQztBQUFBO0FBQUE7QUFBQTtBQUFBLGFBQXNFO0FBQUEsU0FGeEU7QUFBQTtBQUFBO0FBQUE7QUFBQSxXQUdBO0FBQUEsRUFFSjtBQUVBLE1BQUlJLFVBQVUsQ0FBQ04sTUFBTTtBQUNuQixXQUNFLHVCQUFDLFNBQUksV0FBVSwwQ0FDYjtBQUFBLDZCQUFDLE9BQUUsV0FBVSxnQkFBZ0JNLG9CQUFVLHlCQUF2QztBQUFBO0FBQUE7QUFBQTtBQUFBLGFBQTZEO0FBQUEsTUFDN0QsdUJBQUMsVUFBTyxTQUFRLFdBQVUsU0FBUyxNQUFNVCxTQUFTLGNBQWMsR0FBRyxXQUFVLDJCQUMzRTtBQUFBLCtCQUFDLGFBQVUsV0FBVSxhQUFyQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBQThCO0FBQUEsUUFBRztBQUFBLFdBRG5DO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFFQTtBQUFBLFNBSkY7QUFBQTtBQUFBO0FBQUE7QUFBQSxXQUtBO0FBQUEsRUFFSjtBQUVBLFFBQU0wQixTQUFTcEMsZUFBZVcsU0FBU3lCLE1BQU0sS0FBS3BDLGVBQWVNO0FBQ2pFLFFBQU0rQixhQUFhO0FBQUEsSUFDakIsRUFBRUMsT0FBTyxNQUFNQyxRQUFRNUIsU0FBUzZCLEdBQUc7QUFBQSxJQUNuQyxFQUFFRixPQUFPLE1BQU1DLFFBQVE1QixTQUFTOEIsY0FBYyxHQUFHOUIsUUFBUThCLFdBQVcsUUFBUSxLQUFLO0FBQUEsSUFDakYsRUFBRUgsT0FBTyxRQUFRQyxRQUFRNUIsU0FBUytCLE9BQU8sR0FBRy9CLFFBQVErQixJQUFJLE9BQU8sS0FBSztBQUFBLElBQ3BFLEVBQUVKLE9BQU8sTUFBTUMsUUFBUTVCLFNBQVNnQyxLQUFLLEdBQUdoQyxRQUFRZ0MsRUFBRSxTQUFTLEtBQUs7QUFBQSxJQUNoRSxFQUFFTCxPQUFPLFlBQVlDLFFBQVE1QixTQUFTaUMsU0FBUztBQUFBLEVBQUM7QUFHbEQsU0FDRSx1QkFBQyxTQUFJLFdBQVUsYUFDYjtBQUFBLDJCQUFDLFNBQUksV0FBVSxxQ0FDYjtBQUFBO0FBQUEsUUFBQztBQUFBO0FBQUEsVUFBTyxTQUFRO0FBQUEsVUFBVSxNQUFLO0FBQUEsVUFBSyxTQUFTLE1BQU1sQyxTQUFTLGNBQWM7QUFBQSxVQUN4RSxXQUFVO0FBQUEsVUFDVjtBQUFBLG1DQUFDLGFBQVUsV0FBVSxhQUFyQjtBQUFBO0FBQUE7QUFBQTtBQUFBLG1CQUE4QjtBQUFBLFlBQUc7QUFBQTtBQUFBO0FBQUEsUUFGbkM7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BR0E7QUFBQSxNQUNBLHVCQUFDLFNBQU0sV0FBVzBCLE9BQU9qQyxRQUFTaUMsaUJBQU9sQyxTQUF6QztBQUFBO0FBQUE7QUFBQTtBQUFBLGFBQStDO0FBQUEsTUFDOUNTLFNBQVNrQyxjQUNSLHVCQUFDLFVBQUssV0FBVSx5QkFBd0I7QUFBQTtBQUFBLFFBQWtCbEMsUUFBUWtDO0FBQUFBLFdBQWxFO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFBNkU7QUFBQSxTQVBqRjtBQUFBO0FBQUE7QUFBQTtBQUFBLFdBU0E7QUFBQSxJQUdBLHVCQUFDLFFBQ0MsaUNBQUMsZUFBWSxXQUFVLG1EQUNyQjtBQUFBLDZCQUFDLFVBQUssV0FBVSw2REFDZDtBQUFBLCtCQUFDLFlBQVMsV0FBVSwyQkFBcEI7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQUEyQztBQUFBLFFBQUc7QUFBQSxXQURoRDtBQUFBO0FBQUE7QUFBQTtBQUFBLGFBRUE7QUFBQSxNQUNDUixXQUFXUztBQUFBQSxRQUFJLENBQUMsRUFBRVIsT0FBT0MsT0FBTyxNQUMvQix1QkFBQyxVQUFpQixXQUFVLHlCQUMxQjtBQUFBLGlDQUFDLFVBQUssV0FBVSxpQkFBaUJEO0FBQUFBO0FBQUFBLFlBQU07QUFBQSxlQUF2QztBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQUEwQztBQUFBLFVBQzFDLHVCQUFDLFVBQUssV0FBVSw2QkFBNkJDLG9CQUFVLE9BQXZEO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBQTJEO0FBQUEsYUFGbERELE9BQVg7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQUdBO0FBQUEsTUFDRDtBQUFBLFNBVEg7QUFBQTtBQUFBO0FBQUE7QUFBQSxXQVVBLEtBWEY7QUFBQTtBQUFBO0FBQUE7QUFBQSxXQVlBO0FBQUEsSUFFQTtBQUFBLE1BQUM7QUFBQTtBQUFBLFFBQ0MsU0FBU3pCLEtBQUtrQztBQUFBQSxRQUNkLGdCQUFnQmxDLEtBQUttQztBQUFBQSxRQUNyQixVQUFVLE1BQU10QyxTQUFTLGNBQWM7QUFBQSxRQUN2QyxRQUFRa0I7QUFBQUEsUUFDUjtBQUFBLFFBQ0EsUUFBUWpCLFNBQVN5QixVQUFVO0FBQUEsUUFDM0Isb0JBQW9CZjtBQUFBQTtBQUFBQSxNQVB0QjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFPcUM7QUFBQSxJQUdyQyx1QkFBQyxPQUFFLFdBQVUsaURBQ1g7QUFBQSw2QkFBQyxpQkFBYyxXQUFVLGFBQXpCO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFBa0M7QUFBQSxNQUFHO0FBQUEsU0FEdkM7QUFBQTtBQUFBO0FBQUE7QUFBQSxXQUlBO0FBQUEsT0F6Q0Y7QUFBQTtBQUFBO0FBQUE7QUFBQSxTQTBDQTtBQUVKO0FBQUNiLEdBdEl1QkQsb0JBQWtCO0FBQUEsVUFDekJ0QixXQUNFRCxXQUFXO0FBQUE7QUFBQSxLQUZOdUI7QUFBa0IsSUFBQTBDO0FBQUEsYUFBQUEsSUFBQSIsIm5hbWVzIjpbInVzZUNhbGxiYWNrIiwidXNlRWZmZWN0IiwidXNlU3RhdGUiLCJ1c2VOYXZpZ2F0ZSIsInVzZVBhcmFtcyIsIkFycm93TGVmdCIsIkFjdGl2aXR5IiwiQ2xpcGJvYXJkTGlzdCIsIkJ1dHRvbiIsIkJhZGdlIiwiQ2FyZCIsIkNhcmRDb250ZW50IiwiU3Bpbm5lciIsIlRyYWl0ZW1lbnRQbGFuVmlldyIsImFwaVNlcnZpY2UiLCJ0b2FzdCIsImNvbnN0cnVpcmVQbGFuRGVwdWlzRG9zc2llciIsInNlcmlhbGlzZXJQbGFuUG91ckFwaSIsInZlcmlmaWVyU3RvY2tEdVBsYW4iLCJMSUJFTExFX1NUQVRVVCIsImhvc3BpdGFsaXNlIiwidGV4dGUiLCJjbGFzc2UiLCJvYnNlcnZhdGlvbiIsImVjaG9ncmFwaGllIiwidHJhaXRlbWVudF9jb250aW51ZSIsIlRyYWl0ZW1lbnRQbGFuUGFnZSIsIl9zIiwiaWQiLCJuYXZpZ2F0ZSIsImRvc3NpZXIiLCJzZXREb3NzaWVyIiwicGxhbiIsInNldFBsYW4iLCJsb2FkaW5nIiwic2V0TG9hZGluZyIsInNhdmluZyIsInNldFNhdmluZyIsImVycmV1ciIsInNldEVycmV1ciIsImNoYXJnZXJEb3NzaWVyIiwicmVzIiwiZ2V0VHJhaXRlbWVudCIsImRhdGEiLCJzdWNjZXNzIiwibWVzc2FnZSIsImUiLCJlbnJlZ2lzdHJlclBsYW4iLCJwbGFuQVJlbnZveWVyIiwiYWxlcnRlcyIsImxlbmd0aCIsImVycm9yIiwiam9pbiIsImR1cmF0aW9uIiwidXBkYXRlVHJhaXRlbWVudCIsInN0YXR1dCIsImNvbnN0YW50ZXMiLCJsYWJlbCIsInZhbGV1ciIsInRhIiwidGVtcGVyYXR1cmUiLCJzcG8yIiwiZmMiLCJnbHljZW1pZSIsInBhdGllbnRfaWQiLCJtYXAiLCJwYXRpZW50Iiwiam91cnMiLCJfYyJdLCJpZ25vcmVMaXN0IjpbXSwic291cmNlcyI6WyJUcmFpdGVtZW50UGxhblBhZ2UuanN4Il0sInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHVzZUNhbGxiYWNrLCB1c2VFZmZlY3QsIHVzZVN0YXRlIH0gZnJvbSAncmVhY3QnO1xyXG5pbXBvcnQgeyB1c2VOYXZpZ2F0ZSwgdXNlUGFyYW1zIH0gZnJvbSAncmVhY3Qtcm91dGVyLWRvbSc7XHJcbmltcG9ydCB7IEFycm93TGVmdCwgQWN0aXZpdHksIENsaXBib2FyZExpc3QgfSBmcm9tICdsdWNpZGUtcmVhY3QnO1xyXG5pbXBvcnQgeyBCdXR0b24gfSBmcm9tICcuLi9jb21wb25lbnRzL3VpL0J1dHRvbi5qc3gnO1xyXG5pbXBvcnQgeyBCYWRnZSB9IGZyb20gJy4uL2NvbXBvbmVudHMvdWkvQmFkZ2UuanN4JztcclxuaW1wb3J0IHsgQ2FyZCwgQ2FyZENvbnRlbnQgfSBmcm9tICcuLi9jb21wb25lbnRzL3VpL0NhcmQuanN4JztcclxuaW1wb3J0IHsgU3Bpbm5lciB9IGZyb20gJy4uL2NvbXBvbmVudHMvdWkvU3Bpbm5lci5qc3gnO1xyXG5pbXBvcnQgVHJhaXRlbWVudFBsYW5WaWV3IGZyb20gJy4uL2NvbXBvbmVudHMvdHJhaXRlbWVudC9UcmFpdGVtZW50UGxhblZpZXcuanN4JztcclxuaW1wb3J0IGFwaVNlcnZpY2UgZnJvbSAnLi4vc2VydmljZXMvYXBpU2VydmljZS5qcyc7XHJcbmltcG9ydCB7IHRvYXN0IH0gZnJvbSAnc29ubmVyJztcclxuaW1wb3J0IHtcclxuICBjb25zdHJ1aXJlUGxhbkRlcHVpc0Rvc3NpZXIsXHJcbiAgc2VyaWFsaXNlclBsYW5Qb3VyQXBpLFxyXG4gIHZlcmlmaWVyU3RvY2tEdVBsYW4sXHJcbn0gZnJvbSAnLi4vdXRpbHMvdHJhaXRlbWVudFBsYW5VdGlscy5qcyc7XHJcblxyXG5jb25zdCBMSUJFTExFX1NUQVRVVCA9IHtcclxuICBob3NwaXRhbGlzZTogeyB0ZXh0ZTogJ0hvc3BpdGFsaXPDqScsIGNsYXNzZTogJ2JnLWJsdWUtMTAwIHRleHQtYmx1ZS03MDAgYm9yZGVyLWJsdWUtMjAwJyB9LFxyXG4gIG9ic2VydmF0aW9uOiB7IHRleHRlOiAnT2JzZXJ2YXRpb24nLCBjbGFzc2U6ICdiZy1vcmFuZ2UtMTAwIHRleHQtb3JhbmdlLTcwMCBib3JkZXItb3JhbmdlLTIwMCcgfSxcclxuICBlY2hvZ3JhcGhpZTogeyB0ZXh0ZTogJ8OJY2hvZ3JhcGhpZScsIGNsYXNzZTogJ2JnLXB1cnBsZS0xMDAgdGV4dC1wdXJwbGUtNzAwIGJvcmRlci1wdXJwbGUtMjAwJyB9LFxyXG4gIHRyYWl0ZW1lbnRfY29udGludWU6IHsgdGV4dGU6ICdUcmFpdGVtZW50IGNvbnRpbnUnLCBjbGFzc2U6ICdiZy10ZWFsLTEwMCB0ZXh0LXRlYWwtNzAwIGJvcmRlci10ZWFsLTIwMCcgfSxcclxufTtcclxuXHJcbi8qKlxyXG4gKiBQYWdlIMKrIFBsYW4gZGUgdHJhaXRlbWVudCDCuyBkJ3VuIGRvc3NpZXIgOiDDqWRpdGlvbiBkdSBwbGFuIChtw6ptZXMgam91cnMgL1xyXG4gKiBtw6lkaWNhbWVudHMgLyBwcmlzZXMgcXVlIGxlIGZvcm11bGFpcmUpIGV0IHN1aXZpIGRlcyBjb25zdGFudGVzLCBjaGFxdWUgcHJpc2VcclxuICogw6l0YW50IGRhdMOpZSBwYXIgc2EgcHJvcHJlIGhldXJlIGRlIG1lc3VyZS5cclxuICovXHJcbmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIFRyYWl0ZW1lbnRQbGFuUGFnZSgpIHtcclxuICBjb25zdCB7IGlkIH0gPSB1c2VQYXJhbXMoKTtcclxuICBjb25zdCBuYXZpZ2F0ZSA9IHVzZU5hdmlnYXRlKCk7XHJcblxyXG4gIGNvbnN0IFtkb3NzaWVyLCBzZXREb3NzaWVyXSA9IHVzZVN0YXRlKG51bGwpO1xyXG4gIGNvbnN0IFtwbGFuLCBzZXRQbGFuXSA9IHVzZVN0YXRlKG51bGwpO1xyXG4gIGNvbnN0IFtsb2FkaW5nLCBzZXRMb2FkaW5nXSA9IHVzZVN0YXRlKHRydWUpO1xyXG4gIGNvbnN0IFtzYXZpbmcsIHNldFNhdmluZ10gPSB1c2VTdGF0ZShmYWxzZSk7XHJcbiAgY29uc3QgW2VycmV1ciwgc2V0RXJyZXVyXSA9IHVzZVN0YXRlKCcnKTtcclxuXHJcbiAgY29uc3QgY2hhcmdlckRvc3NpZXIgPSB1c2VDYWxsYmFjayhhc3luYyAoKSA9PiB7XHJcbiAgICB0cnkge1xyXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBhcGlTZXJ2aWNlLmdldFRyYWl0ZW1lbnQoaWQpO1xyXG4gICAgICBjb25zdCBkYXRhID0gcmVzPy5kYXRhPy5kYXRhID8/IHJlcz8uZGF0YSA/PyBudWxsO1xyXG5cclxuICAgICAgaWYgKCFyZXM/LnN1Y2Nlc3MgfHwgIWRhdGEpIHtcclxuICAgICAgICBzZXRFcnJldXIocmVzPy5tZXNzYWdlIHx8ICdEb3NzaWVyIGRlIHRyYWl0ZW1lbnQgaW50cm91dmFibGUnKTtcclxuICAgICAgICByZXR1cm47XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIHNldEVycmV1cignJyk7XHJcbiAgICAgIHNldERvc3NpZXIoZGF0YSk7XHJcbiAgICAgIHNldFBsYW4oY29uc3RydWlyZVBsYW5EZXB1aXNEb3NzaWVyKGRhdGEpKTtcclxuICAgIH0gY2F0Y2ggKGUpIHtcclxuICAgICAgc2V0RXJyZXVyKGU/Lm1lc3NhZ2UgfHwgJ0VycmV1ciBkZSBjb25uZXhpb24gYXUgc2VydmV1cicpO1xyXG4gICAgfSBmaW5hbGx5IHtcclxuICAgICAgc2V0TG9hZGluZyhmYWxzZSk7XHJcbiAgICB9XHJcbiAgfSwgW2lkXSk7XHJcblxyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBjaGFyZ2VyRG9zc2llcigpO1xyXG4gIH0sIFtjaGFyZ2VyRG9zc2llcl0pO1xyXG5cclxuICBjb25zdCBlbnJlZ2lzdHJlclBsYW4gPSBhc3luYyAocGxhbkFSZW52b3llcikgPT4ge1xyXG4gICAgaWYgKCFpZCkgcmV0dXJuO1xyXG5cclxuICAgIC8vIFVuIG3DqWRpY2FtZW50IGVuIHJ1cHR1cmUgYW5udWxlIGwnZW5yZWdpc3RyZW1lbnQgOiBvbiBwcsOpdmllbnQgZCdhYm9yZC5cclxuICAgIGNvbnN0IGFsZXJ0ZXMgPSB2ZXJpZmllclN0b2NrRHVQbGFuKHBsYW5BUmVudm95ZXIpO1xyXG4gICAgaWYgKGFsZXJ0ZXMubGVuZ3RoID4gMCkge1xyXG4gICAgICB0b2FzdC5lcnJvcignU3RvY2sgaW5zdWZmaXNhbnQgOlxcbicgKyBhbGVydGVzLmpvaW4oJ1xcbicpLCB7IGR1cmF0aW9uOiA2MDAwIH0pO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcblxyXG4gICAgc2V0U2F2aW5nKHRydWUpO1xyXG4gICAgdHJ5IHtcclxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgYXBpU2VydmljZS51cGRhdGVUcmFpdGVtZW50KGlkLCBzZXJpYWxpc2VyUGxhblBvdXJBcGkocGxhbkFSZW52b3llcikpO1xyXG5cclxuICAgICAgaWYgKHJlcy5zdWNjZXNzKSB7XHJcbiAgICAgICAgdG9hc3Quc3VjY2VzcygnUGxhbiBkZSB0cmFpdGVtZW50IG1pcyDDoCBqb3VyJyk7XHJcbiAgICAgICAgYXdhaXQgY2hhcmdlckRvc3NpZXIoKTtcclxuICAgICAgfSBlbHNlIHtcclxuICAgICAgICB0b2FzdC5lcnJvcihyZXMubWVzc2FnZSB8fCAnRXJyZXVyIGxvcnMgZGUgbGEgc2F1dmVnYXJkZSBkdSBwbGFuJyk7XHJcbiAgICAgIH1cclxuICAgIH0gY2F0Y2ggKGUpIHtcclxuICAgICAgdG9hc3QuZXJyb3IoZT8ubWVzc2FnZSB8fCAnRXJyZXVyIGRlIGNvbm5leGlvbiBhdSBzZXJ2ZXVyJyk7XHJcbiAgICB9IGZpbmFsbHkge1xyXG4gICAgICBzZXRTYXZpbmcoZmFsc2UpO1xyXG4gICAgfVxyXG4gIH07XHJcbmlmIChsb2FkaW5nKSB7XHJcbiAgICByZXR1cm4gKFxyXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggZmxleC1jb2wgaXRlbXMtY2VudGVyIGp1c3RpZnktY2VudGVyIHB5LTE2IGdhcC0zXCI+XHJcbiAgICAgICAgPFNwaW5uZXIgc2l6ZT17MzJ9IC8+XHJcbiAgICAgICAgPHAgY2xhc3NOYW1lPVwidGV4dC1ncmF5LTUwMCB0ZXh0LXNtXCI+Q2hhcmdlbWVudCBkdSBwbGFuIGRlIHRyYWl0ZW1lbnTigKY8L3A+XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgKTtcclxuICB9XHJcblxyXG4gIGlmIChlcnJldXIgfHwgIXBsYW4pIHtcclxuICAgIHJldHVybiAoXHJcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVwibWF4LXctM3hsIG14LWF1dG8gcHgtNiBweS0xMCBzcGFjZS15LTRcIj5cclxuICAgICAgICA8cCBjbGFzc05hbWU9XCJ0ZXh0LXJlZC02MDBcIj57ZXJyZXVyIHx8ICdEb3NzaWVyIGludHJvdXZhYmxlJ308L3A+XHJcbiAgICAgICAgPEJ1dHRvbiB2YXJpYW50PVwib3V0bGluZVwiIG9uQ2xpY2s9eygpID0+IG5hdmlnYXRlKCcvdHJhaXRlbWVudHMnKX0gY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIj5cclxuICAgICAgICAgIDxBcnJvd0xlZnQgY2xhc3NOYW1lPVwiaC00IHctNFwiIC8+IFJldG91ciBhdSByZWdpc3RyZVxyXG4gICAgICAgIDwvQnV0dG9uPlxyXG4gICAgICA8L2Rpdj5cclxuICAgICk7XHJcbiAgfVxyXG5cclxuICBjb25zdCBzdGF0dXQgPSBMSUJFTExFX1NUQVRVVFtkb3NzaWVyPy5zdGF0dXRdIHx8IExJQkVMTEVfU1RBVFVULnRyYWl0ZW1lbnRfY29udGludWU7XHJcbiAgY29uc3QgY29uc3RhbnRlcyA9IFtcclxuICAgIHsgbGFiZWw6ICdUQScsIHZhbGV1cjogZG9zc2llcj8udGEgfSxcclxuICAgIHsgbGFiZWw6ICdUwrAnLCB2YWxldXI6IGRvc3NpZXI/LnRlbXBlcmF0dXJlID8gYCR7ZG9zc2llci50ZW1wZXJhdHVyZX0gwrBDYCA6IG51bGwgfSxcclxuICAgIHsgbGFiZWw6ICdTcE8yJywgdmFsZXVyOiBkb3NzaWVyPy5zcG8yID8gYCR7ZG9zc2llci5zcG8yfSAlYCA6IG51bGwgfSxcclxuICAgIHsgbGFiZWw6ICdGQycsIHZhbGV1cjogZG9zc2llcj8uZmMgPyBgJHtkb3NzaWVyLmZjfSBicG1gIDogbnVsbCB9LFxyXG4gICAgeyBsYWJlbDogJ0dseWPDqW1pZScsIHZhbGV1cjogZG9zc2llcj8uZ2x5Y2VtaWUgfSxcclxuICBdO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBjbGFzc05hbWU9XCJzcGFjZS15LTRcIj5cclxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGZsZXgtd3JhcCBpdGVtcy1jZW50ZXIgZ2FwLTNcIj5cclxuICAgICAgICA8QnV0dG9uIHZhcmlhbnQ9XCJvdXRsaW5lXCIgc2l6ZT1cInNtXCIgb25DbGljaz17KCkgPT4gbmF2aWdhdGUoJy90cmFpdGVtZW50cycpfVxyXG4gICAgICAgICAgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIj5cclxuICAgICAgICAgIDxBcnJvd0xlZnQgY2xhc3NOYW1lPVwiaC00IHctNFwiIC8+IFJlZ2lzdHJlIGRlcyB0cmFpdGVtZW50c1xyXG4gICAgICAgIDwvQnV0dG9uPlxyXG4gICAgICAgIDxCYWRnZSBjbGFzc05hbWU9e3N0YXR1dC5jbGFzc2V9PntzdGF0dXQudGV4dGV9PC9CYWRnZT5cclxuICAgICAgICB7ZG9zc2llcj8ucGF0aWVudF9pZCAmJiAoXHJcbiAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJ0ZXh0LXNtIHRleHQtZ3JheS01MDBcIj5GaWNoZSBwYXRpZW50IG7CuiB7ZG9zc2llci5wYXRpZW50X2lkfTwvc3Bhbj5cclxuICAgICAgICApfVxyXG4gICAgICA8L2Rpdj5cclxuXHJcbiAgICAgIHsvKiBEZXJuacOocmVzIGNvbnN0YW50ZXMgY29ubnVlcyA6IGVsbGVzIMOpdm9sdWVudCDDoCBjaGFxdWUgdGVzdCBlbnJlZ2lzdHLDqS4gKi99XHJcbiAgICAgIDxDYXJkPlxyXG4gICAgICAgIDxDYXJkQ29udGVudCBjbGFzc05hbWU9XCJwLTQgZmxleCBmbGV4LXdyYXAgaXRlbXMtY2VudGVyIGdhcC14LTYgZ2FwLXktMlwiPlxyXG4gICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgdGV4dC1zbSBmb250LW1lZGl1bSB0ZXh0LWdyYXktNzAwXCI+XHJcbiAgICAgICAgICAgIDxBY3Rpdml0eSBjbGFzc05hbWU9XCJoLTQgdy00IHRleHQtdGVhbC02MDBcIiAvPiBEZXJuacOocmVzIGNvbnN0YW50ZXNcclxuICAgICAgICAgIDwvc3Bhbj5cclxuICAgICAgICAgIHtjb25zdGFudGVzLm1hcCgoeyBsYWJlbCwgdmFsZXVyIH0pID0+IChcclxuICAgICAgICAgICAgPHNwYW4ga2V5PXtsYWJlbH0gY2xhc3NOYW1lPVwidGV4dC1zbSB0ZXh0LWdyYXktNjAwXCI+XHJcbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwidGV4dC1ncmF5LTQwMFwiPntsYWJlbH0gOiA8L3NwYW4+XHJcbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwiZm9udC1tZWRpdW0gdGV4dC1ncmF5LTgwMFwiPnt2YWxldXIgfHwgJy0nfTwvc3Bhbj5cclxuICAgICAgICAgICAgPC9zcGFuPlxyXG4gICAgICAgICAgKSl9XHJcbiAgICAgICAgPC9DYXJkQ29udGVudD5cclxuICAgICAgPC9DYXJkPlxyXG5cclxuICAgICAgPFRyYWl0ZW1lbnRQbGFuVmlld1xyXG4gICAgICAgIHBhdGllbnQ9e3BsYW4ucGF0aWVudH1cclxuICAgICAgICBqb3Vyc0V4aXN0YW50cz17cGxhbi5qb3Vyc31cclxuICAgICAgICBvblJldG91cj17KCkgPT4gbmF2aWdhdGUoJy90cmFpdGVtZW50cycpfVxyXG4gICAgICAgIG9uU2F2ZT17ZW5yZWdpc3RyZXJQbGFufVxyXG4gICAgICAgIHNhdmluZz17c2F2aW5nfVxyXG4gICAgICAgIHN0YXR1dD17ZG9zc2llcj8uc3RhdHV0IHx8ICd0cmFpdGVtZW50X2NvbnRpbnVlJ31cclxuICAgICAgICBvbkNvbnN0YW50ZXNDaGFuZ2U9e2NoYXJnZXJEb3NzaWVyfVxyXG4gICAgICAvPlxyXG5cclxuICAgICAgPHAgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgdGV4dC14cyB0ZXh0LWdyYXktNDAwXCI+XHJcbiAgICAgICAgPENsaXBib2FyZExpc3QgY2xhc3NOYW1lPVwiaC0zIHctM1wiIC8+XHJcbiAgICAgICAgTGUgcGxhbiBldCBsZXMgcHJpc2VzIGRlIGNvbnN0YW50ZXMgc29udCBlbnJlZ2lzdHLDqXMgc8OpcGFyw6ltZW50IDogY2hhcXVlXHJcbiAgICAgICAgdGVzdCBjb25zZXJ2ZSBzb24gaGV1cmUgZGUgbWVzdXJlIGRhbnMgbCdoaXN0b3JpcXVlLlxyXG4gICAgICA8L3A+XHJcbiAgICA8L2Rpdj5cclxuICApO1xyXG59Il0sImZpbGUiOiJEOi93d3cvUm9zc2luaS9TYWxhbWFfZnJvbnQvc3JjL3BhZ2VzL1RyYWl0ZW1lbnRQbGFuUGFnZS5qc3gifQ==