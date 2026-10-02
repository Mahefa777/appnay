import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/components/traitement/SignesVitauxHistory.jsx");import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=eac3edba"; const Fragment = __vite__cjsImport0_react_jsxDevRuntime["Fragment"]; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
var _s = $RefreshSig$();
import __vite__cjsImport1_react from "/node_modules/.vite/deps/react.js?v=eac3edba"; const useState = __vite__cjsImport1_react["useState"]; const useEffect = __vite__cjsImport1_react["useEffect"];
import { Activity, Plus, Clock, User, Save, RefreshCw, Pencil, Trash2, X, Check } from "/node_modules/.vite/deps/lucide-react.js?v=eac3edba";
import { Button } from "/src/components/ui/Button.jsx";
import { Input } from "/src/components/ui/Input.jsx";
import { Label } from "/src/components/ui/Label.jsx";
import apiService from "/src/services/apiService.js?t=1790864929375";
import { toast } from "/node_modules/.vite/deps/sonner.js?v=eac3edba";
function versDateTimeLocal(valeur) {
  const date = valeur instanceof Date ? valeur : new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
}
export default function SignesVitauxHistory({ traitementId, readOnly = false, onChange }) {
  _s();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    ta: "",
    temperature: "",
    spo2: "",
    fc: "",
    glycemie: "",
    measured_at: versDateTimeLocal(/* @__PURE__ */ new Date())
  });
  const fetchHistory = async () => {
    setLoading(true);
    const response = await apiService.getTraitementSignesVitauxHistory(traitementId);
    if (response.success) {
      setHistory(response.data);
    } else {
      toast.error("Erreur lors du chargement de l'historique");
    }
    setLoading(false);
  };
  useEffect(() => {
    fetchHistory();
  }, [traitementId]);
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const response = await apiService.addTraitementSignesVitaux(traitementId, formData);
    if (response.success) {
      toast.success("Constantes enregistrées avec succès");
      setShowAddForm(false);
      setFormData({
        ta: "",
        temperature: "",
        spo2: "",
        fc: "",
        glycemie: "",
        measured_at: versDateTimeLocal(/* @__PURE__ */ new Date())
      });
      fetchHistory();
      if (onChange) onChange();
    } else {
      toast.error(response.message || "Erreur lors de l'enregistrement");
    }
    setSaving(false);
  };
  const demarrerEdition = (entry) => {
    setEditingId(entry.id);
    setConfirmDeleteId(null);
    setEditData({
      ta: entry.ta ?? "",
      temperature: entry.temperature ?? "",
      spo2: entry.spo2 ?? "",
      fc: entry.fc ?? "",
      glycemie: entry.glycemie ?? "",
      measured_at: versDateTimeLocal(entry.measured_at)
    });
  };
  const annulerEdition = () => {
    setEditingId(null);
    setEditData(null);
  };
  const enregistrerEdition = async () => {
    if (!editingId || !editData) return;
    setSavingEdit(true);
    const response = await apiService.updateTraitementSigneVital(traitementId, editingId, editData);
    if (response.success) {
      toast.success("Prise de constantes mise à jour");
      setEditingId(null);
      setEditData(null);
      await fetchHistory();
      if (onChange) onChange();
    } else {
      toast.error(response.message || "Erreur lors de la mise à jour");
    }
    setSavingEdit(false);
  };
  const supprimerPrise = async (entry) => {
    const response = await apiService.deleteTraitementSigneVital(traitementId, entry.id);
    setConfirmDeleteId(null);
    if (response.success) {
      toast.success("Prise de constantes supprimée");
      if (editingId === entry.id) annulerEdition();
      await fetchHistory();
      if (onChange) onChange();
    } else {
      toast.error(response.message || "Erreur lors de la suppression");
    }
  };
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };
  const formatTime = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };
  return /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between border-b pb-2", children: [
      /* @__PURE__ */ jsxDEV("h3", { className: "text-lg font-semibold text-gray-800 flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV(Activity, { className: "h-5 w-5 text-teal-600" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 147,
          columnNumber: 11
        }, this),
        "Suivi Clinique (Constantes)"
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 146,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV(Button, { variant: "ghost", size: "sm", onClick: fetchHistory, disabled: loading, title: "Actualiser", children: /* @__PURE__ */ jsxDEV(RefreshCw, { className: `h-4 w-4 text-gray-500 ${loading ? "animate-spin" : ""}` }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 153,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 152,
          columnNumber: 11
        }, this),
        !readOnly && !showAddForm && /* @__PURE__ */ jsxDEV(Button, { size: "sm", onClick: () => setShowAddForm(true), className: "flex items-center gap-1 bg-teal-600 hover:bg-teal-700", children: [
          /* @__PURE__ */ jsxDEV(Plus, { className: "h-4 w-4" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 157,
            columnNumber: 15
          }, this),
          "Nouvelle prise"
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 156,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 151,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
      lineNumber: 145,
      columnNumber: 7
    }, this),
    showAddForm && !readOnly && /* @__PURE__ */ jsxDEV("form", { onSubmit: handleSubmit, className: "bg-teal-50/50 border border-teal-100 rounded-lg p-4 space-y-4", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-2", children: /* @__PURE__ */ jsxDEV("h4", { className: "font-medium text-teal-800", children: "Enregistrer de nouvelles constantes" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 167,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 166,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "col-span-2 md:col-span-3 lg:col-span-1", children: [
          /* @__PURE__ */ jsxDEV(Label, { className: "text-xs", children: [
            "Date et Heure ",
            /* @__PURE__ */ jsxDEV("span", { className: "text-red-500", children: "*" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 172,
              columnNumber: 56
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 172,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              type: "datetime-local",
              value: formData.measured_at,
              onChange: (e) => handleInputChange("measured_at", e.target.value),
              required: true,
              className: "h-8 text-sm mt-1"
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 173,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 171,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV(Label, { className: "text-xs", children: "TA" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 182,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              placeholder: "Ex: 12/8",
              value: formData.ta,
              onChange: (e) => handleInputChange("ta", e.target.value),
              className: "h-8 text-sm mt-1"
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 183,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 181,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV(Label, { className: "text-xs", children: "T° (°C)" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 191,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              placeholder: "Ex: 37.5",
              value: formData.temperature,
              onChange: (e) => handleInputChange("temperature", e.target.value),
              className: "h-8 text-sm mt-1"
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 192,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 190,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV(Label, { className: "text-xs", children: "SpO2 (%)" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 200,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              placeholder: "Ex: 98",
              value: formData.spo2,
              onChange: (e) => handleInputChange("spo2", e.target.value),
              className: "h-8 text-sm mt-1"
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 201,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 199,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV(Label, { className: "text-xs", children: "FC (bpm)" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 209,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              placeholder: "Ex: 80",
              value: formData.fc,
              onChange: (e) => handleInputChange("fc", e.target.value),
              className: "h-8 text-sm mt-1"
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 210,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 208,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV(Label, { className: "text-xs", children: "Glycémie" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 218,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              placeholder: "Ex: 1.10",
              value: formData.glycemie,
              onChange: (e) => handleInputChange("glycemie", e.target.value),
              className: "h-8 text-sm mt-1"
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 219,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 217,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 170,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex justify-end gap-2 pt-2 border-t border-teal-100", children: [
        /* @__PURE__ */ jsxDEV(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => setShowAddForm(false), children: "Annuler" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 229,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { type: "submit", size: "sm", disabled: saving, className: "flex items-center gap-2", children: [
          saving ? /* @__PURE__ */ jsxDEV(RefreshCw, { className: "h-4 w-4 animate-spin" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 233,
            columnNumber: 25
          }, this) : /* @__PURE__ */ jsxDEV(Save, { className: "h-4 w-4" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 233,
            columnNumber: 74
          }, this),
          "Enregistrer"
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 232,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 228,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
      lineNumber: 165,
      columnNumber: 7
    }, this),
    loading && !history.length ? /* @__PURE__ */ jsxDEV("div", { className: "py-8 text-center text-gray-500", children: "Chargement de l'historique..." }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
      lineNumber: 241,
      columnNumber: 7
    }, this) : history.length === 0 ? /* @__PURE__ */ jsxDEV("div", { className: "py-8 text-center text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200", children: "Aucun historique de signes vitaux pour ce dossier." }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
      lineNumber: 243,
      columnNumber: 7
    }, this) : /* @__PURE__ */ jsxDEV("div", { className: "border rounded-lg overflow-hidden overflow-x-auto", children: /* @__PURE__ */ jsxDEV("table", { className: "w-full text-sm text-left", children: [
      /* @__PURE__ */ jsxDEV("thead", { className: "text-xs text-gray-600 bg-gray-100 uppercase border-b", children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { className: "px-4 py-3", children: [
          /* @__PURE__ */ jsxDEV(Clock, { className: "h-4 w-4 inline-block mr-1" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 251,
            columnNumber: 43
          }, this),
          " Heure"
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 251,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("th", { className: "px-4 py-3", children: "TA" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 252,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("th", { className: "px-4 py-3", children: "T°" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 253,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("th", { className: "px-4 py-3", children: "SpO2" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 254,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("th", { className: "px-4 py-3", children: "FC" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 255,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("th", { className: "px-4 py-3", children: "Glycémie" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 256,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("th", { className: "px-4 py-3", children: [
          /* @__PURE__ */ jsxDEV(User, { className: "h-4 w-4 inline-block mr-1" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 257,
            columnNumber: 43
          }, this),
          " Auteur"
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 257,
          columnNumber: 17
        }, this),
        !readOnly && /* @__PURE__ */ jsxDEV("th", { className: "px-4 py-3 text-right", children: "Actions" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 258,
          columnNumber: 31
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 250,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 249,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("tbody", { className: "divide-y divide-gray-100", children: history.map((entry) => {
        const enEdition = editingId === entry.id;
        return /* @__PURE__ */ jsxDEV("tr", { className: `transition-colors ${enEdition ? "bg-teal-50/60" : "hover:bg-gray-50"}`, children: [
          /* @__PURE__ */ jsxDEV("td", { className: "px-4 py-3 whitespace-nowrap", children: enEdition ? /* @__PURE__ */ jsxDEV(
            Input,
            {
              type: "datetime-local",
              value: editData?.measured_at || "",
              onChange: (e) => setEditData((prev) => ({ ...prev, measured_at: e.target.value })),
              className: "h-8 text-sm"
            },
            void 0,
            false,
            {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 268,
              columnNumber: 21
            },
            this
          ) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV("span", { className: "font-semibold text-gray-800", children: formatTime(entry.measured_at) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 276,
              columnNumber: 25
            }, this),
            /* @__PURE__ */ jsxDEV("span", { className: "text-gray-400 text-xs ml-2", children: formatDate(entry.measured_at) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 277,
              columnNumber: 25
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 275,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 266,
            columnNumber: 19
          }, this),
          [
            { champ: "ta", suffixe: "" },
            { champ: "temperature", suffixe: " °C" },
            { champ: "spo2", suffixe: " %" },
            { champ: "fc", suffixe: " bpm" },
            { champ: "glycemie", suffixe: "" }
          ].map(
            ({ champ, suffixe }) => /* @__PURE__ */ jsxDEV("td", { className: "px-4 py-3 font-medium text-gray-700", children: enEdition ? /* @__PURE__ */ jsxDEV(
              Input,
              {
                value: editData?.[champ] ?? "",
                onChange: (e) => setEditData((prev) => ({ ...prev, [champ]: e.target.value })),
                className: "h-8 text-sm"
              },
              void 0,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
                lineNumber: 290,
                columnNumber: 21
              },
              this
            ) : entry[champ] ? `${entry[champ]}${suffixe}` : "-" }, champ, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 288,
              columnNumber: 19
            }, this)
          ),
          /* @__PURE__ */ jsxDEV("td", { className: "px-4 py-3 text-gray-500", children: entry.personnel ? `${entry.personnel.prenom} ${entry.personnel.nom}` : "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 300,
            columnNumber: 19
          }, this),
          !readOnly && /* @__PURE__ */ jsxDEV("td", { className: "px-4 py-3 text-right whitespace-nowrap", children: confirmDeleteId === entry.id ? /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-end gap-1", children: [
            /* @__PURE__ */ jsxDEV("span", { className: "text-xs text-gray-500 mr-1", children: "Supprimer ?" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 307,
              columnNumber: 27
            }, this),
            /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "ghost", onClick: () => setConfirmDeleteId(null), children: "Annuler" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 308,
              columnNumber: 27
            }, this),
            /* @__PURE__ */ jsxDEV(Button, { size: "sm", onClick: () => supprimerPrise(entry), className: "text-red-600 hover:text-red-700", children: [
              /* @__PURE__ */ jsxDEV(Check, { className: "h-3 w-3" }, void 0, false, {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
                lineNumber: 310,
                columnNumber: 29
              }, this),
              " Confirmer"
            ] }, void 0, true, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 309,
              columnNumber: 27
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 306,
            columnNumber: 21
          }, this) : enEdition ? /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-end gap-1", children: [
            /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "ghost", onClick: annulerEdition, title: "Annuler", children: /* @__PURE__ */ jsxDEV(X, { className: "h-3 w-3" }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 316,
              columnNumber: 29
            }, this) }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
              lineNumber: 315,
              columnNumber: 27
            }, this),
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                size: "sm",
                onClick: enregistrerEdition,
                disabled: savingEdit,
                loading: savingEdit,
                title: "Enregistrer la correction",
                children: /* @__PURE__ */ jsxDEV(Save, { className: "h-3 w-3" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
                  lineNumber: 320,
                  columnNumber: 29
                }, this)
              },
              void 0,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
                lineNumber: 318,
                columnNumber: 27
              },
              this
            )
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 314,
            columnNumber: 21
          }, this) : /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-end gap-1", children: [
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                size: "sm",
                variant: "ghost",
                onClick: () => demarrerEdition(entry),
                title: "Corriger cette prise (valeurs et heure)",
                children: /* @__PURE__ */ jsxDEV(Pencil, { className: "h-3 w-3" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
                  lineNumber: 327,
                  columnNumber: 29
                }, this)
              },
              void 0,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
                lineNumber: 325,
                columnNumber: 27
              },
              this
            ),
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                size: "sm",
                variant: "ghost",
                onClick: () => setConfirmDeleteId(entry.id),
                title: "Supprimer cette prise",
                className: "text-red-600 hover:text-red-700",
                children: /* @__PURE__ */ jsxDEV(Trash2, { className: "h-3 w-3" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
                  lineNumber: 331,
                  columnNumber: 29
                }, this)
              },
              void 0,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
                lineNumber: 329,
                columnNumber: 27
              },
              this
            )
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 324,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
            lineNumber: 304,
            columnNumber: 19
          }, this)
        ] }, entry.id, true, {
          fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
          lineNumber: 265,
          columnNumber: 17
        }, this);
      }) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
        lineNumber: 261,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
      lineNumber: 248,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
      lineNumber: 247,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx",
    lineNumber: 144,
    columnNumber: 5
  }, this);
}
_s(SignesVitauxHistory, "W3oArB/SogglZfAnl5eAreGMV0s=");
_c = SignesVitauxHistory;
var _c;
$RefreshReg$(_c, "SignesVitauxHistory");
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }
  RefreshRuntime.__hmr_import(import.meta.url).then((currentExports) => {
    RefreshRuntime.registerExportsForReactRefresh("D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
function $RefreshReg$(type, id) {
  return RefreshRuntime.register(type, "D:/www/Rossini/Salama_front/src/components/traitement/SignesVitauxHistory.jsx " + id);
}
function $RefreshSig$() {
  return RefreshRuntime.createSignatureFunctionForTransform();
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJtYXBwaW5ncyI6IkFBa0pVLFNBZ0lZLFVBaElaOztBQWxKVixTQUFTQSxVQUFVQyxpQkFBaUI7QUFDcEMsU0FBU0MsVUFBVUMsTUFBTUMsT0FBT0MsTUFBTUMsTUFBTUMsV0FBV0MsUUFBUUMsUUFBUUMsR0FBR0MsYUFBYTtBQUN2RixTQUFTQyxjQUFjO0FBQ3ZCLFNBQVNDLGFBQWE7QUFDdEIsU0FBU0MsYUFBYTtBQUN0QixPQUFPQyxnQkFBZ0I7QUFDdkIsU0FBU0MsYUFBYTtBQU90QixTQUFTQyxrQkFBa0JDLFFBQVE7QUFDakMsUUFBTUMsT0FBT0Qsa0JBQWtCRSxPQUFPRixTQUFTLElBQUlFLEtBQUtGLE1BQU07QUFDOUQsTUFBSUcsT0FBT0MsTUFBTUgsS0FBS0ksUUFBUSxDQUFDLEVBQUcsUUFBTztBQUN6QyxTQUFPLElBQUlILEtBQUtELEtBQUtJLFFBQVEsSUFBSUosS0FBS0ssa0JBQWtCLElBQUksR0FBSyxFQUFFQyxZQUFZLEVBQUVDLE1BQU0sR0FBRyxFQUFFO0FBQzlGO0FBRUEsd0JBQXdCQyxvQkFBb0IsRUFBRUMsY0FBY0MsV0FBVyxPQUFPQyxTQUFTLEdBQUc7QUFBQUMsS0FBQTtBQUN4RixRQUFNLENBQUNDLFNBQVNDLFVBQVUsSUFBSWpDLFNBQVMsRUFBRTtBQUN6QyxRQUFNLENBQUNrQyxTQUFTQyxVQUFVLElBQUluQyxTQUFTLElBQUk7QUFDM0MsUUFBTSxDQUFDb0MsYUFBYUMsY0FBYyxJQUFJckMsU0FBUyxLQUFLO0FBQ3BELFFBQU0sQ0FBQ3NDLFFBQVFDLFNBQVMsSUFBSXZDLFNBQVMsS0FBSztBQUUxQyxRQUFNLENBQUN3QyxXQUFXQyxZQUFZLElBQUl6QyxTQUFTLElBQUk7QUFDL0MsUUFBTSxDQUFDMEMsVUFBVUMsV0FBVyxJQUFJM0MsU0FBUyxJQUFJO0FBQzdDLFFBQU0sQ0FBQzRDLFlBQVlDLGFBQWEsSUFBSTdDLFNBQVMsS0FBSztBQUNsRCxRQUFNLENBQUM4QyxpQkFBaUJDLGtCQUFrQixJQUFJL0MsU0FBUyxJQUFJO0FBRTNELFFBQU0sQ0FBQ2dELFVBQVVDLFdBQVcsSUFBSWpELFNBQVM7QUFBQSxJQUN2Q2tELElBQUk7QUFBQSxJQUNKQyxhQUFhO0FBQUEsSUFDYkMsTUFBTTtBQUFBLElBQ05DLElBQUk7QUFBQSxJQUNKQyxVQUFVO0FBQUEsSUFDVkMsYUFBYXRDLGtCQUFrQixvQkFBSUcsS0FBSyxDQUFDO0FBQUEsRUFDM0MsQ0FBQztBQUVELFFBQU1vQyxlQUFlLFlBQVk7QUFDL0JyQixlQUFXLElBQUk7QUFDZixVQUFNc0IsV0FBVyxNQUFNMUMsV0FBVzJDLGlDQUFpQzlCLFlBQVk7QUFDL0UsUUFBSTZCLFNBQVNFLFNBQVM7QUFDcEIxQixpQkFBV3dCLFNBQVNHLElBQUk7QUFBQSxJQUMxQixPQUFPO0FBQ0w1QyxZQUFNNkMsTUFBTSwyQ0FBNEM7QUFBQSxJQUMxRDtBQUNBMUIsZUFBVyxLQUFLO0FBQUEsRUFDbEI7QUFFQWxDLFlBQVUsTUFBTTtBQUNkdUQsaUJBQWE7QUFBQSxFQUVmLEdBQUcsQ0FBQzVCLFlBQVksQ0FBQztBQUVqQixRQUFNa0Msb0JBQW9CQSxDQUFDQyxPQUFPQyxVQUFVO0FBQzFDZixnQkFBWSxDQUFBZ0IsVUFBUyxFQUFFLEdBQUdBLE1BQU0sQ0FBQ0YsS0FBSyxHQUFHQyxNQUFNLEVBQUU7QUFBQSxFQUNuRDtBQUVBLFFBQU1FLGVBQWUsT0FBT0MsTUFBTTtBQUNoQ0EsTUFBRUMsZUFBZTtBQUNqQjdCLGNBQVUsSUFBSTtBQUNkLFVBQU1rQixXQUFXLE1BQU0xQyxXQUFXc0QsMEJBQTBCekMsY0FBY29CLFFBQVE7QUFDbEYsUUFBSVMsU0FBU0UsU0FBUztBQUNwQjNDLFlBQU0yQyxRQUFRLHFDQUFxQztBQUNuRHRCLHFCQUFlLEtBQUs7QUFDcEJZLGtCQUFZO0FBQUEsUUFDVkMsSUFBSTtBQUFBLFFBQUlDLGFBQWE7QUFBQSxRQUFJQyxNQUFNO0FBQUEsUUFBSUMsSUFBSTtBQUFBLFFBQUlDLFVBQVU7QUFBQSxRQUNyREMsYUFBYXRDLGtCQUFrQixvQkFBSUcsS0FBSyxDQUFDO0FBQUEsTUFDM0MsQ0FBQztBQUNEb0MsbUJBQWE7QUFDYixVQUFJMUIsU0FBVUEsVUFBUztBQUFBLElBQ3pCLE9BQU87QUFDTGQsWUFBTTZDLE1BQU1KLFNBQVNhLFdBQVcsaUNBQWtDO0FBQUEsSUFDcEU7QUFDQS9CLGNBQVUsS0FBSztBQUFBLEVBQ2pCO0FBR0EsUUFBTWdDLGtCQUFrQkEsQ0FBQ0MsVUFBVTtBQUNqQy9CLGlCQUFhK0IsTUFBTUMsRUFBRTtBQUNyQjFCLHVCQUFtQixJQUFJO0FBQ3ZCSixnQkFBWTtBQUFBLE1BQ1ZPLElBQUlzQixNQUFNdEIsTUFBTTtBQUFBLE1BQ2hCQyxhQUFhcUIsTUFBTXJCLGVBQWU7QUFBQSxNQUNsQ0MsTUFBTW9CLE1BQU1wQixRQUFRO0FBQUEsTUFDcEJDLElBQUltQixNQUFNbkIsTUFBTTtBQUFBLE1BQ2hCQyxVQUFVa0IsTUFBTWxCLFlBQVk7QUFBQSxNQUM1QkMsYUFBYXRDLGtCQUFrQnVELE1BQU1qQixXQUFXO0FBQUEsSUFDbEQsQ0FBQztBQUFBLEVBQ0g7QUFFQSxRQUFNbUIsaUJBQWlCQSxNQUFNO0FBQzNCakMsaUJBQWEsSUFBSTtBQUNqQkUsZ0JBQVksSUFBSTtBQUFBLEVBQ2xCO0FBRUEsUUFBTWdDLHFCQUFxQixZQUFZO0FBQ3JDLFFBQUksQ0FBQ25DLGFBQWEsQ0FBQ0UsU0FBVTtBQUM3Qkcsa0JBQWMsSUFBSTtBQUNsQixVQUFNWSxXQUFXLE1BQU0xQyxXQUFXNkQsMkJBQTJCaEQsY0FBY1ksV0FBV0UsUUFBUTtBQUM5RixRQUFJZSxTQUFTRSxTQUFTO0FBQ3BCM0MsWUFBTTJDLFFBQVEsaUNBQWlDO0FBQy9DbEIsbUJBQWEsSUFBSTtBQUNqQkUsa0JBQVksSUFBSTtBQUNoQixZQUFNYSxhQUFhO0FBQ25CLFVBQUkxQixTQUFVQSxVQUFTO0FBQUEsSUFDekIsT0FBTztBQUNMZCxZQUFNNkMsTUFBTUosU0FBU2EsV0FBVywrQkFBK0I7QUFBQSxJQUNqRTtBQUNBekIsa0JBQWMsS0FBSztBQUFBLEVBQ3JCO0FBRUEsUUFBTWdDLGlCQUFpQixPQUFPTCxVQUFVO0FBQ3RDLFVBQU1mLFdBQVcsTUFBTTFDLFdBQVcrRCwyQkFBMkJsRCxjQUFjNEMsTUFBTUMsRUFBRTtBQUNuRjFCLHVCQUFtQixJQUFJO0FBQ3ZCLFFBQUlVLFNBQVNFLFNBQVM7QUFDcEIzQyxZQUFNMkMsUUFBUSwrQkFBK0I7QUFDN0MsVUFBSW5CLGNBQWNnQyxNQUFNQyxHQUFJQyxnQkFBZTtBQUMzQyxZQUFNbEIsYUFBYTtBQUNuQixVQUFJMUIsU0FBVUEsVUFBUztBQUFBLElBQ3pCLE9BQU87QUFDTGQsWUFBTTZDLE1BQU1KLFNBQVNhLFdBQVcsK0JBQStCO0FBQUEsSUFDakU7QUFBQSxFQUNGO0FBRUEsUUFBTVMsYUFBYUEsQ0FBQ0MsZUFBZTtBQUNqQyxRQUFJLENBQUNBLFdBQVksUUFBTztBQUN4QixVQUFNN0QsT0FBTyxJQUFJQyxLQUFLNEQsVUFBVTtBQUNoQyxXQUFPN0QsS0FBSzhELG1CQUFtQixTQUFTO0FBQUEsTUFDdENDLEtBQUs7QUFBQSxNQUFXQyxPQUFPO0FBQUEsTUFBU0MsTUFBTTtBQUFBLElBQ3hDLENBQUM7QUFBQSxFQUNIO0FBRUEsUUFBTUMsYUFBYUEsQ0FBQ0wsZUFBZTtBQUNqQyxRQUFJLENBQUNBLFdBQVksUUFBTztBQUN4QixVQUFNN0QsT0FBTyxJQUFJQyxLQUFLNEQsVUFBVTtBQUNoQyxXQUFPN0QsS0FBS21FLG1CQUFtQixTQUFTO0FBQUEsTUFDdENDLE1BQU07QUFBQSxNQUFXQyxRQUFRO0FBQUEsSUFDM0IsQ0FBQztBQUFBLEVBQ0g7QUFFQSxTQUNFLHVCQUFDLFNBQUksV0FBVSxhQUNiO0FBQUEsMkJBQUMsU0FBSSxXQUFVLG1EQUNiO0FBQUEsNkJBQUMsUUFBRyxXQUFVLCtEQUNaO0FBQUEsK0JBQUMsWUFBUyxXQUFVLDJCQUFwQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBQTJDO0FBQUE7QUFBQSxXQUQ3QztBQUFBO0FBQUE7QUFBQTtBQUFBLGFBR0E7QUFBQSxNQUVBLHVCQUFDLFNBQUksV0FBVSwyQkFDYjtBQUFBLCtCQUFDLFVBQU8sU0FBUSxTQUFRLE1BQUssTUFBSyxTQUFTaEMsY0FBYyxVQUFVdEIsU0FBUyxPQUFNLGNBQ2hGLGlDQUFDLGFBQVUsV0FBVyx5QkFBeUJBLFVBQVUsaUJBQWlCLEVBQUUsTUFBNUU7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQUErRSxLQURqRjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBRUE7QUFBQSxRQUNDLENBQUNMLFlBQVksQ0FBQ08sZUFDYix1QkFBQyxVQUFPLE1BQUssTUFBSyxTQUFTLE1BQU1DLGVBQWUsSUFBSSxHQUFHLFdBQVUseURBQy9EO0FBQUEsaUNBQUMsUUFBSyxXQUFVLGFBQWhCO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBQXlCO0FBQUE7QUFBQSxhQUQzQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBR0E7QUFBQSxXQVJKO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFVQTtBQUFBLFNBaEJGO0FBQUE7QUFBQTtBQUFBO0FBQUEsV0FpQkE7QUFBQSxJQUVDRCxlQUFlLENBQUNQLFlBQ2YsdUJBQUMsVUFBSyxVQUFVcUMsY0FBYyxXQUFVLGlFQUN0QztBQUFBLDZCQUFDLFNBQUksV0FBVSwwQ0FDYixpQ0FBQyxRQUFHLFdBQVUsNkJBQTRCLG1EQUExQztBQUFBO0FBQUE7QUFBQTtBQUFBLGFBQTZFLEtBRC9FO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFFQTtBQUFBLE1BRUEsdUJBQUMsU0FBSSxXQUFVLHdEQUNiO0FBQUEsK0JBQUMsU0FBSSxXQUFVLDBDQUNiO0FBQUEsaUNBQUMsU0FBTSxXQUFVLFdBQVU7QUFBQTtBQUFBLFlBQWMsdUJBQUMsVUFBSyxXQUFVLGdCQUFlLGlCQUEvQjtBQUFBO0FBQUE7QUFBQTtBQUFBLG1CQUFnQztBQUFBLGVBQXpFO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBQWdGO0FBQUEsVUFDaEY7QUFBQSxZQUFDO0FBQUE7QUFBQSxjQUNDLE1BQUs7QUFBQSxjQUNMLE9BQU9sQixTQUFTTztBQUFBQSxjQUNoQixVQUFVLENBQUFZLE1BQUtMLGtCQUFrQixlQUFlSyxFQUFFc0IsT0FBT3pCLEtBQUs7QUFBQSxjQUM5RDtBQUFBLGNBQ0EsV0FBVTtBQUFBO0FBQUEsWUFMWjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLOEI7QUFBQSxhQVBoQztBQUFBO0FBQUE7QUFBQTtBQUFBLGVBU0E7QUFBQSxRQUNBLHVCQUFDLFNBQ0M7QUFBQSxpQ0FBQyxTQUFNLFdBQVUsV0FBVSxrQkFBM0I7QUFBQTtBQUFBO0FBQUE7QUFBQSxpQkFBNkI7QUFBQSxVQUM3QjtBQUFBLFlBQUM7QUFBQTtBQUFBLGNBQ0MsYUFBWTtBQUFBLGNBQ1osT0FBT2hCLFNBQVNFO0FBQUFBLGNBQ2hCLFVBQVUsQ0FBQWlCLE1BQUtMLGtCQUFrQixNQUFNSyxFQUFFc0IsT0FBT3pCLEtBQUs7QUFBQSxjQUNyRCxXQUFVO0FBQUE7QUFBQSxZQUpaO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUk4QjtBQUFBLGFBTmhDO0FBQUE7QUFBQTtBQUFBO0FBQUEsZUFRQTtBQUFBLFFBQ0EsdUJBQUMsU0FDQztBQUFBLGlDQUFDLFNBQU0sV0FBVSxXQUFVLHVCQUEzQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQUFrQztBQUFBLFVBQ2xDO0FBQUEsWUFBQztBQUFBO0FBQUEsY0FDQyxhQUFZO0FBQUEsY0FDWixPQUFPaEIsU0FBU0c7QUFBQUEsY0FDaEIsVUFBVSxDQUFBZ0IsTUFBS0wsa0JBQWtCLGVBQWVLLEVBQUVzQixPQUFPekIsS0FBSztBQUFBLGNBQzlELFdBQVU7QUFBQTtBQUFBLFlBSlo7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBSThCO0FBQUEsYUFOaEM7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQVFBO0FBQUEsUUFDQSx1QkFBQyxTQUNDO0FBQUEsaUNBQUMsU0FBTSxXQUFVLFdBQVUsd0JBQTNCO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBQW1DO0FBQUEsVUFDbkM7QUFBQSxZQUFDO0FBQUE7QUFBQSxjQUNDLGFBQVk7QUFBQSxjQUNaLE9BQU9oQixTQUFTSTtBQUFBQSxjQUNoQixVQUFVLENBQUFlLE1BQUtMLGtCQUFrQixRQUFRSyxFQUFFc0IsT0FBT3pCLEtBQUs7QUFBQSxjQUN2RCxXQUFVO0FBQUE7QUFBQSxZQUpaO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUk4QjtBQUFBLGFBTmhDO0FBQUE7QUFBQTtBQUFBO0FBQUEsZUFRQTtBQUFBLFFBQ0EsdUJBQUMsU0FDQztBQUFBLGlDQUFDLFNBQU0sV0FBVSxXQUFVLHdCQUEzQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQUFtQztBQUFBLFVBQ25DO0FBQUEsWUFBQztBQUFBO0FBQUEsY0FDQyxhQUFZO0FBQUEsY0FDWixPQUFPaEIsU0FBU0s7QUFBQUEsY0FDaEIsVUFBVSxDQUFBYyxNQUFLTCxrQkFBa0IsTUFBTUssRUFBRXNCLE9BQU96QixLQUFLO0FBQUEsY0FDckQsV0FBVTtBQUFBO0FBQUEsWUFKWjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFJOEI7QUFBQSxhQU5oQztBQUFBO0FBQUE7QUFBQTtBQUFBLGVBUUE7QUFBQSxRQUNBLHVCQUFDLFNBQ0M7QUFBQSxpQ0FBQyxTQUFNLFdBQVUsV0FBVSx3QkFBM0I7QUFBQTtBQUFBO0FBQUE7QUFBQSxpQkFBbUM7QUFBQSxVQUNuQztBQUFBLFlBQUM7QUFBQTtBQUFBLGNBQ0MsYUFBWTtBQUFBLGNBQ1osT0FBT2hCLFNBQVNNO0FBQUFBLGNBQ2hCLFVBQVUsQ0FBQWEsTUFBS0wsa0JBQWtCLFlBQVlLLEVBQUVzQixPQUFPekIsS0FBSztBQUFBLGNBQzNELFdBQVU7QUFBQTtBQUFBLFlBSlo7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBSThCO0FBQUEsYUFOaEM7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQVFBO0FBQUEsV0F2REY7QUFBQTtBQUFBO0FBQUE7QUFBQSxhQXdEQTtBQUFBLE1BRUEsdUJBQUMsU0FBSSxXQUFVLHdEQUNiO0FBQUEsK0JBQUMsVUFBTyxNQUFLLFVBQVMsU0FBUSxTQUFRLE1BQUssTUFBSyxTQUFTLE1BQU0zQixlQUFlLEtBQUssR0FBRSx1QkFBckY7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQUVBO0FBQUEsUUFDQSx1QkFBQyxVQUFPLE1BQUssVUFBUyxNQUFLLE1BQUssVUFBVUMsUUFBUSxXQUFVLDJCQUN6REE7QUFBQUEsbUJBQVMsdUJBQUMsYUFBVSxXQUFVLDBCQUFyQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQUEyQyxJQUFNLHVCQUFDLFFBQUssV0FBVSxhQUFoQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQUF5QjtBQUFBLFVBQUc7QUFBQSxhQUR6RjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBR0E7QUFBQSxXQVBGO0FBQUE7QUFBQTtBQUFBO0FBQUEsYUFRQTtBQUFBLFNBdkVGO0FBQUE7QUFBQTtBQUFBO0FBQUEsV0F3RUE7QUFBQSxJQUdESixXQUFXLENBQUNGLFFBQVEwRCxTQUNuQix1QkFBQyxTQUFJLFdBQVUsa0NBQWlDLDZDQUFoRDtBQUFBO0FBQUE7QUFBQTtBQUFBLFdBQTZFLElBQzNFMUQsUUFBUTBELFdBQVcsSUFDckIsdUJBQUMsU0FBSSxXQUFVLDZGQUEyRixrRUFBMUc7QUFBQTtBQUFBO0FBQUE7QUFBQSxXQUVBLElBRUEsdUJBQUMsU0FBSSxXQUFVLHFEQUNiLGlDQUFDLFdBQU0sV0FBVSw0QkFDZjtBQUFBLDZCQUFDLFdBQU0sV0FBVSx3REFDZixpQ0FBQyxRQUNDO0FBQUEsK0JBQUMsUUFBRyxXQUFVLGFBQVk7QUFBQSxpQ0FBQyxTQUFNLFdBQVUsK0JBQWpCO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBQTRDO0FBQUEsVUFBRztBQUFBLGFBQXpFO0FBQUE7QUFBQTtBQUFBO0FBQUEsZUFBK0U7QUFBQSxRQUMvRSx1QkFBQyxRQUFHLFdBQVUsYUFBWSxrQkFBMUI7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQUE0QjtBQUFBLFFBQzVCLHVCQUFDLFFBQUcsV0FBVSxhQUFZLGtCQUExQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBQTRCO0FBQUEsUUFDNUIsdUJBQUMsUUFBRyxXQUFVLGFBQVksb0JBQTFCO0FBQUE7QUFBQTtBQUFBO0FBQUEsZUFBOEI7QUFBQSxRQUM5Qix1QkFBQyxRQUFHLFdBQVUsYUFBWSxrQkFBMUI7QUFBQTtBQUFBO0FBQUE7QUFBQSxlQUE0QjtBQUFBLFFBQzVCLHVCQUFDLFFBQUcsV0FBVSxhQUFZLHdCQUExQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGVBQWtDO0FBQUEsUUFDbEMsdUJBQUMsUUFBRyxXQUFVLGFBQVk7QUFBQSxpQ0FBQyxRQUFLLFdBQVUsK0JBQWhCO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBQTJDO0FBQUEsVUFBRztBQUFBLGFBQXhFO0FBQUE7QUFBQTtBQUFBO0FBQUEsZUFBK0U7QUFBQSxRQUM5RSxDQUFDN0QsWUFBWSx1QkFBQyxRQUFHLFdBQVUsd0JBQXVCLHVCQUFyQztBQUFBO0FBQUE7QUFBQTtBQUFBLGVBQTRDO0FBQUEsV0FSNUQ7QUFBQTtBQUFBO0FBQUE7QUFBQSxhQVNBLEtBVkY7QUFBQTtBQUFBO0FBQUE7QUFBQSxhQVdBO0FBQUEsTUFDQSx1QkFBQyxXQUFNLFdBQVUsNEJBQ2RHLGtCQUFRMkQsSUFBSSxDQUFDbkIsVUFBVTtBQUN0QixjQUFNb0IsWUFBWXBELGNBQWNnQyxNQUFNQztBQUN0QyxlQUNBLHVCQUFDLFFBQWtCLFdBQVcscUJBQXFCbUIsWUFBWSxrQkFBa0Isa0JBQWtCLElBQ2pHO0FBQUEsaUNBQUMsUUFBRyxXQUFVLCtCQUNYQSxzQkFDQztBQUFBLFlBQUM7QUFBQTtBQUFBLGNBQ0MsTUFBSztBQUFBLGNBQ0wsT0FBT2xELFVBQVVhLGVBQWU7QUFBQSxjQUNoQyxVQUFVLENBQUFZLE1BQUt4QixZQUFZLENBQUFzQixVQUFTLEVBQUUsR0FBR0EsTUFBTVYsYUFBYVksRUFBRXNCLE9BQU96QixNQUFNLEVBQUU7QUFBQSxjQUM3RSxXQUFVO0FBQUE7QUFBQSxZQUpaO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUl5QixJQUd6QixtQ0FDRTtBQUFBLG1DQUFDLFVBQUssV0FBVSwrQkFBK0JxQixxQkFBV2IsTUFBTWpCLFdBQVcsS0FBM0U7QUFBQTtBQUFBO0FBQUE7QUFBQSxtQkFBNkU7QUFBQSxZQUM3RSx1QkFBQyxVQUFLLFdBQVUsOEJBQThCd0IscUJBQVdQLE1BQU1qQixXQUFXLEtBQTFFO0FBQUE7QUFBQTtBQUFBO0FBQUEsbUJBQTRFO0FBQUEsZUFGOUU7QUFBQTtBQUFBO0FBQUE7QUFBQSxpQkFHQSxLQVpKO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBY0E7QUFBQSxVQUNDO0FBQUEsWUFDQyxFQUFFc0MsT0FBTyxNQUFNQyxTQUFTLEdBQUc7QUFBQSxZQUMzQixFQUFFRCxPQUFPLGVBQWVDLFNBQVMsTUFBTTtBQUFBLFlBQ3ZDLEVBQUVELE9BQU8sUUFBUUMsU0FBUyxLQUFLO0FBQUEsWUFDL0IsRUFBRUQsT0FBTyxNQUFNQyxTQUFTLE9BQU87QUFBQSxZQUMvQixFQUFFRCxPQUFPLFlBQVlDLFNBQVMsR0FBRztBQUFBLFVBQUMsRUFDbENIO0FBQUFBLFlBQUksQ0FBQyxFQUFFRSxPQUFPQyxRQUFRLE1BQ3RCLHVCQUFDLFFBQWUsV0FBVSx1Q0FDdkJGLHNCQUNDO0FBQUEsY0FBQztBQUFBO0FBQUEsZ0JBQ0MsT0FBT2xELFdBQVdtRCxLQUFLLEtBQUs7QUFBQSxnQkFDNUIsVUFBVSxDQUFBMUIsTUFBS3hCLFlBQVksQ0FBQXNCLFVBQVMsRUFBRSxHQUFHQSxNQUFNLENBQUM0QixLQUFLLEdBQUcxQixFQUFFc0IsT0FBT3pCLE1BQU0sRUFBRTtBQUFBLGdCQUN6RSxXQUFVO0FBQUE7QUFBQSxjQUhaO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxZQUd5QixJQUd6QlEsTUFBTXFCLEtBQUssSUFBSSxHQUFHckIsTUFBTXFCLEtBQUssQ0FBQyxHQUFHQyxPQUFPLEtBQUssT0FSeENELE9BQVQ7QUFBQTtBQUFBO0FBQUE7QUFBQSxtQkFVQTtBQUFBLFVBQ0Q7QUFBQSxVQUNELHVCQUFDLFFBQUcsV0FBVSwyQkFDWHJCLGdCQUFNdUIsWUFBWSxHQUFHdkIsTUFBTXVCLFVBQVVDLE1BQU0sSUFBSXhCLE1BQU11QixVQUFVRSxHQUFHLEtBQUssT0FEMUU7QUFBQTtBQUFBO0FBQUE7QUFBQSxpQkFFQTtBQUFBLFVBQ0MsQ0FBQ3BFLFlBQ0EsdUJBQUMsUUFBRyxXQUFVLDBDQUNYaUIsOEJBQW9CMEIsTUFBTUMsS0FDekIsdUJBQUMsU0FBSSxXQUFVLHVDQUNiO0FBQUEsbUNBQUMsVUFBSyxXQUFVLDhCQUE2QiwyQkFBN0M7QUFBQTtBQUFBO0FBQUE7QUFBQSxtQkFBd0Q7QUFBQSxZQUN4RCx1QkFBQyxVQUFPLE1BQUssTUFBSyxTQUFRLFNBQVEsU0FBUyxNQUFNMUIsbUJBQW1CLElBQUksR0FBRyx1QkFBM0U7QUFBQTtBQUFBO0FBQUE7QUFBQSxtQkFBa0Y7QUFBQSxZQUNsRix1QkFBQyxVQUFPLE1BQUssTUFBSyxTQUFTLE1BQU04QixlQUFlTCxLQUFLLEdBQUcsV0FBVSxtQ0FDaEU7QUFBQSxxQ0FBQyxTQUFNLFdBQVUsYUFBakI7QUFBQTtBQUFBO0FBQUE7QUFBQSxxQkFBMEI7QUFBQSxjQUFHO0FBQUEsaUJBRC9CO0FBQUE7QUFBQTtBQUFBO0FBQUEsbUJBRUE7QUFBQSxlQUxGO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBTUEsSUFDRW9CLFlBQ0YsdUJBQUMsU0FBSSxXQUFVLHVDQUNiO0FBQUEsbUNBQUMsVUFBTyxNQUFLLE1BQUssU0FBUSxTQUFRLFNBQVNsQixnQkFBZ0IsT0FBTSxXQUMvRCxpQ0FBQyxLQUFFLFdBQVUsYUFBYjtBQUFBO0FBQUE7QUFBQTtBQUFBLG1CQUFzQixLQUR4QjtBQUFBO0FBQUE7QUFBQTtBQUFBLG1CQUVBO0FBQUEsWUFDQTtBQUFBLGNBQUM7QUFBQTtBQUFBLGdCQUFPLE1BQUs7QUFBQSxnQkFBSyxTQUFTQztBQUFBQSxnQkFBb0IsVUFBVS9CO0FBQUFBLGdCQUN2RCxTQUFTQTtBQUFBQSxnQkFBWSxPQUFNO0FBQUEsZ0JBQzNCLGlDQUFDLFFBQUssV0FBVSxhQUFoQjtBQUFBO0FBQUE7QUFBQTtBQUFBLHVCQUF5QjtBQUFBO0FBQUEsY0FGM0I7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFlBR0E7QUFBQSxlQVBGO0FBQUE7QUFBQTtBQUFBO0FBQUEsaUJBUUEsSUFFQSx1QkFBQyxTQUFJLFdBQVUsdUNBQ2I7QUFBQTtBQUFBLGNBQUM7QUFBQTtBQUFBLGdCQUFPLE1BQUs7QUFBQSxnQkFBSyxTQUFRO0FBQUEsZ0JBQVEsU0FBUyxNQUFNMkIsZ0JBQWdCQyxLQUFLO0FBQUEsZ0JBQ3BFLE9BQU07QUFBQSxnQkFDTixpQ0FBQyxVQUFPLFdBQVUsYUFBbEI7QUFBQTtBQUFBO0FBQUE7QUFBQSx1QkFBMkI7QUFBQTtBQUFBLGNBRjdCO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxZQUdBO0FBQUEsWUFDQTtBQUFBLGNBQUM7QUFBQTtBQUFBLGdCQUFPLE1BQUs7QUFBQSxnQkFBSyxTQUFRO0FBQUEsZ0JBQVEsU0FBUyxNQUFNekIsbUJBQW1CeUIsTUFBTUMsRUFBRTtBQUFBLGdCQUMxRSxPQUFNO0FBQUEsZ0JBQXdCLFdBQVU7QUFBQSxnQkFDeEMsaUNBQUMsVUFBTyxXQUFVLGFBQWxCO0FBQUE7QUFBQTtBQUFBO0FBQUEsdUJBQTJCO0FBQUE7QUFBQSxjQUY3QjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsWUFHQTtBQUFBLGVBUkY7QUFBQTtBQUFBO0FBQUE7QUFBQSxpQkFTQSxLQTdCSjtBQUFBO0FBQUE7QUFBQTtBQUFBLGlCQStCQTtBQUFBLGFBdEVLRCxNQUFNQyxJQUFmO0FBQUE7QUFBQTtBQUFBO0FBQUEsZUF3RUE7QUFBQSxNQUVGLENBQUMsS0E5RUg7QUFBQTtBQUFBO0FBQUE7QUFBQSxhQStFQTtBQUFBLFNBNUZGO0FBQUE7QUFBQTtBQUFBO0FBQUEsV0E2RkEsS0E5RkY7QUFBQTtBQUFBO0FBQUE7QUFBQSxXQStGQTtBQUFBLE9BdE1KO0FBQUE7QUFBQTtBQUFBO0FBQUEsU0F3TUE7QUFFSjtBQUFDMUMsR0F0VXVCSixxQkFBbUI7QUFBQSxLQUFuQkE7QUFBbUIsSUFBQXVFO0FBQUEsYUFBQUEsSUFBQSIsIm5hbWVzIjpbInVzZVN0YXRlIiwidXNlRWZmZWN0IiwiQWN0aXZpdHkiLCJQbHVzIiwiQ2xvY2siLCJVc2VyIiwiU2F2ZSIsIlJlZnJlc2hDdyIsIlBlbmNpbCIsIlRyYXNoMiIsIlgiLCJDaGVjayIsIkJ1dHRvbiIsIklucHV0IiwiTGFiZWwiLCJhcGlTZXJ2aWNlIiwidG9hc3QiLCJ2ZXJzRGF0ZVRpbWVMb2NhbCIsInZhbGV1ciIsImRhdGUiLCJEYXRlIiwiTnVtYmVyIiwiaXNOYU4iLCJnZXRUaW1lIiwiZ2V0VGltZXpvbmVPZmZzZXQiLCJ0b0lTT1N0cmluZyIsInNsaWNlIiwiU2lnbmVzVml0YXV4SGlzdG9yeSIsInRyYWl0ZW1lbnRJZCIsInJlYWRPbmx5Iiwib25DaGFuZ2UiLCJfcyIsImhpc3RvcnkiLCJzZXRIaXN0b3J5IiwibG9hZGluZyIsInNldExvYWRpbmciLCJzaG93QWRkRm9ybSIsInNldFNob3dBZGRGb3JtIiwic2F2aW5nIiwic2V0U2F2aW5nIiwiZWRpdGluZ0lkIiwic2V0RWRpdGluZ0lkIiwiZWRpdERhdGEiLCJzZXRFZGl0RGF0YSIsInNhdmluZ0VkaXQiLCJzZXRTYXZpbmdFZGl0IiwiY29uZmlybURlbGV0ZUlkIiwic2V0Q29uZmlybURlbGV0ZUlkIiwiZm9ybURhdGEiLCJzZXRGb3JtRGF0YSIsInRhIiwidGVtcGVyYXR1cmUiLCJzcG8yIiwiZmMiLCJnbHljZW1pZSIsIm1lYXN1cmVkX2F0IiwiZmV0Y2hIaXN0b3J5IiwicmVzcG9uc2UiLCJnZXRUcmFpdGVtZW50U2lnbmVzVml0YXV4SGlzdG9yeSIsInN1Y2Nlc3MiLCJkYXRhIiwiZXJyb3IiLCJoYW5kbGVJbnB1dENoYW5nZSIsImZpZWxkIiwidmFsdWUiLCJwcmV2IiwiaGFuZGxlU3VibWl0IiwiZSIsInByZXZlbnREZWZhdWx0IiwiYWRkVHJhaXRlbWVudFNpZ25lc1ZpdGF1eCIsIm1lc3NhZ2UiLCJkZW1hcnJlckVkaXRpb24iLCJlbnRyeSIsImlkIiwiYW5udWxlckVkaXRpb24iLCJlbnJlZ2lzdHJlckVkaXRpb24iLCJ1cGRhdGVUcmFpdGVtZW50U2lnbmVWaXRhbCIsInN1cHByaW1lclByaXNlIiwiZGVsZXRlVHJhaXRlbWVudFNpZ25lVml0YWwiLCJmb3JtYXREYXRlIiwiZGF0ZVN0cmluZyIsInRvTG9jYWxlRGF0ZVN0cmluZyIsImRheSIsIm1vbnRoIiwieWVhciIsImZvcm1hdFRpbWUiLCJ0b0xvY2FsZVRpbWVTdHJpbmciLCJob3VyIiwibWludXRlIiwidGFyZ2V0IiwibGVuZ3RoIiwibWFwIiwiZW5FZGl0aW9uIiwiY2hhbXAiLCJzdWZmaXhlIiwicGVyc29ubmVsIiwicHJlbm9tIiwibm9tIiwiX2MiXSwiaWdub3JlTGlzdCI6W10sInNvdXJjZXMiOlsiU2lnbmVzVml0YXV4SGlzdG9yeS5qc3giXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgdXNlU3RhdGUsIHVzZUVmZmVjdCB9IGZyb20gJ3JlYWN0JztcbmltcG9ydCB7IEFjdGl2aXR5LCBQbHVzLCBDbG9jaywgVXNlciwgU2F2ZSwgUmVmcmVzaEN3LCBQZW5jaWwsIFRyYXNoMiwgWCwgQ2hlY2sgfSBmcm9tICdsdWNpZGUtcmVhY3QnO1xuaW1wb3J0IHsgQnV0dG9uIH0gZnJvbSAnLi4vdWkvQnV0dG9uLmpzeCc7XG5pbXBvcnQgeyBJbnB1dCB9IGZyb20gJy4uL3VpL0lucHV0LmpzeCc7XG5pbXBvcnQgeyBMYWJlbCB9IGZyb20gJy4uL3VpL0xhYmVsLmpzeCc7XG5pbXBvcnQgYXBpU2VydmljZSBmcm9tICcuLi8uLi9zZXJ2aWNlcy9hcGlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IHRvYXN0IH0gZnJvbSAnc29ubmVyJztcblxuLyoqXG4gKiBDb252ZXJ0aXQgdW5lIGRhdGUgZW4gdmFsZXVyIGFjY2VwdMOpZSBwYXIgPGlucHV0IHR5cGU9XCJkYXRldGltZS1sb2NhbFwiPixcbiAqIGMnZXN0LcOgLWRpcmUgbCdoZXVyZSBsb2NhbGUgZHUgcG9zdGUgKGV0IG5vbiBVVEMgOiB1bmUgcHJpc2UgZmFpdGUgw6AgMDkgaFxuICogbmUgZG9pdCBwYXMgw6p0cmUgZW5yZWdpc3Ryw6llIMOgIDA2IGgpLlxuICovXG5mdW5jdGlvbiB2ZXJzRGF0ZVRpbWVMb2NhbCh2YWxldXIpIHtcbiAgY29uc3QgZGF0ZSA9IHZhbGV1ciBpbnN0YW5jZW9mIERhdGUgPyB2YWxldXIgOiBuZXcgRGF0ZSh2YWxldXIpO1xuICBpZiAoTnVtYmVyLmlzTmFOKGRhdGUuZ2V0VGltZSgpKSkgcmV0dXJuICcnO1xuICByZXR1cm4gbmV3IERhdGUoZGF0ZS5nZXRUaW1lKCkgLSBkYXRlLmdldFRpbWV6b25lT2Zmc2V0KCkgKiA2MDAwMCkudG9JU09TdHJpbmcoKS5zbGljZSgwLCAxNik7XG59XG5cbmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIFNpZ25lc1ZpdGF1eEhpc3RvcnkoeyB0cmFpdGVtZW50SWQsIHJlYWRPbmx5ID0gZmFsc2UsIG9uQ2hhbmdlIH0pIHtcbiAgY29uc3QgW2hpc3RvcnksIHNldEhpc3RvcnldID0gdXNlU3RhdGUoW10pO1xuICBjb25zdCBbbG9hZGluZywgc2V0TG9hZGluZ10gPSB1c2VTdGF0ZSh0cnVlKTtcbiAgY29uc3QgW3Nob3dBZGRGb3JtLCBzZXRTaG93QWRkRm9ybV0gPSB1c2VTdGF0ZShmYWxzZSk7XG4gIGNvbnN0IFtzYXZpbmcsIHNldFNhdmluZ10gPSB1c2VTdGF0ZShmYWxzZSk7XG4gIC8vIFByaXNlIGVuIGNvdXJzIGRlIGNvcnJlY3Rpb24gKGwnaGlzdG9yaXF1ZSBnYXJkZSB1bmUgbGlnbmUgcGFyIHRlc3QpXG4gIGNvbnN0IFtlZGl0aW5nSWQsIHNldEVkaXRpbmdJZF0gPSB1c2VTdGF0ZShudWxsKTtcbiAgY29uc3QgW2VkaXREYXRhLCBzZXRFZGl0RGF0YV0gPSB1c2VTdGF0ZShudWxsKTtcbiAgY29uc3QgW3NhdmluZ0VkaXQsIHNldFNhdmluZ0VkaXRdID0gdXNlU3RhdGUoZmFsc2UpO1xuICBjb25zdCBbY29uZmlybURlbGV0ZUlkLCBzZXRDb25maXJtRGVsZXRlSWRdID0gdXNlU3RhdGUobnVsbCk7XG5cbiAgY29uc3QgW2Zvcm1EYXRhLCBzZXRGb3JtRGF0YV0gPSB1c2VTdGF0ZSh7XG4gICAgdGE6ICcnLFxuICAgIHRlbXBlcmF0dXJlOiAnJyxcbiAgICBzcG8yOiAnJyxcbiAgICBmYzogJycsXG4gICAgZ2x5Y2VtaWU6ICcnLFxuICAgIG1lYXN1cmVkX2F0OiB2ZXJzRGF0ZVRpbWVMb2NhbChuZXcgRGF0ZSgpKVxuICB9KTtcblxuICBjb25zdCBmZXRjaEhpc3RvcnkgPSBhc3luYyAoKSA9PiB7XG4gICAgc2V0TG9hZGluZyh0cnVlKTtcbiAgICBjb25zdCByZXNwb25zZSA9IGF3YWl0IGFwaVNlcnZpY2UuZ2V0VHJhaXRlbWVudFNpZ25lc1ZpdGF1eEhpc3RvcnkodHJhaXRlbWVudElkKTtcbiAgICBpZiAocmVzcG9uc2Uuc3VjY2Vzcykge1xuICAgICAgc2V0SGlzdG9yeShyZXNwb25zZS5kYXRhKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdG9hc3QuZXJyb3IoJ0VycmV1ciBsb3JzIGR1IGNoYXJnZW1lbnQgZGUgbFxcJ2hpc3RvcmlxdWUnKTtcbiAgICB9XG4gICAgc2V0TG9hZGluZyhmYWxzZSk7XG4gIH07XG5cbiAgdXNlRWZmZWN0KCgpID0+IHtcbiAgICBmZXRjaEhpc3RvcnkoKTtcbiAgICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgcmVhY3QtaG9va3MvZXhoYXVzdGl2ZS1kZXBzXG4gIH0sIFt0cmFpdGVtZW50SWRdKTtcblxuICBjb25zdCBoYW5kbGVJbnB1dENoYW5nZSA9IChmaWVsZCwgdmFsdWUpID0+IHtcbiAgICBzZXRGb3JtRGF0YShwcmV2ID0+ICh7IC4uLnByZXYsIFtmaWVsZF06IHZhbHVlIH0pKTtcbiAgfTtcblxuICBjb25zdCBoYW5kbGVTdWJtaXQgPSBhc3luYyAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBzZXRTYXZpbmcodHJ1ZSk7XG4gICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBhcGlTZXJ2aWNlLmFkZFRyYWl0ZW1lbnRTaWduZXNWaXRhdXgodHJhaXRlbWVudElkLCBmb3JtRGF0YSk7XG4gICAgaWYgKHJlc3BvbnNlLnN1Y2Nlc3MpIHtcbiAgICAgIHRvYXN0LnN1Y2Nlc3MoJ0NvbnN0YW50ZXMgZW5yZWdpc3Ryw6llcyBhdmVjIHN1Y2PDqHMnKTtcbiAgICAgIHNldFNob3dBZGRGb3JtKGZhbHNlKTtcbiAgICAgIHNldEZvcm1EYXRhKHtcbiAgICAgICAgdGE6ICcnLCB0ZW1wZXJhdHVyZTogJycsIHNwbzI6ICcnLCBmYzogJycsIGdseWNlbWllOiAnJyxcbiAgICAgICAgbWVhc3VyZWRfYXQ6IHZlcnNEYXRlVGltZUxvY2FsKG5ldyBEYXRlKCkpXG4gICAgICB9KTtcbiAgICAgIGZldGNoSGlzdG9yeSgpO1xuICAgICAgaWYgKG9uQ2hhbmdlKSBvbkNoYW5nZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0b2FzdC5lcnJvcihyZXNwb25zZS5tZXNzYWdlIHx8ICdFcnJldXIgbG9ycyBkZSBsXFwnZW5yZWdpc3RyZW1lbnQnKTtcbiAgICB9XG4gICAgc2V0U2F2aW5nKGZhbHNlKTtcbiAgfTtcblxuICAvLyDilIDilIAgQ29ycmVjdGlvbiBkJ3VuZSBwcmlzZSBkw6lqw6AgZW5yZWdpc3Ryw6llIOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgFxuICBjb25zdCBkZW1hcnJlckVkaXRpb24gPSAoZW50cnkpID0+IHtcbiAgICBzZXRFZGl0aW5nSWQoZW50cnkuaWQpO1xuICAgIHNldENvbmZpcm1EZWxldGVJZChudWxsKTtcbiAgICBzZXRFZGl0RGF0YSh7XG4gICAgICB0YTogZW50cnkudGEgPz8gJycsXG4gICAgICB0ZW1wZXJhdHVyZTogZW50cnkudGVtcGVyYXR1cmUgPz8gJycsXG4gICAgICBzcG8yOiBlbnRyeS5zcG8yID8/ICcnLFxuICAgICAgZmM6IGVudHJ5LmZjID8/ICcnLFxuICAgICAgZ2x5Y2VtaWU6IGVudHJ5LmdseWNlbWllID8/ICcnLFxuICAgICAgbWVhc3VyZWRfYXQ6IHZlcnNEYXRlVGltZUxvY2FsKGVudHJ5Lm1lYXN1cmVkX2F0KVxuICAgIH0pO1xuICB9O1xuXG4gIGNvbnN0IGFubnVsZXJFZGl0aW9uID0gKCkgPT4ge1xuICAgIHNldEVkaXRpbmdJZChudWxsKTtcbiAgICBzZXRFZGl0RGF0YShudWxsKTtcbiAgfTtcblxuICBjb25zdCBlbnJlZ2lzdHJlckVkaXRpb24gPSBhc3luYyAoKSA9PiB7XG4gICAgaWYgKCFlZGl0aW5nSWQgfHwgIWVkaXREYXRhKSByZXR1cm47XG4gICAgc2V0U2F2aW5nRWRpdCh0cnVlKTtcbiAgICBjb25zdCByZXNwb25zZSA9IGF3YWl0IGFwaVNlcnZpY2UudXBkYXRlVHJhaXRlbWVudFNpZ25lVml0YWwodHJhaXRlbWVudElkLCBlZGl0aW5nSWQsIGVkaXREYXRhKTtcbiAgICBpZiAocmVzcG9uc2Uuc3VjY2Vzcykge1xuICAgICAgdG9hc3Quc3VjY2VzcygnUHJpc2UgZGUgY29uc3RhbnRlcyBtaXNlIMOgIGpvdXInKTtcbiAgICAgIHNldEVkaXRpbmdJZChudWxsKTtcbiAgICAgIHNldEVkaXREYXRhKG51bGwpO1xuICAgICAgYXdhaXQgZmV0Y2hIaXN0b3J5KCk7XG4gICAgICBpZiAob25DaGFuZ2UpIG9uQ2hhbmdlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRvYXN0LmVycm9yKHJlc3BvbnNlLm1lc3NhZ2UgfHwgJ0VycmV1ciBsb3JzIGRlIGxhIG1pc2Ugw6Agam91cicpO1xuICAgIH1cbiAgICBzZXRTYXZpbmdFZGl0KGZhbHNlKTtcbiAgfTtcblxuICBjb25zdCBzdXBwcmltZXJQcmlzZSA9IGFzeW5jIChlbnRyeSkgPT4ge1xuICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgYXBpU2VydmljZS5kZWxldGVUcmFpdGVtZW50U2lnbmVWaXRhbCh0cmFpdGVtZW50SWQsIGVudHJ5LmlkKTtcbiAgICBzZXRDb25maXJtRGVsZXRlSWQobnVsbCk7XG4gICAgaWYgKHJlc3BvbnNlLnN1Y2Nlc3MpIHtcbiAgICAgIHRvYXN0LnN1Y2Nlc3MoJ1ByaXNlIGRlIGNvbnN0YW50ZXMgc3VwcHJpbcOpZScpO1xuICAgICAgaWYgKGVkaXRpbmdJZCA9PT0gZW50cnkuaWQpIGFubnVsZXJFZGl0aW9uKCk7XG4gICAgICBhd2FpdCBmZXRjaEhpc3RvcnkoKTtcbiAgICAgIGlmIChvbkNoYW5nZSkgb25DaGFuZ2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdG9hc3QuZXJyb3IocmVzcG9uc2UubWVzc2FnZSB8fCAnRXJyZXVyIGxvcnMgZGUgbGEgc3VwcHJlc3Npb24nKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgZm9ybWF0RGF0ZSA9IChkYXRlU3RyaW5nKSA9PiB7XG4gICAgaWYgKCFkYXRlU3RyaW5nKSByZXR1cm4gJy0nO1xuICAgIGNvbnN0IGRhdGUgPSBuZXcgRGF0ZShkYXRlU3RyaW5nKTtcbiAgICByZXR1cm4gZGF0ZS50b0xvY2FsZURhdGVTdHJpbmcoJ2ZyLUZSJywge1xuICAgICAgZGF5OiAnMi1kaWdpdCcsIG1vbnRoOiAnc2hvcnQnLCB5ZWFyOiAnbnVtZXJpYydcbiAgICB9KTtcbiAgfTtcblxuICBjb25zdCBmb3JtYXRUaW1lID0gKGRhdGVTdHJpbmcpID0+IHtcbiAgICBpZiAoIWRhdGVTdHJpbmcpIHJldHVybiAnLSc7XG4gICAgY29uc3QgZGF0ZSA9IG5ldyBEYXRlKGRhdGVTdHJpbmcpO1xuICAgIHJldHVybiBkYXRlLnRvTG9jYWxlVGltZVN0cmluZygnZnItRlInLCB7XG4gICAgICBob3VyOiAnMi1kaWdpdCcsIG1pbnV0ZTogJzItZGlnaXQnXG4gICAgfSk7XG4gIH07XG5cbiAgcmV0dXJuIChcbiAgICA8ZGl2IGNsYXNzTmFtZT1cInNwYWNlLXktNFwiPlxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWJldHdlZW4gYm9yZGVyLWIgcGItMlwiPlxuICAgICAgICA8aDMgY2xhc3NOYW1lPVwidGV4dC1sZyBmb250LXNlbWlib2xkIHRleHQtZ3JheS04MDAgZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIj5cbiAgICAgICAgICA8QWN0aXZpdHkgY2xhc3NOYW1lPVwiaC01IHctNSB0ZXh0LXRlYWwtNjAwXCIgLz5cbiAgICAgICAgICBTdWl2aSBDbGluaXF1ZSAoQ29uc3RhbnRlcylcbiAgICAgICAgPC9oMz5cbiAgICAgICAgXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIj5cbiAgICAgICAgICA8QnV0dG9uIHZhcmlhbnQ9XCJnaG9zdFwiIHNpemU9XCJzbVwiIG9uQ2xpY2s9e2ZldGNoSGlzdG9yeX0gZGlzYWJsZWQ9e2xvYWRpbmd9IHRpdGxlPVwiQWN0dWFsaXNlclwiPlxuICAgICAgICAgICAgPFJlZnJlc2hDdyBjbGFzc05hbWU9e2BoLTQgdy00IHRleHQtZ3JheS01MDAgJHtsb2FkaW5nID8gJ2FuaW1hdGUtc3BpbicgOiAnJ31gfSAvPlxuICAgICAgICAgIDwvQnV0dG9uPlxuICAgICAgICAgIHshcmVhZE9ubHkgJiYgIXNob3dBZGRGb3JtICYmIChcbiAgICAgICAgICAgIDxCdXR0b24gc2l6ZT1cInNtXCIgb25DbGljaz17KCkgPT4gc2V0U2hvd0FkZEZvcm0odHJ1ZSl9IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0xIGJnLXRlYWwtNjAwIGhvdmVyOmJnLXRlYWwtNzAwXCI+XG4gICAgICAgICAgICAgIDxQbHVzIGNsYXNzTmFtZT1cImgtNCB3LTRcIiAvPlxuICAgICAgICAgICAgICBOb3V2ZWxsZSBwcmlzZVxuICAgICAgICAgICAgPC9CdXR0b24+XG4gICAgICAgICAgKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAge3Nob3dBZGRGb3JtICYmICFyZWFkT25seSAmJiAoXG4gICAgICAgIDxmb3JtIG9uU3VibWl0PXtoYW5kbGVTdWJtaXR9IGNsYXNzTmFtZT1cImJnLXRlYWwtNTAvNTAgYm9yZGVyIGJvcmRlci10ZWFsLTEwMCByb3VuZGVkLWxnIHAtNCBzcGFjZS15LTRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlbiBtYi0yXCI+XG4gICAgICAgICAgICA8aDQgY2xhc3NOYW1lPVwiZm9udC1tZWRpdW0gdGV4dC10ZWFsLTgwMFwiPkVucmVnaXN0cmVyIGRlIG5vdXZlbGxlcyBjb25zdGFudGVzPC9oND5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICBcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImdyaWQgZ3JpZC1jb2xzLTIgbWQ6Z3JpZC1jb2xzLTMgbGc6Z3JpZC1jb2xzLTYgZ2FwLTRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiY29sLXNwYW4tMiBtZDpjb2wtc3Bhbi0zIGxnOmNvbC1zcGFuLTFcIj5cbiAgICAgICAgICAgICAgPExhYmVsIGNsYXNzTmFtZT1cInRleHQteHNcIj5EYXRlIGV0IEhldXJlIDxzcGFuIGNsYXNzTmFtZT1cInRleHQtcmVkLTUwMFwiPio8L3NwYW4+PC9MYWJlbD5cbiAgICAgICAgICAgICAgPElucHV0IFxuICAgICAgICAgICAgICAgIHR5cGU9XCJkYXRldGltZS1sb2NhbFwiIFxuICAgICAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS5tZWFzdXJlZF9hdH0gXG4gICAgICAgICAgICAgICAgb25DaGFuZ2U9e2UgPT4gaGFuZGxlSW5wdXRDaGFuZ2UoJ21lYXN1cmVkX2F0JywgZS50YXJnZXQudmFsdWUpfVxuICAgICAgICAgICAgICAgIHJlcXVpcmVkXG4gICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiaC04IHRleHQtc20gbXQtMVwiXG4gICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxMYWJlbCBjbGFzc05hbWU9XCJ0ZXh0LXhzXCI+VEE8L0xhYmVsPlxuICAgICAgICAgICAgICA8SW5wdXQgXG4gICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJFeDogMTIvOFwiIFxuICAgICAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS50YX0gXG4gICAgICAgICAgICAgICAgb25DaGFuZ2U9e2UgPT4gaGFuZGxlSW5wdXRDaGFuZ2UoJ3RhJywgZS50YXJnZXQudmFsdWUpfVxuICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cImgtOCB0ZXh0LXNtIG10LTFcIlxuICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8TGFiZWwgY2xhc3NOYW1lPVwidGV4dC14c1wiPlTCsCAowrBDKTwvTGFiZWw+XG4gICAgICAgICAgICAgIDxJbnB1dCBcbiAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIkV4OiAzNy41XCIgXG4gICAgICAgICAgICAgICAgdmFsdWU9e2Zvcm1EYXRhLnRlbXBlcmF0dXJlfSBcbiAgICAgICAgICAgICAgICBvbkNoYW5nZT17ZSA9PiBoYW5kbGVJbnB1dENoYW5nZSgndGVtcGVyYXR1cmUnLCBlLnRhcmdldC52YWx1ZSl9XG4gICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiaC04IHRleHQtc20gbXQtMVwiXG4gICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxMYWJlbCBjbGFzc05hbWU9XCJ0ZXh0LXhzXCI+U3BPMiAoJSk8L0xhYmVsPlxuICAgICAgICAgICAgICA8SW5wdXQgXG4gICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJFeDogOThcIiBcbiAgICAgICAgICAgICAgICB2YWx1ZT17Zm9ybURhdGEuc3BvMn0gXG4gICAgICAgICAgICAgICAgb25DaGFuZ2U9e2UgPT4gaGFuZGxlSW5wdXRDaGFuZ2UoJ3NwbzInLCBlLnRhcmdldC52YWx1ZSl9XG4gICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiaC04IHRleHQtc20gbXQtMVwiXG4gICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxMYWJlbCBjbGFzc05hbWU9XCJ0ZXh0LXhzXCI+RkMgKGJwbSk8L0xhYmVsPlxuICAgICAgICAgICAgICA8SW5wdXQgXG4gICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJFeDogODBcIiBcbiAgICAgICAgICAgICAgICB2YWx1ZT17Zm9ybURhdGEuZmN9IFxuICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXtlID0+IGhhbmRsZUlucHV0Q2hhbmdlKCdmYycsIGUudGFyZ2V0LnZhbHVlKX1cbiAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJoLTggdGV4dC1zbSBtdC0xXCJcbiAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPExhYmVsIGNsYXNzTmFtZT1cInRleHQteHNcIj5HbHljw6ltaWU8L0xhYmVsPlxuICAgICAgICAgICAgICA8SW5wdXQgXG4gICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJFeDogMS4xMFwiIFxuICAgICAgICAgICAgICAgIHZhbHVlPXtmb3JtRGF0YS5nbHljZW1pZX0gXG4gICAgICAgICAgICAgICAgb25DaGFuZ2U9e2UgPT4gaGFuZGxlSW5wdXRDaGFuZ2UoJ2dseWNlbWllJywgZS50YXJnZXQudmFsdWUpfVxuICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cImgtOCB0ZXh0LXNtIG10LTFcIlxuICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgXG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGp1c3RpZnktZW5kIGdhcC0yIHB0LTIgYm9yZGVyLXQgYm9yZGVyLXRlYWwtMTAwXCI+XG4gICAgICAgICAgICA8QnV0dG9uIHR5cGU9XCJidXR0b25cIiB2YXJpYW50PVwiZ2hvc3RcIiBzaXplPVwic21cIiBvbkNsaWNrPXsoKSA9PiBzZXRTaG93QWRkRm9ybShmYWxzZSl9PlxuICAgICAgICAgICAgICBBbm51bGVyXG4gICAgICAgICAgICA8L0J1dHRvbj5cbiAgICAgICAgICAgIDxCdXR0b24gdHlwZT1cInN1Ym1pdFwiIHNpemU9XCJzbVwiIGRpc2FibGVkPXtzYXZpbmd9IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0yXCI+XG4gICAgICAgICAgICAgIHtzYXZpbmcgPyA8UmVmcmVzaEN3IGNsYXNzTmFtZT1cImgtNCB3LTQgYW5pbWF0ZS1zcGluXCIgLz4gOiA8U2F2ZSBjbGFzc05hbWU9XCJoLTQgdy00XCIgLz59XG4gICAgICAgICAgICAgIEVucmVnaXN0cmVyXG4gICAgICAgICAgICA8L0J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9mb3JtPlxuICAgICAgKX1cblxuICAgICAge2xvYWRpbmcgJiYgIWhpc3RvcnkubGVuZ3RoID8gKFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInB5LTggdGV4dC1jZW50ZXIgdGV4dC1ncmF5LTUwMFwiPkNoYXJnZW1lbnQgZGUgbCdoaXN0b3JpcXVlLi4uPC9kaXY+XG4gICAgICApIDogaGlzdG9yeS5sZW5ndGggPT09IDAgPyAoXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicHktOCB0ZXh0LWNlbnRlciB0ZXh0LWdyYXktNDAwIGJnLWdyYXktNTAgcm91bmRlZC1sZyBib3JkZXIgYm9yZGVyLWRhc2hlZCBib3JkZXItZ3JheS0yMDBcIj5cbiAgICAgICAgICBBdWN1biBoaXN0b3JpcXVlIGRlIHNpZ25lcyB2aXRhdXggcG91ciBjZSBkb3NzaWVyLlxuICAgICAgICA8L2Rpdj5cbiAgICAgICkgOiAoXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiYm9yZGVyIHJvdW5kZWQtbGcgb3ZlcmZsb3ctaGlkZGVuIG92ZXJmbG93LXgtYXV0b1wiPlxuICAgICAgICAgIDx0YWJsZSBjbGFzc05hbWU9XCJ3LWZ1bGwgdGV4dC1zbSB0ZXh0LWxlZnRcIj5cbiAgICAgICAgICAgIDx0aGVhZCBjbGFzc05hbWU9XCJ0ZXh0LXhzIHRleHQtZ3JheS02MDAgYmctZ3JheS0xMDAgdXBwZXJjYXNlIGJvcmRlci1iXCI+XG4gICAgICAgICAgICAgIDx0cj5cbiAgICAgICAgICAgICAgICA8dGggY2xhc3NOYW1lPVwicHgtNCBweS0zXCI+PENsb2NrIGNsYXNzTmFtZT1cImgtNCB3LTQgaW5saW5lLWJsb2NrIG1yLTFcIiAvPiBIZXVyZTwvdGg+XG4gICAgICAgICAgICAgICAgPHRoIGNsYXNzTmFtZT1cInB4LTQgcHktM1wiPlRBPC90aD5cbiAgICAgICAgICAgICAgICA8dGggY2xhc3NOYW1lPVwicHgtNCBweS0zXCI+VMKwPC90aD5cbiAgICAgICAgICAgICAgICA8dGggY2xhc3NOYW1lPVwicHgtNCBweS0zXCI+U3BPMjwvdGg+XG4gICAgICAgICAgICAgICAgPHRoIGNsYXNzTmFtZT1cInB4LTQgcHktM1wiPkZDPC90aD5cbiAgICAgICAgICAgICAgICA8dGggY2xhc3NOYW1lPVwicHgtNCBweS0zXCI+R2x5Y8OpbWllPC90aD5cbiAgICAgICAgICAgICAgICA8dGggY2xhc3NOYW1lPVwicHgtNCBweS0zXCI+PFVzZXIgY2xhc3NOYW1lPVwiaC00IHctNCBpbmxpbmUtYmxvY2sgbXItMVwiIC8+IEF1dGV1cjwvdGg+XG4gICAgICAgICAgICAgICAgeyFyZWFkT25seSAmJiA8dGggY2xhc3NOYW1lPVwicHgtNCBweS0zIHRleHQtcmlnaHRcIj5BY3Rpb25zPC90aD59XG4gICAgICAgICAgICAgIDwvdHI+XG4gICAgICAgICAgICA8L3RoZWFkPlxuICAgICAgICAgICAgPHRib2R5IGNsYXNzTmFtZT1cImRpdmlkZS15IGRpdmlkZS1ncmF5LTEwMFwiPlxuICAgICAgICAgICAgICB7aGlzdG9yeS5tYXAoKGVudHJ5KSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgZW5FZGl0aW9uID0gZWRpdGluZ0lkID09PSBlbnRyeS5pZDtcbiAgICAgICAgICAgICAgICByZXR1cm4gKFxuICAgICAgICAgICAgICAgIDx0ciBrZXk9e2VudHJ5LmlkfSBjbGFzc05hbWU9e2B0cmFuc2l0aW9uLWNvbG9ycyAke2VuRWRpdGlvbiA/ICdiZy10ZWFsLTUwLzYwJyA6ICdob3ZlcjpiZy1ncmF5LTUwJ31gfT5cbiAgICAgICAgICAgICAgICAgIDx0ZCBjbGFzc05hbWU9XCJweC00IHB5LTMgd2hpdGVzcGFjZS1ub3dyYXBcIj5cbiAgICAgICAgICAgICAgICAgICAge2VuRWRpdGlvbiA/IChcbiAgICAgICAgICAgICAgICAgICAgICA8SW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJkYXRldGltZS1sb2NhbFwiXG4gICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZWRpdERhdGE/Lm1lYXN1cmVkX2F0IHx8ICcnfVxuICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9e2UgPT4gc2V0RWRpdERhdGEocHJldiA9PiAoeyAuLi5wcmV2LCBtZWFzdXJlZF9hdDogZS50YXJnZXQudmFsdWUgfSkpfVxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiaC04IHRleHQtc21cIlxuICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICkgOiAoXG4gICAgICAgICAgICAgICAgICAgICAgPD5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cImZvbnQtc2VtaWJvbGQgdGV4dC1ncmF5LTgwMFwiPntmb3JtYXRUaW1lKGVudHJ5Lm1lYXN1cmVkX2F0KX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJ0ZXh0LWdyYXktNDAwIHRleHQteHMgbWwtMlwiPntmb3JtYXREYXRlKGVudHJ5Lm1lYXN1cmVkX2F0KX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPC8+XG4gICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICA8L3RkPlxuICAgICAgICAgICAgICAgICAge1tcbiAgICAgICAgICAgICAgICAgICAgeyBjaGFtcDogJ3RhJywgc3VmZml4ZTogJycgfSxcbiAgICAgICAgICAgICAgICAgICAgeyBjaGFtcDogJ3RlbXBlcmF0dXJlJywgc3VmZml4ZTogJyDCsEMnIH0sXG4gICAgICAgICAgICAgICAgICAgIHsgY2hhbXA6ICdzcG8yJywgc3VmZml4ZTogJyAlJyB9LFxuICAgICAgICAgICAgICAgICAgICB7IGNoYW1wOiAnZmMnLCBzdWZmaXhlOiAnIGJwbScgfSxcbiAgICAgICAgICAgICAgICAgICAgeyBjaGFtcDogJ2dseWNlbWllJywgc3VmZml4ZTogJycgfSxcbiAgICAgICAgICAgICAgICAgIF0ubWFwKCh7IGNoYW1wLCBzdWZmaXhlIH0pID0+IChcbiAgICAgICAgICAgICAgICAgICAgPHRkIGtleT17Y2hhbXB9IGNsYXNzTmFtZT1cInB4LTQgcHktMyBmb250LW1lZGl1bSB0ZXh0LWdyYXktNzAwXCI+XG4gICAgICAgICAgICAgICAgICAgICAge2VuRWRpdGlvbiA/IChcbiAgICAgICAgICAgICAgICAgICAgICAgIDxJbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZWRpdERhdGE/LltjaGFtcF0gPz8gJyd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXtlID0+IHNldEVkaXREYXRhKHByZXYgPT4gKHsgLi4ucHJldiwgW2NoYW1wXTogZS50YXJnZXQudmFsdWUgfSkpfVxuICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJoLTggdGV4dC1zbVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICkgOiAoXG4gICAgICAgICAgICAgICAgICAgICAgICBlbnRyeVtjaGFtcF0gPyBgJHtlbnRyeVtjaGFtcF19JHtzdWZmaXhlfWAgOiAnLSdcbiAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICA8L3RkPlxuICAgICAgICAgICAgICAgICAgKSl9XG4gICAgICAgICAgICAgICAgICA8dGQgY2xhc3NOYW1lPVwicHgtNCBweS0zIHRleHQtZ3JheS01MDBcIj5cbiAgICAgICAgICAgICAgICAgICAge2VudHJ5LnBlcnNvbm5lbCA/IGAke2VudHJ5LnBlcnNvbm5lbC5wcmVub219ICR7ZW50cnkucGVyc29ubmVsLm5vbX1gIDogJy0nfVxuICAgICAgICAgICAgICAgICAgPC90ZD5cbiAgICAgICAgICAgICAgICAgIHshcmVhZE9ubHkgJiYgKFxuICAgICAgICAgICAgICAgICAgICA8dGQgY2xhc3NOYW1lPVwicHgtNCBweS0zIHRleHQtcmlnaHQgd2hpdGVzcGFjZS1ub3dyYXBcIj5cbiAgICAgICAgICAgICAgICAgICAgICB7Y29uZmlybURlbGV0ZUlkID09PSBlbnRyeS5pZCA/IChcbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1lbmQgZ2FwLTFcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwidGV4dC14cyB0ZXh0LWdyYXktNTAwIG1yLTFcIj5TdXBwcmltZXIgPzwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPEJ1dHRvbiBzaXplPVwic21cIiB2YXJpYW50PVwiZ2hvc3RcIiBvbkNsaWNrPXsoKSA9PiBzZXRDb25maXJtRGVsZXRlSWQobnVsbCl9PkFubnVsZXI8L0J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPEJ1dHRvbiBzaXplPVwic21cIiBvbkNsaWNrPXsoKSA9PiBzdXBwcmltZXJQcmlzZShlbnRyeSl9IGNsYXNzTmFtZT1cInRleHQtcmVkLTYwMCBob3Zlcjp0ZXh0LXJlZC03MDBcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8Q2hlY2sgY2xhc3NOYW1lPVwiaC0zIHctM1wiIC8+IENvbmZpcm1lclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L0J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICkgOiBlbkVkaXRpb24gPyAoXG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktZW5kIGdhcC0xXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxCdXR0b24gc2l6ZT1cInNtXCIgdmFyaWFudD1cImdob3N0XCIgb25DbGljaz17YW5udWxlckVkaXRpb259IHRpdGxlPVwiQW5udWxlclwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxYIGNsYXNzTmFtZT1cImgtMyB3LTNcIiAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L0J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPEJ1dHRvbiBzaXplPVwic21cIiBvbkNsaWNrPXtlbnJlZ2lzdHJlckVkaXRpb259IGRpc2FibGVkPXtzYXZpbmdFZGl0fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGxvYWRpbmc9e3NhdmluZ0VkaXR9IHRpdGxlPVwiRW5yZWdpc3RyZXIgbGEgY29ycmVjdGlvblwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxTYXZlIGNsYXNzTmFtZT1cImgtMyB3LTNcIiAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L0J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICkgOiAoXG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktZW5kIGdhcC0xXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxCdXR0b24gc2l6ZT1cInNtXCIgdmFyaWFudD1cImdob3N0XCIgb25DbGljaz17KCkgPT4gZGVtYXJyZXJFZGl0aW9uKGVudHJ5KX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIkNvcnJpZ2VyIGNldHRlIHByaXNlICh2YWxldXJzIGV0IGhldXJlKVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxQZW5jaWwgY2xhc3NOYW1lPVwiaC0zIHctM1wiIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvQnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8QnV0dG9uIHNpemU9XCJzbVwiIHZhcmlhbnQ9XCJnaG9zdFwiIG9uQ2xpY2s9eygpID0+IHNldENvbmZpcm1EZWxldGVJZChlbnRyeS5pZCl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdGl0bGU9XCJTdXBwcmltZXIgY2V0dGUgcHJpc2VcIiBjbGFzc05hbWU9XCJ0ZXh0LXJlZC02MDAgaG92ZXI6dGV4dC1yZWQtNzAwXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPFRyYXNoMiBjbGFzc05hbWU9XCJoLTMgdy0zXCIgLz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9CdXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICA8L3RkPlxuICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICA8L3RyPlxuICAgICAgICAgICAgICAgICk7XG4gICAgICAgICAgICAgIH0pfVxuICAgICAgICAgICAgPC90Ym9keT5cbiAgICAgICAgICA8L3RhYmxlPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICl9XG4gICAgPC9kaXY+XG4gICk7XG59XG4iXSwiZmlsZSI6IkQ6L3d3dy9Sb3NzaW5pL1NhbGFtYV9mcm9udC9zcmMvY29tcG9uZW50cy90cmFpdGVtZW50L1NpZ25lc1ZpdGF1eEhpc3RvcnkuanN4In0=