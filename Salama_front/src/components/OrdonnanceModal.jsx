import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, Plus, Trash2, Download, Printer, Search, Check, 
  AlertCircle, Pill, Clock, Calendar, User, Stethoscope, Sparkles 
} from 'lucide-react';
import { Dialog, DialogContent } from './ui/Dialog.jsx';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Badge } from './ui/Badge.jsx';
import { Spinner } from './ui/Spinner.jsx';
import apiService from '../services/apiService.js';
import doctorService from '../services/doctorService.js';
import { exportOrdonnanceToPDF, exportOrdonnanceToWord } from '../lib/exportOrdonnance.js';
import { toast } from 'sonner';

const FORMES_OPTIONS = [
  'Comprimé',
  'Gélule',
  'Sirop',
  'Suspension buvable',
  'Injectable (IV/IM)',
  'Ampoule buvable',
  'Pommade / Crème',
  'Collyre',
  'Gouttes auriculaires',
  'Suppositoire',
  'Sachet',
  'Autre',
];

const SUGGESTIONS_POSOLOGIE = [
  '1 cp x 3/jour',
  '1 cp matin et soir',
  '1 cp le matin à jeun',
  '1 cp le soir au coucher',
  '1 cuillère à café 3x/jour',
  '1 cuillère à soupe 3x/jour',
  '1 sachet dans un verre d\'eau',
  'Pendant les repas',
  'Après les repas',
];

const SUGGESTIONS_DUREE = [
  '3 jours',
  '5 jours',
  '7 jours',
  '10 jours',
  '15 jours',
  '1 mois',
];

const emptyMedicineLine = () => ({
  _id: Math.random().toString(36).slice(2),
  nom: '',
  forme: 'Comprimé',
  dosage: '',
  posologie: '',
  duree: '5 jours',
  quantite: '1 boîte',
  instructions: '',
  stock_disponible: null,
  is_from_pharmacy: false,
  medicine_id: null,
});

