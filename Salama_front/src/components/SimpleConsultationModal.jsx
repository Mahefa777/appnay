import { 
  Users, 
  Calendar, 
  CreditCard, 
  Plus,
  X,
  CheckCircle,
  Search,
  Clock,
  DollarSign,
  FileText,
  User,
  Stethoscope
} from 'lucide-react';
import { formatCurrency, formatDate, formatTime } from '../lib/utils.js';
import { getPaymentStatusLabel, getPaymentStatusColor } from '../lib/statusUtils.js';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Textarea } from './ui/Textarea.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select.jsx';
import { Label } from './ui/Label.jsx';
import { Badge } from './ui/Badge.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useOffline } from '../contexts/OfflineContext.jsx';
import { useCrashRecovery, CrashRecoveryPrompt, AutoSaveStatus } from '../hooks/useCrashRecovery.jsx';
import { useState, useCallback, useEffect, useRef } from 'react';
import { apiService } from '../services/apiService.js';
import { toast } from 'sonner';
import PatientSearchInput from './PatientSearchInput.jsx';
import Autocomplete from './ui/Autocomplete.jsx';

const MOTIFS_CONSULTATION = [
  { value: 'consultation_generale', label: 'Consultation générale' },
  { value: 'consultation_specialisee', label: 'Consultation spécialisée' },
  { value: 'urgence', label: 'Urgence' },
  { value: 'controle', label: 'Contrôle de suivi' },
  { value: 'vaccination', label: 'Vaccination' },
  { value: 'examen_complementaire', label: 'Examen complémentaire' },
  { value: 'autre', label: 'Autre' }
];

const SEXE_OPTIONS = [
  { value: 'M', label: 'Masculin' },
  { value: 'F', label: 'Féminin' }
];

const TDR_OPTIONS = [
  { value: 'positif', label: 'Positif' },
  { value: 'negatif', label: 'Négatif' }
];


const initialNewPatientData = {
  nom: '',
  prenom: '',
  age: '',
  sexe: '',
  telephone: '',
  profession: '',
  adresse: '',
  ddr: '',
  dpa: '',
  groupe_sanguin: '',
  poids: '',
  taille: '',
  tension: '',
  temperature: '',
  spo2: '',
  fc: '',
  equipe_garde: '',
  prescription: '',
  observations: ''
};

const buildInitialFormData = (userId, userName) => ({
  patient_id: '',
  date_consultation: new Date().toISOString().split('T')[0],
  heure_consultation: new Date().toTimeString().slice(0, 5),
  motif: '',  // Ajouter cette ligne
  autre_motif: '',
  type_consultation: 'consultation_generale',
  statut: 'consultation_generale',
  equipe_garde: userName || '',
  hdm: '',
  cat: '',
  tension: '',
  temperature: '',
  spo2: '',
  fc: '',
  montant: '',
  statut_paiement: 'paye',
  medecin_id: userId || '',
  // Nouveaux champs médicaux
  glycemie: '',
  tdr: '',
  antecedents_medicaux: '',
  traitement_recu: '',
  // Prochain rendez-vous
  prochain_rdv: ''
});

