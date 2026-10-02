import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/pages/TraitementsPage.jsx");import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=eac3edba"; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
var _s = $RefreshSig$();
import __vite__cjsImport1_react from "/node_modules/.vite/deps/react.js?v=eac3edba"; const useState = __vite__cjsImport1_react["useState"]; const useEffect = __vite__cjsImport1_react["useEffect"]; const useCallback = __vite__cjsImport1_react["useCallback"]; const useRef = __vite__cjsImport1_react["useRef"];
import { useNavigate } from "/node_modules/.vite/deps/react-router-dom.js?v=eac3edba";
import { ConfirmModal, Modal, ModalHeader, ModalBody, ModalFooter } from "/src/components/ui/Modal.jsx";
import { Plus, Edit, Trash2, Search, ChevronLeft, ChevronRight, Eye, FileText, Calendar, Clock, Pill, RefreshCw, ClipboardList } from "/node_modules/.vite/deps/lucide-react.js?v=eac3edba";
import { Button } from "/src/components/ui/Button.jsx";
import { Input } from "/src/components/ui/Input.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "/src/components/ui/Card.jsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "/src/components/ui/Table.jsx";
import { Badge } from "/src/components/ui/Badge.jsx";
import TraitementModal from "/src/components/TraitementModal.jsx?t=1790864929375";
import TraitementDetailModal from "/src/components/TraitementDetailModal.jsx?t=1790864929375";
import apiService from "/src/services/apiService.js?t=1790864929375";
import { toast } from "/node_modules/.vite/deps/sonner.js?v=eac3edba";
import { usePatientTransfer } from "/src/contexts/PatientTransferContext.jsx";
import { ExportButton } from "/src/components/ExportButton.jsx";
import { Spinner } from "/src/components/ui/Spinner.jsx";
export default function TraitementsPage() {
  _s();
  const { transferData, clearTransfer } = usePatientTransfer();
  const navigate = useNavigate();
  const transferHandled = useRef(false);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [statutFilter, setStatutFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [viewingEntry, setViewingEntry] = useState(null);
  const [defaultValues, setDefaultValues] = useState(null);
  const [stats, setStats] = useState({ total: 0, ce_mois: 0, cette_semaine: 0 });
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null });
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [dataRes, statsRes] = await Promise.all(
        [
          apiService.getTraitements({
            search,
            date_debut: dateDebut,
            date_fin: dateFin,
            statut: statutFilter,
            page,
            per_page: 15
          }),
          apiService.getStatistiquesTraitements()
        ]
      );
      if (dataRes && dataRes.success) {
        const list = Array.isArray(dataRes.data) ? dataRes.data : dataRes.data?.data || [];
        setData(list);
        setTotal(dataRes.data?.total !== void 0 ? dataRes.data.total : list.length);
        setTotalPages(dataRes.data?.last_page || 1);
        setError("");
      } else {
        setError(dataRes?.message || "Erreur lors du chargement des données");
      }
      if (statsRes && statsRes.success) {
        setStats(statsRes.data || { total: 0, ce_mois: 0, cette_semaine: 0 });
      }
    } catch (err) {
      console.error("Fetch data error:", err);
      setError(err?.message || "Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  }, [page, search, dateDebut, dateFin, statutFilter]);
  useEffect(() => {
    loadData();
  }, [loadData]);
  useEffect(() => {
    if (!transferHandled.current && (transferData?.statut === "hospitalise" || transferData?.statut === "traitement_continue")) {
      transferHandled.current = true;
      const p = transferData.patient || {};
      const sv = transferData.signes_vitaux || {};
      setDefaultValues({
        patient_id: p.id || transferData.patient_id || "",
        patient: p,
        nom: p.nom || "",
        prenom: p.prenom || "",
        age: p.age || "",
        sexe: p.sexe || p.gender || "",
        adresse: p.adresse || p.address || "",
        profession: p.profession || "",
        telephone: p.telephone || p.phone || "",
        ta: sv.ta || sv.tension || "",
        temperature: sv.temperature || "",
        spo2: sv.spo2 || "",
        fc: sv.fc || "",
        glycemie: sv.glycemie || "",
        statut: transferData.statut
      });
      setEditingEntry(null);
      setIsModalOpen(true);
      clearTransfer();
    }
  }, [transferData]);
  const handleAddEntryClick = () => {
    setIsTypeModalOpen(true);
  };
  const handleSelectType = (type) => {
    setIsTypeModalOpen(false);
    setEditingEntry(null);
    setDefaultValues({ statut: type });
    setIsModalOpen(true);
  };
  const handleAddEntry = () => {
    setEditingEntry(null);
    setDefaultValues(null);
    setIsModalOpen(true);
  };
  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };
  const handleViewDetails = (entry) => {
    setViewingEntry(entry);
  };
  const handleViewPlan = (entry) => {
    navigate(`/traitements/${entry.id}/plan`);
  };
  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    loadData();
  };
  const handleDeleteClick = (id) => {
    setDeleteConfirm({ isOpen: true, id });
  };
  const handleDeleteConfirm = async () => {
    const id = deleteConfirm.id;
    if (!id) return;
    try {
      const res = await apiService.deleteTraitement(id);
      if (res.success) {
        toast.success("Dossier supprimé");
        loadData();
        setDeleteConfirm({ isOpen: false, id: null });
      } else {
        setDeleteConfirm({ isOpen: false, id: null });
        toast.error("Erreur lors de la suppression");
      }
    } catch (err) {
      console.error("Delete error:", err);
      setDeleteConfirm({ isOpen: false, id: null });
      toast.error("Erreur de connexion au serveur");
    }
  };
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR");
  };
  useEffect(() => {
    setPage(1);
  }, [search, dateDebut, dateFin]);
  const resetFilters = () => {
    setSearch("");
    setDateDebut("");
    setDateFin("");
    setStatutFilter("");
  };
  return /* @__PURE__ */ jsxDEV("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900", children: "Registre des Traitements" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 207,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600 mt-1", children: "Gestion des dossiers de traitement" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 208,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 206,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxDEV(ExportButton, { data: data.map((d) => ({ Patient: `${d.nom} ${d.prenom}`, Téléphone: d.telephone || "", Type: d.type_traitement || "", Médicaments: d.medicaments || "", Statut: d.statut || "", Date: d.date_traitement || "" })), fileName: "traitements", title: "Traitements", variant: "outline", size: "sm" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 213,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: loadData, disabled: loading, className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxDEV(RefreshCw, { className: `h-4 w-4 ${loading ? "animate-spin" : ""}` }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 215,
            columnNumber: 13
          }, this),
          "Actualiser"
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 214,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { onClick: handleAddEntryClick, className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxDEV(Plus, { className: "h-4 w-4" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 219,
            columnNumber: 13
          }, this),
          "Nouveau Dossier"
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 218,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 212,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 205,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-6", children: [
      /* @__PURE__ */ jsxDEV(Card, { children: [
        /* @__PURE__ */ jsxDEV(CardHeader, { className: "pb-3 p-3 sm:p-4", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-xs sm:text-sm font-medium text-gray-600", children: "Total traitements" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 229,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 228,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(CardContent, { className: "p-3 sm:p-4", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "text-xl sm:text-2xl font-bold text-gray-900", children: stats.total }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 233,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Pill, { className: "h-6 w-6 sm:h-8 sm:w-8 text-teal-600" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 234,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 232,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 231,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 227,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(Card, { children: [
        /* @__PURE__ */ jsxDEV(CardHeader, { className: "pb-3 p-3 sm:p-4", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-xs sm:text-sm font-medium text-gray-600", children: "Ce mois" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 241,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 240,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(CardContent, { className: "p-3 sm:p-4", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "text-xl sm:text-2xl font-bold text-gray-900", children: stats.ce_mois }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 245,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Calendar, { className: "h-6 w-6 sm:h-8 sm:w-8 text-teal-600" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 246,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 244,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 243,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 239,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(Card, { children: [
        /* @__PURE__ */ jsxDEV(CardHeader, { className: "pb-3 p-3 sm:p-4", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-xs sm:text-sm font-medium text-gray-600", children: "Cette semaine" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 253,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 252,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(CardContent, { className: "p-3 sm:p-4", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "text-xl sm:text-2xl font-bold text-gray-900", children: stats.cette_semaine }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 257,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Clock, { className: "h-6 w-6 sm:h-8 sm:w-8 text-purple-600" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 258,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 256,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 255,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 251,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 226,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Card, { children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4 sm:p-6", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3", children: [
        /* @__PURE__ */ jsxDEV("div", { children: /* @__PURE__ */ jsxDEV(
          Input,
          {
            placeholder: "Rechercher...",
            value: search,
            onChange: (e) => setSearch(e.target.value),
            className: "text-sm"
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 269,
            columnNumber: 15
          },
          this
        ) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 268,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: /* @__PURE__ */ jsxDEV(
          Input,
          {
            type: "date",
            placeholder: "Date début",
            value: dateDebut,
            onChange: (e) => setDateDebut(e.target.value),
            className: "text-sm"
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 277,
            columnNumber: 15
          },
          this
        ) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 276,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: /* @__PURE__ */ jsxDEV(
          Input,
          {
            type: "date",
            placeholder: "Date fin",
            value: dateFin,
            onChange: (e) => setDateFin(e.target.value),
            className: "text-sm"
          },
          void 0,
          false,
          {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 286,
            columnNumber: 15
          },
          this
        ) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 285,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-end", children: /* @__PURE__ */ jsxDEV(
          "select",
          {
            className: "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm",
            value: statutFilter,
            onChange: (e) => setStatutFilter(e.target.value),
            children: [
              /* @__PURE__ */ jsxDEV("option", { value: "", children: "Tous les types" }, void 0, false, {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 300,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDEV("option", { value: "traitement_continue", children: "Traitement continu" }, void 0, false, {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 301,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDEV("option", { value: "hospitalise", children: "Hospitalisation" }, void 0, false, {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 302,
                columnNumber: 17
              }, this)
            ]
          },
          void 0,
          true,
          {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 295,
            columnNumber: 15
          },
          this
        ) }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 294,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 267,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex justify-end mt-4", children: /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: resetFilters, size: "sm", className: "w-full sm:w-auto", children: "Réinitialiser" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 307,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 306,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 266,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 265,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Card, { children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4 sm:p-6", children: loading ? /* @__PURE__ */ jsxDEV("div", { className: "text-center py-8", children: [
      /* @__PURE__ */ jsxDEV(Spinner, { size: 32, className: "mx-auto" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 319,
        columnNumber: 15
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600 mt-2", children: "Chargement..." }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 320,
        columnNumber: 15
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 318,
      columnNumber: 11
    }, this) : error ? /* @__PURE__ */ jsxDEV("div", { className: "text-center py-8", children: /* @__PURE__ */ jsxDEV("p", { className: "text-red-600", children: error }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 324,
      columnNumber: 15
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 323,
      columnNumber: 11
    }, this) : data.length === 0 ? /* @__PURE__ */ jsxDEV("div", { className: "text-center py-12 text-gray-400", children: [
      /* @__PURE__ */ jsxDEV(FileText, { className: "h-12 w-12 mx-auto mb-3 opacity-30" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 328,
        columnNumber: 15
      }, this),
      /* @__PURE__ */ jsxDEV("p", { children: "Aucun dossier de traitement trouvé" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 329,
        columnNumber: 15
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 327,
      columnNumber: 11
    }, this) : /* @__PURE__ */ jsxDEV("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxDEV(Table, { children: [
      /* @__PURE__ */ jsxDEV(TableHeader, { children: /* @__PURE__ */ jsxDEV(TableRow, { children: [
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden sm:table-cell", children: "#" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 336,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { children: "Nom" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 337,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden sm:table-cell", children: "Prénom" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 338,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { children: "Type" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 339,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden md:table-cell", children: "Âge" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 340,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden lg:table-cell", children: "Téléphone" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 341,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden xl:table-cell", children: "TA" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 342,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden xl:table-cell", children: "T°" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 343,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden xl:table-cell", children: "SpO2" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 344,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden xl:table-cell", children: "FC" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 345,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden xl:table-cell", children: "Glyc." }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 346,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden lg:table-cell", children: "Nb Méd." }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 347,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "hidden sm:table-cell", children: "Date" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 348,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(TableHead, { className: "text-right", children: "Actions" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 349,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 335,
        columnNumber: 19
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 334,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV(TableBody, { children: data.map(
        (entry, index) => /* @__PURE__ */ jsxDEV(TableRow, { children: [
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden sm:table-cell", children: (page - 1) * 15 + index + 1 }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 355,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "font-medium", children: /* @__PURE__ */ jsxDEV("div", { className: "flex flex-col sm:flex-row sm:items-center gap-1", children: [
            /* @__PURE__ */ jsxDEV("span", { children: entry.nom }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
              lineNumber: 358,
              columnNumber: 27
            }, this),
            /* @__PURE__ */ jsxDEV("span", { className: "sm:hidden text-xs text-gray-500", children: entry.prenom }, void 0, false, {
              fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
              lineNumber: 359,
              columnNumber: 27
            }, this)
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 357,
            columnNumber: 25
          }, this) }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 356,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden sm:table-cell", children: entry.prenom }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 362,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { children: entry.statut === "hospitalise" ? /* @__PURE__ */ jsxDEV(Badge, { className: "bg-blue-100 text-blue-700 border-blue-200 text-xs", children: "🏥 Hospitalisé" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 365,
            columnNumber: 21
          }, this) : entry.statut === "observation" ? /* @__PURE__ */ jsxDEV(Badge, { className: "bg-orange-100 text-orange-700 border-orange-200 text-xs", children: "👁 Observation" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 367,
            columnNumber: 21
          }, this) : entry.statut === "echographie" ? /* @__PURE__ */ jsxDEV(Badge, { className: "bg-purple-100 text-purple-700 border-purple-200 text-xs", children: "🔬 Échographie" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 369,
            columnNumber: 21
          }, this) : /* @__PURE__ */ jsxDEV(Badge, { className: "bg-teal-100 text-teal-700 border-teal-200 text-xs", children: "💊 Continu" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 371,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 363,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden md:table-cell", children: entry.age || "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 374,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden lg:table-cell", children: entry.telephone || "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 375,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden xl:table-cell", children: entry.ta || "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 376,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden xl:table-cell", children: entry.temperature || "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 377,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden xl:table-cell", children: entry.spo2 || "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 378,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden xl:table-cell", children: entry.fc || "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 379,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden xl:table-cell", children: entry.glycemie || "-" }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 380,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden lg:table-cell", children: /* @__PURE__ */ jsxDEV(Badge, { variant: "outline", children: entry.traitements?.length || 0 }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 382,
            columnNumber: 25
          }, this) }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 381,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "hidden sm:table-cell", children: formatDate(entry.created_at) }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 386,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(TableCell, { className: "text-right", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-end gap-1 flex-wrap", children: [
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                variant: "outline",
                size: "sm",
                onClick: () => handleViewDetails(entry),
                className: "flex items-center gap-1",
                children: /* @__PURE__ */ jsxDEV(Eye, { className: "h-3 w-3" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                  lineNumber: 395,
                  columnNumber: 29
                }, this)
              },
              void 0,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 389,
                columnNumber: 27
              },
              this
            ),
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                variant: "outline",
                size: "sm",
                onClick: () => handleViewPlan(entry),
                title: "Ouvrir le plan de traitement et le suivi des constantes",
                className: "flex items-center gap-1 text-teal-700 hover:bg-teal-50",
                children: [
                  /* @__PURE__ */ jsxDEV(ClipboardList, { className: "h-3 w-3" }, void 0, false, {
                    fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                    lineNumber: 404,
                    columnNumber: 29
                  }, this),
                  /* @__PURE__ */ jsxDEV("span", { className: "hidden xl:inline", children: "Plan de traitement" }, void 0, false, {
                    fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                    lineNumber: 405,
                    columnNumber: 29
                  }, this)
                ]
              },
              void 0,
              true,
              {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 397,
                columnNumber: 27
              },
              this
            ),
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                variant: "outline",
                size: "sm",
                onClick: () => handleEditEntry(entry),
                className: "flex items-center gap-1",
                children: /* @__PURE__ */ jsxDEV(Edit, { className: "h-3 w-3" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                  lineNumber: 413,
                  columnNumber: 29
                }, this)
              },
              void 0,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 407,
                columnNumber: 27
              },
              this
            ),
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                variant: "outline",
                size: "sm",
                onClick: () => handleDeleteClick(entry.id),
                className: "flex items-center gap-1 text-red-600 hover:text-red-700",
                children: /* @__PURE__ */ jsxDEV(Trash2, { className: "h-3 w-3" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                  lineNumber: 421,
                  columnNumber: 29
                }, this)
              },
              void 0,
              false,
              {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 415,
                columnNumber: 27
              },
              this
            )
          ] }, void 0, true, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 388,
            columnNumber: 25
          }, this) }, void 0, false, {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 387,
            columnNumber: 23
          }, this)
        ] }, entry.id, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 354,
          columnNumber: 17
        }, this)
      ) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 352,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 333,
      columnNumber: 15
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 332,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 316,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 315,
      columnNumber: 7
    }, this),
    totalPages > 1 && /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600", children: [
        "Affichage de ",
        (page - 1) * 15 + 1,
        " à ",
        Math.min(page * 15, total),
        " sur ",
        total,
        " dossiers"
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 437,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV(
          Button,
          {
            variant: "outline",
            size: "sm",
            onClick: () => setPage(page - 1),
            disabled: page === 1,
            children: [
              /* @__PURE__ */ jsxDEV(ChevronLeft, { className: "h-4 w-4" }, void 0, false, {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 447,
                columnNumber: 15
              }, this),
              "Précédent"
            ]
          },
          void 0,
          true,
          {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 441,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("span", { className: "text-sm text-gray-600", children: [
          "Page ",
          page,
          " sur ",
          totalPages
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 450,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          Button,
          {
            variant: "outline",
            size: "sm",
            onClick: () => setPage(page + 1),
            disabled: page === totalPages,
            children: [
              "Suivant",
              /* @__PURE__ */ jsxDEV(ChevronRight, { className: "h-4 w-4" }, void 0, false, {
                fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                lineNumber: 460,
                columnNumber: 15
              }, this)
            ]
          },
          void 0,
          true,
          {
            fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
            lineNumber: 453,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 440,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 436,
      columnNumber: 7
    }, this),
    isModalOpen && /* @__PURE__ */ jsxDEV(
      TraitementModal,
      {
        isOpen: isModalOpen,
        editingEntry,
        defaultValues,
        statut: editingEntry?.statut || defaultValues?.statut,
        onClose: () => {
          setIsModalOpen(false);
          setEditingEntry(null);
          setDefaultValues(null);
        },
        onSuccess: async (updatedEntry) => {
          setIsModalOpen(false);
          setEditingEntry(null);
          setDefaultValues(null);
          if (updatedEntry) {
            setData((current) => current.map((item) => item.id === updatedEntry.id ? updatedEntry : item));
            setViewingEntry((current) => current?.id === updatedEntry.id ? updatedEntry : current);
          }
          await loadData();
        }
      },
      void 0,
      false,
      {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 467,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV(
      TraitementDetailModal,
      {
        isOpen: !!viewingEntry,
        onClose: () => setViewingEntry(null),
        entry: viewingEntry
      },
      void 0,
      false,
      {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 487,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV(
      ConfirmModal,
      {
        isOpen: deleteConfirm.isOpen,
        onClose: () => setDeleteConfirm({ isOpen: false, id: null }),
        onConfirm: handleDeleteConfirm,
        title: "Supprimer le dossier",
        message: "Êtes-vous sûr de vouloir supprimer ce dossier de traitement ? Cette action est irréversible.",
        confirmText: "Supprimer",
        cancelText: "Annuler"
      },
      void 0,
      false,
      {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 494,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV(Modal, { isOpen: isTypeModalOpen, onClose: () => setIsTypeModalOpen(false), size: "sm", children: [
      /* @__PURE__ */ jsxDEV(ModalHeader, { children: /* @__PURE__ */ jsxDEV("h2", { className: "text-lg font-semibold text-gray-900", children: "Nouveau Dossier" }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 507,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 506,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(ModalBody, { children: [
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500 mb-4", children: "Sélectionnez le type de traitement :" }, void 0, false, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 510,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 gap-4", children: [
          /* @__PURE__ */ jsxDEV(
            Button,
            {
              variant: "outline",
              className: "h-auto py-4 flex flex-col items-center justify-center gap-2 border-2 hover:border-teal-500 hover:bg-teal-50",
              onClick: () => handleSelectType("traitement_continue"),
              children: [
                /* @__PURE__ */ jsxDEV(Pill, { className: "h-6 w-6 text-teal-600" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                  lineNumber: 517,
                  columnNumber: 15
                }, this),
                /* @__PURE__ */ jsxDEV("span", { className: "font-medium text-gray-900", children: "Traitement Continu" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                  lineNumber: 518,
                  columnNumber: 15
                }, this)
              ]
            },
            void 0,
            true,
            {
              fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
              lineNumber: 512,
              columnNumber: 13
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(
            Button,
            {
              variant: "outline",
              className: "h-auto py-4 flex flex-col items-center justify-center gap-2 border-2 hover:border-blue-500 hover:bg-blue-50",
              onClick: () => handleSelectType("hospitalise"),
              children: [
                /* @__PURE__ */ jsxDEV(FileText, { className: "h-6 w-6 text-blue-600" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                  lineNumber: 525,
                  columnNumber: 15
                }, this),
                /* @__PURE__ */ jsxDEV("span", { className: "font-medium text-gray-900", children: "Hospitalisation" }, void 0, false, {
                  fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
                  lineNumber: 526,
                  columnNumber: 15
                }, this)
              ]
            },
            void 0,
            true,
            {
              fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
              lineNumber: 520,
              columnNumber: 13
            },
            this
          )
        ] }, void 0, true, {
          fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
          lineNumber: 511,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
        lineNumber: 509,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
      lineNumber: 505,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx",
    lineNumber: 203,
    columnNumber: 5
  }, this);
}
_s(TraitementsPage, "uv1cBNfzWn0EhnuavSXAOx7vMhc=", false, function() {
  return [usePatientTransfer, useNavigate];
});
_c = TraitementsPage;
var _c;
$RefreshReg$(_c, "TraitementsPage");
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }
  RefreshRuntime.__hmr_import(import.meta.url).then((currentExports) => {
    RefreshRuntime.registerExportsForReactRefresh("D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}
function $RefreshReg$(type, id) {
  return RefreshRuntime.register(type, "D:/www/Rossini/Salama_front/src/pages/TraitementsPage.jsx " + id);
}
function $RefreshSig$() {
  return RefreshRuntime.createSignatureFunctionForTransform();
}

//# sourceMappingURL=data:application/json;base64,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YWxsYmFjayIsInVzZVJlZiIsInVzZU5hdmlnYXRlIiwiQ29uZmlybU1vZGFsIiwiTW9kYWwiLCJNb2RhbEhlYWRlciIsIk1vZGFsQm9keSIsIk1vZGFsRm9vdGVyIiwiUGx1cyIsIkVkaXQiLCJUcmFzaDIiLCJTZWFyY2giLCJDaGV2cm9uTGVmdCIsIkNoZXZyb25SaWdodCIsIkV5ZSIsIkZpbGVUZXh0IiwiQ2FsZW5kYXIiLCJDbG9jayIsIlBpbGwiLCJSZWZyZXNoQ3ciLCJDbGlwYm9hcmRMaXN0IiwiQnV0dG9uIiwiSW5wdXQiLCJDYXJkIiwiQ2FyZENvbnRlbnQiLCJDYXJkSGVhZGVyIiwiQ2FyZFRpdGxlIiwiVGFibGUiLCJUYWJsZUJvZHkiLCJUYWJsZUNlbGwiLCJUYWJsZUhlYWQiLCJUYWJsZUhlYWRlciIsIlRhYmxlUm93IiwiQmFkZ2UiLCJUcmFpdGVtZW50TW9kYWwiLCJUcmFpdGVtZW50RGV0YWlsTW9kYWwiLCJhcGlTZXJ2aWNlIiwidG9hc3QiLCJ1c2VQYXRpZW50VHJhbnNmZXIiLCJFeHBvcnRCdXR0b24iLCJTcGlubmVyIiwiVHJhaXRlbWVudHNQYWdlIiwiX3MiLCJ0cmFuc2ZlckRhdGEiLCJjbGVhclRyYW5zZmVyIiwibmF2aWdhdGUiLCJ0cmFuc2ZlckhhbmRsZWQiLCJkYXRhIiwic2V0RGF0YSIsImxvYWRpbmciLCJzZXRMb2FkaW5nIiwiZXJyb3IiLCJzZXRFcnJvciIsInNlYXJjaCIsInNldFNlYXJjaCIsImRhdGVEZWJ1dCIsInNldERhdGVEZWJ1dCIsImRhdGVGaW4iLCJzZXREYXRlRmluIiwic3RhdHV0RmlsdGVyIiwic2V0U3RhdHV0RmlsdGVyIiwicGFnZSIsInNldFBhZ2UiLCJ0b3RhbFBhZ2VzIiwic2V0VG90YWxQYWdlcyIsInRvdGFsIiwic2V0VG90YWwiLCJpc01vZGFsT3BlbiIsInNldElzTW9kYWxPcGVuIiwiZWRpdGluZ0VudHJ5Iiwic2V0RWRpdGluZ0VudHJ5Iiwidmlld2luZ0VudHJ5Iiwic2V0Vmlld2luZ0VudHJ5IiwiZGVmYXVsdFZhbHVlcyIsInNldERlZmF1bHRWYWx1ZXMiLCJzdGF0cyIsInNldFN0YXRzIiwiY2VfbW9pcyIsImNldHRlX3NlbWFpbmUiLCJkZWxldGVDb25maXJtIiwic2V0RGVsZXRlQ29uZmlybSIsImlzT3BlbiIsImlkIiwiaXNUeXBlTW9kYWxPcGVuIiwic2V0SXNUeXBlTW9kYWxPcGVuIiwibG9hZERhdGEiLCJkYXRhUmVzIiwic3RhdHNSZXMiLCJQcm9taXNlIiwiYWxsIiwiZ2V0VHJhaXRlbWVudHMiLCJkYXRlX2RlYnV0IiwiZGF0ZV9maW4iLCJzdGF0dXQiLCJwZXJfcGFnZSIsImdldFN0YXRpc3RpcXVlc1RyYWl0ZW1lbnRzIiwic3VjY2VzcyIsImxpc3QiLCJBcnJheSIsImlzQXJyYXkiLCJ1bmRlZmluZWQiLCJsZW5ndGgiLCJsYXN0X3BhZ2UiLCJtZXNzYWdlIiwiZXJyIiwiY29uc29sZSIsImN1cnJlbnQiLCJwIiwicGF0aWVudCIsInN2Iiwic2lnbmVzX3ZpdGF1eCIsInBhdGllbnRfaWQiLCJub20iLCJwcmVub20iLCJhZ2UiLCJzZXhlIiwiZ2VuZGVyIiwiYWRyZXNzZSIsImFkZHJlc3MiLCJwcm9mZXNzaW9uIiwidGVsZXBob25lIiwicGhvbmUiLCJ0YSIsInRlbnNpb24iLCJ0ZW1wZXJhdHVyZSIsInNwbzIiLCJmYyIsImdseWNlbWllIiwiaGFuZGxlQWRkRW50cnlDbGljayIsImhhbmRsZVNlbGVjdFR5cGUiLCJ0eXBlIiwiaGFuZGxlQWRkRW50cnkiLCJoYW5kbGVFZGl0RW50cnkiLCJlbnRyeSIsImhhbmRsZVZpZXdEZXRhaWxzIiwiaGFuZGxlVmlld1BsYW4iLCJoYW5kbGVNb2RhbFN1Y2Nlc3MiLCJoYW5kbGVEZWxldGVDbGljayIsImhhbmRsZURlbGV0ZUNvbmZpcm0iLCJyZXMiLCJkZWxldGVUcmFpdGVtZW50IiwiZm9ybWF0RGF0ZSIsImRhdGVTdHIiLCJkYXRlIiwiRGF0ZSIsInRvTG9jYWxlRGF0ZVN0cmluZyIsInJlc2V0RmlsdGVycyIsIm1hcCIsImQiLCJQYXRpZW50IiwiVMOpbMOpcGhvbmUiLCJUeXBlIiwidHlwZV90cmFpdGVtZW50IiwiTcOpZGljYW1lbnRzIiwibWVkaWNhbWVudHMiLCJTdGF0dXQiLCJkYXRlX3RyYWl0ZW1lbnQiLCJlIiwidGFyZ2V0IiwidmFsdWUiLCJpbmRleCIsInRyYWl0ZW1lbnRzIiwiY3JlYXRlZF9hdCIsIk1hdGgiLCJtaW4iLCJ1cGRhdGVkRW50cnkiLCJpdGVtIiwiX2MiXSwiaWdub3JlTGlzdCI6W10sInNvdXJjZXMiOlsiVHJhaXRlbWVudHNQYWdlLmpzeCJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB1c2VTdGF0ZSwgdXNlRWZmZWN0LCB1c2VDYWxsYmFjaywgdXNlUmVmIH0gZnJvbSAncmVhY3QnO1xyXG5pbXBvcnQgeyB1c2VOYXZpZ2F0ZSB9IGZyb20gJ3JlYWN0LXJvdXRlci1kb20nO1xyXG5pbXBvcnQgeyBDb25maXJtTW9kYWwsIE1vZGFsLCBNb2RhbEhlYWRlciwgTW9kYWxCb2R5LCBNb2RhbEZvb3RlciB9IGZyb20gJy4uL2NvbXBvbmVudHMvdWkvTW9kYWwuanN4JztcclxuaW1wb3J0IHsgUGx1cywgRWRpdCwgVHJhc2gyLCBTZWFyY2gsIENoZXZyb25MZWZ0LCBDaGV2cm9uUmlnaHQsIEV5ZSwgRmlsZVRleHQsIENhbGVuZGFyLCBDbG9jaywgUGlsbCwgUmVmcmVzaEN3LCBDbGlwYm9hcmRMaXN0IH0gZnJvbSAnbHVjaWRlLXJlYWN0JztcclxuaW1wb3J0IHsgQnV0dG9uIH0gZnJvbSAnLi4vY29tcG9uZW50cy91aS9CdXR0b24uanN4JztcclxuaW1wb3J0IHsgSW5wdXQgfSBmcm9tICcuLi9jb21wb25lbnRzL3VpL0lucHV0LmpzeCc7XHJcbmltcG9ydCB7IENhcmQsIENhcmRDb250ZW50LCBDYXJkSGVhZGVyLCBDYXJkVGl0bGUgfSBmcm9tICcuLi9jb21wb25lbnRzL3VpL0NhcmQuanN4JztcclxuaW1wb3J0IHsgVGFibGUsIFRhYmxlQm9keSwgVGFibGVDZWxsLCBUYWJsZUhlYWQsIFRhYmxlSGVhZGVyLCBUYWJsZVJvdyB9IGZyb20gJy4uL2NvbXBvbmVudHMvdWkvVGFibGUuanN4JztcclxuaW1wb3J0IHsgQmFkZ2UgfSBmcm9tICcuLi9jb21wb25lbnRzL3VpL0JhZGdlLmpzeCc7XHJcbmltcG9ydCBUcmFpdGVtZW50TW9kYWwgZnJvbSAnLi4vY29tcG9uZW50cy9UcmFpdGVtZW50TW9kYWwuanN4JztcclxuaW1wb3J0IFRyYWl0ZW1lbnREZXRhaWxNb2RhbCBmcm9tICcuLi9jb21wb25lbnRzL1RyYWl0ZW1lbnREZXRhaWxNb2RhbC5qc3gnO1xyXG5pbXBvcnQgYXBpU2VydmljZSBmcm9tICcuLi9zZXJ2aWNlcy9hcGlTZXJ2aWNlLmpzJztcclxuaW1wb3J0IHsgdG9hc3QgfSBmcm9tICdzb25uZXInO1xyXG5pbXBvcnQgeyB1c2VQYXRpZW50VHJhbnNmZXIgfSBmcm9tICcuLi9jb250ZXh0cy9QYXRpZW50VHJhbnNmZXJDb250ZXh0LmpzeCc7XHJcbmltcG9ydCB7IEV4cG9ydEJ1dHRvbiB9IGZyb20gJy4uL2NvbXBvbmVudHMvRXhwb3J0QnV0dG9uLmpzeCc7XHJcbmltcG9ydCB7IFNwaW5uZXIgfSBmcm9tICcuLi9jb21wb25lbnRzL3VpL1NwaW5uZXIuanN4JztcblxyXG5leHBvcnQgZGVmYXVsdCBmdW5jdGlvbiBUcmFpdGVtZW50c1BhZ2UoKSB7XHJcbiAgY29uc3QgeyB0cmFuc2ZlckRhdGEsIGNsZWFyVHJhbnNmZXIgfSA9IHVzZVBhdGllbnRUcmFuc2ZlcigpO1xyXG4gIGNvbnN0IG5hdmlnYXRlID0gdXNlTmF2aWdhdGUoKTtcclxuICBjb25zdCB0cmFuc2ZlckhhbmRsZWQgPSB1c2VSZWYoZmFsc2UpO1xyXG4gIC8vIMOJdGF0c1xyXG4gIGNvbnN0IFtkYXRhLCBzZXREYXRhXSA9IHVzZVN0YXRlKFtdKTtcclxuICBjb25zdCBbbG9hZGluZywgc2V0TG9hZGluZ10gPSB1c2VTdGF0ZShmYWxzZSk7XHJcbiAgY29uc3QgW2Vycm9yLCBzZXRFcnJvcl0gPSB1c2VTdGF0ZSgnJyk7XHJcbiAgY29uc3QgW3NlYXJjaCwgc2V0U2VhcmNoXSA9IHVzZVN0YXRlKCcnKTtcclxuICBjb25zdCBbZGF0ZURlYnV0LCBzZXREYXRlRGVidXRdID0gdXNlU3RhdGUoJycpO1xyXG4gIGNvbnN0IFtkYXRlRmluLCBzZXREYXRlRmluXSA9IHVzZVN0YXRlKCcnKTtcclxuICBjb25zdCBbc3RhdHV0RmlsdGVyLCBzZXRTdGF0dXRGaWx0ZXJdID0gdXNlU3RhdGUoJycpO1xyXG4gIGNvbnN0IFtwYWdlLCBzZXRQYWdlXSA9IHVzZVN0YXRlKDEpO1xyXG4gIGNvbnN0IFt0b3RhbFBhZ2VzLCBzZXRUb3RhbFBhZ2VzXSA9IHVzZVN0YXRlKDEpO1xyXG4gIGNvbnN0IFt0b3RhbCwgc2V0VG90YWxdID0gdXNlU3RhdGUoMCk7XHJcbiAgY29uc3QgW2lzTW9kYWxPcGVuLCBzZXRJc01vZGFsT3Blbl0gPSB1c2VTdGF0ZShmYWxzZSk7XHJcbiAgY29uc3QgW2VkaXRpbmdFbnRyeSwgc2V0RWRpdGluZ0VudHJ5XSA9IHVzZVN0YXRlKG51bGwpO1xyXG4gIGNvbnN0IFt2aWV3aW5nRW50cnksIHNldFZpZXdpbmdFbnRyeV0gPSB1c2VTdGF0ZShudWxsKTtcclxuICBjb25zdCBbZGVmYXVsdFZhbHVlcywgc2V0RGVmYXVsdFZhbHVlc10gPSB1c2VTdGF0ZShudWxsKTtcclxuICBjb25zdCBbc3RhdHMsIHNldFN0YXRzXSA9IHVzZVN0YXRlKHsgdG90YWw6IDAsIGNlX21vaXM6IDAsIGNldHRlX3NlbWFpbmU6IDAgfSk7XHJcbiAgY29uc3QgW2RlbGV0ZUNvbmZpcm0sIHNldERlbGV0ZUNvbmZpcm1dID0gdXNlU3RhdGUoeyBpc09wZW46IGZhbHNlLCBpZDogbnVsbCB9KTtcclxuICBjb25zdCBbaXNUeXBlTW9kYWxPcGVuLCBzZXRJc1R5cGVNb2RhbE9wZW5dID0gdXNlU3RhdGUoZmFsc2UpO1xyXG5cclxuICAvLyBDaGFyZ2VyIGxlcyBkb25uw6llc1xyXG4gIGNvbnN0IGxvYWREYXRhID0gdXNlQ2FsbGJhY2soYXN5bmMgKCkgPT4ge1xyXG4gICAgc2V0TG9hZGluZyh0cnVlKTtcclxuICAgIHNldEVycm9yKCcnKTtcclxuICAgIHRyeSB7XHJcbiAgICAgIGNvbnN0IFtkYXRhUmVzLCBzdGF0c1Jlc10gPSBhd2FpdCBQcm9taXNlLmFsbChbXHJcbiAgICAgICAgYXBpU2VydmljZS5nZXRUcmFpdGVtZW50cyh7IFxyXG4gICAgICAgICAgc2VhcmNoLCBcclxuICAgICAgICAgIGRhdGVfZGVidXQ6IGRhdGVEZWJ1dCwgXHJcbiAgICAgICAgICBkYXRlX2ZpbjogZGF0ZUZpbiwgXHJcbiAgICAgICAgICBzdGF0dXQ6IHN0YXR1dEZpbHRlcixcclxuICAgICAgICAgIHBhZ2UsIFxyXG4gICAgICAgICAgcGVyX3BhZ2U6IDE1IFxyXG4gICAgICAgIH0pLFxyXG4gICAgICAgIGFwaVNlcnZpY2UuZ2V0U3RhdGlzdGlxdWVzVHJhaXRlbWVudHMoKVxyXG4gICAgICBdKTtcclxuICAgICAgXHJcbiAgICAgIGlmIChkYXRhUmVzICYmIGRhdGFSZXMuc3VjY2Vzcykge1xyXG4gICAgICAgIGNvbnN0IGxpc3QgPSBBcnJheS5pc0FycmF5KGRhdGFSZXMuZGF0YSlcclxuICAgICAgICAgID8gZGF0YVJlcy5kYXRhXHJcbiAgICAgICAgICA6IChkYXRhUmVzLmRhdGE/LmRhdGEgfHwgW10pO1xyXG4gICAgICAgIHNldERhdGEobGlzdCk7XHJcbiAgICAgICAgc2V0VG90YWwoZGF0YVJlcy5kYXRhPy50b3RhbCAhPT0gdW5kZWZpbmVkID8gZGF0YVJlcy5kYXRhLnRvdGFsIDogbGlzdC5sZW5ndGgpO1xyXG4gICAgICAgIHNldFRvdGFsUGFnZXMoZGF0YVJlcy5kYXRhPy5sYXN0X3BhZ2UgfHwgMSk7XHJcbiAgICAgICAgc2V0RXJyb3IoJycpO1xyXG4gICAgICB9IGVsc2Uge1xyXG4gICAgICAgIHNldEVycm9yKGRhdGFSZXM/Lm1lc3NhZ2UgfHwgJ0VycmV1ciBsb3JzIGR1IGNoYXJnZW1lbnQgZGVzIGRvbm7DqWVzJyk7XHJcbiAgICAgIH1cclxuICAgICAgXHJcbiAgICAgIGlmIChzdGF0c1JlcyAmJiBzdGF0c1Jlcy5zdWNjZXNzKSB7XHJcbiAgICAgICAgc2V0U3RhdHMoc3RhdHNSZXMuZGF0YSB8fCB7IHRvdGFsOiAwLCBjZV9tb2lzOiAwLCBjZXR0ZV9zZW1haW5lOiAwIH0pO1xyXG4gICAgICB9XHJcbiAgICB9IGNhdGNoIChlcnIpIHtcclxuICAgICAgY29uc29sZS5lcnJvcignRmV0Y2ggZGF0YSBlcnJvcjonLCBlcnIpO1xyXG4gICAgICBzZXRFcnJvcihlcnI/Lm1lc3NhZ2UgfHwgJ0VycmV1ciBkZSBjb25uZXhpb24gYXUgc2VydmV1cicpO1xyXG4gICAgfSBmaW5hbGx5IHtcclxuICAgICAgc2V0TG9hZGluZyhmYWxzZSk7XHJcbiAgICB9XHJcbiAgfSwgW3BhZ2UsIHNlYXJjaCwgZGF0ZURlYnV0LCBkYXRlRmluLCBzdGF0dXRGaWx0ZXJdKTtcclxuXHJcbiAgLy8gRWZmZXRzXHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIGxvYWREYXRhKCk7XHJcbiAgfSwgW2xvYWREYXRhXSk7XHJcblxyXG4gIC8vIETDqXRlY3RlciBsZXMgZG9ubsOpZXMgZGUgdHJhbnNmZXJ0IGF1IG1vbnRhZ2VcclxuICB1c2VFZmZlY3QoKCkgPT4ge1xyXG4gICAgaWYgKFxyXG4gICAgICAhdHJhbnNmZXJIYW5kbGVkLmN1cnJlbnQgJiZcclxuICAgICAgKHRyYW5zZmVyRGF0YT8uc3RhdHV0ID09PSAnaG9zcGl0YWxpc2UnIHx8IHRyYW5zZmVyRGF0YT8uc3RhdHV0ID09PSAndHJhaXRlbWVudF9jb250aW51ZScpXHJcbiAgICApIHtcclxuICAgICAgdHJhbnNmZXJIYW5kbGVkLmN1cnJlbnQgPSB0cnVlO1xyXG4gICAgICBjb25zdCBwID0gdHJhbnNmZXJEYXRhLnBhdGllbnQgfHwge307XHJcbiAgICAgIGNvbnN0IHN2ID0gdHJhbnNmZXJEYXRhLnNpZ25lc192aXRhdXggfHwge307XHJcbiAgICAgIHNldERlZmF1bHRWYWx1ZXMoe1xyXG4gICAgICAgIHBhdGllbnRfaWQ6ICBwLmlkICAgICAgICAgICAgICB8fCB0cmFuc2ZlckRhdGEucGF0aWVudF9pZCB8fCAnJyxcclxuICAgICAgICBwYXRpZW50OiAgICAgcCxcclxuICAgICAgICBub206ICAgICAgICAgcC5ub20gICAgICAgICB8fCAnJyxcclxuICAgICAgICBwcmVub206ICAgICAgcC5wcmVub20gICAgICB8fCAnJyxcclxuICAgICAgICBhZ2U6ICAgICAgICAgcC5hZ2UgICAgICAgICB8fCAnJyxcclxuICAgICAgICBzZXhlOiAgICAgICAgcC5zZXhlICAgICAgICB8fCBwLmdlbmRlciB8fCAnJyxcclxuICAgICAgICBhZHJlc3NlOiAgICAgcC5hZHJlc3NlICAgICB8fCBwLmFkZHJlc3MgfHwgJycsXHJcbiAgICAgICAgcHJvZmVzc2lvbjogIHAucHJvZmVzc2lvbiAgfHwgJycsXHJcbiAgICAgICAgdGVsZXBob25lOiAgIHAudGVsZXBob25lICAgfHwgcC5waG9uZSB8fCAnJyxcclxuICAgICAgICB0YTogICAgICAgICAgc3YudGEgICAgICAgICB8fCBzdi50ZW5zaW9uIHx8ICcnLFxyXG4gICAgICAgIHRlbXBlcmF0dXJlOiBzdi50ZW1wZXJhdHVyZSB8fCAnJyxcclxuICAgICAgICBzcG8yOiAgICAgICAgc3Yuc3BvMiAgICAgICAgfHwgJycsXHJcbiAgICAgICAgZmM6ICAgICAgICAgIHN2LmZjICAgICAgICAgIHx8ICcnLFxyXG4gICAgICAgIGdseWNlbWllOiAgICBzdi5nbHljZW1pZSAgICB8fCAnJyxcclxuICAgICAgICBzdGF0dXQ6ICAgICAgdHJhbnNmZXJEYXRhLnN0YXR1dCxcclxuICAgICAgfSk7XHJcbiAgICAgIHNldEVkaXRpbmdFbnRyeShudWxsKTtcclxuICAgICAgc2V0SXNNb2RhbE9wZW4odHJ1ZSk7XHJcbiAgICAgIGNsZWFyVHJhbnNmZXIoKTtcclxuICAgIH1cclxuICB9LCBbdHJhbnNmZXJEYXRhXSk7XHJcblxyXG4gIC8vIEdlc3Rpb24gZHUgbW9kYWxcclxuICBjb25zdCBoYW5kbGVBZGRFbnRyeUNsaWNrID0gKCkgPT4ge1xyXG4gICAgc2V0SXNUeXBlTW9kYWxPcGVuKHRydWUpO1xyXG4gIH07XHJcblxyXG4gIGNvbnN0IGhhbmRsZVNlbGVjdFR5cGUgPSAodHlwZSkgPT4ge1xyXG4gICAgc2V0SXNUeXBlTW9kYWxPcGVuKGZhbHNlKTtcclxuICAgIHNldEVkaXRpbmdFbnRyeShudWxsKTtcclxuICAgIHNldERlZmF1bHRWYWx1ZXMoeyBzdGF0dXQ6IHR5cGUgfSk7XHJcbiAgICBzZXRJc01vZGFsT3Blbih0cnVlKTtcclxuICB9O1xyXG5cclxuICBjb25zdCBoYW5kbGVBZGRFbnRyeSA9ICgpID0+IHtcclxuICAgIHNldEVkaXRpbmdFbnRyeShudWxsKTtcclxuICAgIHNldERlZmF1bHRWYWx1ZXMobnVsbCk7XHJcbiAgICBzZXRJc01vZGFsT3Blbih0cnVlKTtcclxuICB9O1xyXG5cclxuICBjb25zdCBoYW5kbGVFZGl0RW50cnkgPSAoZW50cnkpID0+IHtcclxuICAgIHNldEVkaXRpbmdFbnRyeShlbnRyeSk7XHJcbiAgICBzZXRJc01vZGFsT3Blbih0cnVlKTtcclxuICB9O1xyXG5cclxuICBjb25zdCBoYW5kbGVWaWV3RGV0YWlscyA9IChlbnRyeSkgPT4ge1xyXG4gICAgc2V0Vmlld2luZ0VudHJ5KGVudHJ5KTtcclxuICB9O1xyXG5cclxuICAvLyBMZSBwbGFuIGRlIHRyYWl0ZW1lbnQgYSBzYSBwcm9wcmUgcGFnZSA6IMOpZGl0aW9uIGR1IHBsYW4gZXQgc3VpdmkgZGVzXHJcbiAgLy8gY29uc3RhbnRlcyBzJ3kgZm9udCBzYW5zIHF1aXR0ZXIgbGUgbW9kdWxlLlxyXG4gIGNvbnN0IGhhbmRsZVZpZXdQbGFuID0gKGVudHJ5KSA9PiB7XHJcbiAgICBuYXZpZ2F0ZShgL3RyYWl0ZW1lbnRzLyR7ZW50cnkuaWR9L3BsYW5gKTtcclxuICB9O1xyXG5cclxuICBjb25zdCBoYW5kbGVNb2RhbFN1Y2Nlc3MgPSAoKSA9PiB7XHJcbiAgICBzZXRJc01vZGFsT3BlbihmYWxzZSk7XHJcbiAgICBzZXRFZGl0aW5nRW50cnkobnVsbCk7XHJcbiAgICBsb2FkRGF0YSgpO1xyXG4gIH07XHJcblxyXG4gIC8vIFN1cHByZXNzaW9uXHJcbiAgY29uc3QgaGFuZGxlRGVsZXRlQ2xpY2sgPSAoaWQpID0+IHtcclxuICAgIHNldERlbGV0ZUNvbmZpcm0oeyBpc09wZW46IHRydWUsIGlkIH0pO1xyXG4gIH07XHJcblxyXG4gIGNvbnN0IGhhbmRsZURlbGV0ZUNvbmZpcm0gPSBhc3luYyAoKSA9PiB7XHJcbiAgICBjb25zdCBpZCA9IGRlbGV0ZUNvbmZpcm0uaWQ7XHJcbiAgICBpZiAoIWlkKSByZXR1cm47XHJcbiAgICBcclxuICAgIHRyeSB7XHJcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGFwaVNlcnZpY2UuZGVsZXRlVHJhaXRlbWVudChpZCk7XHJcbiAgICAgIGlmIChyZXMuc3VjY2Vzcykge1xyXG4gICAgICAgIHRvYXN0LnN1Y2Nlc3MoJ0Rvc3NpZXIgc3VwcHJpbcOpJyk7XHJcbiAgICAgICAgbG9hZERhdGEoKTtcclxuICAgICAgICBzZXREZWxldGVDb25maXJtKHsgaXNPcGVuOiBmYWxzZSwgaWQ6IG51bGwgfSk7XHJcbiAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgc2V0RGVsZXRlQ29uZmlybSh7IGlzT3BlbjogZmFsc2UsIGlkOiBudWxsIH0pO1xyXG4gICAgICAgIHRvYXN0LmVycm9yKCdFcnJldXIgbG9ycyBkZSBsYSBzdXBwcmVzc2lvbicpO1xyXG4gICAgICB9XHJcbiAgICB9IGNhdGNoIChlcnIpIHtcclxuICAgICAgY29uc29sZS5lcnJvcignRGVsZXRlIGVycm9yOicsIGVycik7XHJcbiAgICAgIHNldERlbGV0ZUNvbmZpcm0oeyBpc09wZW46IGZhbHNlLCBpZDogbnVsbCB9KTtcclxuICAgICAgdG9hc3QuZXJyb3IoJ0VycmV1ciBkZSBjb25uZXhpb24gYXUgc2VydmV1cicpO1xyXG4gICAgfVxyXG4gIH07XHJcblxyXG4gIC8vIEZvcm1hdGVyIGxhIGRhdGVcclxuICBjb25zdCBmb3JtYXREYXRlID0gKGRhdGVTdHIpID0+IHtcclxuICAgIGlmICghZGF0ZVN0cikgcmV0dXJuICctJztcclxuICAgIGNvbnN0IGRhdGUgPSBuZXcgRGF0ZShkYXRlU3RyKTtcclxuICAgIHJldHVybiBkYXRlLnRvTG9jYWxlRGF0ZVN0cmluZygnZnItRlInKTtcclxuICB9O1xyXG5cclxuICAvLyBSw6lpbml0aWFsaXNlciBsYSBwYWdlIHF1YW5kIGxlcyBmaWx0cmVzIGNoYW5nZW50XHJcbiAgdXNlRWZmZWN0KCgpID0+IHtcclxuICAgIHNldFBhZ2UoMSk7XHJcbiAgfSwgW3NlYXJjaCwgZGF0ZURlYnV0LCBkYXRlRmluXSk7XHJcblxyXG4gIGNvbnN0IHJlc2V0RmlsdGVycyA9ICgpID0+IHtcclxuICAgIHNldFNlYXJjaCgnJyk7XHJcbiAgICBzZXREYXRlRGVidXQoJycpO1xyXG4gICAgc2V0RGF0ZUZpbignJyk7XHJcbiAgICBzZXRTdGF0dXRGaWx0ZXIoJycpO1xyXG4gIH07XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IGNsYXNzTmFtZT1cInNwYWNlLXktNlwiPlxyXG4gICAgICB7LyogSGVhZGVyICovfVxyXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlblwiPlxyXG4gICAgICAgIDxkaXY+XHJcbiAgICAgICAgICA8aDEgY2xhc3NOYW1lPVwidGV4dC0zeGwgZm9udC1ib2xkIHRleHQtZ3JheS05MDBcIj5SZWdpc3RyZSBkZXMgVHJhaXRlbWVudHM8L2gxPlxyXG4gICAgICAgICAgPHAgY2xhc3NOYW1lPVwidGV4dC1ncmF5LTYwMCBtdC0xXCI+XHJcbiAgICAgICAgICAgIEdlc3Rpb24gZGVzIGRvc3NpZXJzIGRlIHRyYWl0ZW1lbnRcclxuICAgICAgICAgIDwvcD5cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggZ2FwLTJcIj5cclxuICAgICAgICAgIDxFeHBvcnRCdXR0b24gZGF0YT17ZGF0YS5tYXAoZCA9PiAoeyBQYXRpZW50OiBgJHtkLm5vbX0gJHtkLnByZW5vbX1gLCBUw6lsw6lwaG9uZTogZC50ZWxlcGhvbmUgfHwgJycsIFR5cGU6IGQudHlwZV90cmFpdGVtZW50IHx8ICcnLCBNw6lkaWNhbWVudHM6IGQubWVkaWNhbWVudHMgfHwgJycsIFN0YXR1dDogZC5zdGF0dXQgfHwgJycsIERhdGU6IGQuZGF0ZV90cmFpdGVtZW50IHx8ICcnIH0pKX0gZmlsZU5hbWU9XCJ0cmFpdGVtZW50c1wiIHRpdGxlPVwiVHJhaXRlbWVudHNcIiB2YXJpYW50PVwib3V0bGluZVwiIHNpemU9XCJzbVwiIC8+XHJcbiAgICAgICAgICA8QnV0dG9uIHZhcmlhbnQ9XCJvdXRsaW5lXCIgb25DbGljaz17bG9hZERhdGF9IGRpc2FibGVkPXtsb2FkaW5nfSBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMlwiPlxyXG4gICAgICAgICAgICA8UmVmcmVzaEN3IGNsYXNzTmFtZT17YGgtNCB3LTQgJHtsb2FkaW5nID8gJ2FuaW1hdGUtc3BpbicgOiAnJ31gfSAvPlxyXG4gICAgICAgICAgICBBY3R1YWxpc2VyXHJcbiAgICAgICAgICA8L0J1dHRvbj5cclxuICAgICAgICAgIDxCdXR0b24gb25DbGljaz17aGFuZGxlQWRkRW50cnlDbGlja30gY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIj5cclxuICAgICAgICAgICAgPFBsdXMgY2xhc3NOYW1lPVwiaC00IHctNFwiIC8+XHJcbiAgICAgICAgICAgIE5vdXZlYXUgRG9zc2llclxyXG4gICAgICAgICAgPC9CdXR0b24+XHJcbiAgICAgICAgPC9kaXY+XHJcbiAgICAgIDwvZGl2PlxyXG5cclxuICAgICAgey8qIENhcnRlcyBzdGF0aXN0aXF1ZXMgKi99XHJcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZ3JpZCBncmlkLWNvbHMtMiBzbTpncmlkLWNvbHMtMiBtZDpncmlkLWNvbHMtMyBnYXAtMyBzbTpnYXAtNCBtYi02XCI+XHJcbiAgICAgICAgPENhcmQ+XHJcbiAgICAgICAgICA8Q2FyZEhlYWRlciBjbGFzc05hbWU9XCJwYi0zIHAtMyBzbTpwLTRcIj5cclxuICAgICAgICAgICAgPENhcmRUaXRsZSBjbGFzc05hbWU9XCJ0ZXh0LXhzIHNtOnRleHQtc20gZm9udC1tZWRpdW0gdGV4dC1ncmF5LTYwMFwiPlRvdGFsIHRyYWl0ZW1lbnRzPC9DYXJkVGl0bGU+XHJcbiAgICAgICAgICA8L0NhcmRIZWFkZXI+XHJcbiAgICAgICAgICA8Q2FyZENvbnRlbnQgY2xhc3NOYW1lPVwicC0zIHNtOnAtNFwiPlxyXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlblwiPlxyXG4gICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQteGwgc206dGV4dC0yeGwgZm9udC1ib2xkIHRleHQtZ3JheS05MDBcIj57c3RhdHMudG90YWx9PC9wPlxyXG4gICAgICAgICAgICAgIDxQaWxsIGNsYXNzTmFtZT1cImgtNiB3LTYgc206aC04IHNtOnctOCB0ZXh0LXRlYWwtNjAwXCIgLz5cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICA8L0NhcmRDb250ZW50PlxyXG4gICAgICAgIDwvQ2FyZD5cclxuXHJcbiAgICAgICAgPENhcmQ+XHJcbiAgICAgICAgICA8Q2FyZEhlYWRlciBjbGFzc05hbWU9XCJwYi0zIHAtMyBzbTpwLTRcIj5cclxuICAgICAgICAgICAgPENhcmRUaXRsZSBjbGFzc05hbWU9XCJ0ZXh0LXhzIHNtOnRleHQtc20gZm9udC1tZWRpdW0gdGV4dC1ncmF5LTYwMFwiPkNlIG1vaXM8L0NhcmRUaXRsZT5cclxuICAgICAgICAgIDwvQ2FyZEhlYWRlcj5cclxuICAgICAgICAgIDxDYXJkQ29udGVudCBjbGFzc05hbWU9XCJwLTMgc206cC00XCI+XHJcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1iZXR3ZWVuXCI+XHJcbiAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVwidGV4dC14bCBzbTp0ZXh0LTJ4bCBmb250LWJvbGQgdGV4dC1ncmF5LTkwMFwiPntzdGF0cy5jZV9tb2lzfTwvcD5cclxuICAgICAgICAgICAgICA8Q2FsZW5kYXIgY2xhc3NOYW1lPVwiaC02IHctNiBzbTpoLTggc206dy04IHRleHQtdGVhbC02MDBcIiAvPlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgIDwvQ2FyZENvbnRlbnQ+XHJcbiAgICAgICAgPC9DYXJkPlxyXG5cclxuICAgICAgICA8Q2FyZD5cclxuICAgICAgICAgIDxDYXJkSGVhZGVyIGNsYXNzTmFtZT1cInBiLTMgcC0zIHNtOnAtNFwiPlxyXG4gICAgICAgICAgICA8Q2FyZFRpdGxlIGNsYXNzTmFtZT1cInRleHQteHMgc206dGV4dC1zbSBmb250LW1lZGl1bSB0ZXh0LWdyYXktNjAwXCI+Q2V0dGUgc2VtYWluZTwvQ2FyZFRpdGxlPlxyXG4gICAgICAgICAgPC9DYXJkSGVhZGVyPlxyXG4gICAgICAgICAgPENhcmRDb250ZW50IGNsYXNzTmFtZT1cInAtMyBzbTpwLTRcIj5cclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWJldHdlZW5cIj5cclxuICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XCJ0ZXh0LXhsIHNtOnRleHQtMnhsIGZvbnQtYm9sZCB0ZXh0LWdyYXktOTAwXCI+e3N0YXRzLmNldHRlX3NlbWFpbmV9PC9wPlxyXG4gICAgICAgICAgICAgIDxDbG9jayBjbGFzc05hbWU9XCJoLTYgdy02IHNtOmgtOCBzbTp3LTggdGV4dC1wdXJwbGUtNjAwXCIgLz5cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICA8L0NhcmRDb250ZW50PlxyXG4gICAgICAgIDwvQ2FyZD5cclxuICAgICAgPC9kaXY+XHJcblxyXG4gICAgICB7LyogRmlsdHJlcyAqL31cclxuICAgICAgPENhcmQ+XHJcbiAgICAgICAgPENhcmRDb250ZW50IGNsYXNzTmFtZT1cInAtNCBzbTpwLTZcIj5cclxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZ3JpZCBncmlkLWNvbHMtMSBzbTpncmlkLWNvbHMtMiBsZzpncmlkLWNvbHMtNCBnYXAtM1wiPlxyXG4gICAgICAgICAgICA8ZGl2PlxyXG4gICAgICAgICAgICAgIDxJbnB1dFxyXG4gICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJSZWNoZXJjaGVyLi4uXCJcclxuICAgICAgICAgICAgICAgIHZhbHVlPXtzZWFyY2h9XHJcbiAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHNldFNlYXJjaChlLnRhcmdldC52YWx1ZSl9XHJcbiAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJ0ZXh0LXNtXCJcclxuICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgPGRpdj5cclxuICAgICAgICAgICAgICA8SW5wdXRcclxuICAgICAgICAgICAgICAgIHR5cGU9XCJkYXRlXCJcclxuICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPVwiRGF0ZSBkw6lidXRcIlxyXG4gICAgICAgICAgICAgICAgdmFsdWU9e2RhdGVEZWJ1dH1cclxuICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RGF0ZURlYnV0KGUudGFyZ2V0LnZhbHVlKX1cclxuICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInRleHQtc21cIlxyXG4gICAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICA8ZGl2PlxyXG4gICAgICAgICAgICAgIDxJbnB1dFxyXG4gICAgICAgICAgICAgICAgdHlwZT1cImRhdGVcIlxyXG4gICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJEYXRlIGZpblwiXHJcbiAgICAgICAgICAgICAgICB2YWx1ZT17ZGF0ZUZpbn1cclxuICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RGF0ZUZpbihlLnRhcmdldC52YWx1ZSl9XHJcbiAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJ0ZXh0LXNtXCJcclxuICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWVuZFwiPlxyXG4gICAgICAgICAgICAgIDxzZWxlY3RcclxuICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInctZnVsbCBweC0zIHB5LTIgYm9yZGVyIGJvcmRlci1ncmF5LTMwMCByb3VuZGVkLW1kIGZvY3VzOm91dGxpbmUtbm9uZSBmb2N1czpyaW5nLTIgZm9jdXM6cmluZy10ZWFsLTUwMCBmb2N1czpib3JkZXItdHJhbnNwYXJlbnQgdGV4dC1zbVwiXHJcbiAgICAgICAgICAgICAgICB2YWx1ZT17c3RhdHV0RmlsdGVyfVxyXG4gICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXRTdGF0dXRGaWx0ZXIoZS50YXJnZXQudmFsdWUpfVxyXG4gICAgICAgICAgICAgID5cclxuICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJcIj5Ub3VzIGxlcyB0eXBlczwvb3B0aW9uPlxyXG4gICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cInRyYWl0ZW1lbnRfY29udGludWVcIj5UcmFpdGVtZW50IGNvbnRpbnU8L29wdGlvbj5cclxuICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJob3NwaXRhbGlzZVwiPkhvc3BpdGFsaXNhdGlvbjwvb3B0aW9uPlxyXG4gICAgICAgICAgICAgIDwvc2VsZWN0PlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGp1c3RpZnktZW5kIG10LTRcIj5cclxuICAgICAgICAgICAgPEJ1dHRvbiB2YXJpYW50PVwib3V0bGluZVwiIG9uQ2xpY2s9e3Jlc2V0RmlsdGVyc30gc2l6ZT1cInNtXCIgY2xhc3NOYW1lPVwidy1mdWxsIHNtOnctYXV0b1wiPlxyXG4gICAgICAgICAgICAgIFLDqWluaXRpYWxpc2VyXHJcbiAgICAgICAgICAgIDwvQnV0dG9uPlxyXG4gICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgPC9DYXJkQ29udGVudD5cclxuICAgICAgPC9DYXJkPlxyXG5cclxuICAgICAgey8qIFRhYmxlYXUgKi99XHJcbiAgICAgIDxDYXJkPlxyXG4gICAgICAgIDxDYXJkQ29udGVudCBjbGFzc05hbWU9XCJwLTQgc206cC02XCI+XHJcbiAgICAgICAgICB7bG9hZGluZyA/IChcclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJ0ZXh0LWNlbnRlciBweS04XCI+XHJcbiAgICAgICAgICAgICAgPFNwaW5uZXIgc2l6ZT17MzJ9IGNsYXNzTmFtZT1cIm14LWF1dG9cIiAvPlxyXG4gICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQtZ3JheS02MDAgbXQtMlwiPkNoYXJnZW1lbnQuLi48L3A+XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgKSA6IGVycm9yID8gKFxyXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInRleHQtY2VudGVyIHB5LThcIj5cclxuICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XCJ0ZXh0LXJlZC02MDBcIj57ZXJyb3J9PC9wPlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICkgOiBkYXRhLmxlbmd0aCA9PT0gMCA/IChcclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJ0ZXh0LWNlbnRlciBweS0xMiB0ZXh0LWdyYXktNDAwXCI+XHJcbiAgICAgICAgICAgICAgPEZpbGVUZXh0IGNsYXNzTmFtZT1cImgtMTIgdy0xMiBteC1hdXRvIG1iLTMgb3BhY2l0eS0zMFwiIC8+XHJcbiAgICAgICAgICAgICAgPHA+QXVjdW4gZG9zc2llciBkZSB0cmFpdGVtZW50IHRyb3V2w6k8L3A+XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgKSA6IChcclxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJvdmVyZmxvdy14LWF1dG9cIj5cclxuICAgICAgICAgICAgICA8VGFibGU+XHJcbiAgICAgICAgICAgICAgICA8VGFibGVIZWFkZXI+XHJcbiAgICAgICAgICAgICAgICAgIDxUYWJsZVJvdz5cclxuICAgICAgICAgICAgICAgICAgICA8VGFibGVIZWFkIGNsYXNzTmFtZT1cImhpZGRlbiBzbTp0YWJsZS1jZWxsXCI+IzwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUhlYWQ+Tm9tPC9UYWJsZUhlYWQ+XHJcbiAgICAgICAgICAgICAgICAgICAgPFRhYmxlSGVhZCBjbGFzc05hbWU9XCJoaWRkZW4gc206dGFibGUtY2VsbFwiPlByw6lub208L1RhYmxlSGVhZD5cclxuICAgICAgICAgICAgICAgICAgICA8VGFibGVIZWFkPlR5cGU8L1RhYmxlSGVhZD5cclxuICAgICAgICAgICAgICAgICAgICA8VGFibGVIZWFkIGNsYXNzTmFtZT1cImhpZGRlbiBtZDp0YWJsZS1jZWxsXCI+w4JnZTwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUhlYWQgY2xhc3NOYW1lPVwiaGlkZGVuIGxnOnRhYmxlLWNlbGxcIj5Uw6lsw6lwaG9uZTwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUhlYWQgY2xhc3NOYW1lPVwiaGlkZGVuIHhsOnRhYmxlLWNlbGxcIj5UQTwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUhlYWQgY2xhc3NOYW1lPVwiaGlkZGVuIHhsOnRhYmxlLWNlbGxcIj5UwrA8L1RhYmxlSGVhZD5cclxuICAgICAgICAgICAgICAgICAgICA8VGFibGVIZWFkIGNsYXNzTmFtZT1cImhpZGRlbiB4bDp0YWJsZS1jZWxsXCI+U3BPMjwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUhlYWQgY2xhc3NOYW1lPVwiaGlkZGVuIHhsOnRhYmxlLWNlbGxcIj5GQzwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUhlYWQgY2xhc3NOYW1lPVwiaGlkZGVuIHhsOnRhYmxlLWNlbGxcIj5HbHljLjwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUhlYWQgY2xhc3NOYW1lPVwiaGlkZGVuIGxnOnRhYmxlLWNlbGxcIj5OYiBNw6lkLjwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICAgIDxUYWJsZUhlYWQgY2xhc3NOYW1lPVwiaGlkZGVuIHNtOnRhYmxlLWNlbGxcIj5EYXRlPC9UYWJsZUhlYWQ+XHJcbiAgICAgICAgICAgICAgICAgICAgPFRhYmxlSGVhZCBjbGFzc05hbWU9XCJ0ZXh0LXJpZ2h0XCI+QWN0aW9uczwvVGFibGVIZWFkPlxyXG4gICAgICAgICAgICAgICAgICA8L1RhYmxlUm93PlxyXG4gICAgICAgICAgICAgICAgPC9UYWJsZUhlYWRlcj5cclxuICAgICAgICAgICAgICAgIDxUYWJsZUJvZHk+XHJcbiAgICAgICAgICAgICAgICAgIHtkYXRhLm1hcCgoZW50cnksIGluZGV4KSA9PiAoXHJcbiAgICAgICAgICAgICAgICAgICAgPFRhYmxlUm93IGtleT17ZW50cnkuaWR9PlxyXG4gICAgICAgICAgICAgICAgICAgICAgPFRhYmxlQ2VsbCBjbGFzc05hbWU9XCJoaWRkZW4gc206dGFibGUtY2VsbFwiPnsoKHBhZ2UgLSAxKSAqIDE1KSArIGluZGV4ICsgMX08L1RhYmxlQ2VsbD5cclxuICAgICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGwgY2xhc3NOYW1lPVwiZm9udC1tZWRpdW1cIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGZsZXgtY29sIHNtOmZsZXgtcm93IHNtOml0ZW1zLWNlbnRlciBnYXAtMVwiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPntlbnRyeS5ub219PC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInNtOmhpZGRlbiB0ZXh0LXhzIHRleHQtZ3JheS01MDBcIj57ZW50cnkucHJlbm9tfTwvc3Bhbj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICAgICAgICA8L1RhYmxlQ2VsbD5cclxuICAgICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGwgY2xhc3NOYW1lPVwiaGlkZGVuIHNtOnRhYmxlLWNlbGxcIj57ZW50cnkucHJlbm9tfTwvVGFibGVDZWxsPlxyXG4gICAgICAgICAgICAgICAgICAgICAgPFRhYmxlQ2VsbD5cclxuICAgICAgICAgICAgICAgICAgICAgICAge2VudHJ5LnN0YXR1dCA9PT0gJ2hvc3BpdGFsaXNlJyA/IChcclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8QmFkZ2UgY2xhc3NOYW1lPVwiYmctYmx1ZS0xMDAgdGV4dC1ibHVlLTcwMCBib3JkZXItYmx1ZS0yMDAgdGV4dC14c1wiPvCfj6UgSG9zcGl0YWxpc8OpPC9CYWRnZT5cclxuICAgICAgICAgICAgICAgICAgICAgICAgKSA6IGVudHJ5LnN0YXR1dCA9PT0gJ29ic2VydmF0aW9uJyA/IChcclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8QmFkZ2UgY2xhc3NOYW1lPVwiYmctb3JhbmdlLTEwMCB0ZXh0LW9yYW5nZS03MDAgYm9yZGVyLW9yYW5nZS0yMDAgdGV4dC14c1wiPvCfkYEgT2JzZXJ2YXRpb248L0JhZGdlPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICApIDogZW50cnkuc3RhdHV0ID09PSAnZWNob2dyYXBoaWUnID8gKFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxCYWRnZSBjbGFzc05hbWU9XCJiZy1wdXJwbGUtMTAwIHRleHQtcHVycGxlLTcwMCBib3JkZXItcHVycGxlLTIwMCB0ZXh0LXhzXCI+8J+UrCDDiWNob2dyYXBoaWU8L0JhZGdlPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICApIDogKFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxCYWRnZSBjbGFzc05hbWU9XCJiZy10ZWFsLTEwMCB0ZXh0LXRlYWwtNzAwIGJvcmRlci10ZWFsLTIwMCB0ZXh0LXhzXCI+8J+SiiBDb250aW51PC9CYWRnZT5cclxuICAgICAgICAgICAgICAgICAgICAgICAgKX1cclxuICAgICAgICAgICAgICAgICAgICAgIDwvVGFibGVDZWxsPlxyXG4gICAgICAgICAgICAgICAgICAgICAgPFRhYmxlQ2VsbCBjbGFzc05hbWU9XCJoaWRkZW4gbWQ6dGFibGUtY2VsbFwiPntlbnRyeS5hZ2UgfHwgJy0nfTwvVGFibGVDZWxsPlxyXG4gICAgICAgICAgICAgICAgICAgICAgPFRhYmxlQ2VsbCBjbGFzc05hbWU9XCJoaWRkZW4gbGc6dGFibGUtY2VsbFwiPntlbnRyeS50ZWxlcGhvbmUgfHwgJy0nfTwvVGFibGVDZWxsPlxyXG4gICAgICAgICAgICAgICAgICAgICAgPFRhYmxlQ2VsbCBjbGFzc05hbWU9XCJoaWRkZW4geGw6dGFibGUtY2VsbFwiPntlbnRyeS50YSB8fCAnLSd9PC9UYWJsZUNlbGw+XHJcbiAgICAgICAgICAgICAgICAgICAgICA8VGFibGVDZWxsIGNsYXNzTmFtZT1cImhpZGRlbiB4bDp0YWJsZS1jZWxsXCI+e2VudHJ5LnRlbXBlcmF0dXJlIHx8ICctJ308L1RhYmxlQ2VsbD5cclxuICAgICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGwgY2xhc3NOYW1lPVwiaGlkZGVuIHhsOnRhYmxlLWNlbGxcIj57ZW50cnkuc3BvMiB8fCAnLSd9PC9UYWJsZUNlbGw+XHJcbiAgICAgICAgICAgICAgICAgICAgICA8VGFibGVDZWxsIGNsYXNzTmFtZT1cImhpZGRlbiB4bDp0YWJsZS1jZWxsXCI+e2VudHJ5LmZjIHx8ICctJ308L1RhYmxlQ2VsbD5cclxuICAgICAgICAgICAgICAgICAgICAgIDxUYWJsZUNlbGwgY2xhc3NOYW1lPVwiaGlkZGVuIHhsOnRhYmxlLWNlbGxcIj57ZW50cnkuZ2x5Y2VtaWUgfHwgJy0nfTwvVGFibGVDZWxsPlxyXG4gICAgICAgICAgICAgICAgICAgICAgPFRhYmxlQ2VsbCBjbGFzc05hbWU9XCJoaWRkZW4gbGc6dGFibGUtY2VsbFwiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8QmFkZ2UgdmFyaWFudD1cIm91dGxpbmVcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICB7ZW50cnkudHJhaXRlbWVudHM/Lmxlbmd0aCB8fCAwfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8L0JhZGdlPlxyXG4gICAgICAgICAgICAgICAgICAgICAgPC9UYWJsZUNlbGw+XHJcbiAgICAgICAgICAgICAgICAgICAgICA8VGFibGVDZWxsIGNsYXNzTmFtZT1cImhpZGRlbiBzbTp0YWJsZS1jZWxsXCI+e2Zvcm1hdERhdGUoZW50cnkuY3JlYXRlZF9hdCl9PC9UYWJsZUNlbGw+XHJcbiAgICAgICAgICAgICAgICAgICAgICA8VGFibGVDZWxsIGNsYXNzTmFtZT1cInRleHQtcmlnaHRcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWVuZCBnYXAtMSBmbGV4LXdyYXBcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8QnV0dG9uXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YXJpYW50PVwib3V0bGluZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzaXplPVwic21cIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gaGFuZGxlVmlld0RldGFpbHMoZW50cnkpfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTFcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxFeWUgY2xhc3NOYW1lPVwiaC0zIHctM1wiIC8+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9CdXR0b24+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPEJ1dHRvblxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFyaWFudD1cIm91dGxpbmVcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc2l6ZT1cInNtXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IGhhbmRsZVZpZXdQbGFuKGVudHJ5KX1cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHRpdGxlPVwiT3V2cmlyIGxlIHBsYW4gZGUgdHJhaXRlbWVudCBldCBsZSBzdWl2aSBkZXMgY29uc3RhbnRlc1wiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMSB0ZXh0LXRlYWwtNzAwIGhvdmVyOmJnLXRlYWwtNTBcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxDbGlwYm9hcmRMaXN0IGNsYXNzTmFtZT1cImgtMyB3LTNcIiAvPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwiaGlkZGVuIHhsOmlubGluZVwiPlBsYW4gZGUgdHJhaXRlbWVudDwvc3Bhbj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L0J1dHRvbj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8QnV0dG9uXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YXJpYW50PVwib3V0bGluZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzaXplPVwic21cIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gaGFuZGxlRWRpdEVudHJ5KGVudHJ5KX1cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0xXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8RWRpdCBjbGFzc05hbWU9XCJoLTMgdy0zXCIgLz5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L0J1dHRvbj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8QnV0dG9uXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YXJpYW50PVwib3V0bGluZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzaXplPVwic21cIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gaGFuZGxlRGVsZXRlQ2xpY2soZW50cnkuaWQpfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTEgdGV4dC1yZWQtNjAwIGhvdmVyOnRleHQtcmVkLTcwMFwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPFRyYXNoMiBjbGFzc05hbWU9XCJoLTMgdy0zXCIgLz5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L0J1dHRvbj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICAgICAgICA8L1RhYmxlQ2VsbD5cclxuICAgICAgICAgICAgICAgICAgICA8L1RhYmxlUm93PlxyXG4gICAgICAgICAgICAgICAgICApKX1cclxuICAgICAgICAgICAgICAgIDwvVGFibGVCb2R5PlxyXG4gICAgICAgICAgICAgIDwvVGFibGU+XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgKX1cclxuICAgICAgICA8L0NhcmRDb250ZW50PlxyXG4gICAgICA8L0NhcmQ+XHJcblxyXG4gICAgICB7LyogUGFnaW5hdGlvbiAqL31cclxuICAgICAge3RvdGFsUGFnZXMgPiAxICYmIChcclxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlblwiPlxyXG4gICAgICAgICAgPHAgY2xhc3NOYW1lPVwidGV4dC1zbSB0ZXh0LWdyYXktNjAwXCI+XHJcbiAgICAgICAgICAgIEFmZmljaGFnZSBkZSB7KChwYWdlIC0gMSkgKiAxNSkgKyAxfSDDoCB7TWF0aC5taW4ocGFnZSAqIDE1LCB0b3RhbCl9IHN1ciB7dG90YWx9IGRvc3NpZXJzXHJcbiAgICAgICAgICA8L3A+XHJcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0yXCI+XHJcbiAgICAgICAgICAgIDxCdXR0b25cclxuICAgICAgICAgICAgICB2YXJpYW50PVwib3V0bGluZVwiXHJcbiAgICAgICAgICAgICAgc2l6ZT1cInNtXCJcclxuICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBzZXRQYWdlKHBhZ2UgLSAxKX1cclxuICAgICAgICAgICAgICBkaXNhYmxlZD17cGFnZSA9PT0gMX1cclxuICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgIDxDaGV2cm9uTGVmdCBjbGFzc05hbWU9XCJoLTQgdy00XCIgLz5cclxuICAgICAgICAgICAgICBQcsOpY8OpZGVudFxyXG4gICAgICAgICAgICA8L0J1dHRvbj5cclxuICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwidGV4dC1zbSB0ZXh0LWdyYXktNjAwXCI+XHJcbiAgICAgICAgICAgICAgUGFnZSB7cGFnZX0gc3VyIHt0b3RhbFBhZ2VzfVxyXG4gICAgICAgICAgICA8L3NwYW4+XHJcbiAgICAgICAgICAgIDxCdXR0b25cclxuICAgICAgICAgICAgICB2YXJpYW50PVwib3V0bGluZVwiXHJcbiAgICAgICAgICAgICAgc2l6ZT1cInNtXCJcclxuICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBzZXRQYWdlKHBhZ2UgKyAxKX1cclxuICAgICAgICAgICAgICBkaXNhYmxlZD17cGFnZSA9PT0gdG90YWxQYWdlc31cclxuICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgIFN1aXZhbnRcclxuICAgICAgICAgICAgICA8Q2hldnJvblJpZ2h0IGNsYXNzTmFtZT1cImgtNCB3LTRcIiAvPlxyXG4gICAgICAgICAgICA8L0J1dHRvbj5cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICApfVxyXG5cclxuICAgICAge2lzTW9kYWxPcGVuICYmIChcclxuICAgICAgICA8VHJhaXRlbWVudE1vZGFsXHJcbiAgICAgICAgICBpc09wZW49e2lzTW9kYWxPcGVufVxyXG4gICAgICAgICAgZWRpdGluZ0VudHJ5PXtlZGl0aW5nRW50cnl9XHJcbiAgICAgICAgICBkZWZhdWx0VmFsdWVzPXtkZWZhdWx0VmFsdWVzfVxyXG4gICAgICAgICAgc3RhdHV0PXtlZGl0aW5nRW50cnk/LnN0YXR1dCB8fCBkZWZhdWx0VmFsdWVzPy5zdGF0dXR9XHJcbiAgICAgICAgICBvbkNsb3NlPXsoKSA9PiB7IHNldElzTW9kYWxPcGVuKGZhbHNlKTsgc2V0RWRpdGluZ0VudHJ5KG51bGwpOyBzZXREZWZhdWx0VmFsdWVzKG51bGwpOyB9fVxyXG4gICAgICAgICAgb25TdWNjZXNzPXthc3luYyAodXBkYXRlZEVudHJ5KSA9PiB7XHJcbiAgICAgICAgICAgIHNldElzTW9kYWxPcGVuKGZhbHNlKTtcclxuICAgICAgICAgICAgc2V0RWRpdGluZ0VudHJ5KG51bGwpO1xyXG4gICAgICAgICAgICBzZXREZWZhdWx0VmFsdWVzKG51bGwpO1xyXG4gICAgICAgICAgICBpZiAodXBkYXRlZEVudHJ5KSB7XHJcbiAgICAgICAgICAgICAgc2V0RGF0YSgoY3VycmVudCkgPT4gY3VycmVudC5tYXAoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IHVwZGF0ZWRFbnRyeS5pZCA/IHVwZGF0ZWRFbnRyeSA6IGl0ZW0pKTtcclxuICAgICAgICAgICAgICBzZXRWaWV3aW5nRW50cnkoKGN1cnJlbnQpID0+IGN1cnJlbnQ/LmlkID09PSB1cGRhdGVkRW50cnkuaWQgPyB1cGRhdGVkRW50cnkgOiBjdXJyZW50KTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICBhd2FpdCBsb2FkRGF0YSgpO1xyXG4gICAgICAgICAgfX1cclxuICAgICAgICAvPlxyXG4gICAgICApfVxyXG5cclxuICAgICAgey8qIE1vZGFsIGRlIGTDqXRhaWwgKi99XHJcbiAgICAgIDxUcmFpdGVtZW50RGV0YWlsTW9kYWxcclxuICAgICAgICBpc09wZW49eyEhdmlld2luZ0VudHJ5fVxyXG4gICAgICAgIG9uQ2xvc2U9eygpID0+IHNldFZpZXdpbmdFbnRyeShudWxsKX1cclxuICAgICAgICBlbnRyeT17dmlld2luZ0VudHJ5fVxyXG4gICAgICAvPlxyXG5cclxuICAgICAgey8qIE1vZGFsIGRlIGNvbmZpcm1hdGlvbiBkZSBzdXBwcmVzc2lvbiAqL31cclxuICAgICAgPENvbmZpcm1Nb2RhbFxyXG4gICAgICAgIGlzT3Blbj17ZGVsZXRlQ29uZmlybS5pc09wZW59XHJcbiAgICAgICAgb25DbG9zZT17KCkgPT4gc2V0RGVsZXRlQ29uZmlybSh7IGlzT3BlbjogZmFsc2UsIGlkOiBudWxsIH0pfVxyXG4gICAgICAgIG9uQ29uZmlybT17aGFuZGxlRGVsZXRlQ29uZmlybX1cclxuICAgICAgICB0aXRsZT1cIlN1cHByaW1lciBsZSBkb3NzaWVyXCJcclxuICAgICAgICBtZXNzYWdlPVwiw4p0ZXMtdm91cyBzw7tyIGRlIHZvdWxvaXIgc3VwcHJpbWVyIGNlIGRvc3NpZXIgZGUgdHJhaXRlbWVudCA/IENldHRlIGFjdGlvbiBlc3QgaXJyw6l2ZXJzaWJsZS5cIlxyXG4gICAgICAgIGNvbmZpcm1UZXh0PVwiU3VwcHJpbWVyXCJcclxuICAgICAgICBjYW5jZWxUZXh0PVwiQW5udWxlclwiXHJcbiAgICAgIC8+XHJcblxyXG4gICAgICB7LyogTW9kYWwgZGUgU8OpbGVjdGlvbiBkdSBUeXBlIGRlIFRyYWl0ZW1lbnQgKi99XHJcbiAgICAgIDxNb2RhbCBpc09wZW49e2lzVHlwZU1vZGFsT3Blbn0gb25DbG9zZT17KCkgPT4gc2V0SXNUeXBlTW9kYWxPcGVuKGZhbHNlKX0gc2l6ZT1cInNtXCI+XHJcbiAgICAgICAgPE1vZGFsSGVhZGVyPlxyXG4gICAgICAgICAgPGgyIGNsYXNzTmFtZT1cInRleHQtbGcgZm9udC1zZW1pYm9sZCB0ZXh0LWdyYXktOTAwXCI+Tm91dmVhdSBEb3NzaWVyPC9oMj5cclxuICAgICAgICA8L01vZGFsSGVhZGVyPlxyXG4gICAgICAgIDxNb2RhbEJvZHk+XHJcbiAgICAgICAgICA8cCBjbGFzc05hbWU9XCJ0ZXh0LXNtIHRleHQtZ3JheS01MDAgbWItNFwiPlPDqWxlY3Rpb25uZXogbGUgdHlwZSBkZSB0cmFpdGVtZW50IDo8L3A+XHJcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImdyaWQgZ3JpZC1jb2xzLTEgZ2FwLTRcIj5cclxuICAgICAgICAgICAgPEJ1dHRvblxyXG4gICAgICAgICAgICAgIHZhcmlhbnQ9XCJvdXRsaW5lXCJcclxuICAgICAgICAgICAgICBjbGFzc05hbWU9XCJoLWF1dG8gcHktNCBmbGV4IGZsZXgtY29sIGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciBnYXAtMiBib3JkZXItMiBob3Zlcjpib3JkZXItdGVhbC01MDAgaG92ZXI6YmctdGVhbC01MFwiXHJcbiAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gaGFuZGxlU2VsZWN0VHlwZSgndHJhaXRlbWVudF9jb250aW51ZScpfVxyXG4gICAgICAgICAgICA+XHJcbiAgICAgICAgICAgICAgPFBpbGwgY2xhc3NOYW1lPVwiaC02IHctNiB0ZXh0LXRlYWwtNjAwXCIgLz5cclxuICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJmb250LW1lZGl1bSB0ZXh0LWdyYXktOTAwXCI+VHJhaXRlbWVudCBDb250aW51PC9zcGFuPlxyXG4gICAgICAgICAgICA8L0J1dHRvbj5cclxuICAgICAgICAgICAgPEJ1dHRvblxyXG4gICAgICAgICAgICAgIHZhcmlhbnQ9XCJvdXRsaW5lXCJcclxuICAgICAgICAgICAgICBjbGFzc05hbWU9XCJoLWF1dG8gcHktNCBmbGV4IGZsZXgtY29sIGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciBnYXAtMiBib3JkZXItMiBob3Zlcjpib3JkZXItYmx1ZS01MDAgaG92ZXI6YmctYmx1ZS01MFwiXHJcbiAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gaGFuZGxlU2VsZWN0VHlwZSgnaG9zcGl0YWxpc2UnKX1cclxuICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgIDxGaWxlVGV4dCBjbGFzc05hbWU9XCJoLTYgdy02IHRleHQtYmx1ZS02MDBcIiAvPlxyXG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cImZvbnQtbWVkaXVtIHRleHQtZ3JheS05MDBcIj5Ib3NwaXRhbGlzYXRpb248L3NwYW4+XHJcbiAgICAgICAgICAgIDwvQnV0dG9uPlxyXG4gICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgPC9Nb2RhbEJvZHk+XHJcbiAgICAgIDwvTW9kYWw+XHJcbiAgICA8L2Rpdj5cclxuICApO1xyXG59XHJcbiJdLCJmaWxlIjoiRDovd3d3L1Jvc3NpbmkvU2FsYW1hX2Zyb250L3NyYy9wYWdlcy9UcmFpdGVtZW50c1BhZ2UuanN4In0=