import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/@fs/D:\\www\\Rossini\\Salama_front\\src\\components\\traitement\\MedicamentLigne.jsx");import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=eac3edba"; const Fragment = __vite__cjsImport0_react_jsxDevRuntime["Fragment"]; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
var _s = $RefreshSig$(), _s2 = $RefreshSig$();
import __vite__cjsImport1_react from "/node_modules/.vite/deps/react.js?v=eac3edba"; const useState = __vite__cjsImport1_react["useState"]; const useCallback = __vite__cjsImport1_react["useCallback"]; const useEffect = __vite__cjsImport1_react["useEffect"]; const useRef = __vite__cjsImport1_react["useRef"];
import { Plus, X } from "/node_modules/.vite/deps/lucide-react.js?v=eac3edba";
import Autocomplete from "/src/components/ui/Autocomplete.jsx";
import apiService from "/src/services/apiService.js?t=1790864929375";
import { cn } from "/src/lib/utils.js";
import { grouperAdministrationsParPeriode, getPeriodesTriees, getHeureCourante, genererId } from "/src/utils/traitementUtils.js";
const PLACEHOLDER_HEURE = "heure";
const PLACEHOLDER_DOSE = "dose";
const PERIODES_SIMPLES = [
  { nom: "Matin", ordre: 1 },
  { nom: "Midi", ordre: 2 },
  { nom: "Soir", ordre: 3 }
];
export default function MedicamentLigne({ medicament, onUpdateMedicament, editable, statut }) {
  _s();
  const isHospitalise = statut === "hospitalise";
  const [groupes, setGroupes] = useState(
    () => grouperAdministrationsParPeriode(medicament.administrations)
  );
  const [medicineData, setMedicineData] = useState(() => medicament._medicineData || null);
  useEffect(() => {
    setGroupes(grouperAdministrationsParPeriode(medicament.administrations));
  }, [medicament.administrations]);
  const majGroupes = useCallback((admins) => {
    setGroupes(grouperAdministrationsParPeriode(admins));
  }, []);
  const handleValiderDose = useCallback((admId, doseValue) => {
    if (!doseValue || !doseValue.trim()) return;
    const nouvelles = medicament.administrations.map((a) => {
      if (a.id !== admId) return a;
      return { ...a, dose: doseValue.trim(), heure: isHospitalise ? getHeureCourante() : "" };
    });
    const misAJour = { ...medicament, administrations: nouvelles };
    onUpdateMedicament(misAJour);
    majGroupes(nouvelles);
  }, [medicament, onUpdateMedicament, majGroupes, isHospitalise]);
  const handleAjouterAdministration = useCallback(() => {
    const nouvelle = {
      id: genererId(),
      heure: "",
      dose: ""
    };
    const nouvelles = [...medicament.administrations, nouvelle];
    const misAJour = { ...medicament, administrations: nouvelles };
    onUpdateMedicament(misAJour);
    majGroupes(nouvelles);
  }, [medicament, onUpdateMedicament, majGroupes]);
  const handleSupprimerAdministration = useCallback((admId) => {
    const nouvelles = medicament.administrations.filter((a) => a.id !== admId);
    const misAJour = { ...medicament, administrations: nouvelles };
    onUpdateMedicament(misAJour);
    majGroupes(nouvelles);
  }, [medicament, onUpdateMedicament, majGroupes]);
  const handleChangerHeureManuellement = useCallback((admId, nouvelleHeure) => {
    const nouvelles = medicament.administrations.map((a) => {
      if (a.id !== admId) return a;
      return { ...a, heure: nouvelleHeure };
    });
    const misAJour = { ...medicament, administrations: nouvelles };
    onUpdateMedicament(misAJour);
    majGroupes(nouvelles);
  }, [medicament, onUpdateMedicament, majGroupes]);
  const handleChangerNom = useCallback((nouveauNom) => {
    setMedicineData(null);
    const misAJour = { ...medicament, nom: nouveauNom, _medicineData: null };
    onUpdateMedicament(misAJour);
  }, [medicament, onUpdateMedicament]);
  const handleSelectMedicine = useCallback((selected) => {
    if (selected && typeof selected === "object" && selected.id) {
      setMedicineData(selected);
      const misAJour = {
        ...medicament,
        nom: selected.nom || selected.name || "",
        _medicineData: selected
      };
      onUpdateMedicament(misAJour);
    }
  }, [medicament, onUpdateMedicament]);
  const stockQty = medicineData?.quantite ?? medicineData?.stock_quantity;
  const seuil = medicineData?.seuil_alerte ?? medicineData?.min_stock_level ?? 0;
  const stockStatus = stockQty !== void 0 ? stockQty <= 0 ? "rupture" : stockQty <= seuil ? "faible" : "ok" : null;
  const aDesHeuresRenseignees = medicament.administrations.some((a) => a.heure);
  const periodesListe = getPeriodesTriees().filter((p) => groupes[p.nom] && groupes[p.nom].length > 0);
  return /* @__PURE__ */ jsxDEV("div", { className: "border-b border-gray-100 last:border-b-0", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "px-4 py-3 bg-gray-50/50", children: editable ? /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxDEV(
        Autocomplete,
        {
          value: medicament.nom,
          onChange: (value) => {
            if (typeof value === "string") {
              handleChangerNom(value);
            } else if (value && typeof value === "object") {
              handleSelectMedicine(value);
            } else {
              handleChangerNom("");
            }
          },
          onSearch: async (query) => {
            if (!query || !query.trim()) {
              return [];
            }
            const response = await apiService.getMedicines({ search: query.trim(), per_page: 100 });
            if (!response.success) {
              return [];
            }
            const data = Array.isArray(response.data) ? response.data : response.data?.data || [];
            return data.map((med) => ({
              ...med,
              nom: med.nom || med.name || "",
              id: med.id ?? med.nom ?? med.name
            }));
          },
          placeholder: "Nom du médicament",
          displayField: "nom",
          valueField: "id",
          floatingTop: true,
          className: "h-8 text-sm font-semibold",
          renderSuggestion: (s) => /* @__PURE__ */ jsxDEV("div", { className: "flex flex-col", children: [
            /* @__PURE__ */ jsxDEV("span", { className: "font-medium", children: s.nom }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 147,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mt-0.5", children: [
              /* @__PURE__ */ jsxDEV("span", { className: cn(
                "text-xs font-medium px-1.5 py-0.5 rounded",
                (s.quantite ?? s.stock_quantity ?? 0) <= 0 ? "bg-red-100 text-red-700" : (s.quantite ?? s.stock_quantity ?? 0) <= (s.seuil_alerte ?? s.min_stock_level ?? 0) ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
              ), children: [
                "Stock: ",
                s.quantite ?? s.stock_quantity ?? 0
              ] }, void 0, true, {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                lineNumber: 149,
                columnNumber: 21
              }, this),
              (s.prix !== void 0 || s.price !== void 0) && /* @__PURE__ */ jsxDEV("span", { className: "text-xs text-gray-400", children: [
                (s.prix ?? s.price)?.toLocaleString(),
                " F"
              ] }, void 0, true, {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                lineNumber: 160,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 148,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
            lineNumber: 146,
            columnNumber: 13
          }, this)
        },
        void 0,
        false,
        {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 109,
          columnNumber: 13
        },
        this
      ),
      stockStatus && /* @__PURE__ */ jsxDEV("span", { className: cn(
        "text-xs font-medium px-1.5 py-0.5 rounded whitespace-nowrap",
        stockStatus === "rupture" && "bg-red-100 text-red-700",
        stockStatus === "faible" && "bg-yellow-100 text-yellow-700",
        stockStatus === "ok" && "bg-green-100 text-green-700"
      ), children: [
        "Stock: ",
        stockQty,
        stockStatus === "rupture" && " (Rupture)",
        stockStatus === "faible" && ` (Seuil: ${seuil})`
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
        lineNumber: 169,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
      lineNumber: 108,
      columnNumber: 9
    }, this) : /* @__PURE__ */ jsxDEV("span", { className: "text-sm font-semibold text-gray-800", children: medicament.nom }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
      lineNumber: 182,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
      lineNumber: 106,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "overflow-x-auto", children: isHospitalise ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      aDesHeuresRenseignees && periodesListe.length > 0 ? /* @__PURE__ */ jsxDEV("table", { className: "w-full border-collapse text-sm", children: [
        /* @__PURE__ */ jsxDEV("thead", { children: [
          /* @__PURE__ */ jsxDEV("tr", { children: [
            /* @__PURE__ */ jsxDEV("th", { className: "w-24 min-w-[6rem] border-r border-gray-200 px-2 py-2" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 193,
              columnNumber: 21
            }, this),
            periodesListe.sort((a, b) => a.ordre - b.ordre).map(
              (p) => /* @__PURE__ */ jsxDEV(
                "th",
                {
                  colSpan: groupes[p.nom].length,
                  className: "border-r border-gray-200 px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50/50",
                  children: p.nom
                },
                p.nom,
                false,
                {
                  fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                  lineNumber: 197,
                  columnNumber: 17
                },
                this
              )
            ),
            /* @__PURE__ */ jsxDEV("th", { className: "w-12 px-2 py-2" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 205,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
            lineNumber: 192,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("tr", { className: "bg-gray-50/30", children: [
            /* @__PURE__ */ jsxDEV("th", { className: "border-r border-b border-gray-200 px-2 py-1 text-xs font-medium text-gray-500" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 208,
              columnNumber: 21
            }, this),
            periodesListe.sort((a, b) => a.ordre - b.ordre).map(
              (p) => groupes[p.nom].map(
                (adm) => /* @__PURE__ */ jsxDEV(
                  "th",
                  {
                    className: "border-r border-b border-gray-200 px-1 py-1 text-center",
                    children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-center gap-0.5", children: [
                      /* @__PURE__ */ jsxDEV("span", { className: "text-[10px] text-gray-400 font-medium", children: adm.heure }, void 0, false, {
                        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                        lineNumber: 218,
                        columnNumber: 31
                      }, this),
                      adm.heure && /* @__PURE__ */ jsxDEV(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleSupprimerAdministration(adm.id),
                          className: "p-0.5 text-gray-300 hover:text-red-500 transition-colors",
                          title: "Supprimer",
                          children: /* @__PURE__ */ jsxDEV(X, { className: "h-3 w-3" }, void 0, false, {
                            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                            lineNumber: 226,
                            columnNumber: 35
                          }, this)
                        },
                        void 0,
                        false,
                        {
                          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                          lineNumber: 220,
                          columnNumber: 21
                        },
                        this
                      )
                    ] }, void 0, true, {
                      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                      lineNumber: 217,
                      columnNumber: 29
                    }, this)
                  },
                  adm.id,
                  false,
                  {
                    fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                    lineNumber: 213,
                    columnNumber: 17
                  },
                  this
                )
              )
            ),
            /* @__PURE__ */ jsxDEV("th", { className: "border-b border-gray-200 px-2 py-1" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 233,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
            lineNumber: 207,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 191,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("tbody", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
          /* @__PURE__ */ jsxDEV("td", { className: "border-r border-gray-200 px-2 py-1.5 text-xs font-medium text-gray-500", children: "Dose" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
            lineNumber: 238,
            columnNumber: 21
          }, this),
          periodesListe.sort((a, b) => a.ordre - b.ordre).map(
            (p) => groupes[p.nom].map(
              (adm) => /* @__PURE__ */ jsxDEV("td", { className: "border-r border-gray-200 px-1 py-1.5 text-center", children: /* @__PURE__ */ jsxDEV("span", { className: "text-sm font-medium text-gray-800", children: adm.dose }, void 0, false, {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                lineNumber: 246,
                columnNumber: 29
              }, this) }, adm.id, false, {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                lineNumber: 245,
                columnNumber: 17
              }, this)
            )
          ),
          /* @__PURE__ */ jsxDEV("td", { className: "px-2 py-1.5" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
            lineNumber: 252,
            columnNumber: 21
          }, this)
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 237,
          columnNumber: 19
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 236,
          columnNumber: 17
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
        lineNumber: 190,
        columnNumber: 11
      }, this) : null,
      /* @__PURE__ */ jsxDEV("div", { className: "flex flex-wrap items-center gap-2 px-4 py-2", children: [
        medicament.administrations.map(
          (adm) => /* @__PURE__ */ jsxDEV(
            DoseCell,
            {
              administration: adm,
              onValiderDose: handleValiderDose,
              onChangerHeure: handleChangerHeureManuellement,
              onSupprimer: handleSupprimerAdministration
            },
            adm.id,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 260,
              columnNumber: 13
            },
            this
          )
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            onClick: handleAjouterAdministration,
            className: "inline-flex items-center justify-center h-8 w-8 rounded-full border border-dashed border-teal-400 text-teal-500 hover:bg-teal-50 hover:border-teal-500 transition-colors flex-shrink-0",
            title: "Ajouter une administration",
            children: /* @__PURE__ */ jsxDEV(Plus, { className: "h-4 w-4" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 275,
              columnNumber: 17
            }, this)
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
            lineNumber: 269,
            columnNumber: 15
          },
          this
        )
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
        lineNumber: 258,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
      lineNumber: 188,
      columnNumber: 9
    }, this) : (
      /* Mode ambulatoire: tableau simple Matin / Midi / Soir */
      /* @__PURE__ */ jsxDEV("table", { className: "w-full border-collapse text-sm", children: [
        /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
          /* @__PURE__ */ jsxDEV("th", { className: "w-24 min-w-[6rem] border-r border-gray-200 px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50/50", children: "Période" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
            lineNumber: 284,
            columnNumber: 17
          }, this),
          PERIODES_SIMPLES.map(
            (p) => /* @__PURE__ */ jsxDEV(
              "th",
              {
                className: "border-r border-gray-200 px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50/50",
                children: p.nom
              },
              p.nom,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                lineNumber: 288,
                columnNumber: 15
              },
              this
            )
          )
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 283,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 282,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("tbody", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
          /* @__PURE__ */ jsxDEV("td", { className: "border-r border-gray-200 px-2 py-1.5 text-xs font-medium text-gray-500", children: "Dose" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
            lineNumber: 299,
            columnNumber: 17
          }, this),
          PERIODES_SIMPLES.map((p, i) => {
            const adm = medicament.administrations[i];
            return /* @__PURE__ */ jsxDEV("td", { className: "border-r border-gray-200 px-2 py-1.5 text-center", children: editable ? /* @__PURE__ */ jsxDEV(
              "input",
              {
                type: "text",
                value: adm?.dose || "",
                onChange: (e) => {
                  const nouvelles = [...medicament.administrations];
                  if (nouvelles[i]) {
                    nouvelles[i] = { ...nouvelles[i], dose: e.target.value };
                  } else {
                    nouvelles[i] = { id: `${medicament.id || medicament.nom}-${p.nom}`, heure: "", dose: e.target.value };
                  }
                  const misAJour = { ...medicament, administrations: nouvelles };
                  onUpdateMedicament(misAJour);
                },
                placeholder: "dose",
                className: "w-full h-8 text-sm text-center border border-gray-200 rounded outline-none bg-white p-1 focus:border-teal-400 placeholder:text-gray-300"
              },
              void 0,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
                lineNumber: 307,
                columnNumber: 21
              },
              this
            ) : /* @__PURE__ */ jsxDEV("span", { className: "text-sm font-medium text-gray-800", children: adm?.dose || "-" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 324,
              columnNumber: 21
            }, this) }, p.nom, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 305,
              columnNumber: 19
            }, this);
          })
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 298,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 297,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
        lineNumber: 281,
        columnNumber: 9
      }, this)
    ) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
      lineNumber: 186,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
    lineNumber: 105,
    columnNumber: 5
  }, this);
}
_s(MedicamentLigne, "oylO3EoaPyO1IXtDlV24+nF2UTE=");
_c = MedicamentLigne;
function DoseCell({ administration, onValiderDose, onChangerHeure, onSupprimer }) {
  _s2();
  const inputRef = useRef(null);
  const [doseValue, setDoseValue] = useState(administration.dose || "");
  const [heureValue, setHeureValue] = useState(administration.heure || "");
  const [editHeure, setEditHeure] = useState(false);
  const [editDose, setEditDose] = useState(false);
  useEffect(() => {
    setDoseValue(administration.dose || "");
  }, [administration.dose]);
  useEffect(() => {
    setHeureValue(administration.heure || "");
  }, [administration.heure]);
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && doseValue.trim()) {
      onValiderDose(administration.id, doseValue.trim());
      setEditDose(false);
    }
    if (e.key === "Escape") {
      setDoseValue(administration.dose || "");
      setEditDose(false);
    }
  };
  const handleHeureKeyDown = (e) => {
    if (e.key === "Enter" && heureValue.trim()) {
      onChangerHeure(administration.id, heureValue.trim());
      setEditHeure(false);
    }
    if (e.key === "Escape") {
      setHeureValue(administration.heure || "");
      setEditHeure(false);
    }
  };
  const isRempli = !!(administration.heure && administration.dose);
  return /* @__PURE__ */ jsxDEV("div", { className: "inline-flex items-stretch border border-gray-200 rounded-md overflow-hidden", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex flex-col items-stretch", children: [
      /* @__PURE__ */ jsxDEV(
        "div",
        {
          className: "relative flex items-center border-b border-gray-200 px-2 py-0.5 min-w-[5rem] cursor-default",
          onDoubleClick: () => {
            setHeureValue(administration.heure || "");
            setEditHeure(true);
          },
          title: "Double-cliquer pour modifier l'heure",
          children: editHeure ? /* @__PURE__ */ jsxDEV(
            "input",
            {
              type: "time",
              value: heureValue,
              onChange: (e) => setHeureValue(e.target.value),
              onKeyDown: handleHeureKeyDown,
              onBlur: () => setEditHeure(false),
              className: "w-full h-6 text-xs text-center border-none outline-none bg-transparent p-0",
              autoFocus: true
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 391,
              columnNumber: 11
            },
            this
          ) : /* @__PURE__ */ jsxDEV(
            "span",
            {
              className: `text-xs text-center w-full ${administration.heure ? "text-gray-700 font-medium" : "text-gray-400 italic"}`,
              children: administration.heure || PLACEHOLDER_HEURE
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
              lineNumber: 401,
              columnNumber: 11
            },
            this
          )
        },
        void 0,
        false,
        {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 382,
          columnNumber: 9
        },
        this
      ),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center px-2 py-0.5 min-w-[5rem]", children: administration.heure ? editDose ? /* @__PURE__ */ jsxDEV(
        "input",
        {
          ref: inputRef,
          type: "text",
          value: doseValue,
          onChange: (e) => setDoseValue(e.target.value),
          onKeyDown: handleKeyDown,
          onBlur: () => {
            if (doseValue.trim()) {
              onValiderDose(administration.id, doseValue.trim());
            } else {
              setDoseValue(administration.dose || "");
            }
            setEditDose(false);
          },
          placeholder: PLACEHOLDER_DOSE,
          className: "w-full h-7 text-xs text-center border border-teal-200 rounded outline-none bg-white p-0 placeholder:text-gray-400 placeholder:italic",
          autoFocus: true
        },
        void 0,
        false,
        {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 413,
          columnNumber: 11
        },
        this
      ) : /* @__PURE__ */ jsxDEV(
        "span",
        {
          className: `text-xs text-center w-full cursor-default ${administration.dose ? "text-gray-700 font-medium" : "text-gray-400 italic"}`,
          onDoubleClick: () => {
            setDoseValue(administration.dose || "");
            setEditDose(true);
          },
          title: "Double-cliquer pour modifier la dose",
          children: administration.dose || PLACEHOLDER_DOSE
        },
        void 0,
        false,
        {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 432,
          columnNumber: 11
        },
        this
      ) : /* @__PURE__ */ jsxDEV(
        "input",
        {
          ref: inputRef,
          type: "text",
          value: doseValue,
          onChange: (e) => setDoseValue(e.target.value),
          onKeyDown: handleKeyDown,
          onBlur: () => {
            if (doseValue.trim()) {
              onValiderDose(administration.id, doseValue.trim());
            }
          },
          placeholder: PLACEHOLDER_DOSE,
          className: "w-full h-7 text-xs text-center border-none outline-none bg-transparent p-0 placeholder:text-gray-400 placeholder:italic"
        },
        void 0,
        false,
        {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 446,
          columnNumber: 11
        },
        this
      ) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
        lineNumber: 410,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
      lineNumber: 381,
      columnNumber: 7
    }, this),
    administration.heure && /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        onClick: () => onSupprimer(administration.id),
        className: "px-1 flex items-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors",
        title: "Supprimer",
        children: /* @__PURE__ */ jsxDEV(X, { className: "h-3 w-3" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
          lineNumber: 470,
          columnNumber: 11
        }, this)
      },
      void 0,
      false,
      {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
        lineNumber: 464,
        columnNumber: 7
      },
      this
    )
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx",
    lineNumber: 380,
    columnNumber: 5
  }, this);
}
_s2(DoseCell, "9PgJVsAJgs9evJUJZkgzFz7wWWU=");
_c2 = DoseCell;
var _c, _c2;
$RefreshReg$(_c, "MedicamentLigne");
$RefreshReg$(_c2, "DoseCell");
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }
  RefreshRuntime.__hmr_import(import.meta.url).then((currentExports) => {
    RefreshRuntime.registerExportsForReactRefresh("D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
function $RefreshReg$(type, id) {
  return RefreshRuntime.register(type, "D:/www/Rossini/Salama_front/src/components/traitement/MedicamentLigne.jsx " + id);
}
function $RefreshSig$() {
  return RefreshRuntime.createSignatureFunctionForTransform();
}

//# sourceMappingURL=data:application/json;base64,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QUNiLFdBQVU7QUFBQTtBQUFBLFFBWlo7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BWXFJLEtBaER6STtBQUFBO0FBQUE7QUFBQTtBQUFBLGFBbURBO0FBQUEsU0FoRkY7QUFBQTtBQUFBO0FBQUE7QUFBQSxXQWlGQTtBQUFBLElBQ0M0RSxlQUFlaEQsU0FDZDtBQUFBLE1BQUM7QUFBQTtBQUFBLFFBQ0MsTUFBSztBQUFBLFFBQ0wsU0FBUyxNQUFNbUQsWUFBWUgsZUFBZWxELEVBQUU7QUFBQSxRQUM1QyxXQUFVO0FBQUEsUUFDVixPQUFNO0FBQUEsUUFFTixpQ0FBQyxLQUFFLFdBQVUsYUFBYjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBQXNCO0FBQUE7QUFBQSxNQU54QjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFPQTtBQUFBLE9BM0ZKO0FBQUE7QUFBQTtBQUFBO0FBQUEsU0E2RkE7QUFFSjtBQUFDc0QsSUF2SVFMLFVBQVE7QUFBQSxNQUFSQTtBQUFRLElBQUFrQixJQUFBQztBQUFBLGFBQUFELElBQUE7QUFBQSxhQUFBQyxLQUFBIiwibmFtZXMiOlsidXNlU3RhdGUiLCJ1c2VDYWxsYmFjayIsInVzZUVmZmVjdCIsInVzZVJlZiIsIlBsdXMiLCJYIiwiQXV0b2NvbXBsZXRlIiwiYXBpU2VydmljZSIsImNuIiwiZ3JvdXBlckFkbWluaXN0cmF0aW9uc1BhclBlcmlvZGUiLCJnZXRQZXJpb2Rlc1RyaWVlcyIsImdldEhldXJlQ291cmFudGUiLCJnZW5lcmVySWQiLCJQTEFDRUhPTERFUl9IRVVSRSIsIlBMQUNFSE9MREVSX0RPU0UiLCJQRVJJT0RFU19TSU1QTEVTIiwibm9tIiwib3JkcmUiLCJNZWRpY2FtZW50TGlnbmUiLCJtZWRpY2FtZW50Iiwib25VcGRhdGVNZWRpY2FtZW50IiwiZWRpdGFibGUiLCJzdGF0dXQiLCJfcyIsImlzSG9zcGl0YWxpc2UiLCJncm91cGVzIiwic2V0R3JvdXBlcyIsImFkbWluaXN0cmF0aW9ucyIsIm1lZGljaW5lRGF0YSIsInNldE1lZGljaW5lRGF0YSIsIl9tZWRpY2luZURhdGEiLCJtYWpHcm91cGVzIiwiYWRtaW5zIiwiaGFuZGxlVmFsaWRlckRvc2UiLCJhZG1JZCIsImRvc2VWYWx1ZSIsInRyaW0iLCJub3V2ZWxsZXMiLCJtYXAiLCJhIiwiaWQiLCJkb3NlIiwiaGV1cmUiLCJtaXNBSm91ciIsImhhbmRsZUFqb3V0ZXJBZG1pbmlzdHJhdGlvbiIsIm5vdXZlbGxlIiwiaGFuZGxlU3VwcHJpbWVyQWRtaW5pc3RyYXRpb24iLCJmaWx0ZXIiLCJoYW5kbGVDaGFuZ2VySGV1cmVNYW51ZWxsZW1lbnQiLCJub3V2ZWxsZUhldXJlIiwiaGFuZGxlQ2hhbmdlck5vbSIsIm5vdXZlYXVOb20iLCJoYW5kbGVTZWxlY3RNZWRpY2luZSIsInNlbGVjdGVkIiwibmFtZSIsInN0b2NrUXR5IiwicXVhbnRpdGUiLCJzdG9ja19xdWFudGl0eSIsInNldWlsIiwic2V1aWxfYWxlcnRlIiwibWluX3N0b2NrX2xldmVsIiwic3RvY2tTdGF0dXMiLCJ1bmRlZmluZWQiLCJhRGVzSGV1cmVzUmVuc2VpZ25lZXMiLCJzb21lIiwicGVyaW9kZXNMaXN0ZSIsInAiLCJsZW5ndGgiLCJ2YWx1ZSIsInF1ZXJ5IiwicmVzcG9uc2UiLCJnZXRNZWRpY2luZXMiLCJzZWFyY2giLCJwZXJfcGFnZSIsInN1Y2Nlc3MiLCJkYXRhIiwiQXJyYXkiLCJpc0FycmF5IiwibWVkIiwicyIsInByaXgiLCJwcmljZSIsInRvTG9jYWxlU3RyaW5nIiwic29ydCIsImIiLCJhZG0iLCJpIiwiZSIsInRhcmdldCIsIkRvc2VDZWxsIiwiYWRtaW5pc3RyYXRpb24iLCJvblZhbGlkZXJEb3NlIiwib25DaGFuZ2VySGV1cmUiLCJvblN1cHByaW1lciIsIl9zMiIsImlucHV0UmVmIiwic2V0RG9zZVZhbHVlIiwiaGV1cmVWYWx1ZSIsInNldEhldXJlVmFsdWUiLCJlZGl0SGV1cmUiLCJzZXRFZGl0SGV1cmUiLCJlZGl0RG9zZSIsInNldEVkaXREb3NlIiwiaGFuZGxlS2V5RG93biIsImtleSIsImhhbmRsZUhldXJlS2V5RG93biIsImlzUmVtcGxpIiwiX2MiLCJfYzIiXSwiaWdub3JlTGlzdCI6W10sInNvdXJjZXMiOlsiTWVkaWNhbWVudExpZ25lLmpzeCJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB1c2VTdGF0ZSwgdXNlQ2FsbGJhY2ssIHVzZUVmZmVjdCwgdXNlUmVmIH0gZnJvbSAncmVhY3QnO1xyXG5pbXBvcnQgeyBQbHVzLCBYIH0gZnJvbSAnbHVjaWRlLXJlYWN0JztcclxuaW1wb3J0IEF1dG9jb21wbGV0ZSBmcm9tICcuLi91aS9BdXRvY29tcGxldGUuanN4JztcclxuaW1wb3J0IGFwaVNlcnZpY2UgZnJvbSAnLi4vLi4vc2VydmljZXMvYXBpU2VydmljZS5qcyc7XHJcbmltcG9ydCB7IGNuIH0gZnJvbSAnLi4vLi4vbGliL3V0aWxzJztcclxuaW1wb3J0IHsgZ3JvdXBlckFkbWluaXN0cmF0aW9uc1BhclBlcmlvZGUsIGdldFBlcmlvZGVzVHJpZWVzLCBnZXRIZXVyZUNvdXJhbnRlLCBnZW5lcmVySWQgfSBmcm9tICcuLi8uLi91dGlscy90cmFpdGVtZW50VXRpbHMuanMnO1xyXG5cclxuXHJcbmNvbnN0IFBMQUNFSE9MREVSX0hFVVJFID0gJ2hldXJlJztcclxuY29uc3QgUExBQ0VIT0xERVJfRE9TRSA9ICdkb3NlJztcclxuXHJcbmNvbnN0IFBFUklPREVTX1NJTVBMRVMgPSBbXHJcbiAgeyBub206ICdNYXRpbicsIG9yZHJlOiAxIH0sXHJcbiAgeyBub206ICdNaWRpJywgb3JkcmU6IDIgfSxcclxuICB7IG5vbTogJ1NvaXInLCBvcmRyZTogMyB9LFxyXG5dO1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gTWVkaWNhbWVudExpZ25lKHsgbWVkaWNhbWVudCwgb25VcGRhdGVNZWRpY2FtZW50LCBlZGl0YWJsZSwgc3RhdHV0IH0pIHtcclxuICBjb25zdCBpc0hvc3BpdGFsaXNlID0gc3RhdHV0ID09PSAnaG9zcGl0YWxpc2UnO1xyXG4gIGNvbnN0IFtncm91cGVzLCBzZXRHcm91cGVzXSA9IHVzZVN0YXRlKCgpID0+XHJcbiAgICBncm91cGVyQWRtaW5pc3RyYXRpb25zUGFyUGVyaW9kZShtZWRpY2FtZW50LmFkbWluaXN0cmF0aW9ucylcclxuICApO1xyXG4gIGNvbnN0IFttZWRpY2luZURhdGEsIHNldE1lZGljaW5lRGF0YV0gPSB1c2VTdGF0ZSgoKSA9PiBtZWRpY2FtZW50Ll9tZWRpY2luZURhdGEgfHwgbnVsbCk7XHJcblxyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBzZXRHcm91cGVzKGdyb3VwZXJBZG1pbmlzdHJhdGlvbnNQYXJQZXJpb2RlKG1lZGljYW1lbnQuYWRtaW5pc3RyYXRpb25zKSk7XHJcbiAgfSwgW21lZGljYW1lbnQuYWRtaW5pc3RyYXRpb25zXSk7XHJcblxyXG4gIGNvbnN0IG1hakdyb3VwZXMgPSB1c2VDYWxsYmFjaygoYWRtaW5zKSA9PiB7XHJcbiAgICBzZXRHcm91cGVzKGdyb3VwZXJBZG1pbmlzdHJhdGlvbnNQYXJQZXJpb2RlKGFkbWlucykpO1xyXG4gIH0sIFtdKTtcclxuXHJcbiAgY29uc3QgaGFuZGxlVmFsaWRlckRvc2UgPSB1c2VDYWxsYmFjaygoYWRtSWQsIGRvc2VWYWx1ZSkgPT4ge1xyXG4gICAgaWYgKCFkb3NlVmFsdWUgfHwgIWRvc2VWYWx1ZS50cmltKCkpIHJldHVybjtcclxuXHJcbiAgICBjb25zdCBub3V2ZWxsZXMgPSBtZWRpY2FtZW50LmFkbWluaXN0cmF0aW9ucy5tYXAoKGEpID0+IHtcclxuICAgICAgaWYgKGEuaWQgIT09IGFkbUlkKSByZXR1cm4gYTtcclxuICAgICAgcmV0dXJuIHsgLi4uYSwgZG9zZTogZG9zZVZhbHVlLnRyaW0oKSwgaGV1cmU6IGlzSG9zcGl0YWxpc2UgPyBnZXRIZXVyZUNvdXJhbnRlKCkgOiAnJyB9O1xyXG4gICAgfSk7XHJcblxyXG4gICAgY29uc3QgbWlzQUpvdXIgPSB7IC4uLm1lZGljYW1lbnQsIGFkbWluaXN0cmF0aW9uczogbm91dmVsbGVzIH07XHJcbiAgICBvblVwZGF0ZU1lZGljYW1lbnQobWlzQUpvdXIpO1xyXG4gICAgbWFqR3JvdXBlcyhub3V2ZWxsZXMpO1xyXG4gIH0sIFttZWRpY2FtZW50LCBvblVwZGF0ZU1lZGljYW1lbnQsIG1hakdyb3VwZXMsIGlzSG9zcGl0YWxpc2VdKTtcclxuXHJcbiAgY29uc3QgaGFuZGxlQWpvdXRlckFkbWluaXN0cmF0aW9uID0gdXNlQ2FsbGJhY2soKCkgPT4ge1xyXG4gICAgY29uc3Qgbm91dmVsbGUgPSB7XHJcbiAgICAgIGlkOiBnZW5lcmVySWQoKSxcclxuICAgICAgaGV1cmU6ICcnLFxyXG4gICAgICBkb3NlOiAnJyxcclxuICAgIH07XHJcbiAgICBjb25zdCBub3V2ZWxsZXMgPSBbLi4ubWVkaWNhbWVudC5hZG1pbmlzdHJhdGlvbnMsIG5vdXZlbGxlXTtcclxuICAgIGNvbnN0IG1pc0FKb3VyID0geyAuLi5tZWRpY2FtZW50LCBhZG1pbmlzdHJhdGlvbnM6IG5vdXZlbGxlcyB9O1xyXG4gICAgb25VcGRhdGVNZWRpY2FtZW50KG1pc0FKb3VyKTtcclxuICAgIG1hakdyb3VwZXMobm91dmVsbGVzKTtcclxuICB9LCBbbWVkaWNhbWVudCwgb25VcGRhdGVNZWRpY2FtZW50LCBtYWpHcm91cGVzXSk7XHJcblxyXG4gIGNvbnN0IGhhbmRsZVN1cHByaW1lckFkbWluaXN0cmF0aW9uID0gdXNlQ2FsbGJhY2soKGFkbUlkKSA9PiB7XHJcbiAgICBjb25zdCBub3V2ZWxsZXMgPSBtZWRpY2FtZW50LmFkbWluaXN0cmF0aW9ucy5maWx0ZXIoKGEpID0+IGEuaWQgIT09IGFkbUlkKTtcclxuICAgIGNvbnN0IG1pc0FKb3VyID0geyAuLi5tZWRpY2FtZW50LCBhZG1pbmlzdHJhdGlvbnM6IG5vdXZlbGxlcyB9O1xyXG4gICAgb25VcGRhdGVNZWRpY2FtZW50KG1pc0FKb3VyKTtcclxuICAgIG1hakdyb3VwZXMobm91dmVsbGVzKTtcclxuICB9LCBbbWVkaWNhbWVudCwgb25VcGRhdGVNZWRpY2FtZW50LCBtYWpHcm91cGVzXSk7XHJcblxyXG4gIGNvbnN0IGhhbmRsZUNoYW5nZXJIZXVyZU1hbnVlbGxlbWVudCA9IHVzZUNhbGxiYWNrKChhZG1JZCwgbm91dmVsbGVIZXVyZSkgPT4ge1xyXG4gICAgY29uc3Qgbm91dmVsbGVzID0gbWVkaWNhbWVudC5hZG1pbmlzdHJhdGlvbnMubWFwKChhKSA9PiB7XHJcbiAgICAgIGlmIChhLmlkICE9PSBhZG1JZCkgcmV0dXJuIGE7XHJcbiAgICAgIHJldHVybiB7IC4uLmEsIGhldXJlOiBub3V2ZWxsZUhldXJlIH07XHJcbiAgICB9KTtcclxuICAgIGNvbnN0IG1pc0FKb3VyID0geyAuLi5tZWRpY2FtZW50LCBhZG1pbmlzdHJhdGlvbnM6IG5vdXZlbGxlcyB9O1xyXG4gICAgb25VcGRhdGVNZWRpY2FtZW50KG1pc0FKb3VyKTtcclxuICAgIG1hakdyb3VwZXMobm91dmVsbGVzKTtcclxuICB9LCBbbWVkaWNhbWVudCwgb25VcGRhdGVNZWRpY2FtZW50LCBtYWpHcm91cGVzXSk7XHJcblxyXG4gIGNvbnN0IGhhbmRsZUNoYW5nZXJOb20gPSB1c2VDYWxsYmFjaygobm91dmVhdU5vbSkgPT4ge1xyXG4gICAgc2V0TWVkaWNpbmVEYXRhKG51bGwpO1xyXG4gICAgY29uc3QgbWlzQUpvdXIgPSB7IC4uLm1lZGljYW1lbnQsIG5vbTogbm91dmVhdU5vbSwgX21lZGljaW5lRGF0YTogbnVsbCB9O1xyXG4gICAgb25VcGRhdGVNZWRpY2FtZW50KG1pc0FKb3VyKTtcclxuICB9LCBbbWVkaWNhbWVudCwgb25VcGRhdGVNZWRpY2FtZW50XSk7XHJcblxyXG4gIGNvbnN0IGhhbmRsZVNlbGVjdE1lZGljaW5lID0gdXNlQ2FsbGJhY2soKHNlbGVjdGVkKSA9PiB7XHJcbiAgICBpZiAoc2VsZWN0ZWQgJiYgdHlwZW9mIHNlbGVjdGVkID09PSAnb2JqZWN0JyAmJiBzZWxlY3RlZC5pZCkge1xyXG4gICAgICBzZXRNZWRpY2luZURhdGEoc2VsZWN0ZWQpO1xyXG4gICAgICBjb25zdCBtaXNBSm91ciA9IHtcclxuICAgICAgICAuLi5tZWRpY2FtZW50LFxyXG4gICAgICAgIG5vbTogc2VsZWN0ZWQubm9tIHx8IHNlbGVjdGVkLm5hbWUgfHwgJycsXHJcbiAgICAgICAgX21lZGljaW5lRGF0YTogc2VsZWN0ZWQsXHJcbiAgICAgIH07XHJcbiAgICAgIG9uVXBkYXRlTWVkaWNhbWVudChtaXNBSm91cik7XHJcbiAgICB9XHJcbiAgfSwgW21lZGljYW1lbnQsIG9uVXBkYXRlTWVkaWNhbWVudF0pO1xyXG5cclxuICBjb25zdCBzdG9ja1F0eSA9IG1lZGljaW5lRGF0YT8ucXVhbnRpdGUgPz8gbWVkaWNpbmVEYXRhPy5zdG9ja19xdWFudGl0eTtcclxuICBjb25zdCBzZXVpbCA9IG1lZGljaW5lRGF0YT8uc2V1aWxfYWxlcnRlID8/IG1lZGljaW5lRGF0YT8ubWluX3N0b2NrX2xldmVsID8/IDA7XHJcbiAgY29uc3Qgc3RvY2tTdGF0dXMgPSBzdG9ja1F0eSAhPT0gdW5kZWZpbmVkXHJcbiAgICA/IHN0b2NrUXR5IDw9IDAgPyAncnVwdHVyZSdcclxuICAgICAgOiBzdG9ja1F0eSA8PSBzZXVpbCA/ICdmYWlibGUnXHJcbiAgICAgICAgOiAnb2snXHJcbiAgICA6IG51bGw7XHJcblxyXG4gIGNvbnN0IGFEZXNIZXVyZXNSZW5zZWlnbmVlcyA9IG1lZGljYW1lbnQuYWRtaW5pc3RyYXRpb25zLnNvbWUoKGEpID0+IGEuaGV1cmUpO1xyXG4gIGNvbnN0IHBlcmlvZGVzTGlzdGUgPSBnZXRQZXJpb2Rlc1RyaWVlcygpLmZpbHRlcigocCkgPT4gZ3JvdXBlc1twLm5vbV0gJiYgZ3JvdXBlc1twLm5vbV0ubGVuZ3RoID4gMCk7XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IGNsYXNzTmFtZT1cImJvcmRlci1iIGJvcmRlci1ncmF5LTEwMCBsYXN0OmJvcmRlci1iLTBcIj5cclxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJweC00IHB5LTMgYmctZ3JheS01MC81MFwiPlxyXG4gICAgICAgIHtlZGl0YWJsZSA/IChcclxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIj5cclxuICAgICAgICAgICAgPEF1dG9jb21wbGV0ZVxyXG4gICAgICAgICAgICAgIHZhbHVlPXttZWRpY2FtZW50Lm5vbX1cclxuICAgICAgICAgICAgICBvbkNoYW5nZT17KHZhbHVlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSAnc3RyaW5nJykge1xyXG4gICAgICAgICAgICAgICAgICBoYW5kbGVDaGFuZ2VyTm9tKHZhbHVlKTtcclxuICAgICAgICAgICAgICAgIH0gZWxzZSBpZiAodmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSAnb2JqZWN0Jykge1xyXG4gICAgICAgICAgICAgICAgICBoYW5kbGVTZWxlY3RNZWRpY2luZSh2YWx1ZSk7XHJcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgICBoYW5kbGVDaGFuZ2VyTm9tKCcnKTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgIG9uU2VhcmNoPXthc3luYyAocXVlcnkpID0+IHtcclxuICAgICAgICAgICAgICAgIGlmICghcXVlcnkgfHwgIXF1ZXJ5LnRyaW0oKSkge1xyXG4gICAgICAgICAgICAgICAgICByZXR1cm4gW107XHJcbiAgICAgICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBhcGlTZXJ2aWNlLmdldE1lZGljaW5lcyh7IHNlYXJjaDogcXVlcnkudHJpbSgpLCBwZXJfcGFnZTogMTAwIH0pO1xyXG4gICAgICAgICAgICAgICAgaWYgKCFyZXNwb25zZS5zdWNjZXNzKSB7XHJcbiAgICAgICAgICAgICAgICAgIHJldHVybiBbXTtcclxuICAgICAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgICAgICBjb25zdCBkYXRhID0gQXJyYXkuaXNBcnJheShyZXNwb25zZS5kYXRhKVxyXG4gICAgICAgICAgICAgICAgICA/IHJlc3BvbnNlLmRhdGFcclxuICAgICAgICAgICAgICAgICAgOiByZXNwb25zZS5kYXRhPy5kYXRhIHx8IFtdO1xyXG5cclxuICAgICAgICAgICAgICAgIHJldHVybiBkYXRhLm1hcCgobWVkKSA9PiAoe1xyXG4gICAgICAgICAgICAgICAgICAuLi5tZWQsXHJcbiAgICAgICAgICAgICAgICAgIG5vbTogbWVkLm5vbSB8fCBtZWQubmFtZSB8fCAnJyxcclxuICAgICAgICAgICAgICAgICAgaWQ6IG1lZC5pZCA/PyBtZWQubm9tID8/IG1lZC5uYW1lLFxyXG4gICAgICAgICAgICAgICAgfSkpO1xyXG4gICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJOb20gZHUgbcOpZGljYW1lbnRcIlxyXG4gICAgICAgICAgICAgIGRpc3BsYXlGaWVsZD1cIm5vbVwiXHJcbiAgICAgICAgICAgICAgdmFsdWVGaWVsZD1cImlkXCJcclxuICAgICAgICAgICAgICBmbG9hdGluZ1RvcD17dHJ1ZX1cclxuICAgICAgICAgICAgICBjbGFzc05hbWU9XCJoLTggdGV4dC1zbSBmb250LXNlbWlib2xkXCJcclxuICAgICAgICAgICAgICByZW5kZXJTdWdnZXN0aW9uPXsocykgPT4gKFxyXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGZsZXgtY29sXCI+XHJcbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cImZvbnQtbWVkaXVtXCI+e3Mubm9tfTwvc3Bhbj5cclxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMiBtdC0wLjVcIj5cclxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9e2NuKFxyXG4gICAgICAgICAgICAgICAgICAgICAgJ3RleHQteHMgZm9udC1tZWRpdW0gcHgtMS41IHB5LTAuNSByb3VuZGVkJyxcclxuICAgICAgICAgICAgICAgICAgICAgIChzLnF1YW50aXRlID8/IHMuc3RvY2tfcXVhbnRpdHkgPz8gMCkgPD0gMFxyXG4gICAgICAgICAgICAgICAgICAgICAgICA/ICdiZy1yZWQtMTAwIHRleHQtcmVkLTcwMCdcclxuICAgICAgICAgICAgICAgICAgICAgICAgOiAocy5xdWFudGl0ZSA/PyBzLnN0b2NrX3F1YW50aXR5ID8/IDApIDw9IChzLnNldWlsX2FsZXJ0ZSA/PyBzLm1pbl9zdG9ja19sZXZlbCA/PyAwKVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgID8gJ2JnLXllbGxvdy0xMDAgdGV4dC15ZWxsb3ctNzAwJ1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDogJ2JnLWdyZWVuLTEwMCB0ZXh0LWdyZWVuLTcwMCdcclxuICAgICAgICAgICAgICAgICAgICApfT5cclxuICAgICAgICAgICAgICAgICAgICAgIFN0b2NrOiB7cy5xdWFudGl0ZSA/PyBzLnN0b2NrX3F1YW50aXR5ID8/IDB9XHJcbiAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgICAgIHsocy5wcml4ICE9PSB1bmRlZmluZWQgfHwgcy5wcmljZSAhPT0gdW5kZWZpbmVkKSAmJiAoXHJcbiAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJ0ZXh0LXhzIHRleHQtZ3JheS00MDBcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgeyhzLnByaXggPz8gcy5wcmljZSk/LnRvTG9jYWxlU3RyaW5nKCl9IEZcclxuICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cclxuICAgICAgICAgICAgICAgICAgICApfVxyXG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICl9XHJcbiAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICAgIHtzdG9ja1N0YXR1cyAmJiAoXHJcbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPXtjbihcclxuICAgICAgICAgICAgICAgICd0ZXh0LXhzIGZvbnQtbWVkaXVtIHB4LTEuNSBweS0wLjUgcm91bmRlZCB3aGl0ZXNwYWNlLW5vd3JhcCcsXHJcbiAgICAgICAgICAgICAgICBzdG9ja1N0YXR1cyA9PT0gJ3J1cHR1cmUnICYmICdiZy1yZWQtMTAwIHRleHQtcmVkLTcwMCcsXHJcbiAgICAgICAgICAgICAgICBzdG9ja1N0YXR1cyA9PT0gJ2ZhaWJsZScgJiYgJ2JnLXllbGxvdy0xMDAgdGV4dC15ZWxsb3ctNzAwJyxcclxuICAgICAgICAgICAgICAgIHN0b2NrU3RhdHVzID09PSAnb2snICYmICdiZy1ncmVlbi0xMDAgdGV4dC1ncmVlbi03MDAnXHJcbiAgICAgICAgICAgICAgKX0+XHJcbiAgICAgICAgICAgICAgICBTdG9jazoge3N0b2NrUXR5fVxyXG4gICAgICAgICAgICAgICAge3N0b2NrU3RhdHVzID09PSAncnVwdHVyZScgJiYgJyAoUnVwdHVyZSknfVxyXG4gICAgICAgICAgICAgICAge3N0b2NrU3RhdHVzID09PSAnZmFpYmxlJyAmJiBgIChTZXVpbDogJHtzZXVpbH0pYH1cclxuICAgICAgICAgICAgICA8L3NwYW4+XHJcbiAgICAgICAgICAgICl9XHJcbiAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICApIDogKFxyXG4gICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwidGV4dC1zbSBmb250LXNlbWlib2xkIHRleHQtZ3JheS04MDBcIj57bWVkaWNhbWVudC5ub219PC9zcGFuPlxyXG4gICAgICAgICl9XHJcbiAgICAgIDwvZGl2PlxyXG5cclxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJvdmVyZmxvdy14LWF1dG9cIj5cclxuICAgICAgICB7aXNIb3NwaXRhbGlzZSA/IChcclxuICAgICAgICAgIDw+XHJcbiAgICAgICAgICAgIHthRGVzSGV1cmVzUmVuc2VpZ25lZXMgJiYgcGVyaW9kZXNMaXN0ZS5sZW5ndGggPiAwID8gKFxyXG4gICAgICAgICAgICAgIDx0YWJsZSBjbGFzc05hbWU9XCJ3LWZ1bGwgYm9yZGVyLWNvbGxhcHNlIHRleHQtc21cIj5cclxuICAgICAgICAgICAgICAgIDx0aGVhZD5cclxuICAgICAgICAgICAgICAgICAgPHRyPlxyXG4gICAgICAgICAgICAgICAgICAgIDx0aCBjbGFzc05hbWU9XCJ3LTI0IG1pbi13LVs2cmVtXSBib3JkZXItciBib3JkZXItZ3JheS0yMDAgcHgtMiBweS0yXCIgLz5cclxuICAgICAgICAgICAgICAgICAgICB7cGVyaW9kZXNMaXN0ZVxyXG4gICAgICAgICAgICAgICAgICAgICAgLnNvcnQoKGEsIGIpID0+IGEub3JkcmUgLSBiLm9yZHJlKVxyXG4gICAgICAgICAgICAgICAgICAgICAgLm1hcCgocCkgPT4gKFxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8dGhcclxuICAgICAgICAgICAgICAgICAgICAgICAgICBrZXk9e3Aubm9tfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNvbFNwYW49e2dyb3VwZXNbcC5ub21dLmxlbmd0aH1cclxuICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJib3JkZXItciBib3JkZXItZ3JheS0yMDAgcHgtMyBweS0yIHRleHQtY2VudGVyIHRleHQteHMgZm9udC1ib2xkIHVwcGVyY2FzZSB0cmFja2luZy13aWRlciB0ZXh0LXRlYWwtNzAwIGJnLXRlYWwtNTAvNTBcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAge3Aubm9tfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8L3RoPlxyXG4gICAgICAgICAgICAgICAgICAgICAgKSl9XHJcbiAgICAgICAgICAgICAgICAgICAgPHRoIGNsYXNzTmFtZT1cInctMTIgcHgtMiBweS0yXCIgLz5cclxuICAgICAgICAgICAgICAgICAgPC90cj5cclxuICAgICAgICAgICAgICAgICAgPHRyIGNsYXNzTmFtZT1cImJnLWdyYXktNTAvMzBcIj5cclxuICAgICAgICAgICAgICAgICAgICA8dGggY2xhc3NOYW1lPVwiYm9yZGVyLXIgYm9yZGVyLWIgYm9yZGVyLWdyYXktMjAwIHB4LTIgcHktMSB0ZXh0LXhzIGZvbnQtbWVkaXVtIHRleHQtZ3JheS01MDBcIiAvPlxyXG4gICAgICAgICAgICAgICAgICAgIHtwZXJpb2Rlc0xpc3RlXHJcbiAgICAgICAgICAgICAgICAgICAgICAuc29ydCgoYSwgYikgPT4gYS5vcmRyZSAtIGIub3JkcmUpXHJcbiAgICAgICAgICAgICAgICAgICAgICAubWFwKChwKSA9PlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBncm91cGVzW3Aubm9tXS5tYXAoKGFkbSkgPT4gKFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDx0aFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAga2V5PXthZG0uaWR9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJib3JkZXItciBib3JkZXItYiBib3JkZXItZ3JheS0yMDAgcHgtMSBweS0xIHRleHQtY2VudGVyXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktY2VudGVyIGdhcC0wLjVcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwidGV4dC1bMTBweF0gdGV4dC1ncmF5LTQwMCBmb250LW1lZGl1bVwiPnthZG0uaGV1cmV9PC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7YWRtLmhldXJlICYmIChcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IGhhbmRsZVN1cHByaW1lckFkbWluaXN0cmF0aW9uKGFkbS5pZCl9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJwLTAuNSB0ZXh0LWdyYXktMzAwIGhvdmVyOnRleHQtcmVkLTUwMCB0cmFuc2l0aW9uLWNvbG9yc1wiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIlN1cHByaW1lclwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPFggY2xhc3NOYW1lPVwiaC0zIHctM1wiIC8+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICl9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L3RoPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICApKVxyXG4gICAgICAgICAgICAgICAgICAgICAgKX1cclxuICAgICAgICAgICAgICAgICAgICA8dGggY2xhc3NOYW1lPVwiYm9yZGVyLWIgYm9yZGVyLWdyYXktMjAwIHB4LTIgcHktMVwiIC8+XHJcbiAgICAgICAgICAgICAgICAgIDwvdHI+XHJcbiAgICAgICAgICAgICAgICA8L3RoZWFkPlxyXG4gICAgICAgICAgICAgICAgPHRib2R5PlxyXG4gICAgICAgICAgICAgICAgICA8dHI+XHJcbiAgICAgICAgICAgICAgICAgICAgPHRkIGNsYXNzTmFtZT1cImJvcmRlci1yIGJvcmRlci1ncmF5LTIwMCBweC0yIHB5LTEuNSB0ZXh0LXhzIGZvbnQtbWVkaXVtIHRleHQtZ3JheS01MDBcIj5cclxuICAgICAgICAgICAgICAgICAgICAgIERvc2VcclxuICAgICAgICAgICAgICAgICAgICA8L3RkPlxyXG4gICAgICAgICAgICAgICAgICAgIHtwZXJpb2Rlc0xpc3RlXHJcbiAgICAgICAgICAgICAgICAgICAgICAuc29ydCgoYSwgYikgPT4gYS5vcmRyZSAtIGIub3JkcmUpXHJcbiAgICAgICAgICAgICAgICAgICAgICAubWFwKChwKSA9PlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBncm91cGVzW3Aubm9tXS5tYXAoKGFkbSkgPT4gKFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDx0ZCBrZXk9e2FkbS5pZH0gY2xhc3NOYW1lPVwiYm9yZGVyLXIgYm9yZGVyLWdyYXktMjAwIHB4LTEgcHktMS41IHRleHQtY2VudGVyXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJ0ZXh0LXNtIGZvbnQtbWVkaXVtIHRleHQtZ3JheS04MDBcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAge2FkbS5kb3NlfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvdGQ+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICkpXHJcbiAgICAgICAgICAgICAgICAgICAgICApfVxyXG4gICAgICAgICAgICAgICAgICAgIDx0ZCBjbGFzc05hbWU9XCJweC0yIHB5LTEuNVwiIC8+XHJcbiAgICAgICAgICAgICAgICAgIDwvdHI+XHJcbiAgICAgICAgICAgICAgICA8L3Rib2R5PlxyXG4gICAgICAgICAgICAgIDwvdGFibGU+XHJcbiAgICAgICAgICAgICkgOiBudWxsfVxyXG5cclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGZsZXgtd3JhcCBpdGVtcy1jZW50ZXIgZ2FwLTIgcHgtNCBweS0yXCI+XHJcbiAgICAgICAgICAgICAge21lZGljYW1lbnQuYWRtaW5pc3RyYXRpb25zLm1hcCgoYWRtKSA9PiAoXHJcbiAgICAgICAgICAgICAgICA8RG9zZUNlbGxcclxuICAgICAgICAgICAgICAgICAga2V5PXthZG0uaWR9XHJcbiAgICAgICAgICAgICAgICAgIGFkbWluaXN0cmF0aW9uPXthZG19XHJcbiAgICAgICAgICAgICAgICAgIG9uVmFsaWRlckRvc2U9e2hhbmRsZVZhbGlkZXJEb3NlfVxyXG4gICAgICAgICAgICAgICAgICBvbkNoYW5nZXJIZXVyZT17aGFuZGxlQ2hhbmdlckhldXJlTWFudWVsbGVtZW50fVxyXG4gICAgICAgICAgICAgICAgICBvblN1cHByaW1lcj17aGFuZGxlU3VwcHJpbWVyQWRtaW5pc3RyYXRpb259XHJcbiAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICkpfVxyXG5cclxuICAgICAgICAgICAgICA8YnV0dG9uXHJcbiAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgICAgIG9uQ2xpY2s9e2hhbmRsZUFqb3V0ZXJBZG1pbmlzdHJhdGlvbn1cclxuICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cImlubGluZS1mbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciBoLTggdy04IHJvdW5kZWQtZnVsbCBib3JkZXIgYm9yZGVyLWRhc2hlZCBib3JkZXItdGVhbC00MDAgdGV4dC10ZWFsLTUwMCBob3ZlcjpiZy10ZWFsLTUwIGhvdmVyOmJvcmRlci10ZWFsLTUwMCB0cmFuc2l0aW9uLWNvbG9ycyBmbGV4LXNocmluay0wXCJcclxuICAgICAgICAgICAgICAgIHRpdGxlPVwiQWpvdXRlciB1bmUgYWRtaW5pc3RyYXRpb25cIlxyXG4gICAgICAgICAgICAgID5cclxuICAgICAgICAgICAgICAgIDxQbHVzIGNsYXNzTmFtZT1cImgtNCB3LTRcIiAvPlxyXG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgIDwvPlxyXG4gICAgICAgICkgOiAoXHJcbiAgICAgICAgICAvKiBNb2RlIGFtYnVsYXRvaXJlOiB0YWJsZWF1IHNpbXBsZSBNYXRpbiAvIE1pZGkgLyBTb2lyICovXHJcbiAgICAgICAgICA8dGFibGUgY2xhc3NOYW1lPVwidy1mdWxsIGJvcmRlci1jb2xsYXBzZSB0ZXh0LXNtXCI+XHJcbiAgICAgICAgICAgIDx0aGVhZD5cclxuICAgICAgICAgICAgICA8dHI+XHJcbiAgICAgICAgICAgICAgICA8dGggY2xhc3NOYW1lPVwidy0yNCBtaW4tdy1bNnJlbV0gYm9yZGVyLXIgYm9yZGVyLWdyYXktMjAwIHB4LTMgcHktMiB0ZXh0LWNlbnRlciB0ZXh0LXhzIGZvbnQtYm9sZCB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXIgdGV4dC10ZWFsLTcwMCBiZy10ZWFsLTUwLzUwXCI+XHJcbiAgICAgICAgICAgICAgICAgIFDDqXJpb2RlXHJcbiAgICAgICAgICAgICAgICA8L3RoPlxyXG4gICAgICAgICAgICAgICAge1BFUklPREVTX1NJTVBMRVMubWFwKChwKSA9PiAoXHJcbiAgICAgICAgICAgICAgICAgIDx0aFxyXG4gICAgICAgICAgICAgICAgICAgIGtleT17cC5ub219XHJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiYm9yZGVyLXIgYm9yZGVyLWdyYXktMjAwIHB4LTMgcHktMiB0ZXh0LWNlbnRlciB0ZXh0LXhzIGZvbnQtYm9sZCB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXIgdGV4dC10ZWFsLTcwMCBiZy10ZWFsLTUwLzUwXCJcclxuICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgIHtwLm5vbX1cclxuICAgICAgICAgICAgICAgICAgPC90aD5cclxuICAgICAgICAgICAgICAgICkpfVxyXG4gICAgICAgICAgICAgIDwvdHI+XHJcbiAgICAgICAgICAgIDwvdGhlYWQ+XHJcbiAgICAgICAgICAgIDx0Ym9keT5cclxuICAgICAgICAgICAgICA8dHI+XHJcbiAgICAgICAgICAgICAgICA8dGQgY2xhc3NOYW1lPVwiYm9yZGVyLXIgYm9yZGVyLWdyYXktMjAwIHB4LTIgcHktMS41IHRleHQteHMgZm9udC1tZWRpdW0gdGV4dC1ncmF5LTUwMFwiPlxyXG4gICAgICAgICAgICAgICAgICBEb3NlXHJcbiAgICAgICAgICAgICAgICA8L3RkPlxyXG4gICAgICAgICAgICAgICAge1BFUklPREVTX1NJTVBMRVMubWFwKChwLCBpKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgIGNvbnN0IGFkbSA9IG1lZGljYW1lbnQuYWRtaW5pc3RyYXRpb25zW2ldO1xyXG4gICAgICAgICAgICAgICAgICByZXR1cm4gKFxyXG4gICAgICAgICAgICAgICAgICAgIDx0ZCBrZXk9e3Aubm9tfSBjbGFzc05hbWU9XCJib3JkZXItciBib3JkZXItZ3JheS0yMDAgcHgtMiBweS0xLjUgdGV4dC1jZW50ZXJcIj5cclxuICAgICAgICAgICAgICAgICAgICAgIHtlZGl0YWJsZSA/IChcclxuICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cInRleHRcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXthZG0/LmRvc2UgfHwgJyd9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBub3V2ZWxsZXMgPSBbLi4ubWVkaWNhbWVudC5hZG1pbmlzdHJhdGlvbnNdO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgaWYgKG5vdXZlbGxlc1tpXSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBub3V2ZWxsZXNbaV0gPSB7IC4uLm5vdXZlbGxlc1tpXSwgZG9zZTogZS50YXJnZXQudmFsdWUgfTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG5vdXZlbGxlc1tpXSA9IHsgaWQ6IGAke21lZGljYW1lbnQuaWQgfHwgbWVkaWNhbWVudC5ub219LSR7cC5ub219YCwgaGV1cmU6ICcnLCBkb3NlOiBlLnRhcmdldC52YWx1ZSB9O1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgbWlzQUpvdXIgPSB7IC4uLm1lZGljYW1lbnQsIGFkbWluaXN0cmF0aW9uczogbm91dmVsbGVzIH07XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvblVwZGF0ZU1lZGljYW1lbnQobWlzQUpvdXIpO1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJkb3NlXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJ3LWZ1bGwgaC04IHRleHQtc20gdGV4dC1jZW50ZXIgYm9yZGVyIGJvcmRlci1ncmF5LTIwMCByb3VuZGVkIG91dGxpbmUtbm9uZSBiZy13aGl0ZSBwLTEgZm9jdXM6Ym9yZGVyLXRlYWwtNDAwIHBsYWNlaG9sZGVyOnRleHQtZ3JheS0zMDBcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICAgICAgICAgKSA6IChcclxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwidGV4dC1zbSBmb250LW1lZGl1bSB0ZXh0LWdyYXktODAwXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAge2FkbT8uZG9zZSB8fCAnLSd9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cclxuICAgICAgICAgICAgICAgICAgICAgICl9XHJcbiAgICAgICAgICAgICAgICAgICAgPC90ZD5cclxuICAgICAgICAgICAgICAgICAgKTtcclxuICAgICAgICAgICAgICAgIH0pfVxyXG4gICAgICAgICAgICAgIDwvdHI+XHJcbiAgICAgICAgICAgIDwvdGJvZHk+XHJcbiAgICAgICAgICA8L3RhYmxlPlxyXG4gICAgICAgICl9XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufVxyXG5cclxuZnVuY3Rpb24gRG9zZUNlbGwoeyBhZG1pbmlzdHJhdGlvbiwgb25WYWxpZGVyRG9zZSwgb25DaGFuZ2VySGV1cmUsIG9uU3VwcHJpbWVyIH0pIHtcclxuICBjb25zdCBpbnB1dFJlZiA9IHVzZVJlZihudWxsKTtcclxuICBjb25zdCBbZG9zZVZhbHVlLCBzZXREb3NlVmFsdWVdID0gdXNlU3RhdGUoYWRtaW5pc3RyYXRpb24uZG9zZSB8fCAnJyk7XHJcbiAgY29uc3QgW2hldXJlVmFsdWUsIHNldEhldXJlVmFsdWVdID0gdXNlU3RhdGUoYWRtaW5pc3RyYXRpb24uaGV1cmUgfHwgJycpO1xyXG4gIGNvbnN0IFtlZGl0SGV1cmUsIHNldEVkaXRIZXVyZV0gPSB1c2VTdGF0ZShmYWxzZSk7XHJcbiAgY29uc3QgW2VkaXREb3NlLCBzZXRFZGl0RG9zZV0gPSB1c2VTdGF0ZShmYWxzZSk7XHJcblxyXG4gIHVzZUVmZmVjdCgoKSA9PiB7XHJcbiAgICBzZXREb3NlVmFsdWUoYWRtaW5pc3RyYXRpb24uZG9zZSB8fCAnJyk7XHJcbiAgfSwgW2FkbWluaXN0cmF0aW9uLmRvc2VdKTtcclxuXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIHNldEhldXJlVmFsdWUoYWRtaW5pc3RyYXRpb24uaGV1cmUgfHwgJycpO1xyXG4gIH0sIFthZG1pbmlzdHJhdGlvbi5oZXVyZV0pO1xyXG5cclxuICBjb25zdCBoYW5kbGVLZXlEb3duID0gKGUpID0+IHtcclxuICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyAmJiBkb3NlVmFsdWUudHJpbSgpKSB7XHJcbiAgICAgIG9uVmFsaWRlckRvc2UoYWRtaW5pc3RyYXRpb24uaWQsIGRvc2VWYWx1ZS50cmltKCkpO1xyXG4gICAgICBzZXRFZGl0RG9zZShmYWxzZSk7XHJcbiAgICB9XHJcbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XHJcbiAgICAgIHNldERvc2VWYWx1ZShhZG1pbmlzdHJhdGlvbi5kb3NlIHx8ICcnKTtcclxuICAgICAgc2V0RWRpdERvc2UoZmFsc2UpO1xyXG4gICAgfVxyXG4gIH07XHJcblxyXG4gIGNvbnN0IGhhbmRsZUhldXJlS2V5RG93biA9IChlKSA9PiB7XHJcbiAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgJiYgaGV1cmVWYWx1ZS50cmltKCkpIHtcclxuICAgICAgb25DaGFuZ2VySGV1cmUoYWRtaW5pc3RyYXRpb24uaWQsIGhldXJlVmFsdWUudHJpbSgpKTtcclxuICAgICAgc2V0RWRpdEhldXJlKGZhbHNlKTtcclxuICAgIH1cclxuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcclxuICAgICAgc2V0SGV1cmVWYWx1ZShhZG1pbmlzdHJhdGlvbi5oZXVyZSB8fCAnJyk7XHJcbiAgICAgIHNldEVkaXRIZXVyZShmYWxzZSk7XHJcbiAgICB9XHJcbiAgfTtcclxuXHJcbiAgY29uc3QgaXNSZW1wbGkgPSAhIShhZG1pbmlzdHJhdGlvbi5oZXVyZSAmJiBhZG1pbmlzdHJhdGlvbi5kb3NlKTtcclxuXHJcbiAgcmV0dXJuIChcclxuICAgIDxkaXYgY2xhc3NOYW1lPVwiaW5saW5lLWZsZXggaXRlbXMtc3RyZXRjaCBib3JkZXIgYm9yZGVyLWdyYXktMjAwIHJvdW5kZWQtbWQgb3ZlcmZsb3ctaGlkZGVuXCI+XHJcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBmbGV4LWNvbCBpdGVtcy1zdHJldGNoXCI+XHJcbiAgICAgICAgPGRpdlxyXG4gICAgICAgICAgY2xhc3NOYW1lPVwicmVsYXRpdmUgZmxleCBpdGVtcy1jZW50ZXIgYm9yZGVyLWIgYm9yZGVyLWdyYXktMjAwIHB4LTIgcHktMC41IG1pbi13LVs1cmVtXSBjdXJzb3ItZGVmYXVsdFwiXHJcbiAgICAgICAgICBvbkRvdWJsZUNsaWNrPXsoKSA9PiB7XHJcbiAgICAgICAgICAgIHNldEhldXJlVmFsdWUoYWRtaW5pc3RyYXRpb24uaGV1cmUgfHwgJycpO1xyXG4gICAgICAgICAgICBzZXRFZGl0SGV1cmUodHJ1ZSk7XHJcbiAgICAgICAgICB9fVxyXG4gICAgICAgICAgdGl0bGU9XCJEb3VibGUtY2xpcXVlciBwb3VyIG1vZGlmaWVyIGwnaGV1cmVcIlxyXG4gICAgICAgID5cclxuICAgICAgICAgIHtlZGl0SGV1cmUgPyAoXHJcbiAgICAgICAgICAgIDxpbnB1dFxyXG4gICAgICAgICAgICAgIHR5cGU9XCJ0aW1lXCJcclxuICAgICAgICAgICAgICB2YWx1ZT17aGV1cmVWYWx1ZX1cclxuICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHNldEhldXJlVmFsdWUoZS50YXJnZXQudmFsdWUpfVxyXG4gICAgICAgICAgICAgIG9uS2V5RG93bj17aGFuZGxlSGV1cmVLZXlEb3dufVxyXG4gICAgICAgICAgICAgIG9uQmx1cj17KCkgPT4gc2V0RWRpdEhldXJlKGZhbHNlKX1cclxuICAgICAgICAgICAgICBjbGFzc05hbWU9XCJ3LWZ1bGwgaC02IHRleHQteHMgdGV4dC1jZW50ZXIgYm9yZGVyLW5vbmUgb3V0bGluZS1ub25lIGJnLXRyYW5zcGFyZW50IHAtMFwiXHJcbiAgICAgICAgICAgICAgYXV0b0ZvY3VzXHJcbiAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICApIDogKFxyXG4gICAgICAgICAgICA8c3BhblxyXG4gICAgICAgICAgICAgIGNsYXNzTmFtZT17YHRleHQteHMgdGV4dC1jZW50ZXIgdy1mdWxsICR7XHJcbiAgICAgICAgICAgICAgICBhZG1pbmlzdHJhdGlvbi5oZXVyZSA/ICd0ZXh0LWdyYXktNzAwIGZvbnQtbWVkaXVtJyA6ICd0ZXh0LWdyYXktNDAwIGl0YWxpYydcclxuICAgICAgICAgICAgICB9YH1cclxuICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgIHthZG1pbmlzdHJhdGlvbi5oZXVyZSB8fCBQTEFDRUhPTERFUl9IRVVSRX1cclxuICAgICAgICAgICAgPC9zcGFuPlxyXG4gICAgICAgICAgKX1cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIHB4LTIgcHktMC41IG1pbi13LVs1cmVtXVwiPlxyXG4gICAgICAgICAge2FkbWluaXN0cmF0aW9uLmhldXJlID8gKFxyXG4gICAgICAgICAgICBlZGl0RG9zZSA/IChcclxuICAgICAgICAgICAgICA8aW5wdXRcclxuICAgICAgICAgICAgICAgIHJlZj17aW5wdXRSZWZ9XHJcbiAgICAgICAgICAgICAgICB0eXBlPVwidGV4dFwiXHJcbiAgICAgICAgICAgICAgICB2YWx1ZT17ZG9zZVZhbHVlfVxyXG4gICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXREb3NlVmFsdWUoZS50YXJnZXQudmFsdWUpfVxyXG4gICAgICAgICAgICAgICAgb25LZXlEb3duPXtoYW5kbGVLZXlEb3dufVxyXG4gICAgICAgICAgICAgICAgb25CbHVyPXsoKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgIGlmIChkb3NlVmFsdWUudHJpbSgpKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgb25WYWxpZGVyRG9zZShhZG1pbmlzdHJhdGlvbi5pZCwgZG9zZVZhbHVlLnRyaW0oKSk7XHJcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgICAgICAgICAgc2V0RG9zZVZhbHVlKGFkbWluaXN0cmF0aW9uLmRvc2UgfHwgJycpO1xyXG4gICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICAgIHNldEVkaXREb3NlKGZhbHNlKTtcclxuICAgICAgICAgICAgICAgIH19XHJcbiAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj17UExBQ0VIT0xERVJfRE9TRX1cclxuICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInctZnVsbCBoLTcgdGV4dC14cyB0ZXh0LWNlbnRlciBib3JkZXIgYm9yZGVyLXRlYWwtMjAwIHJvdW5kZWQgb3V0bGluZS1ub25lIGJnLXdoaXRlIHAtMCBwbGFjZWhvbGRlcjp0ZXh0LWdyYXktNDAwIHBsYWNlaG9sZGVyOml0YWxpY1wiXHJcbiAgICAgICAgICAgICAgICBhdXRvRm9jdXNcclxuICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICApIDogKFxyXG4gICAgICAgICAgICAgIDxzcGFuXHJcbiAgICAgICAgICAgICAgICBjbGFzc05hbWU9e2B0ZXh0LXhzIHRleHQtY2VudGVyIHctZnVsbCBjdXJzb3ItZGVmYXVsdCAke1xyXG4gICAgICAgICAgICAgICAgICBhZG1pbmlzdHJhdGlvbi5kb3NlID8gJ3RleHQtZ3JheS03MDAgZm9udC1tZWRpdW0nIDogJ3RleHQtZ3JheS00MDAgaXRhbGljJ1xyXG4gICAgICAgICAgICAgICAgfWB9XHJcbiAgICAgICAgICAgICAgICBvbkRvdWJsZUNsaWNrPXsoKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgIHNldERvc2VWYWx1ZShhZG1pbmlzdHJhdGlvbi5kb3NlIHx8ICcnKTtcclxuICAgICAgICAgICAgICAgICAgc2V0RWRpdERvc2UodHJ1ZSk7XHJcbiAgICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgICAgdGl0bGU9XCJEb3VibGUtY2xpcXVlciBwb3VyIG1vZGlmaWVyIGxhIGRvc2VcIlxyXG4gICAgICAgICAgICAgID5cclxuICAgICAgICAgICAgICAgIHthZG1pbmlzdHJhdGlvbi5kb3NlIHx8IFBMQUNFSE9MREVSX0RPU0V9XHJcbiAgICAgICAgICAgICAgPC9zcGFuPlxyXG4gICAgICAgICAgICApXHJcbiAgICAgICAgICApIDogKFxyXG4gICAgICAgICAgICA8aW5wdXRcclxuICAgICAgICAgICAgICByZWY9e2lucHV0UmVmfVxyXG4gICAgICAgICAgICAgIHR5cGU9XCJ0ZXh0XCJcclxuICAgICAgICAgICAgICB2YWx1ZT17ZG9zZVZhbHVlfVxyXG4gICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RG9zZVZhbHVlKGUudGFyZ2V0LnZhbHVlKX1cclxuICAgICAgICAgICAgICBvbktleURvd249e2hhbmRsZUtleURvd259XHJcbiAgICAgICAgICAgICAgb25CbHVyPXsoKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBpZiAoZG9zZVZhbHVlLnRyaW0oKSkge1xyXG4gICAgICAgICAgICAgICAgICBvblZhbGlkZXJEb3NlKGFkbWluaXN0cmF0aW9uLmlkLCBkb3NlVmFsdWUudHJpbSgpKTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICB9fVxyXG4gICAgICAgICAgICAgIHBsYWNlaG9sZGVyPXtQTEFDRUhPTERFUl9ET1NFfVxyXG4gICAgICAgICAgICAgIGNsYXNzTmFtZT1cInctZnVsbCBoLTcgdGV4dC14cyB0ZXh0LWNlbnRlciBib3JkZXItbm9uZSBvdXRsaW5lLW5vbmUgYmctdHJhbnNwYXJlbnQgcC0wIHBsYWNlaG9sZGVyOnRleHQtZ3JheS00MDAgcGxhY2Vob2xkZXI6aXRhbGljXCJcclxuICAgICAgICAgICAgLz5cclxuICAgICAgICAgICl9XHJcbiAgICAgICAgPC9kaXY+XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgICB7YWRtaW5pc3RyYXRpb24uaGV1cmUgJiYgKFxyXG4gICAgICAgIDxidXR0b25cclxuICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxyXG4gICAgICAgICAgb25DbGljaz17KCkgPT4gb25TdXBwcmltZXIoYWRtaW5pc3RyYXRpb24uaWQpfVxyXG4gICAgICAgICAgY2xhc3NOYW1lPVwicHgtMSBmbGV4IGl0ZW1zLWNlbnRlciB0ZXh0LWdyYXktMzAwIGhvdmVyOnRleHQtcmVkLTUwMCBob3ZlcjpiZy1yZWQtNTAgdHJhbnNpdGlvbi1jb2xvcnNcIlxyXG4gICAgICAgICAgdGl0bGU9XCJTdXBwcmltZXJcIlxyXG4gICAgICAgID5cclxuICAgICAgICAgIDxYIGNsYXNzTmFtZT1cImgtMyB3LTNcIiAvPlxyXG4gICAgICAgIDwvYnV0dG9uPlxyXG4gICAgICApfVxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufVxyXG4iXSwiZmlsZSI6IkQ6L3d3dy9Sb3NzaW5pL1NhbGFtYV9mcm9udC9zcmMvY29tcG9uZW50cy90cmFpdGVtZW50L01lZGljYW1lbnRMaWduZS5qc3gifQ==