export default function SimpleConsultationModal({ isOpen, onClose, onSuccess, editingConsultation, prefillPatient }) {
  const { personnel } = usePersonnel();
  const { etablissement } = useEtablissement();
  const { devise } = useSettings();
  const { isAdmin } = useAuth();
  const etablissementId = (etablissement && etablissement.id) || (localStorage.getItem('etablissement_data') ? JSON.parse(localStorage.getItem('etablissement_data')).id : null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState(() => buildInitialFormData(personnel?.id, personnel?.nom_complet));

  // FIX 1: useRef to track if editingConsultation has already been applied,
  // avoiding an infinite loop caused by formData being in the dependency array.
  const editingAppliedRef = useRef(null);
  const { isSecoursMode, addToQueue } = useOffline();

  // Crash Recovery : Sauvegarde automatique toutes les 15s face aux coupures de courant
  const {
    hasDraft,
    draftInfo,
    lastSaved,
    restoreDraft,
    discardDraft,
    clearDraft,
  } = useCrashRecovery({
    formKey: 'consultation_entry',
    formData,
    onRestore: (restored) => setFormData(prev => ({ ...prev, ...restored })),
    isEditing: !!editingConsultation,
    enabled: isOpen,
  });

  const resetForm = useCallback(() => {
    setFormData(buildInitialFormData(personnel?.id, personnel?.nom_complet));
    setErrors({});
    editingAppliedRef.current = null;
  }, [personnel?.id, personnel?.nom_complet]);

  // FIX 2: Removed formData from the dependency array; used editingAppliedRef
  // to guarantee the effect only runs once per distinct editingConsultation object.
  useEffect(() => {
  if (editingConsultation && editingAppliedRef.current !== editingConsultation) {
    editingAppliedRef.current = editingConsultation;

    // Nettoyer le format de la date (enlever l'heure si présente)
    const rawDate = editingConsultation.consultation_date || '';
    const cleanDate = rawDate.includes('T') ? rawDate.split('T')[0] : rawDate.split(' ')[0];

    // Nettoyer le format de l'heure (garder seulement HH:MM)
    const rawTime = editingConsultation.consultation_time || '';
    const cleanTime = rawTime.length >= 5 ? rawTime.slice(0, 5) : new Date().toTimeString().slice(0, 5);

    setFormData(prev => ({
      ...prev,
      ...editingConsultation,
      // Mapping des champs backend → frontend
      motif: editingConsultation.reason || editingConsultation.motif || '',
      date_consultation: cleanDate || new Date().toISOString().split('T')[0],
      heure_consultation: cleanTime,
      montant: editingConsultation.montant || editingConsultation.consultation_fee || '',
      statut_paiement: editingConsultation.statut_paiement || editingConsultation.payment_status || 'paye',
      // Champs médicaux
      glycemie: editingConsultation.glycemie || '',
      tdr: editingConsultation.tdr || '',
      antecedents_medicaux: editingConsultation.antecedents_medicaux || '',
      traitement_recu: editingConsultation.traitement_recu || '',
      // Prochain rendez-vous
      prochain_rdv: editingConsultation.prochain_rdv || editingConsultation.rdv || editingConsultation.follow_up_date || '',
    }));
  }
}, [editingConsultation]);

  // Pré-remplir depuis un patient existant (recherche ou prefill externe)
  const handlePatientSelect = useCallback((patient) => {
    setFormData(prev => ({
      ...prev,
      patient_id: patient.id,
      nom: patient.nom || '',
      prenom: patient.prenom || '',
      telephone: patient.telephone || patient.phone || '',
      adresse: patient.adresse || patient.address || '',
      age: patient.age || '',
      sexe: patient.sexe || patient.gender || '',
      profession: patient.profession || '',
      ddr: patient.ddr || '',
      dpa: patient.dpa || '',
      groupe_sanguin: patient.groupe_sanguin || patient.blood_type || '',
      antecedents_medicaux: patient.antecedents_medicaux || patient.medical_history || '',
    }));
  }, []);

  // Pré-remplir depuis prefillPatient (ex: depuis RendezVousPage)
  useEffect(() => {
    if (prefillPatient && !editingConsultation) {
      handlePatientSelect(prefillPatient);
    }
  }, [prefillPatient, editingConsultation, handlePatientSelect]);

  // Auto-remplir DDR/DPA selon le statut quand on a un patient sélectionné
  useEffect(() => {
    if (editingConsultation) return;
    const sexe = formData.sexe;
    const statut = formData.statut;

    if (sexe === 'F') {
      if (statut === 'consultation_prenatale' && !formData.ddr) {
        setFormData(prev => ({ ...prev, ddr: new Date().toISOString().split('T')[0] }));
      }
      if (statut === 'echographie' && !formData.dpa && formData.ddr) {
        const ddr = new Date(formData.ddr);
        if (!isNaN(ddr)) {
          const dpa = new Date(ddr);
          dpa.setDate(dpa.getDate() + 280);
          setFormData(prev => ({ ...prev, dpa: dpa.toISOString().split('T')[0] }));
        }
      }
    }
  }, [formData.statut, formData.sexe]);

  // Reset when modal is closed
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen, resetForm]);

  // Validation unifiée pour le formulaire fusionné
  const validateAll = () => {
    const newErrors = {};

    // Validation des informations patient (toujours requises sauf si on utilise un patient existant)
    if (!formData.patient_id) {
      if (!formData.nom?.trim()) {
        newErrors.nom = 'Le nom est requis';
      }
      if (!formData.prenom?.trim()) {
        newErrors.prenom = 'Le prénom est requis';
      }
      if (!formData.telephone?.trim()) {
        newErrors.telephone = 'Le téléphone est requis';
      } else if (!/^[0-9+\-\s()]+$/.test(formData.telephone)) {
        newErrors.telephone = 'Format de téléphone invalide';
      }
      if (!formData.sexe) {
        newErrors.sexe = 'Le sexe est requis';
      }
      if (!formData.age?.toString().trim()) {
        newErrors.age = "L'âge est requis";
      }
    }

    // Validation des informations consultation (toujours requises)
    if (!formData.motif?.trim()) {
      newErrors.motif = 'Le motif de consultation est requis';
    }
    if (formData.motif === 'autre' && !formData.autre_motif?.trim()) {
      newErrors.autre_motif = 'Veuillez préciser le motif de consultation';
    }
    if (formData.montant && isNaN(Number(formData.montant))) {
      newErrors.montant = 'Le montant doit être un nombre valide';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // FIX 4: Removed onClick from the submit button — the form's onSubmit handles submission.
  // This prevents the double-submission bug.
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (!validateAll()) {
      return;
    }

    // Vérifier la limite de patients avant de créer une nouvelle consultation avec un nouveau patient
    if (!editingConsultation && !formData.patient_id && window.checkSubscriptionLimit) {
      const canCreatePatient = window.checkSubscriptionLimit('patients');
      if (!canCreatePatient) {
        return; // L'alerte est déjà affichée par la fonction
      }
    }

    setLoading(true);

    try {
      // Préparer les données complètes pour la consultation (patient + consultation)
      const consultationData = {
        // Informations patient (stockées dans consultations)
        nom: formData.nom?.trim(),
        prenom: formData.prenom?.trim(),
        telephone: formData.telephone?.trim(),
        age: formData.age ? Number(formData.age) : null,
        sexe: formData.sexe,
        profession: formData.profession?.trim() || null,
        adresse: formData.adresse?.trim() || null,
        groupe_sanguin: formData.groupe_sanguin || null,
        poids: formData.poids ? Number(formData.poids) : null,
        taille: formData.taille ? Number(formData.taille) : null,
        tension: formData.tension || null,
        temperature: formData.temperature ? Number(formData.temperature) : null,
        spo2: formData.spo2 ? Number(formData.spo2) : null,
        fc: formData.fc ? Number(formData.fc) : null,
        ddr: formData.ddr || null,
        dpa: formData.dpa || null,
        
        // Informations consultation (avec les bons noms de champs)
        reason: formData.motif,
        autre_motif: formData.autre_motif,
        type_consultation: formData.type_consultation,
        statut: formData.statut || 'consultation_generale',
        equipe_garde: (formData.equipe_garde || personnel?.nom_complet || '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
          .join(', '),
        etablissement_id: etablissementId,
        hdm: formData.hdm,
        cat: formData.cat,
        consultation_fee: formData.montant ? Number(formData.montant) : null,
        montant: formData.montant ? Number(formData.montant) : null,
        payment_status: formData.statut_paiement,
        statut_paiement: formData.statut_paiement,
        
        // Champs médicaux supplémentaires
        glycemie: formData.glycemie || null,
        tdr: formData.tdr || null,
        antecedents_medicaux: formData.antecedents_medicaux || null,
        traitement_recu: formData.traitement_recu || null,

        // Prochain rendez-vous (transfert vers module cible)
        prochain_rdv: formData.prochain_rdv || null,
        rdv:          formData.prochain_rdv || null,
        follow_up_date: formData.prochain_rdv || null,
        
        // Champs automatiques
        doctor_id: personnel?.id || 1,
        consultation_date: formData.date_consultation || new Date().toISOString().split('T')[0],
        consultation_time: formData.heure_consultation
          ? `${formData.heure_consultation}:00`
          : `${new Date().toTimeString().slice(0, 5)}:00`,
        patient_id: formData.patient_id || null
      };


      let response;
      if (editingConsultation) {
        response = await apiService.updateConsultation(editingConsultation.id, consultationData);
        if (response.success) {
          toast.success('Consultation modifiée avec succès');
        }
      } else {
        response = await apiService.createConsultation(consultationData);
        if (response.success) {
          toast.success('Consultation créée avec succès');
        }
      }

      if (response?.success) {
        // Construire l'objet patient à partir de formData (source fiable)
        // puis fusionner avec les données retournées par l'API s'il y en a
        const patientFromForm = {
          id:         formData.patient_id || null,
          nom:        formData.nom?.trim()        || '',
          prenom:     formData.prenom?.trim()      || '',
          age:        formData.age                 || '',
          sexe:       formData.sexe                || '',
          telephone:  formData.telephone?.trim()   || '',
          adresse:    formData.adresse?.trim()      || '',
          profession: formData.profession?.trim()  || '',
          phone:      formData.telephone?.trim()   || '',
          address:    formData.adresse?.trim()      || '',
          gender:     formData.sexe                || '',
        };

        const apiPatient = response.data?.patient || response.patient || {};
        const mergedPatient = { ...patientFromForm, ...apiPatient };

        // S'assurer que telephone et adresse sont toujours présents
        // (l'API peut utiliser des noms de champs différents)
        if (!mergedPatient.telephone && mergedPatient.phone) {
          mergedPatient.telephone = mergedPatient.phone;
        }
        if (!mergedPatient.adresse && mergedPatient.address) {
          mergedPatient.adresse = mergedPatient.address;
        }

        const responseData = {
          statut:  response.data?.statut  || response.statut  || formData.statut || 'consultation_generale',
          patient: mergedPatient,
          data:    response.data?.data    || response.data    || null,
        };
        onSuccess?.(responseData);
        onClose();
        resetForm();
      } else {
        toast.error(response?.message || 'Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      toast.error(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Erreur lors de la sauvegarde'
      );
    } finally {
      setLoading(false);
    }
  }, [formData, editingConsultation, onSuccess, onClose, resetForm, personnel?.id]);

  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  }, [errors]);


  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 backdrop-blur-sm bg-white/30"></div>
      
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl max-h-[90vh] overflow-hidden border border-gray-200 transform transition-all">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                  <Stethoscope className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {editingConsultation ? 'Modifier la consultation' : 'Nouvelle consultation'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {editingConsultation ? 'Mettre à jour les informations' : 'Ajouter une nouvelle consultation'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                disabled={loading}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>


          {/* Scrollable content */}
          <div className="flex flex-col h-[calc(90vh-140px)]">
            {/* Formulaire unifié patient + consultation */}
            <form id="consultation-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                {/* Section Informations Patient */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-4 block">
                    Informations du patient <span className="text-red-500">*</span>
                  </Label>

                  {/* Recherche patient existant pour pré-remplissage (le libellé est porté par le composant) */}
                  {!editingConsultation && (
                    <div className="mb-4">
                      <PatientSearchInput
                        onPatientSelect={handlePatientSelect}
                        loading={loading}
                        label="Rechercher un patient existant (pré-remplit automatiquement)"
                        placeholder="Rechercher un patient par nom, téléphone..."
                      />
                    </div>
                  )}

                  {/* Bandeau du patient sélectionné — les champs restent modifiables en dessous */}
                  {formData.patient_id && !editingConsultation && (
                    <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-teal-600" />
                        </div>
                        <div>
                          <p className="font-medium text-teal-900">{formData.nom} {formData.prenom}</p>
                          <p className="text-sm text-teal-700">Patient existant sélectionné</p>
                        </div>
                      </div>
                      {!editingConsultation && (
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm"
                          className="text-teal-700 hover:bg-teal-100"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              patient_id: '',
                              nom: '',
                              prenom: '',
                              telephone: '',
                              adresse: '',
                              age: '',
                              sexe: '',
                              profession: '',
                              ddr: '',
                              dpa: '',
                              groupe_sanguin: '',
                              antecedents_medicaux: '',
                              poids: '',
                              taille: '',
                              tension: '',
                              temperature: '',
                              spo2: '',
                              fc: ''
                            }));
                          }}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Changer
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Champs patient toujours saisissables (nouveau patient ou patient existant à corriger) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="nom" className="text-sm font-medium text-gray-700">
                        Nom <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="nom"
                        value={formData.nom || ''}
                        onChange={(e) => handleInputChange('nom', e.target.value)}
                        placeholder="Ex: Dupont"
                        className={"mt-1" + (errors.nom ? ' border-red-500' : '')}
                        disabled={loading}
                      />
                      {errors.nom && (
                        <p className="mt-1 text-sm text-red-600">{errors.nom}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="prenom" className="text-sm font-medium text-gray-700">
                        Prénom <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="prenom"
                        value={formData.prenom || ''}
                        onChange={(e) => handleInputChange('prenom', e.target.value)}
                        placeholder="Ex: Jean"
                        className={"mt-1" + (errors.prenom ? ' border-red-500' : '')}
                        disabled={loading}
                      />
                      {errors.prenom && (
                        <p className="mt-1 text-sm text-red-600">{errors.prenom}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="telephone" className="text-sm font-medium text-gray-700">
                        Téléphone <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="telephone"
                        value={formData.telephone || ''}
                        onChange={(e) => handleInputChange('telephone', e.target.value)}
                        placeholder="Ex: 034 12 345 67"
                        className={"mt-1" + (errors.telephone ? ' border-red-500' : '')}
                        disabled={loading}
                      />
                      {errors.telephone && (
                        <p className="mt-1 text-sm text-red-600">{errors.telephone}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="age" className="text-sm font-medium text-gray-700">
                        Âge <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="age"
                        type="number"
                        min="0"
                        value={formData.age || ''}
                        onChange={(e) => handleInputChange('age', e.target.value)}
                        placeholder="Ex: 35"
                        className={"mt-1" + (errors.age ? ' border-red-500' : '')}
                        disabled={loading}
                      />
                      {errors.age && (
                        <p className="mt-1 text-sm text-red-600">{errors.age}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="sexe" className="text-sm font-medium text-gray-700">
                        Sexe <span className="text-red-500">*</span>
                      </Label>
                      <Select value={formData.sexe || ''} onValueChange={(value) => handleInputChange('sexe', value)}>
                        <SelectTrigger className={"mt-1" + (errors.sexe ? ' border-red-500' : '')}>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          {SEXE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.sexe && (
                        <p className="mt-1 text-sm text-red-600">{errors.sexe}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="profession" className="text-sm font-medium text-gray-700">
                        Profession
                      </Label>
                      <Input
                        id="profession"
                        value={formData.profession || ''}
                        onChange={(e) => handleInputChange('profession', e.target.value)}
                        placeholder="Ex: Enseignant"
                        className="mt-1"
                        disabled={loading}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="adresse" className="text-sm font-medium text-gray-700">
                        Adresse
                      </Label>
                      <Input
                        id="adresse"
                        value={formData.adresse || ''}
                        onChange={(e) => handleInputChange('adresse', e.target.value)}
                        placeholder="Ex: Antananarivo, Madagascar"
                        className="mt-1"
                        disabled={loading}
                      />
                    </div>

                    {formData.sexe !== 'M' && (
                      <div>
                        <Label htmlFor="ddr" className="text-sm font-medium text-gray-700">
                          DDR
                        </Label>
                        <Input
                          id="ddr"
                          type="date"
                          value={formData.ddr || ''}
                          onChange={(e) => handleInputChange('ddr', e.target.value)}
                          placeholder="Date dernière règle"
                          className="mt-1"
                          disabled={loading}
                        />
                      </div>
                    )}

                    {formData.sexe !== 'M' && (
                      <div>
                        <Label htmlFor="dpa" className="text-sm font-medium text-gray-700">
                          DPA
                        </Label>
                        <Input
                          id="dpa"
                          type="date"
                          value={formData.dpa || ''}
                          onChange={(e) => handleInputChange('dpa', e.target.value)}
                          placeholder="Date prévue d'accouchement"
                          className="mt-1"
                          disabled={loading}
                        />
                      </div>
                    )}

                    <div className="md:col-span-2">
                      <Label className="text-sm font-medium text-gray-700 mb-3">
                        Signes vitaux
                      </Label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="tension" className="text-sm text-gray-600">
                            Tension (mmHg)
                          </Label>
                          <Input
                            id="tension"
                            type="text"
                            value={formData.tension || ''}
                            onChange={(e) => handleInputChange('tension', e.target.value)}
                            placeholder="Ex: 120/80"
                            className="mt-1"
                            disabled={loading}
                          />
                        </div>

                        <div>
                          <Label htmlFor="temperature" className="text-sm text-gray-600">
                            Température (°C)
                          </Label>
                          <Input
                            id="temperature"
                            type="number"
                            step="0.1"
                            value={formData.temperature || ''}
                            onChange={(e) => handleInputChange('temperature', e.target.value)}
                            placeholder="Ex: 37.5"
                            className="mt-1"
                            disabled={loading}
                          />
                        </div>

                        <div>
                          <Label htmlFor="glycemie" className="text-sm text-gray-600">
                            Glycémie
                          </Label>
                          <Input
                            id="glycemie"
                            type="text"
                            value={formData.glycemie || ''}
                            onChange={(e) => handleInputChange('glycemie', e.target.value)}
                            placeholder="Ex: 1.2 g/L"
                            className="mt-1"
                            disabled={loading}
                          />
                        </div>

                        <div>
                          <Label htmlFor="spo2" className="text-sm text-gray-600">
                            SPO2 (%)
                          </Label>
                          <Input
                            id="spo2"
                            type="number"
                            value={formData.spo2 || ''}
                            onChange={(e) => handleInputChange('spo2', e.target.value)}
                            placeholder="Ex: 98"
                            className="mt-1"
                            disabled={loading}
                          />
                        </div>

                        <div>
                          <Label htmlFor="fc" className="text-sm text-gray-600">
                            FC (bpm)
                          </Label>
                          <Input
                            id="fc"
                            type="number"
                            value={formData.fc || ''}
                            onChange={(e) => handleInputChange('fc', e.target.value)}
                            placeholder="Ex: 72"
                            className="mt-1"
                            disabled={loading}
                          />
                        </div>
                        <div>
  <Label className="text-sm text-gray-600">TDR</Label>
  <div className="mt-2 flex gap-2">
    {[
      { value: 'positif', label: 'Positif', activeClass: 'border-teal-500 bg-teal-50', boxClass: 'bg-teal-500 border-teal-500' },
      { value: 'negatif', label: 'Negatif', activeClass: 'border-red-400 bg-red-50', boxClass: 'bg-red-400 border-red-400' },
    ].map(({ value, label, activeClass, boxClass }) => {
      const isActive = formData.tdr === value;
      return (
        <label
          key={value}
          className={`flex items-center gap-2 px-3 py-2 rounded-md border cursor-pointer text-sm transition-all select-none ${
            isActive ? activeClass : 'border-gray-200 bg-white hover:border-gray-300'
          } ${loading ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <input
            type="checkbox"
            className="hidden"
            checked={isActive}
            onChange={(e) => handleInputChange('tdr', e.target.checked ? value : '')}
            disabled={loading}
          />
          <span className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border-[1.5px] transition-all ${
            isActive ? boxClass : 'border-gray-300'
          }`}>
            {isActive && (
              <svg width="10" height="10" viewBox="0 0 10 10">
                <polyline points="1.5,5 4,7.5 8.5,2" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </span>
          {label}
        </label>
      );
    })}
  </div>
</div>

                      </div>
                    </div>

                    {/* Informations médicales complémentaires */}
                    <div className="md:col-span-2">
                      <Label className="text-sm font-medium text-gray-700 mb-3">
                        Informations médicales complémentaires
                      </Label>
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <Label htmlFor="antecedents_medicaux" className="text-sm text-gray-600">
                            Antécédents médicaux
                          </Label>
                          <Textarea
                            id="antecedents_medicaux"
                            value={formData.antecedents_medicaux || ''}
                            onChange={(e) => handleInputChange('antecedents_medicaux', e.target.value)}
                            placeholder="Antécédents médicaux du patient (diabète, hypertension, allergies, etc.)"
                            className="mt-1"
                            rows={3}
                            disabled={loading}
                          />
                        </div>

                        <div>
                          <Label htmlFor="traitement_recu" className="text-sm text-gray-600">
                            Traitement déjà reçu
                          </Label>
                          <Textarea
                            id="traitement_recu"
                            value={formData.traitement_recu || ''}
                            onChange={(e) => handleInputChange('traitement_recu', e.target.value)}
                            placeholder="Traitements ou médicaments déjà pris par le patient avant cette consultation"
                            className="mt-1"
                            rows={3}
                            disabled={loading}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section Consultation */}
                <div className="border-t border-gray-200 pt-6">
                  <Label className="text-sm font-medium text-gray-700 mb-4 block">
                    Détails de la consultation <span className="text-red-500">*</span>
                  </Label>
                  <div>
                    <Label htmlFor="motif" className="text-sm font-medium text-gray-700">
                      Motif de consultation <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.motif}
                      onValueChange={(value) => handleInputChange('motif', value)}
                      disabled={loading}
                    >
                      <SelectTrigger className={"mt-1" + (errors.motif ? ' border-red-500' : '')}>
                        <SelectValue placeholder="Sélectionner un motif" />
                      </SelectTrigger>
                      <SelectContent>
                        {MOTIFS_CONSULTATION.map((motif) => (
                          <SelectItem key={motif.value} value={motif.value}>
                            {motif.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.motif && (
                      <p className="mt-1 text-sm text-red-600">{errors.motif}</p>
                    )}
                  </div>

                  {formData.motif === 'autre' && (
                    <div>
                      <Label htmlFor="autre_motif" className="text-sm font-medium text-gray-700">
                        Préciser le motif <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="autre_motif"
                        value={formData.autre_motif}
                        onChange={(e) => handleInputChange('autre_motif', e.target.value)}
                        placeholder="Veuillez décrire le motif de consultation..."
                        className={"mt-1" + (errors.autre_motif ? ' border-red-500' : '')}
                        disabled={loading}
                      />
                      {errors.autre_motif && (
                        <p className="mt-1 text-sm text-red-600">{errors.autre_motif}</p>
                      )}
                    </div>
                  )}

                  {/* Statut du patient */}
                  <div>
                    <Label htmlFor="statut">Statut du patient <span className="text-red-500">*</span></Label>
                    <select
                      id="statut"
                      value={formData.statut}
                      onChange={e => handleInputChange('statut', e.target.value)}
                      disabled={loading}
                      className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                    >
                      <option value="consultation_generale">Consultation générale</option>
                      <option value="hospitalise">Hospitalisé</option>
                      <option value="traitement_continue">Traitement continue</option>
                      <option value="echographie">Échographie</option>
                      <option value="analyses">Analyses</option>
                      <option value="planification_familiale">Planification familiale</option>
                      <option value="consultation_prenatale">Consultation prénatale (CPN)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="equipe_garde" className="text-sm font-medium text-gray-700">
                        Équipe de garde / Agent de santé
                      </Label>
                      <Input
                        id="equipe_garde"
                        value={formData.equipe_garde || ''}
                        onChange={(e) => handleInputChange('equipe_garde', e.target.value)}
                        placeholder="Ex: Dr. Marie K., Inf. Jean D."
                        className="mt-1"
                        disabled={loading}
                      />
                      <p className="text-xs text-gray-500 mt-1">Séparez les membres par des virgules</p>
                    </div>
                    <div>
                      <Label htmlFor="prochain_rdv" className="text-sm font-medium text-gray-700">
                        Date du prochain RDV
                      </Label>
                      <Input
                        id="prochain_rdv"
                        type="date"
                        value={formData.prochain_rdv || ''}
                        onChange={(e) => handleInputChange('prochain_rdv', e.target.value)}
                        className="mt-1"
                        disabled={loading}
                        min={formData.date_consultation}
                      />
                      <p className="text-xs text-gray-500 mt-1">Optionnel – pré-remplit le registre de destination</p>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="hdm" className="text-sm font-medium text-gray-700">
                      HDM (Histoire de la maladie)
                    </Label>
                    <Textarea
                      id="hdm"
                      value={formData.hdm}
                      onChange={(e) => handleInputChange('hdm', e.target.value)}
                      placeholder="Histoire de la maladie..."
                      className="mt-1"
                      rows={3}
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label htmlFor="cat" className="text-sm font-medium text-gray-700">
                      CAT
                    </Label>
                    <Textarea
                      id="cat"
                      value={formData.cat}
                      onChange={(e) => handleInputChange('cat', e.target.value)}
                      placeholder="CAT..."
                      className="mt-1"
                      rows={3}
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label htmlFor="statut_paiement" className="text-sm font-medium text-gray-700">
                      Statut de paiement
                    </Label>
                    <Select
                      value={formData.statut_paiement}
                      onValueChange={(value) => handleInputChange('statut_paiement', value)}
                      disabled={loading}
                    >
                      <SelectTrigger id="statut_paiement" className="mt-1">
                        <SelectValue placeholder="Sélectionner le statut" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="paye">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            Payé
                          </div>
                        </SelectItem>
                        <SelectItem value="pending">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                            En attente
                          </div>
                        </SelectItem>
                        <SelectItem value="impaye">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-red-500"></div>
                            Impayé
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.statut_paiement && (
                      <p className="mt-1 text-sm text-red-600">{errors.statut_paiement}</p>
                    )}
                  </div>

                  {/* Aperçu du statut de paiement (réservé à l'administrateur) */}
                  {isAdmin() && (
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-sm font-medium text-gray-700 mb-2">Aperçu du paiement :</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Montant :</span>
                        <span className="text-sm font-semibold text-gray-800">
                          {formData.montant ? `${Number(formData.montant).toLocaleString()} ${devise}` : `Tarif automatique (${devise})`}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-gray-600">Statut :</span>
                        <Badge className={getPaymentStatusColor(formData.statut_paiement)}>
                          {getPaymentStatusLabel(formData.statut_paiement)}
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </form>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Les champs avec <span className="text-red-500">*</span> sont obligatoires
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={loading}
                >
                  Annuler
                </Button>
                {/* type="submit" + form="consultation-form" triggers onSubmit once — no onClick needed */}
                <Button
                  type="submit"
                  form="consultation-form"
                  loading={loading}
                  className="flex items-center gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  {editingConsultation ? 'Modifier' : 'Créer'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}