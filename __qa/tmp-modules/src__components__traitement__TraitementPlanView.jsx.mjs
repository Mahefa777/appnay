import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/components/traitement/TraitementPlanView.jsx");import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=eac3edba"; const Fragment = __vite__cjsImport0_react_jsxDevRuntime["Fragment"]; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
var _s = $RefreshSig$();
import __vite__cjsImport1_react from "/node_modules/.vite/deps/react.js?v=eac3edba"; const useState = __vite__cjsImport1_react["useState"]; const useCallback = __vite__cjsImport1_react["useCallback"];
import { Plus, ArrowLeft, User, Activity, ClipboardList } from "/node_modules/.vite/deps/lucide-react.js?v=eac3edba";
import { Button } from "/src/components/ui/Button.jsx";
import { Card, CardContent } from "/src/components/ui/Card.jsx";
import TraitementJourAccordion from "/src/components/traitement/TraitementJourAccordion.jsx?t=1790864929375";
import SignesVitauxHistory from "/src/components/traitement/SignesVitauxHistory.jsx?t=1790864929375";
import {
  ajouterJourSuivant,
  getDateDuJour,
  genererId
} from "/src/utils/traitementUtils.js";
const NOUVEAU_MEDICAMENT = () => ({
  id: genererId("med"),
  nom: "",
  administrations: []
});
_c = NOUVEAU_MEDICAMENT;
function creerPremierJour() {
  return {
    id: "jour-1",
    numero: 1,
    date: getDateDuJour(),
    medicaments: []
  };
}
export default function TraitementPlanView({
  patient,
  onRetour,
  joursExistants,
  onSave,
  saving,
  statut,
  onConstantesChange
}) {
  _s();
  const [jours, setJours] = useState(
    () => joursExistants && joursExistants.length > 0 ? joursExistants : [creerPremierJour()]
  );
  const [activeTab, setActiveTab] = useState("plan");
  const handleAjouterJour = useCallback((jourPrecedent) => {
    setJours((prev) => [...prev, ajouterJourSuivant(jourPrecedent)]);
  }, []);
  const handleAjouterMedicament = useCallback((jourId) => {
    setJours(
      (prev) => prev.map((j) => {
        if (j.id !== jourId) return j;
        return { ...j, medicaments: [...j.medicaments, NOUVEAU_MEDICAMENT()] };
      })
    );
  }, []);
  const handleUpdateMedicament = useCallback((jourId, medicamentMisAJour) => {
    setJours(
      (prev) => prev.map((j) => {
        if (j.id !== jourId) return j;
        return {
          ...j,
          medicaments: j.medicaments.map(
            (m) => m.id === medicamentMisAJour.id ? medicamentMisAJour : m
          )
        };
      })
    );
  }, []);
  const handleSavePlan = () => {
    if (!onSave) return;
    onSave({ patient, jours });
  };
  const estDernierJour = (jourId) => {
    const idx = jours.findIndex((j) => j.id === jourId);
    return idx === jours.length - 1;
  };
  const hasMedicaments = jours.some((j) => j.medicaments.length > 0);
  const TABS = [
    { key: "plan", label: "Plan de Traitement", icon: ClipboardList },
    { key: "signes", label: "Suivi Clinique", icon: Activity }
  ];
  return /* @__PURE__ */ jsxDEV("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-4", children: [
        onRetour && /* @__PURE__ */ jsxDEV(Button, { variant: "ghost", size: "sm", onClick: onRetour, className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsxDEV(ArrowLeft, { className: "h-4 w-4" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
            lineNumber: 95,
            columnNumber: 15
          }, this),
          "Retour"
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
          lineNumber: 94,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-2xl font-bold text-gray-900", children: activeTab === "plan" ? "Plan de Traitement" : "Suivi Clinique" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
            lineNumber: 100,
            columnNumber: 13
          }, this),
          patient && /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500 mt-0.5 flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxDEV(User, { className: "h-3.5 w-3.5" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
              lineNumber: 105,
              columnNumber: 17
            }, this),
            patient.nom,
            " ",
            patient.prenom,
            patient.age && /* @__PURE__ */ jsxDEV("span", { className: "text-gray-400", children: [
              "— ",
              patient.age,
              " ans"
            ] }, void 0, true, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
              lineNumber: 107,
              columnNumber: 33
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
            lineNumber: 104,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
          lineNumber: 99,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
        lineNumber: 92,
        columnNumber: 9
      }, this),
      onSave && activeTab === "plan" && /* @__PURE__ */ jsxDEV(Button, { onClick: handleSavePlan, loading: saving, className: "flex items-center gap-2", children: "Enregistrer le plan" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
        lineNumber: 114,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
      lineNumber: 91,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "flex border-b border-gray-200 gap-1", children: TABS.map((tab) => {
      const Icon = tab.icon;
      return /* @__PURE__ */ jsxDEV(
        "button",
        {
          onClick: () => setActiveTab(tab.key),
          className: `flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? "border-teal-600 text-teal-700" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`,
          children: [
            /* @__PURE__ */ jsxDEV(Icon, { className: "h-4 w-4" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
              lineNumber: 134,
              columnNumber: 17
            }, this),
            tab.label
          ]
        },
        tab.key,
        true,
        {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
          lineNumber: 125,
          columnNumber: 13
        },
        this
      );
    }) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
      lineNumber: 121,
      columnNumber: 7
    }, this),
    activeTab === "plan" && /* @__PURE__ */ jsxDEV(Fragment, { children: [
      jours.length === 0 ? /* @__PURE__ */ jsxDEV(Card, { children: /* @__PURE__ */ jsxDEV(CardContent, { className: "py-12", children: /* @__PURE__ */ jsxDEV("div", { className: "text-center", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 mb-4", children: "Aucun jour de traitement planifié" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
          lineNumber: 148,
          columnNumber: 19
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { onClick: () => setJours([creerPremierJour()]), className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxDEV(Plus, { className: "h-4 w-4" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
            lineNumber: 150,
            columnNumber: 21
          }, this),
          "Commencer le plan"
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
          lineNumber: 149,
          columnNumber: 19
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
        lineNumber: 147,
        columnNumber: 17
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
        lineNumber: 146,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
        lineNumber: 145,
        columnNumber: 9
      }, this) : /* @__PURE__ */ jsxDEV("div", { className: "space-y-3", children: jours.map(
        (jour, index) => /* @__PURE__ */ jsxDEV(
          TraitementJourAccordion,
          {
            jour,
            editable: true,
            estOuvertParDefaut: index === jours.length - 1,
            onAjouterJour: estDernierJour(jour.id) ? handleAjouterJour : void 0,
            onUpdateMedicament: handleUpdateMedicament,
            onAjouterMedicament: handleAjouterMedicament,
            statut
          },
          jour.id,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
            lineNumber: 159,
            columnNumber: 11
          },
          this
        )
      ) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
        lineNumber: 157,
        columnNumber: 9
      }, this),
      hasMedicaments && /* @__PURE__ */ jsxDEV("div", { className: "text-sm text-gray-500", children: "Ce plan est modifiable. Ajoutez, éditez ou supprimez des médicaments puis cliquez sur « Enregistrer le plan »." }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
        lineNumber: 174,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
      lineNumber: 143,
      columnNumber: 7
    }, this),
    activeTab === "signes" && patient?.id && /* @__PURE__ */ jsxDEV(
      SignesVitauxHistory,
      {
        traitementId: patient.id,
        readOnly: false,
        onChange: onConstantesChange
      },
      void 0,
      false,
      {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
        lineNumber: 183,
        columnNumber: 7
      },
      this
    )
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx",
    lineNumber: 89,
    columnNumber: 5
  }, this);
}
_s(TraitementPlanView, "yDuSQ2BYDe2P90S3tCswB6c8Z08=");
_c2 = TraitementPlanView;
var _c, _c2;
$RefreshReg$(_c, "NOUVEAU_MEDICAMENT");
$RefreshReg$(_c2, "TraitementPlanView");
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }
  RefreshRuntime.__hmr_import(import.meta.url).then((currentExports) => {
    RefreshRuntime.registerExportsForReactRefresh("D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
function $RefreshReg$(type, id) {
  return RefreshRuntime.register(type, "D:/www/Rossini/Salama_front/src/components/traitement/TraitementPlanView.jsx " + id);
}
function $RefreshSig$() {
  return RefreshRuntime.createSignatureFunctionForTransform();
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJtYXBwaW5ncyI6IkFBOEZjLFNBZ0ROLFVBaERNOztBQTlGZCxTQUFTQSxVQUFVQyxtQkFBbUI7QUFDdEMsU0FBU0MsTUFBTUMsV0FBV0MsTUFBTUMsVUFBVUMscUJBQXFCO0FBQy9ELFNBQVNDLGNBQWM7QUFDdkIsU0FBU0MsTUFBTUMsbUJBQW1CO0FBQ2xDLE9BQU9DLDZCQUE2QjtBQUNwQyxPQUFPQyx5QkFBeUI7QUFDaEM7QUFBQSxFQUNFQztBQUFBQSxFQUNBQztBQUFBQSxFQUNBQztBQUFBQSxPQUNLO0FBRVAsTUFBTUMscUJBQXFCQSxPQUFPO0FBQUEsRUFDaENDLElBQUlGLFVBQVUsS0FBSztBQUFBLEVBQ25CRyxLQUFLO0FBQUEsRUFDTEMsaUJBQWlCO0FBQ25CO0FBQUdDLEtBSkdKO0FBTU4sU0FBU0ssbUJBQW1CO0FBQzFCLFNBQU87QUFBQSxJQUNMSixJQUFJO0FBQUEsSUFDSkssUUFBUTtBQUFBLElBQ1JDLE1BQU1ULGNBQWM7QUFBQSxJQUNwQlUsYUFBYTtBQUFBLEVBQ2Y7QUFDRjtBQUVBLHdCQUF3QkMsbUJBQW1CO0FBQUEsRUFDekNDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQ0YsR0FBRztBQUFBQyxLQUFBO0FBQ0QsUUFBTSxDQUFDQyxPQUFPQyxRQUFRLElBQUlsQztBQUFBQSxJQUFTLE1BQ2pDMkIsa0JBQWtCQSxlQUFlUSxTQUFTLElBQ3RDUixpQkFDQSxDQUFDUCxpQkFBaUIsQ0FBQztBQUFBLEVBQ3pCO0FBQ0EsUUFBTSxDQUFDZ0IsV0FBV0MsWUFBWSxJQUFJckMsU0FBUyxNQUFNO0FBRWpELFFBQU1zQyxvQkFBb0JyQyxZQUFZLENBQUNzQyxrQkFBa0I7QUFDdkRMLGFBQVMsQ0FBQ00sU0FBUyxDQUFDLEdBQUdBLE1BQU01QixtQkFBbUIyQixhQUFhLENBQUMsQ0FBQztBQUFBLEVBQ2pFLEdBQUcsRUFBRTtBQUVMLFFBQU1FLDBCQUEwQnhDLFlBQVksQ0FBQ3lDLFdBQVc7QUFDdERSO0FBQUFBLE1BQVMsQ0FBQ00sU0FDUkEsS0FBS0csSUFBSSxDQUFDQyxNQUFNO0FBQ2QsWUFBSUEsRUFBRTVCLE9BQU8wQixPQUFRLFFBQU9FO0FBQzVCLGVBQU8sRUFBRSxHQUFHQSxHQUFHckIsYUFBYSxDQUFDLEdBQUdxQixFQUFFckIsYUFBYVIsbUJBQW1CLENBQUMsRUFBRTtBQUFBLE1BQ3ZFLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRixHQUFHLEVBQUU7QUFFTCxRQUFNOEIseUJBQXlCNUMsWUFBWSxDQUFDeUMsUUFBUUksdUJBQXVCO0FBQ3pFWjtBQUFBQSxNQUFTLENBQUNNLFNBQ1JBLEtBQUtHLElBQUksQ0FBQ0MsTUFBTTtBQUNkLFlBQUlBLEVBQUU1QixPQUFPMEIsT0FBUSxRQUFPRTtBQUM1QixlQUFPO0FBQUEsVUFDTCxHQUFHQTtBQUFBQSxVQUNIckIsYUFBYXFCLEVBQUVyQixZQUFZb0I7QUFBQUEsWUFBSSxDQUFDSSxNQUM5QkEsRUFBRS9CLE9BQU84QixtQkFBbUI5QixLQUFLOEIscUJBQXFCQztBQUFBQSxVQUN4RDtBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRixHQUFHLEVBQUU7QUFFTCxRQUFNQyxpQkFBaUJBLE1BQU07QUFDM0IsUUFBSSxDQUFDcEIsT0FBUTtBQUNiQSxXQUFPLEVBQUVILFNBQVNRLE1BQU0sQ0FBQztBQUFBLEVBQzNCO0FBRUEsUUFBTWdCLGlCQUFpQkEsQ0FBQ1AsV0FBVztBQUNqQyxVQUFNUSxNQUFNakIsTUFBTWtCLFVBQVUsQ0FBQ1AsTUFBTUEsRUFBRTVCLE9BQU8wQixNQUFNO0FBQ2xELFdBQU9RLFFBQVFqQixNQUFNRSxTQUFTO0FBQUEsRUFDaEM7QUFFQSxRQUFNaUIsaUJBQWlCbkIsTUFBTW9CLEtBQUssQ0FBQ1QsTUFBTUEsRUFBRXJCLFlBQVlZLFNBQVMsQ0FBQztBQUVqRSxRQUFNbUIsT0FBTztBQUFBLElBQ1gsRUFBRUMsS0FBSyxRQUFRQyxPQUFPLHNCQUFzQkMsTUFBTW5ELGNBQWM7QUFBQSxJQUNoRSxFQUFFaUQsS0FBSyxVQUFVQyxPQUFPLGtCQUFrQkMsTUFBTXBELFNBQVM7QUFBQSxFQUFDO0FBRzVELFNBQ0UsdUJBQUMsU0FBSSxXQUFVLGFBRWI7QUFBQSwyQkFBQyxTQUFJLFdBQVUscUNBQ2I7QUFBQSw2QkFBQyxTQUFJLFdBQVUsMkJBQ1pxQjtBQUFBQSxvQkFDQyx1QkFBQyxVQUFPLFNBQVEsU0FBUSxNQUFLLE1BQUssU0FBU0EsVUFBVSxXQUFVLDJCQUM3RDtBQUFBLGlDQUFDLGFBQVUsV0FBVSxhQUFyQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQUE4QjtBQUFBLFVBQUc7QUFBQSxhQURuQztBQUFBO0FBQUE7QUFBQTtBQUFBLGVBR0E7QUFBQSxRQUVGLHVCQUFDLFNBQ0M7QUFBQSxpQ0FBQyxRQUFHLFdBQVUsb0NBQ1hVLHdCQUFjLFNBQVMsdUJBQXVCLG9CQURqRDtBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQUVBO0FBQUEsVUFDQ1gsV0FDQyx1QkFBQyxPQUFFLFdBQVUsMERBQ1g7QUFBQSxtQ0FBQyxRQUFLLFdBQVUsaUJBQWhCO0FBQUE7QUFBQTtBQUFBO0FBQUEsbUJBQTZCO0FBQUEsWUFDNUJBLFFBQVFSO0FBQUFBLFlBQUk7QUFBQSxZQUFFUSxRQUFRaUM7QUFBQUEsWUFDdEJqQyxRQUFRa0MsT0FBTyx1QkFBQyxVQUFLLFdBQVUsaUJBQWdCO0FBQUE7QUFBQSxjQUFHbEMsUUFBUWtDO0FBQUFBLGNBQUk7QUFBQSxpQkFBL0M7QUFBQTtBQUFBO0FBQUE7QUFBQSxtQkFBbUQ7QUFBQSxlQUhyRTtBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQUlBO0FBQUEsYUFUSjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBV0E7QUFBQSxXQWxCRjtBQUFBO0FBQUE7QUFBQTtBQUFBLGFBbUJBO0FBQUEsTUFFQy9CLFVBQVVRLGNBQWMsVUFDdkIsdUJBQUMsVUFBTyxTQUFTWSxnQkFBZ0IsU0FBU25CLFFBQVEsV0FBVSwyQkFBMEIsbUNBQXRGO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFFQTtBQUFBLFNBekJKO0FBQUE7QUFBQTtBQUFBO0FBQUEsV0EyQkE7QUFBQSxJQUdBLHVCQUFDLFNBQUksV0FBVSx1Q0FDWnlCLGVBQUtYLElBQUksQ0FBQ2lCLFFBQVE7QUFDakIsWUFBTUMsT0FBT0QsSUFBSUg7QUFDZixhQUNFO0FBQUEsUUFBQztBQUFBO0FBQUEsVUFFQyxTQUFTLE1BQU1wQixhQUFhdUIsSUFBSUwsR0FBRztBQUFBLFVBQ25DLFdBQVcsd0ZBQ1RuQixjQUFjd0IsSUFBSUwsTUFDZCxrQ0FDQSw0RUFBNEU7QUFBQSxVQUdsRjtBQUFBLG1DQUFDLFFBQUssV0FBVSxhQUFoQjtBQUFBO0FBQUE7QUFBQTtBQUFBLG1CQUF5QjtBQUFBLFlBQ3hCSyxJQUFJSjtBQUFBQTtBQUFBQTtBQUFBQSxRQVRBSSxJQUFJTDtBQUFBQSxRQURYO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsTUFXQTtBQUFBLElBRU4sQ0FBQyxLQWpCSDtBQUFBO0FBQUE7QUFBQTtBQUFBLFdBa0JBO0FBQUEsSUFHQ25CLGNBQWMsVUFDYixtQ0FDR0g7QUFBQUEsWUFBTUUsV0FBVyxJQUNoQix1QkFBQyxRQUNDLGlDQUFDLGVBQVksV0FBVSxTQUNyQixpQ0FBQyxTQUFJLFdBQVUsZUFDYjtBQUFBLCtCQUFDLE9BQUUsV0FBVSxzQkFBcUIsaURBQWxDO0FBQUE7QUFBQTtBQUFBO0FBQUEsZUFBbUU7QUFBQSxRQUNuRSx1QkFBQyxVQUFPLFNBQVMsTUFBTUQsU0FBUyxDQUFDZCxpQkFBaUIsQ0FBQyxDQUFDLEdBQUcsV0FBVSwyQkFDL0Q7QUFBQSxpQ0FBQyxRQUFLLFdBQVUsYUFBaEI7QUFBQTtBQUFBO0FBQUE7QUFBQSxpQkFBeUI7QUFBQSxVQUFHO0FBQUEsYUFEOUI7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQUdBO0FBQUEsV0FMRjtBQUFBO0FBQUE7QUFBQTtBQUFBLGFBTUEsS0FQRjtBQUFBO0FBQUE7QUFBQTtBQUFBLGFBUUEsS0FURjtBQUFBO0FBQUE7QUFBQTtBQUFBLGFBVUEsSUFFQSx1QkFBQyxTQUFJLFdBQVUsYUFDWmEsZ0JBQU1VO0FBQUFBLFFBQUksQ0FBQ21CLE1BQU1DLFVBQ2hCO0FBQUEsVUFBQztBQUFBO0FBQUEsWUFFQztBQUFBLFlBQ0E7QUFBQSxZQUNBLG9CQUFvQkEsVUFBVTlCLE1BQU1FLFNBQVM7QUFBQSxZQUM3QyxlQUFlYyxlQUFlYSxLQUFLOUMsRUFBRSxJQUFJc0Isb0JBQW9CMEI7QUFBQUEsWUFDN0Qsb0JBQW9CbkI7QUFBQUEsWUFDcEIscUJBQXFCSjtBQUFBQSxZQUNyQjtBQUFBO0FBQUEsVUFQS3FCLEtBQUs5QztBQUFBQSxVQURaO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsUUFRaUI7QUFBQSxNQUVsQixLQVpIO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFhQTtBQUFBLE1BR0RvQyxrQkFDQyx1QkFBQyxTQUFJLFdBQVUseUJBQXdCLDhIQUF2QztBQUFBO0FBQUE7QUFBQTtBQUFBLGFBRUE7QUFBQSxTQWpDSjtBQUFBO0FBQUE7QUFBQTtBQUFBLFdBbUNBO0FBQUEsSUFJRGhCLGNBQWMsWUFBWVgsU0FBU1QsTUFDbEM7QUFBQSxNQUFDO0FBQUE7QUFBQSxRQUNDLGNBQWNTLFFBQVFUO0FBQUFBLFFBQ3RCLFVBQVU7QUFBQSxRQUNWLFVBQVVlO0FBQUFBO0FBQUFBLE1BSFo7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBRytCO0FBQUEsT0FqR25DO0FBQUE7QUFBQTtBQUFBO0FBQUEsU0FvR0E7QUFFSjtBQUFDQyxHQW5LdUJSLG9CQUFrQjtBQUFBLE1BQWxCQTtBQUFrQixJQUFBTCxJQUFBOEM7QUFBQSxhQUFBOUMsSUFBQTtBQUFBLGFBQUE4QyxLQUFBIiwibmFtZXMiOlsidXNlU3RhdGUiLCJ1c2VDYWxsYmFjayIsIlBsdXMiLCJBcnJvd0xlZnQiLCJVc2VyIiwiQWN0aXZpdHkiLCJDbGlwYm9hcmRMaXN0IiwiQnV0dG9uIiwiQ2FyZCIsIkNhcmRDb250ZW50IiwiVHJhaXRlbWVudEpvdXJBY2NvcmRpb24iLCJTaWduZXNWaXRhdXhIaXN0b3J5IiwiYWpvdXRlckpvdXJTdWl2YW50IiwiZ2V0RGF0ZUR1Sm91ciIsImdlbmVyZXJJZCIsIk5PVVZFQVVfTUVESUNBTUVOVCIsImlkIiwibm9tIiwiYWRtaW5pc3RyYXRpb25zIiwiX2MiLCJjcmVlclByZW1pZXJKb3VyIiwibnVtZXJvIiwiZGF0ZSIsIm1lZGljYW1lbnRzIiwiVHJhaXRlbWVudFBsYW5WaWV3IiwicGF0aWVudCIsIm9uUmV0b3VyIiwiam91cnNFeGlzdGFudHMiLCJvblNhdmUiLCJzYXZpbmciLCJzdGF0dXQiLCJvbkNvbnN0YW50ZXNDaGFuZ2UiLCJfcyIsImpvdXJzIiwic2V0Sm91cnMiLCJsZW5ndGgiLCJhY3RpdmVUYWIiLCJzZXRBY3RpdmVUYWIiLCJoYW5kbGVBam91dGVySm91ciIsImpvdXJQcmVjZWRlbnQiLCJwcmV2IiwiaGFuZGxlQWpvdXRlck1lZGljYW1lbnQiLCJqb3VySWQiLCJtYXAiLCJqIiwiaGFuZGxlVXBkYXRlTWVkaWNhbWVudCIsIm1lZGljYW1lbnRNaXNBSm91ciIsIm0iLCJoYW5kbGVTYXZlUGxhbiIsImVzdERlcm5pZXJKb3VyIiwiaWR4IiwiZmluZEluZGV4IiwiaGFzTWVkaWNhbWVudHMiLCJzb21lIiwiVEFCUyIsImtleSIsImxhYmVsIiwiaWNvbiIsInByZW5vbSIsImFnZSIsInRhYiIsIkljb24iLCJqb3VyIiwiaW5kZXgiLCJ1bmRlZmluZWQiLCJfYzIiXSwiaWdub3JlTGlzdCI6W10sInNvdXJjZXMiOlsiVHJhaXRlbWVudFBsYW5WaWV3LmpzeCJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB1c2VTdGF0ZSwgdXNlQ2FsbGJhY2sgfSBmcm9tICdyZWFjdCc7XHJcbmltcG9ydCB7IFBsdXMsIEFycm93TGVmdCwgVXNlciwgQWN0aXZpdHksIENsaXBib2FyZExpc3QgfSBmcm9tICdsdWNpZGUtcmVhY3QnO1xyXG5pbXBvcnQgeyBCdXR0b24gfSBmcm9tICcuLi91aS9CdXR0b24uanN4JztcclxuaW1wb3J0IHsgQ2FyZCwgQ2FyZENvbnRlbnQgfSBmcm9tICcuLi91aS9DYXJkLmpzeCc7XHJcbmltcG9ydCBUcmFpdGVtZW50Sm91ckFjY29yZGlvbiBmcm9tICcuL1RyYWl0ZW1lbnRKb3VyQWNjb3JkaW9uLmpzeCc7XHJcbmltcG9ydCBTaWduZXNWaXRhdXhIaXN0b3J5IGZyb20gJy4vU2lnbmVzVml0YXV4SGlzdG9yeS5qc3gnO1xyXG5pbXBvcnQge1xyXG4gIGFqb3V0ZXJKb3VyU3VpdmFudCxcclxuICBnZXREYXRlRHVKb3VyLFxyXG4gIGdlbmVyZXJJZCxcclxufSBmcm9tICcuLi8uLi91dGlscy90cmFpdGVtZW50VXRpbHMuanMnO1xyXG5cclxuY29uc3QgTk9VVkVBVV9NRURJQ0FNRU5UID0gKCkgPT4gKHtcclxuICBpZDogZ2VuZXJlcklkKCdtZWQnKSxcclxuICBub206ICcnLFxyXG4gIGFkbWluaXN0cmF0aW9uczogW10sXHJcbn0pO1xyXG5cclxuZnVuY3Rpb24gY3JlZXJQcmVtaWVySm91cigpIHtcclxuICByZXR1cm4ge1xyXG4gICAgaWQ6ICdqb3VyLTEnLFxyXG4gICAgbnVtZXJvOiAxLFxyXG4gICAgZGF0ZTogZ2V0RGF0ZUR1Sm91cigpLFxyXG4gICAgbWVkaWNhbWVudHM6IFtdLFxyXG4gIH07XHJcbn1cclxuXHJcbmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIFRyYWl0ZW1lbnRQbGFuVmlldyh7XHJcbiAgcGF0aWVudCxcclxuICBvblJldG91cixcclxuICBqb3Vyc0V4aXN0YW50cyxcclxuICBvblNhdmUsXHJcbiAgc2F2aW5nLFxyXG4gIHN0YXR1dCxcclxuICBvbkNvbnN0YW50ZXNDaGFuZ2UsXHJcbn0pIHtcclxuICBjb25zdCBbam91cnMsIHNldEpvdXJzXSA9IHVzZVN0YXRlKCgpID0+XHJcbiAgICBqb3Vyc0V4aXN0YW50cyAmJiBqb3Vyc0V4aXN0YW50cy5sZW5ndGggPiAwXHJcbiAgICAgID8gam91cnNFeGlzdGFudHNcclxuICAgICAgOiBbY3JlZXJQcmVtaWVySm91cigpXVxyXG4gICk7XHJcbiAgY29uc3QgW2FjdGl2ZVRhYiwgc2V0QWN0aXZlVGFiXSA9IHVzZVN0YXRlKCdwbGFuJyk7XHJcblxyXG4gIGNvbnN0IGhhbmRsZUFqb3V0ZXJKb3VyID0gdXNlQ2FsbGJhY2soKGpvdXJQcmVjZWRlbnQpID0+IHtcclxuICAgIHNldEpvdXJzKChwcmV2KSA9PiBbLi4ucHJldiwgYWpvdXRlckpvdXJTdWl2YW50KGpvdXJQcmVjZWRlbnQpXSk7XHJcbiAgfSwgW10pO1xyXG5cclxuICBjb25zdCBoYW5kbGVBam91dGVyTWVkaWNhbWVudCA9IHVzZUNhbGxiYWNrKChqb3VySWQpID0+IHtcclxuICAgIHNldEpvdXJzKChwcmV2KSA9PlxyXG4gICAgICBwcmV2Lm1hcCgoaikgPT4ge1xyXG4gICAgICAgIGlmIChqLmlkICE9PSBqb3VySWQpIHJldHVybiBqO1xyXG4gICAgICAgIHJldHVybiB7IC4uLmosIG1lZGljYW1lbnRzOiBbLi4uai5tZWRpY2FtZW50cywgTk9VVkVBVV9NRURJQ0FNRU5UKCldIH07XHJcbiAgICAgIH0pXHJcbiAgICApO1xyXG4gIH0sIFtdKTtcclxuXHJcbiAgY29uc3QgaGFuZGxlVXBkYXRlTWVkaWNhbWVudCA9IHVzZUNhbGxiYWNrKChqb3VySWQsIG1lZGljYW1lbnRNaXNBSm91cikgPT4ge1xyXG4gICAgc2V0Sm91cnMoKHByZXYpID0+XHJcbiAgICAgIHByZXYubWFwKChqKSA9PiB7XHJcbiAgICAgICAgaWYgKGouaWQgIT09IGpvdXJJZCkgcmV0dXJuIGo7XHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgIC4uLmosXHJcbiAgICAgICAgICBtZWRpY2FtZW50czogai5tZWRpY2FtZW50cy5tYXAoKG0pID0+XHJcbiAgICAgICAgICAgIG0uaWQgPT09IG1lZGljYW1lbnRNaXNBSm91ci5pZCA/IG1lZGljYW1lbnRNaXNBSm91ciA6IG1cclxuICAgICAgICAgICksXHJcbiAgICAgICAgfTtcclxuICAgICAgfSlcclxuICAgICk7XHJcbiAgfSwgW10pO1xyXG5cclxuICBjb25zdCBoYW5kbGVTYXZlUGxhbiA9ICgpID0+IHtcclxuICAgIGlmICghb25TYXZlKSByZXR1cm47XHJcbiAgICBvblNhdmUoeyBwYXRpZW50LCBqb3VycyB9KTtcclxuICB9O1xyXG5cclxuICBjb25zdCBlc3REZXJuaWVySm91ciA9IChqb3VySWQpID0+IHtcclxuICAgIGNvbnN0IGlkeCA9IGpvdXJzLmZpbmRJbmRleCgoaikgPT4gai5pZCA9PT0gam91cklkKTtcclxuICAgIHJldHVybiBpZHggPT09IGpvdXJzLmxlbmd0aCAtIDE7XHJcbiAgfTtcclxuXHJcbiAgY29uc3QgaGFzTWVkaWNhbWVudHMgPSBqb3Vycy5zb21lKChqKSA9PiBqLm1lZGljYW1lbnRzLmxlbmd0aCA+IDApO1xyXG5cclxuICBjb25zdCBUQUJTID0gW1xyXG4gICAgeyBrZXk6ICdwbGFuJywgbGFiZWw6ICdQbGFuIGRlIFRyYWl0ZW1lbnQnLCBpY29uOiBDbGlwYm9hcmRMaXN0IH0sXHJcbiAgICB7IGtleTogJ3NpZ25lcycsIGxhYmVsOiAnU3VpdmkgQ2xpbmlxdWUnLCBpY29uOiBBY3Rpdml0eSB9LFxyXG4gIF07XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IGNsYXNzTmFtZT1cInNwYWNlLXktNlwiPlxyXG4gICAgICB7LyogSGVhZGVyICovfVxyXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlblwiPlxyXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTRcIj5cclxuICAgICAgICAgIHtvblJldG91ciAmJiAoXHJcbiAgICAgICAgICAgIDxCdXR0b24gdmFyaWFudD1cImdob3N0XCIgc2l6ZT1cInNtXCIgb25DbGljaz17b25SZXRvdXJ9IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0xXCI+XHJcbiAgICAgICAgICAgICAgPEFycm93TGVmdCBjbGFzc05hbWU9XCJoLTQgdy00XCIgLz5cclxuICAgICAgICAgICAgICBSZXRvdXJcclxuICAgICAgICAgICAgPC9CdXR0b24+XHJcbiAgICAgICAgICApfVxyXG4gICAgICAgICAgPGRpdj5cclxuICAgICAgICAgICAgPGgxIGNsYXNzTmFtZT1cInRleHQtMnhsIGZvbnQtYm9sZCB0ZXh0LWdyYXktOTAwXCI+XHJcbiAgICAgICAgICAgICAge2FjdGl2ZVRhYiA9PT0gJ3BsYW4nID8gJ1BsYW4gZGUgVHJhaXRlbWVudCcgOiAnU3VpdmkgQ2xpbmlxdWUnfVxyXG4gICAgICAgICAgICA8L2gxPlxyXG4gICAgICAgICAgICB7cGF0aWVudCAmJiAoXHJcbiAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVwidGV4dC1zbSB0ZXh0LWdyYXktNTAwIG10LTAuNSBmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMS41XCI+XHJcbiAgICAgICAgICAgICAgICA8VXNlciBjbGFzc05hbWU9XCJoLTMuNSB3LTMuNVwiIC8+XHJcbiAgICAgICAgICAgICAgICB7cGF0aWVudC5ub219IHtwYXRpZW50LnByZW5vbX1cclxuICAgICAgICAgICAgICAgIHtwYXRpZW50LmFnZSAmJiA8c3BhbiBjbGFzc05hbWU9XCJ0ZXh0LWdyYXktNDAwXCI+4oCUIHtwYXRpZW50LmFnZX0gYW5zPC9zcGFuPn1cclxuICAgICAgICAgICAgICA8L3A+XHJcbiAgICAgICAgICAgICl9XHJcbiAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICA8L2Rpdj5cclxuXHJcbiAgICAgICAge29uU2F2ZSAmJiBhY3RpdmVUYWIgPT09ICdwbGFuJyAmJiAoXHJcbiAgICAgICAgICA8QnV0dG9uIG9uQ2xpY2s9e2hhbmRsZVNhdmVQbGFufSBsb2FkaW5nPXtzYXZpbmd9IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0yXCI+XHJcbiAgICAgICAgICAgIEVucmVnaXN0cmVyIGxlIHBsYW5cclxuICAgICAgICAgIDwvQnV0dG9uPlxyXG4gICAgICAgICl9XHJcbiAgICAgIDwvZGl2PlxyXG5cclxuICAgICAgey8qIFRhYnMg4oCUIHZpc2libGUgcG91ciB0b3VzIGxlcyBkb3NzaWVycyAqL31cclxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGJvcmRlci1iIGJvcmRlci1ncmF5LTIwMCBnYXAtMVwiPlxyXG4gICAgICAgIHtUQUJTLm1hcCgodGFiKSA9PiB7XHJcbiAgICAgICAgICBjb25zdCBJY29uID0gdGFiLmljb247XHJcbiAgICAgICAgICAgIHJldHVybiAoXHJcbiAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAga2V5PXt0YWIua2V5fVxyXG4gICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gc2V0QWN0aXZlVGFiKHRhYi5rZXkpfVxyXG4gICAgICAgICAgICAgICAgY2xhc3NOYW1lPXtgZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgcHgtNCBweS0yLjUgdGV4dC1zbSBmb250LW1lZGl1bSBib3JkZXItYi0yIHRyYW5zaXRpb24tY29sb3JzICR7XHJcbiAgICAgICAgICAgICAgICAgIGFjdGl2ZVRhYiA9PT0gdGFiLmtleVxyXG4gICAgICAgICAgICAgICAgICAgID8gJ2JvcmRlci10ZWFsLTYwMCB0ZXh0LXRlYWwtNzAwJ1xyXG4gICAgICAgICAgICAgICAgICAgIDogJ2JvcmRlci10cmFuc3BhcmVudCB0ZXh0LWdyYXktNTAwIGhvdmVyOnRleHQtZ3JheS03MDAgaG92ZXI6Ym9yZGVyLWdyYXktMzAwJ1xyXG4gICAgICAgICAgICAgICAgfWB9XHJcbiAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgPEljb24gY2xhc3NOYW1lPVwiaC00IHctNFwiIC8+XHJcbiAgICAgICAgICAgICAgICB7dGFiLmxhYmVsfVxyXG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH0pfVxyXG4gICAgICA8L2Rpdj5cclxuXHJcbiAgICAgIHsvKiBUYWI6IFBsYW4gZGUgVHJhaXRlbWVudCAqL31cclxuICAgICAge2FjdGl2ZVRhYiA9PT0gJ3BsYW4nICYmIChcclxuICAgICAgICA8PlxyXG4gICAgICAgICAge2pvdXJzLmxlbmd0aCA9PT0gMCA/IChcclxuICAgICAgICAgICAgPENhcmQ+XHJcbiAgICAgICAgICAgICAgPENhcmRDb250ZW50IGNsYXNzTmFtZT1cInB5LTEyXCI+XHJcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInRleHQtY2VudGVyXCI+XHJcbiAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQtZ3JheS00MDAgbWItNFwiPkF1Y3VuIGpvdXIgZGUgdHJhaXRlbWVudCBwbGFuaWZpw6k8L3A+XHJcbiAgICAgICAgICAgICAgICAgIDxCdXR0b24gb25DbGljaz17KCkgPT4gc2V0Sm91cnMoW2NyZWVyUHJlbWllckpvdXIoKV0pfSBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMlwiPlxyXG4gICAgICAgICAgICAgICAgICAgIDxQbHVzIGNsYXNzTmFtZT1cImgtNCB3LTRcIiAvPlxyXG4gICAgICAgICAgICAgICAgICAgIENvbW1lbmNlciBsZSBwbGFuXHJcbiAgICAgICAgICAgICAgICAgIDwvQnV0dG9uPlxyXG4gICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgPC9DYXJkQ29udGVudD5cclxuICAgICAgICAgICAgPC9DYXJkPlxyXG4gICAgICAgICAgKSA6IChcclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJzcGFjZS15LTNcIj5cclxuICAgICAgICAgICAgICB7am91cnMubWFwKChqb3VyLCBpbmRleCkgPT4gKFxyXG4gICAgICAgICAgICAgICAgPFRyYWl0ZW1lbnRKb3VyQWNjb3JkaW9uXHJcbiAgICAgICAgICAgICAgICAgIGtleT17am91ci5pZH1cclxuICAgICAgICAgICAgICAgICAgam91cj17am91cn1cclxuICAgICAgICAgICAgICAgICAgZWRpdGFibGVcclxuICAgICAgICAgICAgICAgICAgZXN0T3V2ZXJ0UGFyRGVmYXV0PXtpbmRleCA9PT0gam91cnMubGVuZ3RoIC0gMX1cclxuICAgICAgICAgICAgICAgICAgb25Bam91dGVySm91cj17ZXN0RGVybmllckpvdXIoam91ci5pZCkgPyBoYW5kbGVBam91dGVySm91ciA6IHVuZGVmaW5lZH1cclxuICAgICAgICAgICAgICAgICAgb25VcGRhdGVNZWRpY2FtZW50PXtoYW5kbGVVcGRhdGVNZWRpY2FtZW50fVxyXG4gICAgICAgICAgICAgICAgICBvbkFqb3V0ZXJNZWRpY2FtZW50PXtoYW5kbGVBam91dGVyTWVkaWNhbWVudH1cclxuICAgICAgICAgICAgICAgICAgc3RhdHV0PXtzdGF0dXR9XHJcbiAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICkpfVxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICl9XHJcblxyXG4gICAgICAgICAge2hhc01lZGljYW1lbnRzICYmIChcclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJ0ZXh0LXNtIHRleHQtZ3JheS01MDBcIj5cclxuICAgICAgICAgICAgICBDZSBwbGFuIGVzdCBtb2RpZmlhYmxlLiBBam91dGV6LCDDqWRpdGV6IG91IHN1cHByaW1leiBkZXMgbcOpZGljYW1lbnRzIHB1aXMgY2xpcXVleiBzdXIgwqsgRW5yZWdpc3RyZXIgbGUgcGxhbiDCuy5cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG4gICAgICAgIDwvPlxyXG4gICAgICApfVxyXG5cclxuICAgICAgey8qIFRhYjogU3VpdmkgQ2xpbmlxdWUgKFNpZ25lcyBWaXRhdXgpIOKAlCBkaXNwb25pYmxlIHBvdXIgdG91cyAqL31cclxuICAgICAge2FjdGl2ZVRhYiA9PT0gJ3NpZ25lcycgJiYgcGF0aWVudD8uaWQgJiYgKFxyXG4gICAgICAgIDxTaWduZXNWaXRhdXhIaXN0b3J5XHJcbiAgICAgICAgICB0cmFpdGVtZW50SWQ9e3BhdGllbnQuaWR9XHJcbiAgICAgICAgICByZWFkT25seT17ZmFsc2V9XHJcbiAgICAgICAgICBvbkNoYW5nZT17b25Db25zdGFudGVzQ2hhbmdlfVxyXG4gICAgICAgIC8+XHJcbiAgICAgICl9XHJcbiAgICA8L2Rpdj5cclxuICApO1xyXG59XHJcbiJdLCJmaWxlIjoiRDovd3d3L1Jvc3NpbmkvU2FsYW1hX2Zyb250L3NyYy9jb21wb25lbnRzL3RyYWl0ZW1lbnQvVHJhaXRlbWVudFBsYW5WaWV3LmpzeCJ9