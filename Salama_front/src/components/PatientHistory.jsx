import React, { useState, useEffect, useMemo } from 'react';
import { 
  Stethoscope, 
  Microscope, 
  Pill, 
  HeartPulse, 
  FileText, 
  Calendar, 
  Clock, 
  Ticket, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Filter, 
  User, 
  DollarSign,
  FileCheck,
  Building2,
  CalendarDays
} from 'lucide-react';
import { apiService as apiLegacy } from '../services/api.js';
import { formatDate } from '../lib/utils.js';
import { toast } from 'sonner';

export default function PatientHistory({ patientId, patient: initialPatient }) {
  const [patient, setPatient] = useState(initialPatient || null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState({});

  // Charger les données si initialPatient n'est pas fourni ou si patientId change
  useEffect(() => {
    if (!patientId) return;

    // Si initialPatient a déjà les activites chargées, on l'utilise
    if (initialPatient && initialPatient.id === patientId && initialPatient.activites) {
      setPatient(initialPatient);
      return;
    }

    setLoading(true);
    apiLegacy.patients.getById(patientId)
      .then(res => {
        const payload = res?.data;
        const data = payload?.data || payload;
        setPatient(data);
      })
      .catch((err) => {
        console.error('Erreur chargement historique complet:', err);
        toast.error('Erreur lors du chargement de l\'historique des activités');
      })
      .finally(() => setLoading(false));
  }, [patientId, initialPatient]);

  const toggleExpand = (id) => {
    setExpandedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Liste consolidée des activités
  const allActivities = useMemo(() => {
    if (!patient) return [];
    if (Array.isArray(patient.activites) && patient.activites.length > 0) {
      return patient.activites;
    }

    // Fallback de secours si activites n'est pas déjà formaté par le backend
    const list = [];

    // Consultations
    (patient.consultations || []).forEach(c => {
      list.push({
        id: 'consultation-' + c.id,
        type: 'consultation',
        type_label: 'Consultation',
        date: c.date ? c.date.split('T')[0] : (c.created_at ? c.created_at.split('T')[0] : ''),
        heure: c.heure || '',
        titre: c.motif || (c.type_consultation ? `Consultation ${c.type_consultation}` : 'Consultation générale'),
        diagnostic: c.diagnostic || c.diagnosis,
        statut: c.statut || 'termine',
        statut_paiement: c.statut_paiement,
        montant: c.prix,
        personnel: c.doctor?.nom_complet || c.personnel?.nom_complet || c.equipe_garde,
        details: {
          motif: c.motif,
          diagnostic: c.diagnostic || c.diagnosis,
          prescription: c.prescription,
          antecedents_medicaux: c.antecedents_medicaux,
          constantes: {
            ta: c.ta || c.tension,
            temperature: c.temperature,
            spo2: c.spo2,
            fc: c.fc,
            glycemie: c.glycemie,
            poids: c.poids,
            taille: c.taille,
          },
          observations: c.observations,
        },
        raw: c,
      });
    });

    // Analyses
    const analysesList = patient.analyses_registre || patient.analyses || [];
    analysesList.forEach(a => {
      list.push({
        id: 'analyse-' + a.id,
        type: 'analyse',
        type_label: 'Analyse Médicale',
        date: a.date_analyse ? a.date_analyse.split('T')[0] : (a.created_at ? a.created_at.split('T')[0] : ''),
        heure: a.created_at ? a.created_at.split('T')[1]?.substring(0, 5) : '',
        titre: a.type_analyse ? `Analyse ${a.type_analyse}` : (a.analyses || 'Examen de laboratoire'),
        diagnostic: a.conclusion || a.resultat,
        statut: a.statut_paiement || a.statut || 'termine',
        statut_paiement: a.statut_paiement || a.statut,
        montant: a.montant || a.prix,
        personnel: a.medecin_prescripteur || a.technicien,
        details: {
          type_analyse: a.type_analyse || a.analyses,
          renseignement_clinique: a.renseignement_clinique,
          conclusion: a.conclusion || a.resultat,
          medecin_prescripteur: a.medecin_prescripteur,
          technicien: a.technicien,
          examens: a.examens || [],
        },
        raw: a,
      });
    });

    // Traitements / Hospitalisations
    (patient.traitementPatients || patient.traitement_patients || []).forEach(tp => {
      list.push({
        id: 'traitement-' + tp.id,
        type: 'traitement',
        type_label: 'Hospitalisation / Traitement',
        date: tp.created_at ? tp.created_at.split('T')[0] : '',
        heure: tp.created_at ? tp.created_at.split('T')[1]?.substring(0, 5) : '',
        titre: `Dossier de soin — ${tp.statut || 'En cours'}`,
        statut: tp.statut,
        statut_label: tp.statut,
        personnel: tp.personnel?.nom_complet || (tp.personnel?.prenom ? `${tp.personnel.prenom} ${tp.personnel.nom}` : null),
        details: {
          statut: tp.statut,
          constantes: {
            ta: tp.ta,
            temperature: tp.temperature,
            spo2: tp.spo2,
            fc: tp.fc,
            glycemie: tp.glycemie,
          },
          traitements: tp.traitements || [],
          signes_vitaux_historique: tp.signes_vitaux_historique || [],
        },
        raw: tp,
      });
    });

    // Écho / CPN
    const echoList = patient.registre_cpn_echo || patient.echo_cpn || [];
    echoList.forEach(e => {
      list.push({
        id: 'echo_cpn-' + e.id,
        type: 'echo_cpn',
        type_label: 'Échographie / CPN',
        date: e.date_registre ? e.date_registre.split('T')[0] : (e.created_at ? e.created_at.split('T')[0] : ''),
        titre: (e.type === 'CPN' ? 'Consultation Prénatale (CPN)' : 'Échographie') + (e.sa ? ` — ${e.sa}` : ''),
        statut: 'enregistre',
        details: e,
        raw: e,
      });
    });

    // PF
    (patient.registre_pf || []).forEach(pf => {
      list.push({
        id: 'pf-' + pf.id,
        type: 'registre_pf',
        type_label: 'Planification Familiale',
        date: pf.date_registre ? pf.date_registre.split('T')[0] : (pf.created_at ? pf.created_at.split('T')[0] : ''),
        titre: 'Planification Familiale' + (pf.produit_ddr ? ` — ${pf.produit_ddr}` : ''),
        statut: pf.rdv_status || 'enregistre',
        details: pf,
        raw: pf,
      });
    });

    // RDVs
    (patient.rdvs || []).forEach(r => {
      list.push({
        id: 'rdv-' + r.id,
        type: 'rdv',
        type_label: 'Rendez-vous',
        date: r.date_rdv ? r.date_rdv.split('T')[0] : '',
        heure: r.heure_rdv || '',
        titre: 'Rendez-vous' + (r.motif ? ` — ${r.motif}` : ''),
        statut: r.statut || 'planifie',
        details: r,
        raw: r,
      });
    });

    // File d'attente
    (patient.waiting_queues || []).forEach(wq => {
      list.push({
        id: 'queue-' + wq.id,
        type: 'waiting_queue',
        type_label: 'File d\'attente',
        date: wq.date_queue ? wq.date_queue.split('T')[0] : (wq.created_at ? wq.created_at.split('T')[0] : ''),
        titre: `Ticket ${wq.ticket_number || '#' + wq.id}` + (wq.priority === 'urgence' ? ' (URGENCE)' : ''),
        statut: wq.status,
        details: wq,
        raw: wq,
      });
    });

    // Documents
    (patient.medical_documents || []).forEach(md => {
      list.push({
        id: 'doc-' + md.id,
        type: 'medical_document',
        type_label: 'Document médical',
        date: md.uploaded_at ? md.uploaded_at.split('T')[0] : '',
        titre: md.title || 'Document médical',
        statut: 'disponible',
        details: md,
        raw: md,
      });
    });

    return list;
  }, [patient]);

  // Compteurs par type
  const counts = useMemo(() => {
    const res = {
      all: allActivities.length,
      consultation: 0,
      analyse: 0,
      traitement: 0,
      echo_cpn: 0,
      registre_pf: 0,
      rdv: 0,
      waiting_queue: 0,
      medical_document: 0,
    };
    allActivities.forEach(item => {
      if (res[item.type] !== undefined) {
        res[item.type]++;
      }
    });
    return res;
  }, [allActivities]);

  // Filtrage par onglet et recherche
  const filteredActivities = useMemo(() => {
    return allActivities.filter(item => {
      // Filtre d'onglet
      if (activeTab !== 'all' && item.type !== activeTab) {
        return false;
      }

      // Filtre de recherche
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = (item.titre || '').toLowerCase().includes(q);
        const inDiagnostic = (item.diagnostic || '').toLowerCase().includes(q);
        const inPersonnel = (item.personnel || '').toLowerCase().includes(q);
        const inDate = (item.date || '').toLowerCase().includes(q);
        const inType = (item.type_label || '').toLowerCase().includes(q);
        const inDetails = JSON.stringify(item.details || {}).toLowerCase().includes(q);

        return inTitle || inDiagnostic || inPersonnel || inDate || inType || inDetails;
      }

      return true;
    });
  }, [allActivities, activeTab, searchQuery]);

  if (loading) {
    return (
      <div className="py-12 text-center text-gray-500 space-y-2">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
        <p className="text-sm">Chargement de toutes les activités du patient...</p>
      </div>
    );
  }

  if (!patient) return null;

  // Configuration visuelle par type d'activité
  const typeConfig = {
    consultation: {
      icon: Stethoscope,
      bg: 'bg-teal-50',
      border: 'border-teal-200',
      text: 'text-teal-700',
      badgeBg: 'bg-teal-100',
      badgeText: 'text-teal-800',
    },
    analyse: {
      icon: Microscope,
      bg: 'bg-purple-50',
      border: 'border-purple-200',
      text: 'text-purple-700',
      badgeBg: 'bg-purple-100',
      badgeText: 'text-purple-800',
    },
    traitement: {
      icon: Pill,
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      badgeBg: 'bg-blue-100',
      badgeText: 'text-blue-800',
    },
    echo_cpn: {
      icon: HeartPulse,
      bg: 'bg-pink-50',
      border: 'border-pink-200',
      text: 'text-pink-700',
      badgeBg: 'bg-pink-100',
      badgeText: 'text-pink-800',
    },
    registre_pf: {
      icon: FileText,
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-800',
    },
    rdv: {
      icon: Calendar,
      bg: 'bg-indigo-50',
      border: 'border-indigo-200',
      text: 'text-indigo-700',
      badgeBg: 'bg-indigo-100',
      badgeText: 'text-indigo-800',
    },
    waiting_queue: {
      icon: Ticket,
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-800',
    },
    medical_document: {
      icon: FileCheck,
      bg: 'bg-slate-50',
      border: 'border-slate-200',
      text: 'text-slate-700',
      badgeBg: 'bg-slate-100',
      badgeText: 'text-slate-800',
    },
  };

  const tabs = [
    { id: 'all', label: 'Toutes les activités', count: counts.all },
    { id: 'consultation', label: 'Consultations', count: counts.consultation, icon: Stethoscope },
    { id: 'analyse', label: 'Analyses Labo', count: counts.analyse, icon: Microscope },
    { id: 'traitement', label: 'Traitements & Hosp.', count: counts.traitement, icon: Pill },
    { id: 'echo_cpn', label: 'Écho & CPN', count: counts.echo_cpn, icon: HeartPulse },
    { id: 'registre_pf', label: 'Planif. Familiale', count: counts.registre_pf, icon: FileText },
    { id: 'rdv', label: 'Rendez-vous', count: counts.rdv, icon: Calendar },
    { id: 'waiting_queue', label: 'File d\'attente', count: counts.waiting_queue, icon: Ticket },
  ];

  return (
    <div className="space-y-4">
      {/* Barre de navigation / recherche */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pb-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher dans l'historique (motif, médicament, analyse, date...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="text-xs text-gray-500 font-medium">
          {filteredActivities.length} activité{filteredActivities.length > 1 ? 's' : ''} affichée{filteredActivities.length > 1 ? 's' : ''}
        </div>
      </div>

      {/* Onglets des catégories */}
      <div className="flex gap-1.5 overflow-x-auto pb-1.5 border-b scrollbar-thin">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                isActive 
                  ? 'bg-teal-600 text-white shadow-sm' 
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {TabIcon && <TabIcon className="h-3.5 w-3.5" />}
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                isActive ? 'bg-teal-700 text-white' : 'bg-gray-100 text-gray-600'
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Liste des activités */}
      {filteredActivities.length === 0 ? (
        <div className="py-12 text-center bg-white rounded-xl border border-dashed border-gray-200 p-6">
          <Activity className="h-10 w-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-gray-700">Aucune activité trouvée</p>
          <p className="text-xs text-gray-400 mt-1">
            {searchQuery 
              ? 'Aucun résultat ne correspond à votre recherche.' 
              : 'Aucun enregistrement disponible dans cette catégorie.'}
          </p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="mt-3 text-xs text-teal-600 hover:underline font-medium"
            >
              Effacer la recherche
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {filteredActivities.map((act) => {
            const conf = typeConfig[act.type] || typeConfig.consultation;
            const ActIcon = conf.icon;
            const isExpanded = expandedItems[act.id] !== false; // développé par défaut

            return (
              <div 
                key={act.id} 
                className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow transition-shadow overflow-hidden"
              >
                {/* En-tête de la carte */}
                <div 
                  onClick={() => toggleExpand(act.id)}
                  className="p-3.5 flex items-start justify-between gap-3 cursor-pointer select-none bg-gradient-to-r from-white to-gray-50/50"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`p-2 rounded-lg ${conf.bg} ${conf.text} shrink-0 mt-0.5 border ${conf.border}`}>
                      <ActIcon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${conf.badgeBg} ${conf.badgeText}`}>
                          {act.type_label}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1 font-medium">
                          <Clock className="h-3 w-3 text-gray-400" />
                          {formatDate(act.date)}
                          {act.heure && ` à ${act.heure}`}
                        </span>
                        {act.statut && (
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            act.statut === 'paye' || act.statut === 'termine' || act.statut === 'fait'
                              ? 'bg-green-100 text-green-700'
                              : act.statut === 'hospitalise' || act.statut === 'en_consultation'
                              ? 'bg-blue-100 text-blue-700'
                              : act.statut === 'en_attente' || act.statut === 'non_paye'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {act.statut_label || act.statut}
                          </span>
                        )}
                        {act.montant && (
                          <span className="text-[11px] font-semibold text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded">
                            {typeof act.montant === 'number' ? act.montant.toLocaleString('fr-FR') : act.montant} Ar
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900 truncate">
                        {act.titre}
                      </h4>
                      {act.personnel && (
                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <User className="h-3 w-3 text-gray-400" />
                          Praticien / Soignant : <span className="font-medium text-gray-700">{act.personnel}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <button 
                    type="button"
                    className="text-gray-400 hover:text-gray-600 p-1 shrink-0"
                    aria-label="Afficher les détails"
                  >
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>

                {/* Corps détaillé (dépliable) */}
                {isExpanded && (
                  <div className="px-4 pb-3.5 pt-1 text-xs border-t border-gray-100 bg-gray-50/40 space-y-2.5">
                    {/* Détails Consultation */}
                    {act.type === 'consultation' && (
                      <div className="space-y-2">
                        {act.details?.diagnostic && (
                          <div className="p-2 rounded bg-amber-50/80 border border-amber-200/60">
                            <span className="font-semibold text-amber-900">Diagnostic : </span>
                            <span className="text-amber-800">{act.details.diagnostic}</span>
                          </div>
                        )}
                        {act.details?.motif && act.details.motif !== act.titre && (
                          <div>
                            <span className="font-medium text-gray-700">Motif : </span>
                            <span className="text-gray-600">{act.details.motif}</span>
                          </div>
                        )}
                        {act.details?.prescription && (
                          <div className="p-2.5 rounded bg-blue-50/60 border border-blue-100">
                            <span className="font-semibold text-blue-900 block mb-1">Prescription médicale :</span>
                            <p className="text-blue-800 whitespace-pre-wrap">{act.details.prescription}</p>
                          </div>
                        )}
                        {act.details?.antecedents_medicaux && (
                          <div>
                            <span className="font-medium text-gray-700">Antécédents relevés : </span>
                            <span className="text-gray-600">{act.details.antecedents_medicaux}</span>
                          </div>
                        )}
                        {act.details?.constantes && Object.values(act.details.constantes).some(Boolean) && (
                          <div className="pt-1.5 border-t border-gray-200/60">
                            <span className="font-medium text-gray-700 block mb-1">Constantes relevées :</span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                              {act.details.constantes.ta && <div className="bg-white p-1 rounded border">TA : <span className="font-semibold">{act.details.constantes.ta}</span></div>}
                              {act.details.constantes.temperature && <div className="bg-white p-1 rounded border">T° : <span className="font-semibold">{act.details.constantes.temperature} °C</span></div>}
                              {act.details.constantes.spo2 && <div className="bg-white p-1 rounded border">SpO₂ : <span className="font-semibold">{act.details.constantes.spo2} %</span></div>}
                              {act.details.constantes.fc && <div className="bg-white p-1 rounded border">FC : <span className="font-semibold">{act.details.constantes.fc} bpm</span></div>}
                              {act.details.constantes.poids && <div className="bg-white p-1 rounded border">Poids : <span className="font-semibold">{act.details.constantes.poids} kg</span></div>}
                              {act.details.constantes.taille && <div className="bg-white p-1 rounded border">Taille : <span className="font-semibold">{act.details.constantes.taille} cm</span></div>}
                              {act.details.constantes.glycemie && <div className="bg-white p-1 rounded border">Glycémie : <span className="font-semibold">{act.details.constantes.glycemie}</span></div>}
                            </div>
                          </div>
                        )}
                        {act.details?.observations && (
                          <div className="text-gray-600">
                            <span className="font-medium text-gray-700">Observations : </span>
                            {act.details.observations}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Détails Analyse */}
                    {act.type === 'analyse' && (
                      <div className="space-y-2">
                        {act.details?.renseignement_clinique && (
                          <div>
                            <span className="font-medium text-gray-700">Renseignement clinique : </span>
                            <span className="text-gray-600">{act.details.renseignement_clinique}</span>
                          </div>
                        )}
                        {act.details?.conclusion && (
                          <div className="p-2 rounded bg-purple-50 border border-purple-100">
                            <span className="font-semibold text-purple-900">Conclusion : </span>
                            <span className="text-purple-800">{act.details.conclusion}</span>
                          </div>
                        )}
                        {act.details?.examens && act.details.examens.length > 0 && (
                          <div className="pt-1">
                            <span className="font-semibold text-gray-800 block mb-1.5">
                              Examens & Résultats ({act.details.examens.length}) :
                            </span>
                            <div className="overflow-x-auto">
                              <table className="w-full text-[11px] bg-white border rounded">
                                <thead className="bg-gray-100 text-gray-700">
                                  <tr>
                                    <th className="p-1.5 text-left border-b font-medium">Examen</th>
                                    <th className="p-1.5 text-left border-b font-medium">Résultat</th>
                                    <th className="p-1.5 text-left border-b font-medium">Valeur Normale</th>
                                    <th className="p-1.5 text-left border-b font-medium">Unité</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {act.details.examens.map((ex, idx) => (
                                    <tr key={idx} className="border-b last:border-b-0 hover:bg-gray-50">
                                      <td className="p-1.5 font-medium text-gray-900">{ex.nom_examen || 'Examen'}</td>
                                      <td className="p-1.5 font-semibold text-purple-700">{ex.resultat || '—'}</td>
                                      <td className="p-1.5 text-gray-500">{ex.valeur_normale || '—'}</td>
                                      <td className="p-1.5 text-gray-500">{ex.unite || '—'}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Détails Traitement & Hospitalisation */}
                    {act.type === 'traitement' && (
                      <div className="space-y-2">
                        {act.details?.traitements && act.details.traitements.length > 0 && (
                          <div>
                            <span className="font-semibold text-gray-800 block mb-1">
                              Prescriptions médicamenteuses ({act.details.traitements.length}) :
                            </span>
                            <div className="space-y-1">
                              {act.details.traitements.map((t, idx) => (
                                <div key={idx} className="p-2 bg-white rounded border flex justify-between items-center text-[11px]">
                                  <div>
                                    <span className="font-semibold text-gray-900">{t.medicament}</span>
                                    {(t.dose_1 || t.type) && <span className="text-gray-500 ml-1">({t.dose_1 || t.type})</span>}
                                    {t.heure_prise && <span className="text-gray-400 ml-2">Prise : {t.heure_prise}</span>}
                                    {t.nbr_jours && <span className="text-gray-400 ml-2">Durée : {t.nbr_jours}j</span>}
                                  </div>
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${t.fait ? 'bg-green-100 text-green-700 font-medium' : 'bg-amber-100 text-amber-700 font-medium'}`}>
                                    {t.fait ? 'Administré' : 'En cours'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {act.details?.constantes && Object.values(act.details.constantes).some(Boolean) && (
                          <div className="pt-1">
                            <span className="font-medium text-gray-700 block mb-1">Constantes à l'admission :</span>
                            <div className="flex flex-wrap gap-2 text-[11px]">
                              {act.details.constantes.ta && <span className="bg-white px-2 py-0.5 rounded border">TA : <b>{act.details.constantes.ta}</b></span>}
                              {act.details.constantes.temperature && <span className="bg-white px-2 py-0.5 rounded border">T° : <b>{act.details.constantes.temperature} °C</b></span>}
                              {act.details.constantes.spo2 && <span className="bg-white px-2 py-0.5 rounded border">SpO₂ : <b>{act.details.constantes.spo2} %</b></span>}
                              {act.details.constantes.fc && <span className="bg-white px-2 py-0.5 rounded border">FC : <b>{act.details.constantes.fc} bpm</b></span>}
                              {act.details.constantes.glycemie && <span className="bg-white px-2 py-0.5 rounded border">Glycémie : <b>{act.details.constantes.glycemie}</b></span>}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Détails Échographie & CPN */}
                    {act.type === 'echo_cpn' && (
                      <div className="space-y-1.5">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                          {act.details?.sa && <div className="bg-white p-1 rounded border">Terme : <span className="font-semibold">{act.details.sa}</span></div>}
                          {act.details?.ddr && <div className="bg-white p-1 rounded border">DDR : <span className="font-semibold">{act.details.ddr}</span></div>}
                          {act.details?.dpa && <div className="bg-white p-1 rounded border">DPA : <span className="font-semibold">{act.details.dpa}</span></div>}
                          {act.details?.dpa_echo && <div className="bg-white p-1 rounded border">DPA Écho : <span className="font-semibold">{act.details.dpa_echo}</span></div>}
                        </div>
                        {act.details?.compte_rendu && (
                          <div className="p-2 bg-white rounded border">
                            <span className="font-semibold text-gray-800 block mb-0.5">Compte-rendu :</span>
                            <p className="text-gray-700 whitespace-pre-wrap">{act.details.compte_rendu}</p>
                          </div>
                        )}
                        {act.details?.observations && act.details.observations !== act.details.compte_rendu && (
                          <div className="p-2 bg-white rounded border">
                            <span className="font-semibold text-gray-800 block mb-0.5">Observations :</span>
                            <p className="text-gray-700 whitespace-pre-wrap">{act.details.observations}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Détails Planification Familiale */}
                    {act.type === 'registre_pf' && (
                      <div className="space-y-1.5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                          {act.details?.produit_ddr && <div className="bg-white p-1.5 rounded border">Produit : <span className="font-semibold text-teal-700">{act.details.produit_ddr}</span></div>}
                          {act.details?.agent_sante && <div className="bg-white p-1.5 rounded border">Agent : <span className="font-semibold">{act.details.agent_sante}</span></div>}
                          {act.details?.rdv && <div className="bg-white p-1.5 rounded border">Prochain RDV : <span className="font-semibold text-blue-700">{act.details.rdv}</span></div>}
                        </div>
                      </div>
                    )}

                    {/* Détails Rendez-vous */}
                    {act.type === 'rdv' && (
                      <div className="space-y-1">
                        {act.details?.motif && <div><span className="font-medium text-gray-700">Motif : </span>{act.details.motif}</div>}
                        {act.details?.notes && <div><span className="font-medium text-gray-700">Notes : </span>{act.details.notes}</div>}
                      </div>
                    )}

                    {/* Détails File d'attente */}
                    {act.type === 'waiting_queue' && (
                      <div className="space-y-1">
                        <div className="flex gap-3 text-[11px]">
                          <div>Priorité : <span className="font-semibold">{act.details?.priority}</span></div>
                          <div>Statut : <span className="font-semibold">{act.details?.status}</span></div>
                        </div>
                        {act.details?.notes && <div><span className="font-medium text-gray-700">Notes : </span>{act.details.notes}</div>}
                      </div>
                    )}

                    {/* Détails Documents Médicaux */}
                    {act.type === 'medical_document' && (
                      <div className="space-y-1">
                        {act.details?.document_type && <div>Type : <span className="font-semibold">{act.details.document_type}</span></div>}
                        {act.details?.notes && <div>Notes : {act.details.notes}</div>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
