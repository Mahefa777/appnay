import { useState, useEffect } from 'react';
import { Calendar, User, Phone, MapPin, FileText, DollarSign, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/Select.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import apiService from '../services/apiService.js';
import PatientSearchInput, { SelectedPatientBadge } from './PatientSearchInput.jsx';
import { toast } from 'sonner';

// ─── Valeurs initiales ────────────────────────────────────────────────────────
const initialFormData = {
  patient_id: '',
  date_analyse: new Date().toISOString().split('T')[0],
  nom: '',
  prenom: '',
  age: '',
  sexe: 'F',
  adresse: '',
  telephone: '',
  montant: '',
  statut_paiement: 'non_paye',
};

/**
 * AnalyseRegistreModal
 */
export default function AnalyseRegistreModal({
  isOpen,
  onClose,
  onSuccess,
  editingAnalyse = null,
  defaultValues = null,
}) {
  const { devise } = useSettings();
  const [formData, setFormData] = useState(initialFormData);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // ── Pré-remplir si modification ─────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setSelectedPatient(null);

    if (editingAnalyse) {
      setFormData({
        patient_id: editingAnalyse.patient_id || '',
        date_analyse: editingAnalyse.date_analyse || new Date().toISOString().split('T')[0],
        nom: editingAnalyse.nom || '',
        prenom: editingAnalyse.prenom || '',
        age: editingAnalyse.age || '',
        sexe: editingAnalyse.sexe || 'F',
        adresse: editingAnalyse.adresse || '',
        telephone: editingAnalyse.telephone || '',
        montant: editingAnalyse.montant != null ? String(editingAnalyse.montant) : '',
        statut_paiement: editingAnalyse.statut_paiement || 'non_paye',
      });
      if (editingAnalyse.patient_id && editingAnalyse.patient) {
        setSelectedPatient(editingAnalyse.patient);
      }
    } else if (defaultValues) {
      setFormData({
        ...initialFormData,
        patient_id: defaultValues.patient_id || '',
        nom: defaultValues.nom || '',
        prenom: defaultValues.prenom || '',
        age: defaultValues.age || '',
        sexe: defaultValues.sexe || 'F',
        telephone: defaultValues.telephone || '',
        adresse: defaultValues.adresse || '',
        montant: defaultValues.montant != null ? String(defaultValues.montant) : '',
      });
      if (defaultValues.patient_id && defaultValues.patient) {
        setSelectedPatient(defaultValues.patient);
      }
    } else {
      setFormData({ ...initialFormData });
    }
  }, [isOpen, editingAnalyse, defaultValues]);

  // ── Sélection d'un patient déjà enregistré ───────────────────────────────────
  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setFormData(prev => ({
      ...prev,
      patient_id: patient.id,
      nom:    patient.nom    || '',
      prenom: patient.prenom || '',
      age:    patient.age != null && patient.age !== '' ? patient.age : prev.age,
      sexe:   patient.sexe || patient.gender || prev.sexe,
      adresse: patient.adresse  || patient.address  || '',
      telephone: patient.telephone || patient.phone || '',
    }));
  };

  const handlePatientClear = () => {
    setSelectedPatient(null);
    setFormData(prev => ({
      ...prev,
      patient_id: '',
      nom: '',
      prenom: '',
      age: '',
      adresse: '',
      telephone: '',
    }));
  };

  // ── Mise à jour d'un champ ───────────────────────────────────────────────────
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  // ── Validation ───────────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!formData.nom.trim()) errs.nom = 'Le nom est obligatoire';
    if (!formData.prenom.trim()) errs.prenom = 'Le prénom est obligatoire';
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Soumission ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        patient_id: formData.patient_id ? Number(formData.patient_id) : null,
        date_analyse: formData.date_analyse,
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        age: formData.age ? parseInt(formData.age) : null,
        sexe: formData.sexe,
        adresse: formData.adresse.trim() || null,
        telephone: formData.telephone.trim() || null,
        montant: formData.montant !== '' && !isNaN(formData.montant) ? parseFloat(formData.montant) : 0,
        statut_paiement: formData.statut_paiement,
      };

      const response = editingAnalyse
        ? await apiService.updateAnalyseRegistre(editingAnalyse.id, payload)
        : await apiService.createAnalyseRegistre(payload);

      if (response.success) {
        toast.success(editingAnalyse ? 'Analyse modifiée avec succès' : 'Analyse enregistrée avec succès');
        onSuccess();
      } else {
        toast.error(response.message || 'Erreur lors de la sauvegarde');
        setErrors({ general: response.message || 'Erreur lors de la sauvegarde' });
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Erreur de connexion au serveur');
      setErrors({ general: 'Erreur de connexion au serveur' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => { if (!loading) onClose(); };
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-6 md:p-8">
        <DialogHeader className="pb-3 border-b border-gray-100">
          <DialogTitle className="flex items-center gap-2.5 text-xl font-bold text-gray-900">
            <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
              <FileText className="h-5 w-5" />
            </div>
            {editingAnalyse ? 'Modifier l\'analyse médicale' : 'Nouvelle analyse médicale'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          
          {/* Section 1 : Informations Patient & Prélèvement */}
          <div className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-800 uppercase tracking-wide">
              <User className="h-4 w-4 text-teal-600" />
              <span>1. Informations Patient &amp; Prélèvement</span>
            </div>

            {/* Recherche d'un patient déjà enregistré */}
            <div className="space-y-3">
              <PatientSearchInput
                onPatientSelect={handlePatientSelect}
                loading={loading}
                label="Rechercher un patient existant (pré-remplit l'identité et les coordonnées)"
                placeholder="Rechercher par nom, prénom ou téléphone..."
              />
              {selectedPatient && (
                <SelectedPatientBadge
                  patient={selectedPatient}
                  onClear={handlePatientClear}
                  loading={loading}
                  hint="Patient existant lié à cette analyse"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="date_analyse" className="text-xs font-semibold text-gray-700">
                  Date de Prélèvement
                </Label>
                <Input
                  id="date_analyse"
                  type="date"
                  value={formData.date_analyse}
                  onChange={e => handleChange('date_analyse', e.target.value)}
                  disabled={loading}
                  className="mt-1.5 bg-white"
                />
              </div>

              <div>
                <Label htmlFor="nom" className="text-xs font-semibold text-gray-700">
                  Nom du Patient <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nom"
                  placeholder="Ex: HASIMALALA"
                  value={formData.nom}
                  onChange={e => handleChange('nom', e.target.value)}
                  readOnly={!!selectedPatient}
                  disabled={loading}
                  className={`mt-1.5 bg-white ${errors.nom ? 'border-red-500' : ''} ${selectedPatient ? 'bg-gray-100' : ''}`}
                />
                {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
              </div>

              <div>
                <Label htmlFor="prenom" className="text-xs font-semibold text-gray-700">
                  Prénom du Patient <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="prenom"
                  placeholder="Ex: Lovasoa Nicka"
                  value={formData.prenom}
                  onChange={e => handleChange('prenom', e.target.value)}
                  readOnly={!!selectedPatient}
                  disabled={loading}
                  className={`mt-1.5 bg-white ${errors.prenom ? 'border-red-500' : ''} ${selectedPatient ? 'bg-gray-100' : ''}`}
                />
                {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
              </div>

              <div>
                <Label htmlFor="sexe" className="text-xs font-semibold text-gray-700">
                  Sexe
                </Label>
                <Select value={formData.sexe} onValueChange={value => handleChange('sexe', value)}>
                  <SelectTrigger className="mt-1.5 bg-white">
                    <SelectValue placeholder="Sexe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="F">Féminin (F)</SelectItem>
                    <SelectItem value="M">Masculin (M)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="age" className="text-xs font-semibold text-gray-700">
                  Âge
                </Label>
                <Input
                  id="age"
                  type="number"
                  min="0"
                  max="150"
                  placeholder="Âge en années (ex: 23)"
                  value={formData.age}
                  onChange={e => handleChange('age', e.target.value)}
                  disabled={loading}
                  className="mt-1.5 bg-white"
                />
              </div>

              <div>
                <Label htmlFor="telephone" className="text-xs font-semibold text-gray-700">
                  Téléphone
                </Label>
                <Input
                  id="telephone"
                  placeholder="Ex: 034 78 488 26"
                  value={formData.telephone}
                  onChange={e => handleChange('telephone', e.target.value)}
                  disabled={loading}
                  className="mt-1.5 bg-white"
                />
              </div>

              <div className="sm:col-span-1 md:col-span-2">
                <Label htmlFor="adresse" className="text-xs font-semibold text-gray-700">
                  Adresse
                </Label>
                <Input
                  id="adresse"
                  placeholder="Ex: Lot IVB 24 Mahamasina"
                  value={formData.adresse}
                  onChange={e => handleChange('adresse', e.target.value)}
                  disabled={loading}
                  className="mt-1.5 bg-white"
                />
              </div>

              <div className="col-span-1 md:col-span-2 bg-teal-50/70 border border-teal-200 rounded-lg p-3">
                <div className="text-xs font-semibold text-teal-800 flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  Facturation par Examen (Unitaire & Automatique)
                </div>
                <p className="text-[11px] text-teal-700">
                  Chaque examen ajouté sera facturé unitairement et rattaché à la session active du patient en statut <em>"En attente"</em>.
                </p>
              </div>
            </div>
          </div>

          {/* Erreur générale */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Boutons d'actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading} className="px-5">
              Annuler
            </Button>
            <Button type="submit" loading={loading} className="bg-teal-600 hover:bg-teal-700 text-white px-7 font-medium shadow-sm">
              {editingAnalyse ? 'Mettre à jour l\'analyse' : 'Enregistrer l\'analyse'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}