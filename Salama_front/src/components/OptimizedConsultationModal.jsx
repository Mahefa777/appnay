import { 
  Users, 
  Calendar, 
  CreditCard, 
  Plus,
  X,
  CheckCircle,
  AlertCircle,
  Search,
  Clock,
  DollarSign,
  FileText,
  User,
  Stethoscope,
  Activity
} from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Textarea } from './ui/Textarea.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select.jsx';
import { Label } from './ui/Label.jsx';
import { Badge } from './ui/Badge.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import { getSexeLabel } from '../lib/statusUtils.js';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';

// Options statiques (déplacées hors des hooks)
const MOTIFS_CONSULTATION = [
  { value: 'consultation_generale', label: 'Consultation générale' },
  { value: 'urgence', label: 'Urgence' },
  { value: 'controle', label: 'Contrôle de suivi' },
  { value: 'vaccination', label: 'Vaccination' },
  { value: 'analyse', label: 'Analyse médicale' },
  { value: 'certificat', label: 'Certificat médical' },
  { value: 'autre', label: 'Autre' }
];

const STATUTS_PAIEMENT = [
  { value: 'paye', label: 'Payé', color: 'bg-green-100 text-green-800' },
  { value: 'pending', label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'non_paye', label: 'Impayé', color: 'bg-red-100 text-red-800' }
];

const ONGLETS = [
  { id: 'patient', label: 'Patient', icon: Users },
  { id: 'consultation', label: 'Consultation', icon: Stethoscope },
  { id: 'medical', label: 'Médical', icon: FileText },
  { id: 'paiement', label: 'Paiement', icon: CreditCard }
];