export default function OrdonnanceModal({
  isOpen,
  onClose,
  patient = null,
  consultation = null,
  onSuccess = null,
}) {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [prescriptionDate, setPrescriptionDate] = useState(new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState('');
  const [generalInstructions, setGeneralInstructions] = useState('');
  const [medicines, setMedicines] = useState([emptyMedicineLine()]);
  const [centreSettings, setCentreSettings] = useState(null);

  // Pharmacie autocomplétion
  const [pharmacyQuery, setPharmacyQuery] = useState('');
  const [pharmacyResults, setPharmacyResults] = useState([]);
  const [isSearchingPharmacy, setIsSearchingPharmacy] = useState(false);
  const [activeSearchLineIndex, setActiveSearchLineIndex] = useState(null);
  const searchTimeoutRef = useRef(null);

  // Charger les médecins et les infos du centre à l'ouverture
  useEffect(() => {
    if (!isOpen) return;

    setPrescriptionDate(new Date().toISOString().slice(0, 10));
    setMedicines([emptyMedicineLine()]);
    setGeneralInstructions('');

    // Récupérer les médecins
    const loadDoctors = async () => {
      try {
        const res = await doctorService.getDoctors();
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setDoctors(list);

        // Pré-sélectionner le médecin
        if (consultation?.doctor_id) {
          setSelectedDoctorId(String(consultation.doctor_id));
        } else if (consultation?.doctor?.id) {
          setSelectedDoctorId(String(consultation.doctor.id));
        } else if (list.length > 0) {
          setSelectedDoctorId(String(list[0].id));
        }
      } catch (err) {
        console.warn('Impossible de charger les médecins:', err);
      }
    };

    // Récupérer les infos centre
    const loadCentreInfo = async () => {
      try {
        const res = await apiService.getCentreInfo();
        if (res.success && res.data) {
          setCentreSettings(res.data);
        }
      } catch (err) {
        // silencieux
      }
    };

    loadDoctors();
    loadCentreInfo();
  }, [isOpen, consultation]);

  // Recherche dans la pharmacie
  const handleSearchPharmacy = (query, lineIndex) => {
    setActiveSearchLineIndex(lineIndex);
    setPharmacyQuery(query);

    // Mettre à jour le nom directement
    updateMedicineLine(lineIndex, 'nom', query);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!query || query.trim().length < 2) {
      setPharmacyResults([]);
      setIsSearchingPharmacy(false);
      return;
    }

    setIsSearchingPharmacy(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await apiService.getMedicines({ search: query.trim(), per_page: 8 });
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        setPharmacyResults(list);
      } catch (err) {
        console.warn('Erreur recherche médicament:', err);
        setPharmacyResults([]);
      } finally {
        setIsSearchingPharmacy(false);
      }
    }, 250);
  };

  // Sélectionner un médicament de la pharmacie
  const handleSelectPharmacyMedicine = (lineIndex, med) => {
    const stock = med.quantite ?? med.stock_quantity ?? med.stock ?? 0;
    const forme = med.forme || med.form || 'Comprimé';
    const dosage = med.dosage || med.dose || '';

    setMedicines(prev => prev.map((item, idx) => {
      if (idx !== lineIndex) return item;
      return {
        ...item,
        nom: med.nom || med.name || item.nom,
        forme: forme,
        dosage: dosage,
        stock_disponible: stock,
        is_from_pharmacy: true,
        medicine_id: med.id,
      };
    }));

    setActiveSearchLineIndex(null);
    setPharmacyResults([]);
  };

  // Mettre à jour un champ d'une ligne
  const updateMedicineLine = (index, field, value) => {
    setMedicines(prev => prev.map((item, idx) => {
      if (idx !== index) return item;
      return { ...item, [field]: value };
    }));
  };

  // Ajouter une ligne
  const handleAddLine = () => {
    setMedicines(prev => [...prev, emptyMedicineLine()]);
  };

  // Supprimer une ligne
  const handleRemoveLine = (index) => {
    if (medicines.length === 1) {
      setMedicines([emptyMedicineLine()]);
      return;
    }
    setMedicines(prev => prev.filter((_, idx) => idx !== index));
  };

  // Construire l'objet ordonnance
  const getOrdonnancePayload = () => {
    const selectedDoc = doctors.find(d => String(d.id) === String(selectedDoctorId));

    const patientData = patient || consultation?.patient || {
      id: consultation?.patient_id,
      nom: consultation?.nom || consultation?.patient_nom || 'Patient',
      prenom: consultation?.prenom || '',
      telephone: consultation?.telephone,
    };

    return {
      patient_id: patientData?.id || consultation?.patient_id || null,
      doctor_id: selectedDoctorId ? Number(selectedDoctorId) : null,
      consultation_id: consultation?.id || null,
      prescription_date: prescriptionDate,
      valid_until: validUntil || null,
      instructions: generalInstructions || '',
      status: 'active',
      medicines: medicines.filter(m => m.nom && m.nom.trim()).map(m => ({
        nom: m.nom.trim(),
        forme: m.forme,
        dosage: m.dosage,
        posologie: m.posologie,
        duree: m.duree,
        quantite: m.quantite,
        instructions: m.instructions,
      })),
      // Données dénormalisées pour export
      patient: patientData,
      doctor: selectedDoc || {
        nom_complet: 'Médecin traitant',
        specialty: 'Médecine Générale',
      },
    };
  };

  // Sauvegarder dans la base de données
  const handleSave = async (andExport = null) => {
    const ordonnanceData = getOrdonnancePayload();

    if (!ordonnanceData.patient_id) {
      toast.error('Aucun patient associé à cette ordonnance.');
      return;
    }

    if (ordonnanceData.medicines.length === 0) {
      toast.error('Veuillez renseigner au moins un médicament.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiService.createPrescription({
        patient_id: ordonnanceData.patient_id,
        doctor_id: ordonnanceData.doctor_id,
        consultation_id: ordonnanceData.consultation_id,
        prescription_date: ordonnanceData.prescription_date,
        valid_until: ordonnanceData.valid_until,
        instructions: ordonnanceData.instructions,
        status: 'active',
        medicines: ordonnanceData.medicines,
      });

      if (res.success) {
        toast.success('Ordonnance enregistrée avec succès !');

        const savedPrescription = {
          ...ordonnanceData,
          id: res.data?.id,
        };

        if (andExport === 'pdf') {
          exportOrdonnanceToPDF(savedPrescription, centreSettings);
        } else if (andExport === 'word') {
          exportOrdonnanceToWord(savedPrescription, centreSettings);
        }

        if (onSuccess) onSuccess(res.data);
        onClose();
      } else {
        toast.error(res.message || 'Erreur lors de l\'enregistrement de l\'ordonnance.');
      }
    } catch (err) {
      toast.error('Une erreur inattendue est survenue.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Export direct sans obligation d'enregistrer si déjà ou en prévisualisation
  const handleExportPDF = () => {
    const data = getOrdonnancePayload();
    if (data.medicines.length === 0) {
      toast.error('Veuillez renseigner au moins un médicament pour exporter.');
      return;
    }
    exportOrdonnanceToPDF(data, centreSettings);
  };

  const handleExportWord = () => {
    const data = getOrdonnancePayload();
    if (data.medicines.length === 0) {
      toast.error('Veuillez renseigner au moins un médicament pour exporter.');
      return;
    }
    exportOrdonnanceToWord(data, centreSettings);
  };

  const patientDisplay = patient || consultation?.patient || {};
  const patientNom = patientDisplay.nom_complet ||
    (patientDisplay.nom && patientDisplay.prenom ? `${patientDisplay.prenom} ${patientDisplay.nom}` : (patientDisplay.nom || consultation?.patient_nom || consultation?.nom || 'Patient'));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-slate-50 flex flex-col max-h-[92vh]">
        {/* En-tête de la Modale */}
        <div className="bg-gradient-to-r from-teal-700 to-teal-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <FileText className="h-6 w-6 text-teal-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Nouvelle Ordonnance Médicale</h2>
              {/* <p className="text-xs text-teal-100">
                Création rapide liée au stock de la pharmacie et export Word / PDF
              </p> */}
            </div>
          </div>
          <Badge className="bg-teal-900/60 text-teal-100 border border-teal-500/30">
            Établissement Salama
          </Badge>
        </div>

        {/* Corps défilable */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Bloc 1 : Informations Patient & Prescripteur */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Fiche Patient */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start gap-3">
              <div className="p-2.5 bg-teal-50 text-teal-700 rounded-lg shrink-0 mt-0.5">
                <User className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs uppercase font-bold tracking-wider text-slate-400">Patient</span>
                <p className="font-semibold text-slate-900 truncate text-base">{patientNom}</p>
                <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                  {patientDisplay.age && <span>Âge : <strong>{patientDisplay.age} ans</strong></span>}
                  {patientDisplay.sexe && <span>Sexe : <strong>{patientDisplay.sexe}</strong></span>}
                  {patientDisplay.telephone && <span>Tél : <strong>{patientDisplay.telephone}</strong></span>}
                  {consultation?.id && <span className="text-teal-600 font-medium">Consultation #{consultation.id}</span>}
                </div>
              </div>
            </div>

            {/* Fiche Prescripteur & Dates */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div>
                <Label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mb-1">
                  <Stethoscope className="h-3.5 w-3.5 text-teal-600" />
                  Médecin Prescripteur
                </Label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="">Sélectionner un médecin...</option>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name || doc.nom_complet || `Dr. ${doc.nom || ''}`} {doc.specialty ? `(${doc.specialty})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <Label className="text-xs font-semibold text-slate-600 flex items-center gap-1 mb-1">
                    <Calendar className="h-3 w-3 text-slate-400" />
                    Date ordonnance
                  </Label>
                  <Input
                    type="date"
                    value={prescriptionDate}
                    onChange={(e) => setPrescriptionDate(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-slate-600 flex items-center gap-1 mb-1">
                    <Clock className="h-3 w-3 text-slate-400" />
                    Validité (optionnel)
                  </Label>
                  <Input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="h-8 text-xs"
                    placeholder="Valable jusqu'au"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bloc 2 : Prescription des Médicaments */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <div className="flex items-center gap-2">
                <Pill className="h-5 w-5 text-teal-600" />
                <h3 className="font-semibold text-slate-900">Médicaments à prescrire ({medicines.length})</h3>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddLine}
                className="text-teal-700 border-teal-200 hover:bg-teal-50 flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Ajouter une ligne
              </Button>
            </div>

            {/* Liste des lignes de médicaments */}
            <div className="space-y-4">
              {medicines.map((med, index) => (
                <div 
                  key={med._id || index}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 relative group hover:border-teal-300 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                      Médicament #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLine(index)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-md transition-colors"
                      title="Supprimer cette ligne"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    {/* Nom du médicament avec autocomplétion pharmacie */}
                    <div className="md:col-span-5 relative">
                      <Label className="text-xs font-medium text-slate-700 mb-1 flex items-center justify-between">
                        <span>Nom du médicament *</span>
                        {med.stock_disponible !== null && (
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${med.stock_disponible > 5 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            Stock pharmacie: {med.stock_disponible}
                          </span>
                        )}
                      </Label>
                      <div className="relative">
                        <Input
                          placeholder="Rechercher en pharmacie ou taper un nom..."
                          value={med.nom}
                          onChange={(e) => handleSearchPharmacy(e.target.value, index)}
                          onFocus={() => {
                            if (med.nom && med.nom.length >= 2) {
                              handleSearchPharmacy(med.nom, index);
                            }
                          }}
                          className="pr-8 bg-white"
                        />
                        <div className="absolute right-2.5 top-2.5 text-slate-400">
                          {isSearchingPharmacy && activeSearchLineIndex === index ? (
                            <Spinner size={16} />
                          ) : (
                            <Search className="h-4 w-4" />
                          )}
                        </div>
                      </div>

                      {/* Dropdown résultats de recherche pharmacie */}
                      {activeSearchLineIndex === index && (pharmacyResults.length > 0 || (med.nom && med.nom.length >= 2)) && (
                        <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden max-h-56 overflow-y-auto">
                          {pharmacyResults.length > 0 ? (
                            <>
                              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 bg-slate-50 border-b">
                                Médicaments disponibles en pharmacie
                              </div>
                              {pharmacyResults.map((item) => {
                                const stockVal = item.quantite ?? item.stock_quantity ?? item.stock ?? 0;
                                return (
                                  <div
                                    key={item.id}
                                    onClick={() => handleSelectPharmacyMedicine(index, item)}
                                    className="px-3 py-2 text-xs hover:bg-teal-50 cursor-pointer flex items-center justify-between border-b border-slate-50"
                                  >
                                    <div>
                                      <p className="font-semibold text-slate-900">{item.nom || item.name}</p>
                                      <p className="text-[11px] text-slate-500">
                                        {[item.forme, item.dosage].filter(Boolean).join(' • ') || 'Standard'}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${stockVal > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                        {stockVal > 0 ? `${stockVal} en stock` : 'Rupture'}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </>
                          ) : null}

                          {/* Option pour utiliser comme médicament personnalisé */}
                          <div
                            onClick={() => {
                              setActiveSearchLineIndex(null);
                              updateMedicineLine(index, 'is_from_pharmacy', false);
                            }}
                            className="px-3 py-2 text-xs bg-slate-50 hover:bg-teal-50 text-teal-800 cursor-pointer font-medium flex items-center gap-1.5 border-t"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Prescrire « {med.nom} » (médicament hors pharmacie)
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Forme */}
                    <div className="md:col-span-2">
                      <Label className="text-xs font-medium text-slate-700 mb-1">Forme</Label>
                      <select
                        value={med.forme}
                        onChange={(e) => updateMedicineLine(index, 'forme', e.target.value)}
                        className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                      >
                        {FORMES_OPTIONS.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>

                    {/* Dosage */}
                    <div className="md:col-span-2">
                      <Label className="text-xs font-medium text-slate-700 mb-1">Dosage</Label>
                      <Input
                        placeholder="Ex: 500mg, 1g"
                        value={med.dosage}
                        onChange={(e) => updateMedicineLine(index, 'dosage', e.target.value)}
                        className="text-xs bg-white"
                      />
                    </div>

                    {/* Quantité */}
                    <div className="md:col-span-3">
                      <Label className="text-xs font-medium text-slate-700 mb-1">Quantité totale</Label>
                      <Input
                        placeholder="Ex: 1 boîte, 2 flacons"
                        value={med.quantite}
                        onChange={(e) => updateMedicineLine(index, 'quantite', e.target.value)}
                        className="text-xs bg-white"
                      />
                    </div>

                    {/* Posologie */}
                    <div className="md:col-span-8">
                      <Label className="text-xs font-medium text-slate-700 mb-1">
                        Posologie & Fréquence *
                      </Label>
                      <Input
                        placeholder="Ex: 1 comprimé matin et soir après le repas"
                        value={med.posologie}
                        onChange={(e) => updateMedicineLine(index, 'posologie', e.target.value)}
                        className="text-xs bg-white"
                      />
                      {/* Puces de posologie rapide */}
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {SUGGESTIONS_POSOLOGIE.slice(0, 5).map((sugg) => (
                          <button
                            key={sugg}
                            type="button"
                            onClick={() => updateMedicineLine(index, 'posologie', sugg)}
                            className="text-[10px] px-2 py-0.5 bg-slate-200/70 hover:bg-teal-100 hover:text-teal-800 text-slate-700 rounded transition-colors"
                          >
                            + {sugg}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Durée */}
                    <div className="md:col-span-4">
                      <Label className="text-xs font-medium text-slate-700 mb-1">Durée</Label>
                      <Input
                        placeholder="Ex: 5 jours, 1 mois"
                        value={med.duree}
                        onChange={(e) => updateMedicineLine(index, 'duree', e.target.value)}
                        className="text-xs bg-white"
                      />
                      {/* Puces de durée rapide */}
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {SUGGESTIONS_DUREE.slice(0, 4).map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => updateMedicineLine(index, 'duree', d)}
                            className="text-[10px] px-2 py-0.5 bg-slate-200/70 hover:bg-teal-100 hover:text-teal-800 text-slate-700 rounded transition-colors"
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Instructions spécifiques pour ce médicament */}
                    <div className="md:col-span-12">
                      <Label className="text-xs font-medium text-slate-500 mb-1">
                        Instructions spécifiques (optionnel)
                      </Label>
                      <Input
                        placeholder="Ex: À prendre au milieu du repas, éviter l'exposition au soleil..."
                        value={med.instructions}
                        onChange={(e) => updateMedicineLine(index, 'instructions', e.target.value)}
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bloc 3 : Recommandations & Conseils généraux */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <Label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-teal-600" />
              Recommandations / Conseils généraux (optionnel)
            </Label>
            <textarea
              rows={2}
              value={generalInstructions}
              onChange={(e) => setGeneralInstructions(e.target.value)}
              placeholder="Ex: Repos strict pendant 3 jours, bonne hydratation, revenir en consultation si persistance de la fièvre au-delà de 48 heures..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Pied de page avec actions complètes */}
        <div className="bg-white px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {/* Bouton Export Word */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportWord}
              className="text-blue-700 border-blue-200 hover:bg-blue-50 flex items-center gap-1.5"
              title="Télécharger l'ordonnance en format Word (.doc)"
            >
              <Download className="h-4 w-4" />
              Word (.doc)
            </Button>

            {/* Bouton Export PDF */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              className="text-rose-700 border-rose-200 hover:bg-rose-50 flex items-center gap-1.5"
              title="Télécharger l'ordonnance en PDF imprimable"
            >
              <Printer className="h-4 w-4" />
              PDF Imprimable
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={submitting}
            >
              Fermer
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={() => handleSave('pdf')}
              disabled={submitting}
              className="bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5"
            >
              {submitting ? <Spinner size={16} /> : <Check className="h-4 w-4" />}
              Enregistrer & Imprimer PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
