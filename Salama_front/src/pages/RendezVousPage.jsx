import { useState, useEffect, useCallback, useMemo } from 'react';
import Pagination from '../components/ui/Pagination.jsx';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Edit, Trash2, Eye, ChevronLeft, ChevronRight, CheckCircle,
  XCircle, Clock, Calendar as CalendarIcon, UserPlus, ExternalLink,
  CalendarDays, Columns3, List, LayoutGrid, Building2, User,
  DollarSign, Check, UserX, Stethoscope, Filter, History, MapPin, X
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/Dialog.jsx';
import { ConfirmModal } from '../components/ui/Modal.jsx';
import { usePatientTransfer } from '../contexts/PatientTransferContext.jsx';
import { useSubscriptionGuard } from '../hooks/useSubscriptionGuard.js';
import { useCrashRecovery, CrashRecoveryPrompt } from '../hooks/useCrashRecovery.jsx';
import { formatPersonName } from '../lib/utils.js';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import { Spinner } from '../components/ui/Spinner.jsx';

// Codes couleur stricts et harmonieux demandés :
// Planifié (Bleu), Confirmé (Vert), En salle d'attente (Jaune), Terminé (Gris), Annulé / Absent (Rouge)
const STATUTS_CONFIG = {
  'planifié': {
    label: 'Planifié',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
    borderClass: 'border-l-blue-500',
    cardBg: 'bg-blue-50/40 hover:bg-blue-50/70 border-blue-100',
    btnClass: 'text-blue-700 border-blue-300 hover:bg-blue-50',
  },
  'confirmé': {
    label: 'Confirmé',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    borderClass: 'border-l-emerald-500',
    cardBg: 'bg-emerald-50/40 hover:bg-emerald-50/70 border-emerald-100',
    btnClass: 'text-emerald-700 border-emerald-300 hover:bg-emerald-50',
  },
  'en_attente': {
    label: "En salle d'attente",
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    borderClass: 'border-l-amber-500',
    cardBg: 'bg-amber-50/40 hover:bg-amber-50/70 border-amber-100',
    btnClass: 'bg-amber-500 hover:bg-amber-600 text-white',
  },
  'terminé': {
    label: 'Terminé',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
    borderClass: 'border-l-slate-400',
    cardBg: 'bg-slate-50/60 hover:bg-slate-100/60 border-slate-200',
    btnClass: 'text-slate-700 border-slate-300 hover:bg-slate-100',
  },
  'effectué': {
    label: 'Terminé',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
    borderClass: 'border-l-slate-400',
    cardBg: 'bg-slate-50/60 hover:bg-slate-100/60 border-slate-200',
    btnClass: 'text-slate-700 border-slate-300 hover:bg-slate-100',
  },
  'annulé': {
    label: 'Annulé',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    borderClass: 'border-l-rose-500',
    cardBg: 'bg-rose-50/40 hover:bg-rose-50/70 border-rose-100',
    btnClass: 'text-rose-700 border-rose-300 hover:bg-rose-50',
  },
  'absent': {
    label: 'Absent',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    borderClass: 'border-l-rose-500',
    cardBg: 'bg-rose-50/40 hover:bg-rose-50/70 border-rose-100',
    btnClass: 'text-rose-700 border-rose-300 hover:bg-rose-50',
  },
};

const MOTIFS_RAPIDES = [
  'Consultation générale',
  'Suivi pédiatrique',
  'Consultation prénatale (CPN)',
  'Échographie',
  'Contrôle tension / glycémie',
  'Renouvellement ordonnance',
  'Certificat médical',
  'Urgence / Soins',
  'Vaccination',
];