// Optimisation: Component de recherche avec debounce
const PatientSearchInput = ({ onPatientSelect, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef(null);

  // Optimisation: useCallback pour la fonction de recherche
  const searchPatients = useCallback(async (term) => {
    if (!term || term.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await apiService.getPatients({ search: term, limit: 5 });
      if (response.success) {
        setSearchResults(response.data?.data || []);
      }
    } catch (error) {
      console.error('Erreur recherche patients:', error);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Optimisation: debounce pour la recherche
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      searchPatients(searchTerm);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, searchPatients]);

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Rechercher un patient..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
          disabled={loading}
        />
      </div>
      
      {searchResults.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
          {searchResults.map((patient) => (
            <button
              key={patient.id}
              type="button"
              onClick={() => {
                onPatientSelect(patient);
                setSearchTerm('');
                setSearchResults([]);
              }}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3"
              disabled={loading}
            >
              <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-teal-600" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">{patient.nom_complet}</div>
                <div className="text-sm text-gray-500">
                  {patient.telephone} • {patient.age} ans
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
      
      {isSearching && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600 mx-auto"></div>
        </div>
      )}
    </div>
  );
};

export default function OptimizedConsultationModal({ isOpen, onClose, onSuccess, editingConsultation }) {
  const { user } = useAuth();
  const { devise } = useSettings();
  const [loading, setLoading] = useState(false);
  const [activeOnglet, setActiveOnglet] = useState('patient');
  const [formData, setFormData] = useState({
    patient_id: '',
    date_consultation: new Date().toISOString().split('T')[0],
    heure_consultation: new Date().toTimeString().slice(0, 5),
    motif: '',
    type_consultation: 'consultation_generale',
    diagnostic: '',
    symptomes: '',
    traitement: '',
    notes: '',
    montant: '',
    statut_paiement: 'pending',
    medecin_id: user?.id || ''
  });
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [errors, setErrors] = useState({});

  // Optimisation: Reset du formulaire avec useCallback
  const resetForm = useCallback(() => {
    setFormData({
      patient_id: '',
      date_consultation: new Date().toISOString().split('T')[0],
      heure_consultation: new Date().toTimeString().slice(0, 5),
      motif: '',
      type_consultation: 'consultation_generale',
      diagnostic: '',
      symptomes: '',
      traitement: '',
      notes: '',
      montant: '',
      statut_paiement: 'pending',
      medecin_id: user?.id || ''
    });
    setSelectedPatient(null);
    setErrors({});
    setActiveOnglet('patient');
  }, [user?.id]);

  // Optimisation: useEffect pour le chargement initial
  useEffect(() => {
    if (editingConsultation) {
      setFormData({
        ...formData,
        ...editingConsultation,
        date_consultation: editingConsultation.date_consultation || new Date().toISOString().split('T')[0],
        heure_consultation: editingConsultation.heure_consultation || new Date().toTimeString().slice(0, 5)
      });
      setSelectedPatient(editingConsultation.patient);
      setActiveOnglet('consultation');
    } else {
      resetForm();
    }
  }, [editingConsultation, resetForm]);

  // Optimisation: Validation avec useCallback
  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!selectedPatient && !formData.patient_id) {
      newErrors.patient = 'Veuillez sélectionner un patient';
    }

    if (!formData.date_consultation) {
      newErrors.date_consultation = 'La date est requise';
    }

    if (!formData.heure_consultation) {
      newErrors.heure_consultation = 'L\'heure est requise';
    }

    if (!formData.motif) {
      newErrors.motif = 'Le motif est requis';
    }

    if (formData.montant && isNaN(Number(formData.montant))) {
      newErrors.montant = 'Le montant doit être un nombre valide';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [selectedPatient, formData]);

  // Optimisation: Gestion de la soumission avec useCallback
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs du formulaire');
      return;
    }

    setLoading(true);
    try {
      const consultationData = {
        ...formData,
        patient_id: selectedPatient?.id || formData.patient_id,
        montant: formData.montant ? Number(formData.montant) : 0
      };

      let response;
      if (editingConsultation) {
        response = await apiService.updateConsultation(editingConsultation.id, consultationData);
        if (response.success) {
          toast.success('Consultation mise à jour avec succès');
        }
      } else {
        response = await apiService.createConsultation(consultationData);
        if (response.success) {
          toast.success('Consultation créée avec succès');
        }
      }

      if (response.success) {
        onSuccess?.(response.data);
        onClose();
        resetForm();
      }
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  }, [formData, selectedPatient, editingConsultation, validateForm, onSuccess, onClose, resetForm]);

  // Optimisation: Gestion du changement de formulaire avec useCallback
  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Effacer l'erreur quand l'utilisateur commence à taper
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  }, [errors]);

  const handlePatientSelect = useCallback((patient) => {
    setSelectedPatient(patient);
    handleInputChange('patient_id', patient.id);
    setErrors(prev => ({ ...prev, patient: '' }));
  }, [handleInputChange]);

  // Optimisation: Calcul du montant total avec useMemo
  const montantTotal = useMemo(() => {
    return (formData.montant ? Number(formData.montant).toLocaleString() : '0') + ' ' + devise;
  }, [formData.montant, devise]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-white/30">
      <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl max-h-[90vh] overflow-hidden border border-gray-200">
        {/* Header optimisé */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-teal-50 rounded-lg">
                <Stethoscope className="h-6 w-6 text-teal-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingConsultation ? 'Modifier la consultation' : 'Nouvelle consultation'}
                </h2>
                <p className="text-gray-600 text-sm">
                  {editingConsultation ? 'Mettre à jour les informations' : 'Ajouter une nouvelle consultation'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              disabled={loading}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Onglets optimisés */}
        <div className="bg-gray-50 border-b border-gray-200 px-6">
          <div className="flex space-x-1 -mb-px">
            {ONGLETS.map((onglet) => (
              <button
                key={onglet.id}
                onClick={() => setActiveOnglet(onglet.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-medium transition-colors ${
                  activeOnglet === onglet.id
                    ? 'border-teal-500 text-teal-600 bg-white'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
                disabled={loading}
              >
                <onglet.icon className="h-4 w-4" />
                {onglet.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          {/* Onglet Patient */}
          {activeOnglet === 'patient' && (
            <div className="p-6 space-y-6">
              <div>
                <Label htmlFor="patient_search" className="text-sm font-medium text-gray-700">
                  Recherche du patient <span className="text-red-500">*</span>
                </Label>
                <div className="mt-2">
                  <PatientSearchInput 
                    onPatientSelect={handlePatientSelect}
                    loading={loading}
                  />
                  {errors.patient && (
                    <p className="mt-1 text-sm text-red-600">{errors.patient}</p>
                  )}
                </div>
              </div>

              {selectedPatient && (
                <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-teal-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-teal-900">{selectedPatient.nom_complet}</h4>
                      <p className="text-sm text-teal-700">
                        {selectedPatient.telephone} • {selectedPatient.age} ans • {getSexeLabel(selectedPatient.sexe)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPatient(null);
                        handleInputChange('patient_id', '');
                      }}
                      disabled={loading}
                    >
                      Changer
                    </Button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date_consultation" className="text-sm font-medium text-gray-700">
                    Date de consultation <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="date_consultation"
                    type="date"
                    value={formData.date_consultation}
                    onChange={(e) => handleInputChange('date_consultation', e.target.value)}
                    className="mt-1"
                    disabled={loading}
                  />
                  {errors.date_consultation && (
                    <p className="mt-1 text-sm text-red-600">{errors.date_consultation}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="heure_consultation" className="text-sm font-medium text-gray-700">
                    Heure de consultation <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="heure_consultation"
                    type="time"
                    value={formData.heure_consultation}
                    onChange={(e) => handleInputChange('heure_consultation', e.target.value)}
                    className="mt-1"
                    disabled={loading}
                  />
                  {errors.heure_consultation && (
                    <p className="mt-1 text-sm text-red-600">{errors.heure_consultation}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Onglet Consultation */}
          {activeOnglet === 'consultation' && (
            <div className="p-6 space-y-6">
              <div>
                <Label htmlFor="motif" className="text-sm font-medium text-gray-700">
                  Motif de consultation <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.motif}
                  onValueChange={(value) => handleInputChange('motif', value)}
                  disabled={loading}
                >
                  <SelectTrigger className="mt-1">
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

              <div>
                <Label htmlFor="type_consultation" className="text-sm font-medium text-gray-700">
                  Type de consultation
                </Label>
                <Select
                  value={formData.type_consultation}
                  onValueChange={(value) => handleInputChange('type_consultation', value)}
                  disabled={loading}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOTIFS_CONSULTATION.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes" className="text-sm font-medium text-gray-700">
                  Notes de consultation
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Notes générales sur la consultation..."
                  className="mt-1"
                  rows={4}
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Onglet Médical */}
          {activeOnglet === 'medical' && (
            <div className="p-6 space-y-6">
              <div>
                <Label htmlFor="symptomes" className="text-sm font-medium text-gray-700">
                  Symptômes observés
                </Label>
                <Textarea
                  id="symptomes"
                  value={formData.symptomes}
                  onChange={(e) => handleInputChange('symptomes', e.target.value)}
                  placeholder="Décrire les symptômes observés..."
                  className="mt-1"
                  rows={3}
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="diagnostic" className="text-sm font-medium text-gray-700">
                  Diagnostic
                </Label>
                <Textarea
                  id="diagnostic"
                  value={formData.diagnostic}
                  onChange={(e) => handleInputChange('diagnostic', e.target.value)}
                  placeholder="Diagnostic posé..."
                  className="mt-1"
                  rows={3}
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="traitement" className="text-sm font-medium text-gray-700">
                  Traitement prescrit
                </Label>
                <Textarea
                  id="traitement"
                  value={formData.traitement}
                  onChange={(e) => handleInputChange('traitement', e.target.value)}
                  placeholder="Traitement prescrit..."
                  className="mt-1"
                  rows={3}
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Onglet Paiement */}
          {activeOnglet === 'paiement' && (
            <div className="p-6 space-y-6">
              <div>
                <Label htmlFor="montant" className="text-sm font-medium text-gray-700">
                  Montant de la consultation (Ar)
                </Label>
                <Input
                  id="montant"
                  type="number"
                  value={formData.montant}
                  onChange={(e) => handleInputChange('montant', e.target.value)}
                  placeholder="0"
                  className="mt-1"
                  disabled={loading}
                />
                {errors.montant && (
                  <p className="mt-1 text-sm text-red-600">{errors.montant}</p>
                )}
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
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Sélectionner un statut" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUTS_PAIEMENT.map((statut) => (
                      <SelectItem key={statut.value} value={statut.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${statut.color.split(' ')[0]}`}></div>
                          {statut.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {formData.montant && (
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-sm font-medium text-gray-700 mb-2">Aperçu du paiement:</p>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Montant total:</span>
                    <span className="text-lg font-bold text-gray-900">{montantTotal}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-gray-600">Statut:</span>
                    <Badge className={STATUTS_PAIEMENT.find(s => s.value === formData.statut_paiement)?.color}>
                      {STATUTS_PAIEMENT.find(s => s.value === formData.statut_paiement)?.label}
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer optimisé */}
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
              <Button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    {editingConsultation ? 'Modifier' : 'Créer'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
