import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/components/traitement/TraitementJourAccordion.jsx");import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=eac3edba"; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
var _s = $RefreshSig$();
import __vite__cjsImport1_react from "/node_modules/.vite/deps/react.js?v=eac3edba"; const useState = __vite__cjsImport1_react["useState"]; const useCallback = __vite__cjsImport1_react["useCallback"];
import { ChevronDown, ChevronRight, Plus } from "/node_modules/.vite/deps/lucide-react.js?v=eac3edba";
import MedicamentLigne from "/src/components/traitement/MedicamentLigne.jsx";
import { formatDateFr } from "/src/utils/traitementUtils.js";
export default function TraitementJourAccordion({
  jour,
  estOuvertParDefaut = false,
  onAjouterJour,
  onUpdateMedicament,
  onAjouterMedicament,
  editable,
  statut
}) {
  _s();
  const [ouvert, setOuvert] = useState(estOuvertParDefaut);
  const handleToggle = () => setOuvert((v) => !v);
  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleToggle();
    }
  };
  const handleUpdateMedicament = useCallback(
    (medicamentMisAJour) => {
      if (onUpdateMedicament) {
        onUpdateMedicament(jour.id, medicamentMisAJour);
      }
    },
    [jour.id, onUpdateMedicament]
  );
  return /* @__PURE__ */ jsxDEV("div", { className: "border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm", children: [
    /* @__PURE__ */ jsxDEV(
      "div",
      {
        role: "button",
        tabIndex: 0,
        "aria-expanded": ouvert,
        onKeyDown: handleKeyDown,
        onClick: handleToggle,
        className: "flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors select-none",
        children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
            ouvert ? /* @__PURE__ */ jsxDEV(ChevronDown, { className: "h-4 w-4 text-gray-500 transition-transform" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
              lineNumber: 47,
              columnNumber: 11
            }, this) : /* @__PURE__ */ jsxDEV(ChevronRight, { className: "h-4 w-4 text-gray-500 transition-transform" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
              lineNumber: 49,
              columnNumber: 11
            }, this),
            /* @__PURE__ */ jsxDEV("span", { className: "text-sm font-bold text-teal-700", children: [
              "J",
              jour.numero
            ] }, void 0, true, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
              lineNumber: 51,
              columnNumber: 11
            }, this),
            /* @__PURE__ */ jsxDEV("span", { className: "text-sm text-gray-500 font-medium", children: formatDateFr(jour.date) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
              lineNumber: 54,
              columnNumber: 11
            }, this),
            !ouvert && /* @__PURE__ */ jsxDEV("span", { className: "text-xs text-gray-400 ml-2", children: [
              jour.medicaments?.length || 0,
              " médicament",
              (jour.medicaments?.length || 0) > 1 ? "s" : ""
            ] }, void 0, true, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
              lineNumber: 58,
              columnNumber: 11
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
            lineNumber: 45,
            columnNumber: 9
          }, this),
          onAjouterJour && /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              onClick: (e) => {
                e.stopPropagation();
                onAjouterJour(jour);
              },
              className: "inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-100 transition-colors",
              title: "Ajouter un jour suivant",
              children: [
                /* @__PURE__ */ jsxDEV(Plus, { className: "h-3 w-3" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
                  lineNumber: 75,
                  columnNumber: 13
                }, this),
                "Jour"
              ]
            },
            void 0,
            true,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
              lineNumber: 66,
              columnNumber: 9
            },
            this
          )
        ]
      },
      void 0,
      true,
      {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
        lineNumber: 37,
        columnNumber: 7
      },
      this
    ),
    ouvert && /* @__PURE__ */ jsxDEV("div", { className: "border-t border-gray-200", children: [
      jour.medicaments && jour.medicaments.length > 0 ? jour.medicaments.map(
        (med) => /* @__PURE__ */ jsxDEV(
          MedicamentLigne,
          {
            medicament: med,
            onUpdateMedicament: handleUpdateMedicament,
            editable,
            statut
          },
          med.id,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
            lineNumber: 85,
            columnNumber: 9
          },
          this
        )
      ) : /* @__PURE__ */ jsxDEV("div", { className: "px-4 py-6 text-center text-sm text-gray-400", children: "Aucun médicament pour ce jour" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
        lineNumber: 94,
        columnNumber: 9
      }, this),
      onAjouterMedicament && /* @__PURE__ */ jsxDEV("div", { className: "px-4 py-2 border-t border-dashed border-gray-100", children: /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          onClick: () => onAjouterMedicament(jour.id),
          className: "inline-flex items-center gap-1 text-xs text-teal-500 hover:text-teal-700 transition-colors",
          children: [
            /* @__PURE__ */ jsxDEV(Plus, { className: "h-3 w-3" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
              lineNumber: 106,
              columnNumber: 17
            }, this),
            "Ajouter un médicament"
          ]
        },
        void 0,
        true,
        {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
          lineNumber: 101,
          columnNumber: 15
        },
        this
      ) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
        lineNumber: 100,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
      lineNumber: 82,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx",
    lineNumber: 36,
    columnNumber: 5
  }, this);
}
_s(TraitementJourAccordion, "4txDgfqr6+BPoc/kekBFI2ZzcGg=");
_c = TraitementJourAccordion;
var _c;
$RefreshReg$(_c, "TraitementJourAccordion");
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }
  RefreshRuntime.__hmr_import(import.meta.url).then((currentExports) => {
    RefreshRuntime.registerExportsForReactRefresh("D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
function $RefreshReg$(type, id) {
  return RefreshRuntime.register(type, "D:/www/Rossini/Salama_front/src/components/traitement/TraitementJourAccordion.jsx " + id);
}
function $RefreshSig$() {
  return RefreshRuntime.createSignatureFunctionForTransform();
}

//# sourceMappingURL=data:application/json;base64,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QUFBQUEsUUFBSSxDQUFDQyxRQUNwQjtBQUFBLFVBQUM7QUFBQTtBQUFBLFlBRUMsWUFBWUE7QUFBQUEsWUFDWixvQkFBb0JUO0FBQUFBLFlBQ3BCO0FBQUEsWUFDQTtBQUFBO0FBQUEsVUFKS1MsSUFBSVA7QUFBQUEsVUFEWDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFFBS2lCO0FBQUEsTUFFbEIsSUFFRCx1QkFBQyxTQUFJLFdBQVUsK0NBQThDLDZDQUE3RDtBQUFBO0FBQUE7QUFBQTtBQUFBLGFBRUE7QUFBQSxNQUdEZCx1QkFDQyx1QkFBQyxTQUFJLFdBQVUsb0RBQ2I7QUFBQSxRQUFDO0FBQUE7QUFBQSxVQUNDLE1BQUs7QUFBQSxVQUNMLFNBQVMsTUFBTUEsb0JBQW9CSixLQUFLa0IsRUFBRTtBQUFBLFVBQzFDLFdBQVU7QUFBQSxVQUVWO0FBQUEsbUNBQUMsUUFBSyxXQUFVLGFBQWhCO0FBQUE7QUFBQTtBQUFBO0FBQUEsbUJBQXlCO0FBQUEsWUFBRztBQUFBO0FBQUE7QUFBQSxRQUw5QjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsTUFPQSxLQVJGO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFTQTtBQUFBLFNBM0JKO0FBQUE7QUFBQTtBQUFBO0FBQUEsV0E2QkE7QUFBQSxPQTNFSjtBQUFBO0FBQUE7QUFBQTtBQUFBLFNBNkVBO0FBRUo7QUFBQ1gsR0E3R3VCUix5QkFBdUI7QUFBQSxLQUF2QkE7QUFBdUIsSUFBQTJCO0FBQUEsYUFBQUEsSUFBQSIsIm5hbWVzIjpbInVzZVN0YXRlIiwidXNlQ2FsbGJhY2siLCJDaGV2cm9uRG93biIsIkNoZXZyb25SaWdodCIsIlBsdXMiLCJNZWRpY2FtZW50TGlnbmUiLCJmb3JtYXREYXRlRnIiLCJUcmFpdGVtZW50Sm91ckFjY29yZGlvbiIsImpvdXIiLCJlc3RPdXZlcnRQYXJEZWZhdXQiLCJvbkFqb3V0ZXJKb3VyIiwib25VcGRhdGVNZWRpY2FtZW50Iiwib25Bam91dGVyTWVkaWNhbWVudCIsImVkaXRhYmxlIiwic3RhdHV0IiwiX3MiLCJvdXZlcnQiLCJzZXRPdXZlcnQiLCJoYW5kbGVUb2dnbGUiLCJ2IiwiaGFuZGxlS2V5RG93biIsImUiLCJrZXkiLCJwcmV2ZW50RGVmYXVsdCIsImhhbmRsZVVwZGF0ZU1lZGljYW1lbnQiLCJtZWRpY2FtZW50TWlzQUpvdXIiLCJpZCIsIm51bWVybyIsImRhdGUiLCJtZWRpY2FtZW50cyIsImxlbmd0aCIsInN0b3BQcm9wYWdhdGlvbiIsIm1hcCIsIm1lZCIsIl9jIl0sImlnbm9yZUxpc3QiOltdLCJzb3VyY2VzIjpbIlRyYWl0ZW1lbnRKb3VyQWNjb3JkaW9uLmpzeCJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB1c2VTdGF0ZSwgdXNlQ2FsbGJhY2sgfSBmcm9tICdyZWFjdCc7XHJcbmltcG9ydCB7IENoZXZyb25Eb3duLCBDaGV2cm9uUmlnaHQsIFBsdXMgfSBmcm9tICdsdWNpZGUtcmVhY3QnO1xyXG5pbXBvcnQgTWVkaWNhbWVudExpZ25lIGZyb20gJy4vTWVkaWNhbWVudExpZ25lLmpzeCc7XHJcbmltcG9ydCB7IGZvcm1hdERhdGVGciB9IGZyb20gJy4uLy4uL3V0aWxzL3RyYWl0ZW1lbnRVdGlscy5qcyc7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBmdW5jdGlvbiBUcmFpdGVtZW50Sm91ckFjY29yZGlvbih7XHJcbiAgam91cixcclxuICBlc3RPdXZlcnRQYXJEZWZhdXQgPSBmYWxzZSxcclxuICBvbkFqb3V0ZXJKb3VyLFxyXG4gIG9uVXBkYXRlTWVkaWNhbWVudCxcclxuICBvbkFqb3V0ZXJNZWRpY2FtZW50LFxyXG4gIGVkaXRhYmxlLFxyXG4gIHN0YXR1dCxcclxufSkge1xyXG4gIGNvbnN0IFtvdXZlcnQsIHNldE91dmVydF0gPSB1c2VTdGF0ZShlc3RPdXZlcnRQYXJEZWZhdXQpO1xyXG5cclxuICBjb25zdCBoYW5kbGVUb2dnbGUgPSAoKSA9PiBzZXRPdXZlcnQoKHYpID0+ICF2KTtcclxuXHJcbiAgY29uc3QgaGFuZGxlS2V5RG93biA9IChlKSA9PiB7XHJcbiAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xyXG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XHJcbiAgICAgIGhhbmRsZVRvZ2dsZSgpO1xyXG4gICAgfVxyXG4gIH07XHJcblxyXG4gIGNvbnN0IGhhbmRsZVVwZGF0ZU1lZGljYW1lbnQgPSB1c2VDYWxsYmFjayhcclxuICAgIChtZWRpY2FtZW50TWlzQUpvdXIpID0+IHtcclxuICAgICAgaWYgKG9uVXBkYXRlTWVkaWNhbWVudCkge1xyXG4gICAgICAgIG9uVXBkYXRlTWVkaWNhbWVudChqb3VyLmlkLCBtZWRpY2FtZW50TWlzQUpvdXIpO1xyXG4gICAgICB9XHJcbiAgICB9LFxyXG4gICAgW2pvdXIuaWQsIG9uVXBkYXRlTWVkaWNhbWVudF1cclxuICApO1xyXG5cclxuICByZXR1cm4gKFxyXG4gICAgPGRpdiBjbGFzc05hbWU9XCJib3JkZXIgYm9yZGVyLWdyYXktMjAwIHJvdW5kZWQtbGcgb3ZlcmZsb3ctaGlkZGVuIGJnLXdoaXRlIHNoYWRvdy1zbVwiPlxyXG4gICAgICA8ZGl2XHJcbiAgICAgICAgcm9sZT1cImJ1dHRvblwiXHJcbiAgICAgICAgdGFiSW5kZXg9ezB9XHJcbiAgICAgICAgYXJpYS1leHBhbmRlZD17b3V2ZXJ0fVxyXG4gICAgICAgIG9uS2V5RG93bj17aGFuZGxlS2V5RG93bn1cclxuICAgICAgICBvbkNsaWNrPXtoYW5kbGVUb2dnbGV9XHJcbiAgICAgICAgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1iZXR3ZWVuIHB4LTQgcHktMyBjdXJzb3ItcG9pbnRlciBob3ZlcjpiZy1ncmF5LTUwIHRyYW5zaXRpb24tY29sb3JzIHNlbGVjdC1ub25lXCJcclxuICAgICAgPlxyXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTNcIj5cclxuICAgICAgICAgIHtvdXZlcnQgPyAoXHJcbiAgICAgICAgICAgIDxDaGV2cm9uRG93biBjbGFzc05hbWU9XCJoLTQgdy00IHRleHQtZ3JheS01MDAgdHJhbnNpdGlvbi10cmFuc2Zvcm1cIiAvPlxyXG4gICAgICAgICAgKSA6IChcclxuICAgICAgICAgICAgPENoZXZyb25SaWdodCBjbGFzc05hbWU9XCJoLTQgdy00IHRleHQtZ3JheS01MDAgdHJhbnNpdGlvbi10cmFuc2Zvcm1cIiAvPlxyXG4gICAgICAgICAgKX1cclxuICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInRleHQtc20gZm9udC1ib2xkIHRleHQtdGVhbC03MDBcIj5cclxuICAgICAgICAgICAgSntqb3VyLm51bWVyb31cclxuICAgICAgICAgIDwvc3Bhbj5cclxuICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInRleHQtc20gdGV4dC1ncmF5LTUwMCBmb250LW1lZGl1bVwiPlxyXG4gICAgICAgICAgICB7Zm9ybWF0RGF0ZUZyKGpvdXIuZGF0ZSl9XHJcbiAgICAgICAgICA8L3NwYW4+XHJcbiAgICAgICAgICB7IW91dmVydCAmJiAoXHJcbiAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInRleHQteHMgdGV4dC1ncmF5LTQwMCBtbC0yXCI+XHJcbiAgICAgICAgICAgICAge2pvdXIubWVkaWNhbWVudHM/Lmxlbmd0aCB8fCAwfSBtw6lkaWNhbWVudFxyXG4gICAgICAgICAgICAgIHsoam91ci5tZWRpY2FtZW50cz8ubGVuZ3RoIHx8IDApID4gMSA/ICdzJyA6ICcnfVxyXG4gICAgICAgICAgICA8L3NwYW4+XHJcbiAgICAgICAgICApfVxyXG4gICAgICAgIDwvZGl2PlxyXG5cclxuICAgICAgICB7b25Bam91dGVySm91ciAmJiAoXHJcbiAgICAgICAgICA8YnV0dG9uXHJcbiAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxyXG4gICAgICAgICAgICBvbkNsaWNrPXsoZSkgPT4ge1xyXG4gICAgICAgICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XHJcbiAgICAgICAgICAgICAgb25Bam91dGVySm91cihqb3VyKTtcclxuICAgICAgICAgICAgfX1cclxuICAgICAgICAgICAgY2xhc3NOYW1lPVwiaW5saW5lLWZsZXggaXRlbXMtY2VudGVyIGdhcC0xIHB4LTIuNSBweS0xIHRleHQteHMgZm9udC1tZWRpdW0gdGV4dC10ZWFsLTYwMCBiZy10ZWFsLTUwIGJvcmRlciBib3JkZXItdGVhbC0yMDAgcm91bmRlZC1tZCBob3ZlcjpiZy10ZWFsLTEwMCB0cmFuc2l0aW9uLWNvbG9yc1wiXHJcbiAgICAgICAgICAgIHRpdGxlPVwiQWpvdXRlciB1biBqb3VyIHN1aXZhbnRcIlxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICA8UGx1cyBjbGFzc05hbWU9XCJoLTMgdy0zXCIgLz5cclxuICAgICAgICAgICAgSm91clxyXG4gICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgKX1cclxuICAgICAgPC9kaXY+XHJcblxyXG4gICAgICB7b3V2ZXJ0ICYmIChcclxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImJvcmRlci10IGJvcmRlci1ncmF5LTIwMFwiPlxyXG4gICAgICAgICAge2pvdXIubWVkaWNhbWVudHMgJiYgam91ci5tZWRpY2FtZW50cy5sZW5ndGggPiAwID8gKFxyXG4gICAgICAgICAgICBqb3VyLm1lZGljYW1lbnRzLm1hcCgobWVkKSA9PiAoXHJcbiAgICAgICAgICAgICAgPE1lZGljYW1lbnRMaWduZVxyXG4gICAgICAgICAgICAgICAga2V5PXttZWQuaWR9XHJcbiAgICAgICAgICAgICAgICBtZWRpY2FtZW50PXttZWR9XHJcbiAgICAgICAgICAgICAgICBvblVwZGF0ZU1lZGljYW1lbnQ9e2hhbmRsZVVwZGF0ZU1lZGljYW1lbnR9XHJcbiAgICAgICAgICAgICAgICBlZGl0YWJsZT17ZWRpdGFibGV9XHJcbiAgICAgICAgICAgICAgICBzdGF0dXQ9e3N0YXR1dH1cclxuICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICApKVxyXG4gICAgICAgICAgKSA6IChcclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJweC00IHB5LTYgdGV4dC1jZW50ZXIgdGV4dC1zbSB0ZXh0LWdyYXktNDAwXCI+XHJcbiAgICAgICAgICAgICAgQXVjdW4gbcOpZGljYW1lbnQgcG91ciBjZSBqb3VyXHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgKX1cclxuXHJcbiAgICAgICAgICB7b25Bam91dGVyTWVkaWNhbWVudCAmJiAoXHJcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicHgtNCBweS0yIGJvcmRlci10IGJvcmRlci1kYXNoZWQgYm9yZGVyLWdyYXktMTAwXCI+XHJcbiAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXHJcbiAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBvbkFqb3V0ZXJNZWRpY2FtZW50KGpvdXIuaWQpfVxyXG4gICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiaW5saW5lLWZsZXggaXRlbXMtY2VudGVyIGdhcC0xIHRleHQteHMgdGV4dC10ZWFsLTUwMCBob3Zlcjp0ZXh0LXRlYWwtNzAwIHRyYW5zaXRpb24tY29sb3JzXCJcclxuICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICA8UGx1cyBjbGFzc05hbWU9XCJoLTMgdy0zXCIgLz5cclxuICAgICAgICAgICAgICAgIEFqb3V0ZXIgdW4gbcOpZGljYW1lbnRcclxuICAgICAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICApfVxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufVxyXG4iXSwiZmlsZSI6IkQ6L3d3dy9Sb3NzaW5pL1NhbGFtYV9mcm9udC9zcmMvY29tcG9uZW50cy90cmFpdGVtZW50L1RyYWl0ZW1lbnRKb3VyQWNjb3JkaW9uLmpzeCJ9