const JOURS_SEMAINE_LONG = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const JOURS_SEMAINE_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const JOURS_SEMAINE_MINI = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function RendezVousPage() {
  const navigate = useNavigate();
  const { setTransfer } = usePatientTransfer();
  const { canWrite } = useSubscriptionGuard();

  // Mode d'affichage : 'month' (Mois), 'week' (Semaine), 'day' (Jour), 'table' (Liste max 10/page)
  const [viewMode, setViewMode] = useState('month');

  // Date de référence pour le calendrier
  const [currentDate, setCurrentDate] = useState(new Date());

  // Liste et pagination (Tableau : max 10 par page selon consigne)
  const [tableData, setTableData] = useState([]);
  const [calendarData, setCalendarData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Filtres
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('all');
  const [filterMedecin, setFilterMedecin] = useState('all');
  const [filterSalle, setFilterSalle] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Statistiques & Métriques
  const [counts, setCounts] = useState({
    total: 0, planifie: 0, confirme: 0, en_attente: 0, termine: 0, annule: 0, absent: 0, total_prix: 0, ca_confirme: 0
  });

  // Praticiens et salles
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [salles, setSalles] = useState([]);

  // Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRdv, setEditingRdv] = useState(null);
  const [viewingRdv, setViewingRdv] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null });

  // Recherche patient dynamique pour le formulaire
  const [searchPatient, setSearchPatient] = useState('');
  const [patientSearchResults, setPatientSearchResults] = useState([]);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [rdvErrors, setRdvErrors] = useState({});

  // Formulaire de prise de rendez-vous rapide
  const [formData, setFormData] = useState({
    id_patient: '',
    id_utilisateur: '',
    date_rdv: new Date().toISOString().split('T')[0],
    heure_rdv: '09:00',
    duree_minutes: 30,
    motif: '',
    salle: 'Cabinet Médical 1',
    prix: 20000,
    statut_paiement: 'impayé',
    priorite: 'normale',
    statut: 'planifié',
    notes: '',
  });

  // Crash Recovery pour la prise de RDV
  const {
    draftInfo,
    lastSaved,
    restoreDraft,
    discardDraft,
    clearDraft,
  } = useCrashRecovery({
    formKey: 'rdv_quick_create',
    formData,
    onRestore: (restored) => setFormData(prev => ({ ...prev, ...restored })),
    isEditing: !!editingRdv,
    enabled: isModalOpen,
  });

  // Charger les praticiens et salles
  const loadPraticiensAndSalles = async () => {
    try {
      const [resUsers, resSalles] = await Promise.all([
        apiService.get('/utilisateurs/liste'),
        apiService.getRdvSalles(),
      ]);
      if (resUsers?.success) setUtilisateurs(resUsers.data || []);
      if (resSalles?.success) setSalles(resSalles.data || []);
    } catch (e) {
      console.error('Erreur chargement praticiens/salles:', e);
    }
  };

  useEffect(() => {
    loadPraticiensAndSalles();
  }, []);

  // Déterminer la plage de dates pour les vues calendrier
  const dateRange = useMemo(() => {
    const d = new Date(currentDate);
    if (viewMode === 'day') {
      const dayStr = d.toISOString().split('T')[0];
      return { start: dayStr, end: dayStr };
    }
    if (viewMode === 'week') {
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      return {
        start: monday.toISOString().split('T')[0],
        end: sunday.toISOString().split('T')[0],
      };
    }
    const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
    const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return {
      start: firstDay.toISOString().split('T')[0],
      end: lastDay.toISOString().split('T')[0],
    };
  }, [currentDate, viewMode]);

  // Charger les données de la vue Liste/Tableau (max 10 par page selon consigne)
  const loadTableData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        per_page: 10,
        search: search || undefined,
        statut: filterStatut !== 'all' ? filterStatut : undefined,
        medecin_id: filterMedecin !== 'all' ? filterMedecin : undefined,
        salle: filterSalle !== 'all' ? filterSalle : undefined,
      };

      const res = await apiService.getRdv(params);
      if (res?.success) {
        setTableData(res.data?.data || []);
        setTotalPages(res.data?.last_page || 1);
        setTotalItems(res.data?.total || 0);
        if (res.counts) setCounts(res.counts);
      }
    } catch (err) {
      console.error('Erreur chargement table rdv:', err);
      toast.error('Erreur de chargement des rendez-vous');
    } finally {
      setLoading(false);
    }
  }, [page, search, filterStatut, filterMedecin, filterSalle]);

  // Charger les données de la vue Calendrier (Jour, Semaine, Mois)
  const loadCalendarData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        start_date: dateRange.start,
        end_date: dateRange.end,
        medecin_id: filterMedecin !== 'all' ? filterMedecin : undefined,
        salle: filterSalle !== 'all' ? filterSalle : undefined,
        statut: filterStatut !== 'all' ? filterStatut : undefined,
      };

      const res = await apiService.getRdvAgenda(params);
      if (res?.success) {
        setCalendarData(res.data || []);
      }
    } catch (err) {
      console.error('Erreur agenda rdv:', err);
    } finally {
      setLoading(false);
    }
  }, [dateRange, filterMedecin, filterSalle, filterStatut]);

  useEffect(() => {
    if (viewMode === 'table') {
      loadTableData();
    } else {
      loadCalendarData();
    }
  }, [viewMode, loadTableData, loadCalendarData]);

  // Recharger au changement de filtre
  useEffect(() => {
    setPage(1);
  }, [search, filterStatut, filterMedecin, filterSalle]);

  // Recherche patient dynamique
  useEffect(() => {
    if (!searchPatient || searchPatient.length < 2) {
      setPatientSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiService.searchPatients({ q: searchPatient, per_page: 10 });
        if (res?.success) {
          setPatientSearchResults(res.data?.data || res.data || []);
        }
      } catch { }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchPatient]);

  // Actions de navigation de date
  const handlePrevDate = () => {
    const d = new Date(currentDate);
    if (viewMode === 'day') d.setDate(d.getDate() - 1);
    else if (viewMode === 'week') d.setDate(d.getDate() - 7);
    else d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const handleNextDate = () => {
    const d = new Date(currentDate);
    if (viewMode === 'day') d.setDate(d.getDate() + 1);
    else if (viewMode === 'week') d.setDate(d.getDate() + 7);
    else d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Titre dynamique de la période
  const periodTitle = useMemo(() => {
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    if (viewMode === 'week') {
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      return `${start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    }
    return currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  }, [currentDate, viewMode, dateRange]);

  // Réinitialiser formulaire
  const resetForm = (prefillDate = null) => {
    setFormData({
      id_patient: '',
      id_utilisateur: utilisateurs[0]?.id || '',
      date_rdv: prefillDate || new Date().toISOString().split('T')[0],
      heure_rdv: '09:00',
      duree_minutes: 30,
      motif: '',
      salle: 'Cabinet Médical 1',
      prix: 20000,
      statut_paiement: 'impayé',
      priorite: 'normale',
      statut: 'planifié',
      notes: '',
    });
    setSearchPatient('');
    setPatientSearchResults([]);
    setRdvErrors({});
    setEditingRdv(null);
  };

  const handleOpenNew = (dateStr = null) => {
    resetForm(dateStr);
    setIsModalOpen(true);
  };

  const handleEdit = (rdv) => {
    setEditingRdv(rdv);
    setFormData({
      id_patient: rdv.id_patient,
      id_utilisateur: rdv.id_utilisateur,
      date_rdv: rdv.date_rdv ? rdv.date_rdv.substring(0, 10) : '',
      heure_rdv: rdv.heure_rdv ? rdv.heure_rdv.substring(0, 5) : '09:00',
      duree_minutes: rdv.duree_minutes || 30,
      motif: rdv.motif || '',
      salle: rdv.salle || 'Cabinet Médical 1',
      prix: rdv.prix || 20000,
      statut_paiement: rdv.statut_paiement || 'impayé',
      priorite: rdv.priorite || 'normale',
      statut: rdv.statut || 'planifié',
      notes: rdv.notes || '',
    });
    setSearchPatient(rdv.patient ? formatPersonName(rdv.patient) : (rdv.patient_nom_complet || ''));
    setIsModalOpen(true);
  };

  // Enregistrement rapide
  const handleSave = async () => {
    const newErrors = {};
    if (!formData.id_patient) newErrors.id_patient = 'Le patient est requis';
    if (!formData.id_utilisateur) newErrors.id_utilisateur = 'Le praticien est requis';
    if (!formData.date_rdv) newErrors.date_rdv = 'La date est requise';
    if (!formData.heure_rdv) newErrors.heure_rdv = "L'heure est requise";
    if (!formData.motif?.trim()) newErrors.motif = 'Le motif est requis';

    if (Object.keys(newErrors).length > 0) {
      setRdvErrors(newErrors);
      toast.error('Veuillez compléter les champs obligatoires');
      return;
    }
    setRdvErrors({});

    try {
      const payload = {
        ...formData,
        heure_rdv: formData.heure_rdv.length === 5 ? formData.heure_rdv + ':00' : formData.heure_rdv,
      };

      const res = editingRdv
        ? await apiService.updateRdv(editingRdv.id, payload)
        : await apiService.createRdv(payload);

      if (res?.success) {
        toast.success(editingRdv ? 'Rendez-vous mis à jour' : 'Rendez-vous créé avec succès');
        if (res.conflict_warning) {
          toast.warning(res.conflict_warning);
        }
        clearDraft();
        setIsModalOpen(false);
        resetForm();
        if (viewMode === 'table') loadTableData();
        else loadCalendarData();
      } else {
        toast.error(res?.message || 'Erreur lors de l\'enregistrement');
      }
    } catch (err) {
      console.error('Erreur enregistrement:', err);
      toast.error('Erreur de communication avec le serveur');
    }
  };

  // Actions de statut en 1 clic
  const handleChangerStatut = async (id, nouveauStatut, commentaire = null) => {
    try {
      const res = await apiService.updateRdvStatut(id, nouveauStatut, commentaire);
      if (res?.success) {
        toast.success(res.message || `Statut mis à jour : ${STATUTS_CONFIG[nouveauStatut]?.label || nouveauStatut}`);
        if (viewingRdv && viewingRdv.id === id) {
          setViewingRdv(res.data);
        }
        if (viewMode === 'table') loadTableData();
        else loadCalendarData();
      } else {
        toast.error(res?.message || 'Erreur lors du changement de statut');
      }
    } catch (e) {
      console.error(e);
      toast.error('Erreur de connexion');
    }
  };

  // Passer en salle d'attente (synchronisation file d'attente)
  const handleSendToWaitingRoom = async (rdv) => {
    try {
      const res = await apiService.sendRdvToWaitingRoom(rdv.id, "Arrivée patient au cabinet");
      if (res?.success) {
        toast.success("Patient envoyé en salle d'attente (Ticket généré)");
        if (viewingRdv && viewingRdv.id === rdv.id) {
          setViewingRdv(res.data);
        }
        if (viewMode === 'table') loadTableData();
        else loadCalendarData();
      } else {
        toast.error(res?.message || 'Erreur');
      }
    } catch (e) {
      console.error(e);
      toast.error('Erreur de connexion');
    }
  };

  // Démarrer la consultation (Transfert vers module Consultations)
  const handleStartConsultation = (rdv) => {
    if (!rdv?.patient) {
      toast.error('Patient introuvable');
      return;
    }
    setTransfer('consultation', rdv.patient, null, null);
    navigate('/consultations', {
      state: {
        prefillPatient: rdv.patient,
        rdvId: rdv.id,
        motif: rdv.motif,
      }
    });
  };

  // Suppression
  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.id) return;
    try {
      const res = await apiService.deleteRdv(deleteConfirm.id);
      if (res?.success) {
        toast.success('Rendez-vous supprimé');
        setDeleteConfirm({ isOpen: false, id: null });
        if (viewingRdv && viewingRdv.id === deleteConfirm.id) {
          setViewingRdv(null);
        }
        if (viewMode === 'table') loadTableData();
        else loadCalendarData();
      } else {
        toast.error(res?.message || 'Erreur');
      }
    } catch (e) {
      console.error(e);
      toast.error('Erreur de connexion');
    }
  };

  // Création rapide d'un nouveau patient vers consultation
  const handleQuickNewPatient = () => {
    const nameParts = searchPatient.trim().split(' ');
    const newPatient = {
      id: null,
      nom: nameParts.slice(1).join(' ') || '',
      prenom: nameParts[0] || searchPatient.trim(),
      nom_complet: searchPatient.trim(),
    };
    setTransfer('consultation', newPatient, null, null);
    navigate('/consultations', { state: { prefillPatient: newPatient } });
  };

  // Génération de la grille mensuelle (7 colonnes Lun-Dim)
  const calendarMonthGrid = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    let startDayOfWeek = firstDay.getDay();
    if (startDayOfWeek === 0) startDayOfWeek = 7;

    const days = [];
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i > 0; i--) {
      const dayNum = prevMonthLastDay - i + 1;
      const d = new Date(year, month - 1, dayNum);
      days.push({
        date: d,
        dateStr: d.toISOString().split('T')[0],
        dayNum,
        isCurrentMonth: false,
      });
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      const d = new Date(year, month, i);
      days.push({
        date: d,
        dateStr: d.toISOString().split('T')[0],
        dayNum: i,
        isCurrentMonth: true,
        isToday: d.toDateString() === new Date().toDateString(),
      });
    }

    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        date: d,
        dateStr: d.toISOString().split('T')[0],
        dayNum: i,
        isCurrentMonth: false,
      });
    }

    const rdvsByDate = {};
    calendarData.forEach(r => {
      const dStr = r.date_rdv ? r.date_rdv.substring(0, 10) : '';
      if (!rdvsByDate[dStr]) rdvsByDate[dStr] = [];
      rdvsByDate[dStr].push(r);
    });

    return days.map(d => ({
      ...d,
      rdvs: rdvsByDate[d.dateStr] || [],
    }));
  }, [currentDate, calendarData]);

  // Jours de la semaine courante pour la vue Semaine
  const weekDays = useMemo(() => {
    const d = new Date(currentDate);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff));

    return Array.from({ length: 7 }, (_, i) => {
      const dayDate = new Date(monday);
      dayDate.setDate(monday.getDate() + i);
      const dateStr = dayDate.toISOString().split('T')[0];
      const rdvs = calendarData.filter(r => (r.date_rdv ? r.date_rdv.substring(0, 10) : '') === dateStr);
      return {
        date: dayDate,
        dateStr,
        dayName: JOURS_SEMAINE_SHORT[i],
        dayNameLong: JOURS_SEMAINE_LONG[i],
        dayNum: dayDate.getDate(),
        isToday: dayDate.toDateString() === new Date().toDateString(),
        rdvs,
      };
    });
  }, [currentDate, calendarData]);

  // Rendez-vous du jour pour la vue Jour
  const dayRdvs = useMemo(() => {
    const todayStr = currentDate.toISOString().split('T')[0];
    return calendarData
      .filter(r => (r.date_rdv ? r.date_rdv.substring(0, 10) : '') === todayStr)
      .sort((a, b) => (a.heure_rdv || '').localeCompare(b.heure_rdv || ''));
  }, [currentDate, calendarData]);

  return (
    <div className="p-3 sm:p-5 lg:p-6 space-y-5 max-w-7xl mx-auto">
      {/* ── 1. En-tête principal raffiné et responsive ── */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 sm:p-3 bg-teal-50 text-teal-700 rounded-xl shrink-0 shadow-xs">
            <CalendarIcon className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Agenda Médical</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Planning des consultations & gestion des créneaux</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap justify-between sm:justify-end">
          {/* Sélecteur de vue harmonieux avec icônes + libellés adaptatifs */}
          <div className="inline-flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'month' ? 'bg-white text-teal-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Vue Mois"
            >
              <LayoutGrid className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Mois</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'week' ? 'bg-white text-teal-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Vue Semaine"
            >
              <Columns3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Semaine</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'day' ? 'bg-white text-teal-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Vue Jour"
            >
              <CalendarDays className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Jour</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'table' ? 'bg-white text-teal-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Vue Liste (10/page)"
            >
              <List className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Liste</span>
            </button>
          </div>

          {/* Bouton création */}
          <Button
            onClick={() => handleOpenNew()}
            disabled={!canWrite}
            className="bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs sm:text-sm px-3.5 sm:px-4 py-2 rounded-xl shadow-xs transition-transform active:scale-[0.98] shrink-0"
          >
            <Plus className="mr-1 h-4 w-4" />
            <span>Nouveau RDV</span>
          </Button>
        </div>
      </div>

      {/* ── 2. Cartes d'indicateurs / KPIs modernes & subtiles ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
        {/* Total */}
        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200/70 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold">
            <span>Total RDVs</span>
            <CalendarIcon className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">{counts.total}</div>
        </div>

        {/* Planifiés */}
        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-blue-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
          <div className="flex items-center justify-between text-blue-700 text-[11px] font-semibold">
            <span>Planifiés</span>
            <div className="w-2 h-2 rounded-full bg-blue-500" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-blue-700 mt-1">{counts.planifie}</div>
        </div>

        {/* Confirmés */}
        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-emerald-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
          <div className="flex items-center justify-between text-emerald-700 text-[11px] font-semibold">
            <span>Confirmés</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700 mt-1">{counts.confirme}</div>
        </div>

        {/* En attente */}
        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-amber-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
          <div className="flex items-center justify-between text-amber-800 text-[11px] font-semibold">
            <span>En attente</span>
            <div className="w-2 h-2 rounded-full bg-amber-500" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-amber-800 mt-1">{counts.en_attente}</div>
        </div>

        {/* Terminés */}
        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-slate-400" />
          <div className="flex items-center justify-between text-slate-600 text-[11px] font-semibold">
            <span>Terminés</span>
            <div className="w-2 h-2 rounded-full bg-slate-400" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-800 mt-1">{counts.termine}</div>
        </div>

        {/* Absents / Annulés */}
        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-rose-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-rose-500" />
          <div className="flex items-center justify-between text-rose-700 text-[11px] font-semibold">
            <span>Absents / Annulés</span>
            <div className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-rose-700 mt-1">{counts.annule + counts.absent}</div>
        </div>
      </div>

      {/* ── 3. Barre de navigation temporelle et filtres unifiés ── */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Navigation de date fluide */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-start">
            <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePrevDate}
                className="h-8 w-8 p-0 text-slate-600 hover:text-slate-900 rounded-lg"
                title="Période précédente"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleToday}
                className="h-8 px-2.5 text-xs font-semibold text-slate-700 hover:text-slate-900 rounded-lg"
              >
                Aujourd'hui
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNextDate}
                className="h-8 w-8 p-0 text-slate-600 hover:text-slate-900 rounded-lg"
                title="Période suivante"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <h2 className="text-sm sm:text-base font-bold text-slate-800 capitalize tracking-tight ml-1">
              {periodTitle}
            </h2>
          </div>

          {/* Recherche & Toggle Filtres avancés */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <Input
                placeholder="Rechercher patient, motif..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 text-xs rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`h-9 px-3 rounded-xl border-slate-200 text-xs font-semibold flex items-center gap-1.5 ${
                isFilterOpen || filterStatut !== 'all' || filterMedecin !== 'all' || filterSalle !== 'all'
                  ? 'bg-teal-50 text-teal-700 border-teal-200'
                  : 'text-slate-700'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filtres</span>
              {(filterStatut !== 'all' || filterMedecin !== 'all' || filterSalle !== 'all') && (
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
              )}
            </Button>
          </div>
        </div>

        {/* Panneau dépliable des filtres */}
        {(isFilterOpen || filterStatut !== 'all' || filterMedecin !== 'all' || filterSalle !== 'all') && (
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs animate-in fade-in duration-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Praticien</label>
              <select
                value={filterMedecin}
                onChange={(e) => setFilterMedecin(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:ring-1 focus:ring-slate-400 focus:border-slate-400"
              >
                <option value="all">Tous les praticiens</option>
                {utilisateurs.map(u => (
                  <option key={u.id} value={u.id}>Dr. {u.nom} {u.prenom}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Salle</label>
              <select
                value={filterSalle}
                onChange={(e) => setFilterSalle(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:ring-1 focus:ring-slate-400 focus:border-slate-400"
              >
                <option value="all">Toutes les salles</option>
                {salles.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Statut</label>
              <select
                value={filterStatut}
                onChange={(e) => setFilterStatut(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:ring-1 focus:ring-slate-400 focus:border-slate-400"
              >
                <option value="all">Tous les statuts</option>
                <option value="planifié">Planifié (Bleu)</option>
                <option value="confirmé">Confirmé (Vert)</option>
                <option value="en_attente">En salle d'attente (Jaune)</option>
                <option value="terminé">Terminé (Gris)</option>
                <option value="annulé">Annulé (Rouge)</option>
                <option value="absent">Absent (Rouge)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* ── 4. Contenu interactif selon la vue ── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <Spinner size={32} className="text-teal-600 mb-2" />
          <p className="text-xs font-medium text-slate-500">Mise à jour du planning...</p>
        </div>
      ) : (
        <>
          {/* ======================================================== */}
          {/* VUE 1 : CALENDRIER MOIS (RESPONSIVE)                     */}
          {/* ======================================================== */}
          {viewMode === 'month' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              {/* Entête des jours */}
              <div className="grid grid-cols-7 bg-slate-50/80 border-b border-slate-200 text-center py-2.5 text-xs font-bold text-slate-600 uppercase tracking-wider">
                {JOURS_SEMAINE_SHORT.map((j, i) => (
                  <div key={j}>
                    <span className="hidden sm:inline">{j}</span>
                    <span className="sm:hidden">{JOURS_SEMAINE_MINI[i]}</span>
                  </div>
                ))}
              </div>

              {/* Grille des jours */}
              <div className="grid grid-cols-7 border-collapse">
                {calendarMonthGrid.map((day, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleOpenNew(day.dateStr)}
                    className={`min-h-[75px] sm:min-h-[115px] p-1 sm:p-2 border-b border-r border-slate-100 transition-colors cursor-pointer group flex flex-col justify-between ${
                      day.isCurrentMonth ? 'bg-white hover:bg-slate-50/70' : 'bg-slate-50/30 text-slate-400'
                    } ${day.isToday ? 'bg-teal-50/30 ring-1.5 ring-inset ring-teal-500/40' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-[11px] sm:text-xs font-bold inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full ${
                          day.isToday ? 'bg-teal-600 text-white' : day.isCurrentMonth ? 'text-slate-800' : 'text-slate-400'
                        }`}
                      >
                        {day.dayNum}
                      </span>
                      <span className="opacity-0 group-hover:opacity-100 text-[10px] text-teal-600 font-bold hidden sm:inline transition-opacity">
                        + RDV
                      </span>
                    </div>

                    {/* Rendez-vous du jour */}
                    <div className="space-y-1 overflow-y-auto max-h-[85px]">
                      {/* Affichage compact sur petit écran (pastilles) */}
                      <div className="flex sm:hidden flex-wrap gap-1">
                        {day.rdvs.slice(0, 4).map((rdv) => {
                          const cfg = STATUTS_CONFIG[rdv.statut] || STATUTS_CONFIG['planifié'];
                          return (
                            <span
                              key={rdv.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setViewingRdv(rdv);
                              }}
                              className={`w-2 h-2 rounded-full ${cfg.dotClass}`}
                              title={`${rdv.heure_rdv?.substring(0, 5)} - ${rdv.patient?.nom_complet || 'Patient'}`}
                            />
                          );
                        })}
                      </div>

                      {/* Affichage détaillé sur écran tablette / desktop */}
                      <div className="hidden sm:block space-y-1">
                        {day.rdvs.slice(0, 3).map((rdv) => {
                          const cfg = STATUTS_CONFIG[rdv.statut] || STATUTS_CONFIG['planifié'];
                          return (
                            <div
                              key={rdv.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setViewingRdv(rdv);
                              }}
                              className={`text-[11px] px-1.5 py-0.5 rounded-md truncate font-medium flex items-center gap-1 border shadow-xs transition-transform hover:scale-[1.01] ${cfg.cardBg}`}
                              title={`${rdv.heure_rdv ? rdv.heure_rdv.substring(0, 5) : ''} - ${rdv.patient?.nom_complet || 'Patient'} (${rdv.motif})`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dotClass}`} />
                              <span className="font-bold text-[10px] text-slate-700 shrink-0">
                                {rdv.heure_rdv ? rdv.heure_rdv.substring(0, 5) : ''}
                              </span>
                              <span className="truncate text-slate-800">
                                {rdv.patient?.nom || rdv.patient_nom_complet || 'Patient'}
                              </span>
                            </div>
                          );
                        })}

                        {day.rdvs.length > 3 && (
                          <div className="text-[10px] text-center font-bold text-slate-500 py-0.5 bg-slate-100 rounded">
                            +{day.rdvs.length - 3}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* VUE 2 : PLANNING SEMAINE (RESPONSIVE AVEC SCROLL FLUIDE)  */}
          {/* ======================================================== */}
          {viewMode === 'week' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <div className="min-w-[720px]">
                  {/* Entêtes jours semaine */}
                  <div className="grid grid-cols-7 border-b border-slate-200 divide-x divide-slate-100 bg-slate-50/70">
                    {weekDays.map((day, idx) => (
                      <div
                        key={idx}
                        className={`p-3 text-center ${day.isToday ? 'bg-teal-50/50' : ''}`}
                      >
                        <div className="text-xs uppercase font-bold text-slate-500">{day.dayName}</div>
                        <div
                          className={`text-base font-bold mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full ${
                            day.isToday ? 'bg-teal-600 text-white' : 'text-slate-900'
                          }`}
                        >
                          {day.dayNum}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {day.rdvs.length} rdv
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Colonnes de la semaine */}
                  <div className="grid grid-cols-7 divide-x divide-slate-100 min-h-[460px] bg-slate-50/20">
                    {weekDays.map((day, idx) => (
                      <div
                        key={idx}
                        className="p-2 space-y-2"
                        onClick={() => handleOpenNew(day.dateStr)}
                      >
                        {day.rdvs.length === 0 ? (
                          <div className="h-full flex items-center justify-center text-[11px] text-slate-400 italic">
                            —
                          </div>
                        ) : (
                          day.rdvs.map((rdv) => {
                            const cfg = STATUTS_CONFIG[rdv.statut] || STATUTS_CONFIG['planifié'];
                            return (
                              <div
                                key={rdv.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setViewingRdv(rdv);
                                }}
                                className={`p-2 rounded-xl border border-l-4 shadow-xs text-xs cursor-pointer transition-all hover:shadow-md ${cfg.cardBg} ${cfg.borderClass}`}
                              >
                                <div className="flex items-center justify-between font-bold text-slate-800 mb-1">
                                  <span className="flex items-center gap-1 text-[11px]">
                                    <Clock className="h-3 w-3 text-slate-500" />
                                    {rdv.heure_rdv ? rdv.heure_rdv.substring(0, 5) : ''}
                                  </span>
                                  <Badge className={`text-[9px] px-1.5 py-0 border ${cfg.badgeClass}`}>
                                    {cfg.label}
                                  </Badge>
                                </div>
                                <div className="font-bold text-slate-900 truncate">
                                  {rdv.patient?.nom_complet || rdv.patient_nom_complet || 'Inconnu'}
                                </div>
                                <div className="text-[11px] text-slate-600 truncate mt-0.5">
                                  {rdv.motif}
                                </div>
                                {rdv.salle && (
                                  <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-1 truncate">
                                    <Building2 className="h-3 w-3 shrink-0" /> {rdv.salle}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* VUE 3 : AGENDA JOUR (TIMELINE HARMONIEUSE)                */}
          {/* ======================================================== */}
          {viewMode === 'day' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Programme du jour ({dayRdvs.length} rendez-vous)
                  </h3>
                  <p className="text-xs text-slate-500">Déroulement chronologique des consultations</p>
                </div>
                <Button size="sm" onClick={() => handleOpenNew(currentDate.toISOString().split('T')[0])} className="text-xs">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Ajouter RDV
                </Button>
              </div>

              {dayRdvs.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-2 text-slate-300" />
                  <p className="font-bold text-base text-slate-700">Aucun rendez-vous pour cette journée</p>
                  <p className="text-xs text-slate-400 mt-1">Utilisez « Ajouter RDV » pour planifier un créneau</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {dayRdvs.map((rdv) => {
                    const cfg = STATUTS_CONFIG[rdv.statut] || STATUTS_CONFIG['planifié'];
                    return (
                      <div
                        key={rdv.id}
                        className={`p-3.5 sm:p-4 rounded-xl border border-l-4 transition-all hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${cfg.cardBg} ${cfg.borderClass}`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Bloc horaire */}
                          <div className="p-2 sm:p-2.5 bg-white rounded-xl border border-slate-200 text-center shrink-0 min-w-[65px] sm:min-w-[70px] shadow-xs">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 block">
                              {rdv.heure_rdv ? rdv.heure_rdv.substring(0, 5) : '--:--'}
                            </span>
                            <span className="text-[10px] text-slate-500 block">
                              {rdv.duree_minutes || 30} min
                            </span>
                          </div>

                          {/* Détails */}
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-sm sm:text-base text-slate-900">
                                {rdv.patient?.nom_complet || rdv.patient_nom_complet || 'Patient'}
                              </h4>
                              <Badge className={`text-[10px] sm:text-xs px-2 py-0.5 border ${cfg.badgeClass}`}>
                                {cfg.label}
                              </Badge>
                              {rdv.priorite === 'urgente' && (
                                <Badge className="bg-red-500 text-white text-[10px] px-1.5 py-0">Urgence</Badge>
                              )}
                            </div>

                            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-1">
                              {rdv.motif}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-500 mt-1.5">
                              <span className="flex items-center gap-1">
                                <User className="h-3.5 w-3.5 text-slate-400" />
                                {rdv.utilisateur?.nom_complet || rdv.utilisateur_nom_complet || 'Médecin'}
                              </span>
                              {rdv.salle && (
                                <span className="flex items-center gap-1">
                                  <Building2 className="h-3.5 w-3.5 text-slate-400" /> {rdv.salle}
                                </span>
                              )}
                              {rdv.prix > 0 && (
                                <span className="flex items-center gap-1 font-bold text-slate-800">
                                  <DollarSign className="h-3.5 w-3.5 text-teal-600" />
                                  {Number(rdv.prix).toLocaleString('fr-FR')} Ar
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions rapides */}
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 self-end sm:self-center shrink-0">
                          {rdv.statut === 'planifié' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleChangerStatut(rdv.id, 'confirmé')}
                              className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 text-xs h-8"
                            >
                              <CheckCircle className="h-3.5 w-3.5 mr-1" /> Confirmer
                            </Button>
                          )}

                          {(rdv.statut === 'planifié' || rdv.statut === 'confirmé') && (
                            <Button
                              size="sm"
                              onClick={() => handleSendToWaitingRoom(rdv)}
                              className="bg-amber-500 hover:bg-amber-600 text-white text-xs h-8"
                            >
                              <Clock className="h-3.5 w-3.5 mr-1" /> Salle d'attente
                            </Button>
                          )}

                          <Button
                            size="sm"
                            onClick={() => handleStartConsultation(rdv)}
                            className="bg-teal-600 hover:bg-teal-700 text-white text-xs h-8"
                          >
                            <Stethoscope className="h-3.5 w-3.5 mr-1" /> Consulter
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewingRdv(rdv)}
                            className="h-8 w-8 p-0 text-slate-600 hover:text-slate-900"
                            title="Détails"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* VUE 4 : TABLEAU / LISTE (MAX 10 PAR PAGE EXIGÉ)         */}
          {/* ======================================================== */}
          {viewMode === 'table' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              {tableData.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-2 opacity-30" />
                  <p className="font-bold text-base text-slate-700">Aucun rendez-vous trouvé</p>
                  <p className="text-xs text-slate-400 mt-1">Ajustez vos filtres ou créez un rendez-vous</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                        <th className="py-3 px-3.5 text-left">Patient</th>
                        <th className="py-3 px-3.5 text-left">Date & Heure</th>
                        <th className="py-3 px-3.5 text-left hidden md:table-cell">Praticien</th>
                        <th className="py-3 px-3.5 text-left hidden lg:table-cell">Salle</th>
                        <th className="py-3 px-3.5 text-left">Motif</th>
                        <th className="py-3 px-3.5 text-left hidden sm:table-cell">Tarif</th>
                        <th className="py-3 px-3.5 text-left">Statut</th>
                        <th className="py-3 px-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tableData.map((rdv) => {
                        const cfg = STATUTS_CONFIG[rdv.statut] || STATUTS_CONFIG['planifié'];
                        return (
                          <tr key={rdv.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3 px-3.5">
                              <div className="font-bold text-slate-900">
                                {rdv.patient?.nom_complet || rdv.patient_nom_complet || 'Inconnu'}
                              </div>
                              {rdv.patient?.phone && (
                                <div className="text-[11px] text-slate-400">{rdv.patient.phone}</div>
                              )}
                            </td>
                            <td className="py-3 px-3.5 whitespace-nowrap">
                              <div className="font-semibold text-slate-800">
                                {rdv.date_rdv ? new Date(rdv.date_rdv).toLocaleDateString('fr-FR') : '-'}
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {rdv.heure_rdv ? rdv.heure_rdv.substring(0, 5) : '-'} ({rdv.duree_minutes || 30}m)
                              </div>
                            </td>
                            <td className="py-3 px-3.5 text-slate-700 font-medium hidden md:table-cell">
                              {rdv.utilisateur?.nom_complet || rdv.utilisateur_nom_complet || '-'}
                            </td>
                            <td className="py-3 px-3.5 text-slate-600 hidden lg:table-cell">
                              {rdv.salle || '-'}
                            </td>
                            <td className="py-3 px-3.5 max-w-[170px]">
                              <div className="truncate text-slate-800 font-medium" title={rdv.motif}>
                                {rdv.motif}
                              </div>
                              {rdv.priorite === 'urgente' && (
                                <span className="text-[10px] text-rose-600 font-bold block">● Urgence</span>
                              )}
                            </td>
                            <td className="py-3 px-3.5 whitespace-nowrap hidden sm:table-cell">
                              <span className="font-bold text-slate-900">
                                {rdv.prix ? Number(rdv.prix).toLocaleString('fr-FR') + ' Ar' : '-'}
                              </span>
                            </td>
                            <td className="py-3 px-3.5 whitespace-nowrap">
                              <Badge className={`text-[10px] sm:text-xs px-2 py-0.5 border ${cfg.badgeClass}`}>
                                {cfg.label}
                              </Badge>
                            </td>
                            <td className="py-3 px-3.5 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                {(rdv.statut === 'planifié' || rdv.statut === 'confirmé') && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleSendToWaitingRoom(rdv)}
                                    className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 h-7 w-7 p-0 rounded-lg"
                                    title="Salle d'attente"
                                  >
                                    <Clock className="h-3.5 w-3.5" />
                                  </Button>
                                )}

                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleStartConsultation(rdv)}
                                  className="text-teal-600 hover:text-teal-700 hover:bg-teal-50 h-7 w-7 p-0 rounded-lg"
                                  title="Démarrer consultation"
                                >
                                  <Stethoscope className="h-3.5 w-3.5" />
                                </Button>

                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setViewingRdv(rdv)}
                                  className="text-slate-600 hover:text-slate-900 hover:bg-slate-100 h-7 w-7 p-0 rounded-lg"
                                  title="Détails"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </Button>

                                {rdv.statut !== 'terminé' && rdv.statut !== 'annulé' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEdit(rdv)}
                                    className="text-slate-600 hover:text-slate-900 hover:bg-slate-100 h-7 w-7 p-0 rounded-lg"
                                    title="Modifier"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </Button>
                                )}

                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteConfirm({ isOpen: true, id: rdv.id })}
                                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-7 w-7 p-0 rounded-lg"
                                  title="Supprimer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination fluide */}
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                totalItems={totalItems}
                itemName="rendez-vous"
              />
            </div>
          )}
        </>
      )}

      {/* ======================================================== */}
      {/* MODAL : PRISE DE RENDEZ-VOUS RAPIDE                      */}
      {/* ======================================================== */}
      <Dialog
        open={isModalOpen}
        onOpenChange={(v) => {
          if (!v) {
            setIsModalOpen(false);
            resetForm();
          }
        }}
      >
        <DialogContent className="sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
                <CalendarIcon className="h-5 w-5" />
              </div>
              {editingRdv ? 'Modifier le rendez-vous' : 'Prise de rendez-vous rapide'}
            </DialogTitle>
          </DialogHeader>

          {/* Crash recovery */}
          <CrashRecoveryPrompt
            draftInfo={draftInfo}
            onRestore={restoreDraft}
            onDiscard={discardDraft}
          />

          <div className="space-y-4 py-2 text-xs">
            {/* 1. Sélection patient */}
            <div className="bg-slate-50/60 p-3.5 rounded-xl border border-slate-200/80 space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                Patient <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Input
                  placeholder="Tapez le nom, prénom ou téléphone..."
                  value={searchPatient}
                  onChange={(e) => {
                    setSearchPatient(e.target.value);
                    setFormData({ ...formData, id_patient: '' });
                    setShowPatientDropdown(true);
                    if (rdvErrors.id_patient) setRdvErrors({ ...rdvErrors, id_patient: undefined });
                  }}
                  onFocus={() => setShowPatientDropdown(true)}
                  className={`bg-white rounded-xl ${rdvErrors.id_patient ? 'border-rose-500 ring-rose-200' : ''}`}
                />

                {showPatientDropdown && searchPatient.length >= 2 && (
                  <div className="absolute z-20 w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl max-h-56 overflow-y-auto divide-y divide-slate-100">
                    {patientSearchResults.length > 0 ? (
                      patientSearchResults.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between px-3.5 py-2.5 hover:bg-teal-50/60 cursor-pointer text-xs"
                          onClick={() => {
                            setFormData({ ...formData, id_patient: p.id });
                            setSearchPatient(formatPersonName(p));
                            setShowPatientDropdown(false);
                            if (rdvErrors.id_patient) setRdvErrors({ ...rdvErrors, id_patient: undefined });
                          }}
                        >
                          <div>
                            <span className="font-bold text-slate-900">{formatPersonName(p)}</span>
                            {p.numero_dossier && (
                              <span className="text-slate-400 ml-2">#{p.numero_dossier}</span>
                            )}
                            {p.phone && <span className="text-teal-700 ml-2">📞 {p.phone}</span>}
                          </div>
                          <span className="text-teal-600 font-bold text-[11px]">Choisir</span>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-xs text-slate-500 text-center">
                        Aucun patient trouvé pour "{searchPatient}"
                      </div>
                    )}

                    <div
                      onClick={handleQuickNewPatient}
                      className="p-2.5 bg-slate-50 hover:bg-teal-50 cursor-pointer text-xs font-bold text-teal-700 flex items-center justify-center gap-1.5"
                    >
                      <UserPlus className="h-4 w-4" />
                      Créer le dossier patient pour "{searchPatient}"
                    </div>
                  </div>
                )}
              </div>
              {rdvErrors.id_patient && <p className="text-rose-500 text-[11px] font-semibold">{rdvErrors.id_patient}</p>}
            </div>

            {/* 2. Praticien et Salle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Praticien assigné <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.id_utilisateur}
                  onChange={(e) => {
                    setFormData({ ...formData, id_utilisateur: e.target.value });
                    if (rdvErrors.id_utilisateur) setRdvErrors({ ...rdvErrors, id_utilisateur: undefined });
                  }}
                  className={`w-full border rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 ${
                    rdvErrors.id_utilisateur ? 'border-rose-500' : 'border-slate-300'
                  }`}
                >
                  <option value="">Sélectionner un praticien</option>
                  {utilisateurs.map((u) => (
                    <option key={u.id} value={u.id}>
                      Dr. {u.nom} {u.prenom} ({u.poste_libelle || u.poste || 'Médecin'})
                    </option>
                  ))}
                </select>
                {rdvErrors.id_utilisateur && <p className="text-rose-500 text-[11px] font-semibold mt-1">{rdvErrors.id_utilisateur}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Salle de consultation
                </label>
                <select
                  value={formData.salle}
                  onChange={(e) => setFormData({ ...formData, salle: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                >
                  {salles.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Date, Heure et Durée */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Date <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="date"
                  value={formData.date_rdv}
                  onChange={(e) => {
                    setFormData({ ...formData, date_rdv: e.target.value });
                    if (rdvErrors.date_rdv) setRdvErrors({ ...rdvErrors, date_rdv: undefined });
                  }}
                  className={`rounded-xl ${rdvErrors.date_rdv ? 'border-rose-500' : ''}`}
                />
                {rdvErrors.date_rdv && <p className="text-rose-500 text-[11px] font-semibold mt-1">{rdvErrors.date_rdv}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Heure début <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="time"
                  value={formData.heure_rdv}
                  onChange={(e) => {
                    setFormData({ ...formData, heure_rdv: e.target.value });
                    if (rdvErrors.heure_rdv) setRdvErrors({ ...rdvErrors, heure_rdv: undefined });
                  }}
                  className={`rounded-xl ${rdvErrors.heure_rdv ? 'border-rose-500' : ''}`}
                />
                {rdvErrors.heure_rdv && <p className="text-rose-500 text-[11px] font-semibold mt-1">{rdvErrors.heure_rdv}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Durée estimée
                </label>
                <select
                  value={formData.duree_minutes}
                  onChange={(e) => setFormData({ ...formData, duree_minutes: parseInt(e.target.value) })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 heure</option>
                </select>
              </div>
            </div>

            {/* 4. Motif & Raccourcis rapides */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Motif de la visite <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="Ex : Consultation générale, suivi d'ordonnance..."
                value={formData.motif}
                onChange={(e) => {
                  setFormData({ ...formData, motif: e.target.value });
                  if (rdvErrors.motif) setRdvErrors({ ...rdvErrors, motif: undefined });
                }}
                className={`rounded-xl ${rdvErrors.motif ? 'border-rose-500' : ''}`}
              />
              {rdvErrors.motif && <p className="text-rose-500 text-[11px] font-semibold mt-1">{rdvErrors.motif}</p>}

              <div className="flex flex-wrap gap-1.5 mt-2">
                {MOTIFS_RAPIDES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, motif: m });
                      if (rdvErrors.motif) setRdvErrors({ ...rdvErrors, motif: undefined });
                    }}
                    className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-800 transition-colors font-medium border border-slate-200/60"
                  >
                    + {m}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Honoraires & Priorité & Statut */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Honoraires (Ar)
                </label>
                <Input
                  type="number"
                  min="0"
                  step="500"
                  value={formData.prix}
                  onChange={(e) => setFormData({ ...formData, prix: parseFloat(e.target.value) || 0 })}
                  className="rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Priorité
                </label>
                <select
                  value={formData.priorite}
                  onChange={(e) => setFormData({ ...formData, priorite: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                >
                  <option value="normale">Normale</option>
                  <option value="urgente">Urgente</option>
                  <option value="faible">Faible</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Statut initial
                </label>
                <select
                  value={formData.statut}
                  onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                >
                  <option value="planifié">Planifié (Bleu)</option>
                  <option value="confirmé">Confirmé (Vert)</option>
                  <option value="en_attente">En salle d'attente (Jaune)</option>
                </select>
              </div>
            </div>

            {/* 6. Notes additionnelles */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Notes & Remarques (optionnel)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
                placeholder="Précisions utiles pour l'équipe..."
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-between items-center pt-3 border-t border-slate-100 gap-2">
            <span className="text-[11px] text-slate-400">
              {lastSaved ? 'Sauvegarde automatique' : ''}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="rounded-xl"
              >
                Annuler
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={!canWrite}
                className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl"
              >
                {editingRdv ? 'Modifier le RDV' : 'Enregistrer le RDV'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ======================================================== */}
      {/* MODAL : FICHE DÉTAILS, ACTIONS & HISTORIQUE              */}
      {/* ======================================================== */}
      <Dialog open={!!viewingRdv} onOpenChange={(v) => { if (!v) setViewingRdv(null); }}>
        <DialogContent className="sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl p-4 sm:p-6">
          {viewingRdv && (() => {
            const cfg = STATUTS_CONFIG[viewingRdv.statut] || STATUTS_CONFIG['planifié'];
            const hist = Array.isArray(viewingRdv.historique) ? viewingRdv.historique : [];

            return (
              <div className="space-y-4">
                <DialogHeader>
                  <div className="flex items-center justify-between">
                    <DialogTitle className="text-base sm:text-lg font-bold text-slate-900">
                      Rendez-Vous Médical #{viewingRdv.id}
                    </DialogTitle>
                    <Badge className={`text-xs px-2.5 py-1 border ${cfg.badgeClass}`}>
                      {cfg.label}
                    </Badge>
                  </div>
                </DialogHeader>

                {/* Synthèse patient & consultation */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <div>
                    <span className="text-slate-500 font-medium block">Patient</span>
                    <span className="font-bold text-sm text-slate-900 block mt-0.5">
                      {viewingRdv.patient?.nom_complet || viewingRdv.patient_nom_complet || 'Inconnu'}
                    </span>
                    {viewingRdv.patient?.phone && (
                      <span className="text-teal-700 font-semibold block mt-0.5">📞 {viewingRdv.patient.phone}</span>
                    )}
                  </div>

                  <div>
                    <span className="text-slate-500 font-medium block">Praticien</span>
                    <span className="font-bold text-sm text-slate-900 block mt-0.5">
                      {viewingRdv.utilisateur?.nom_complet || viewingRdv.utilisateur_nom_complet || 'Médecin'}
                    </span>
                    <span className="text-slate-600 font-medium block mt-0.5">
                      Salle : {viewingRdv.salle || 'Non spécifiée'}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 font-medium block">Date & Heure</span>
                    <span className="font-bold text-slate-900 block mt-0.5">
                      📅 {viewingRdv.date_rdv ? new Date(viewingRdv.date_rdv).toLocaleDateString('fr-FR') : '-'}
                      {' '}à {viewingRdv.heure_rdv ? viewingRdv.heure_rdv.substring(0, 5) : '-'}
                    </span>
                    <span className="text-slate-500 block">Durée : {viewingRdv.duree_minutes || 30} minutes</span>
                  </div>

                  <div>
                    <span className="text-slate-500 font-medium block">Honoraires</span>
                    <span className="font-bold text-sm text-slate-900 block mt-0.5">
                      {viewingRdv.prix ? Number(viewingRdv.prix).toLocaleString('fr-FR') + ' Ar' : '0 Ar'}
                    </span>
                    <span className="text-slate-500 block capitalize">Paiement : {viewingRdv.statut_paiement || 'impayé'}</span>
                  </div>
                </div>

                {/* Motif et Notes */}
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-700">Motif :</span>
                    <p className="p-3 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium mt-1">
                      {viewingRdv.motif}
                    </p>
                  </div>
                  {viewingRdv.notes && (
                    <div>
                      <span className="font-bold text-slate-700">Notes & Consignes :</span>
                      <p className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 mt-1">
                        {viewingRdv.notes}
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions en 1 clic */}
                <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-slate-800 block">Actions rapides sur le RDV</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleStartConsultation(viewingRdv)}
                      className="bg-teal-600 hover:bg-teal-700 text-white text-xs gap-1 rounded-xl"
                    >
                      <Stethoscope className="h-3.5 w-3.5" /> Démarrer Consultation
                    </Button>

                    {viewingRdv.statut !== 'en_attente' && viewingRdv.statut !== 'terminé' && viewingRdv.statut !== 'annulé' && (
                      <Button
                        size="sm"
                        onClick={() => handleSendToWaitingRoom(viewingRdv)}
                        className="bg-amber-500 hover:bg-amber-600 text-white text-xs gap-1 rounded-xl"
                      >
                        <Clock className="h-3.5 w-3.5" /> En salle d'attente
                      </Button>
                    )}

                    {viewingRdv.statut === 'planifié' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleChangerStatut(viewingRdv.id, 'confirmé')}
                        className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 text-xs gap-1 rounded-xl"
                      >
                        <Check className="h-3.5 w-3.5" /> Confirmer
                      </Button>
                    )}

                    {viewingRdv.statut !== 'terminé' && viewingRdv.statut !== 'annulé' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleChangerStatut(viewingRdv.id, 'terminé')}
                        className="text-slate-700 border-slate-300 hover:bg-slate-100 text-xs gap-1 rounded-xl"
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Marquer Terminé
                      </Button>
                    )}

                    {viewingRdv.statut !== 'absent' && viewingRdv.statut !== 'terminé' && viewingRdv.statut !== 'annulé' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleChangerStatut(viewingRdv.id, 'absent')}
                        className="text-rose-600 border-rose-300 hover:bg-rose-50 text-xs gap-1 rounded-xl"
                      >
                        <UserX className="h-3.5 w-3.5" /> Marquer Absent
                      </Button>
                    )}

                    {viewingRdv.statut !== 'annulé' && viewingRdv.statut !== 'terminé' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleChangerStatut(viewingRdv.id, 'annulé')}
                        className="text-rose-700 border-rose-300 hover:bg-rose-50 text-xs gap-1 rounded-xl"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Annuler RDV
                      </Button>
                    )}
                  </div>
                </div>

                {/* Historique et traçabilité */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <History className="h-3.5 w-3.5 text-teal-600" /> Traçabilité des mouvements
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 max-h-36 overflow-y-auto border border-slate-200 divide-y divide-slate-200/70 text-xs">
                    {hist.length === 0 ? (
                      <p className="text-slate-400 italic text-center py-2">Aucun historique enregistré</p>
                    ) : (
                      hist.map((item, i) => (
                        <div key={i} className="py-1.5 first:pt-0 last:pb-0 flex items-start justify-between">
                          <div>
                            <span className="font-semibold text-slate-800 block">{item.action}</span>
                            {item.commentaire && (
                              <span className="text-slate-500 block text-[11px] mt-0.5">{item.commentaire}</span>
                            )}
                            {item.user_name && (
                              <span className="text-teal-700 block text-[10px] mt-0.5 font-medium">Par : {item.user_name}</span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                            {item.date ? new Date(item.date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const id = viewingRdv.id;
                      setViewingRdv(null);
                      setDeleteConfirm({ isOpen: true, id });
                    }}
                    className="text-rose-600 hover:bg-rose-50 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Supprimer
                  </Button>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const r = viewingRdv;
                        setViewingRdv(null);
                        handleEdit(r);
                      }}
                      className="text-xs rounded-xl"
                    >
                      <Edit className="h-3.5 w-3.5 mr-1" /> Modifier
                    </Button>
                    <Button size="sm" onClick={() => setViewingRdv(null)} className="text-xs rounded-xl">
                      Fermer
                    </Button>
                  </div>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le rendez-vous"
        message="Êtes-vous certain de vouloir supprimer ce rendez-vous ? L'action est enregistrée dans l'historique."
        confirmText="Supprimer définitivement"
        cancelText="Conserver le rendez-vous"
      />
    </div>
  );
}
