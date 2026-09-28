import { useState, useEffect, useRef } from 'react';
import { Calendar, User, Phone, MapPin, FileText, DollarSign, CheckCircle2, Plus, Trash2, Sparkles, Stethoscope } from 'lucide-react';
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
  medecin_prescripteur: '',
  renseignement_clinique: '',
  type_analyse: 'MICROBIOLOGIE',
  technicien: 'TECHNICIEN SUPERIEUR EN BIOLOGIE MEDICALE',
  conclusion: '',
  examens: [],
};

const makeExamen = (nom = '', resultat = '') => ({
  _uid: Math.random().toString(36).slice(2),
  nom_examen: nom,
  resultat: resultat,
});

const MODELE_FROTTIS = `Sécrétion vaginale
Couleur : blanchâtre
Aspect : caillebottée
Abondance : nombreux

Examen cytologique
Trichomonas : absents
Leucocytes : rares
Hématies : absentes
Cellules épithéliales : quelques

Examen microscopique après coloration de gram
Flore de doderleïn : absentes
Clue cells : absents
Diplocoques intra et extra leucocytaires : absents
Levures et filaments mycéliens : nombreux
Absence des germes visibles

Après culture
Candida albicans (+++)

Antibiogramme
Néant.`;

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
  const bottomRef = useRef(null);
  const addBtnRef = useRef(null);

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
        medecin_prescripteur: editingAnalyse.medecin_prescripteur || '',
        renseignement_clinique: editingAnalyse.renseignement_clinique || '',
        type_analyse: editingAnalyse.type_analyse || 'MICROBIOLOGIE',
        technicien: editingAnalyse.technicien || 'TECHNICIEN SUPERIEUR EN BIOLOGIE MEDICALE',
        conclusion: editingAnalyse.conclusion || '',
        examens: editingAnalyse.examens && editingAnalyse.examens.length > 0
          ? editingAnalyse.examens.map(e => ({
              _uid: e.id ? String(e.id) : Math.random().toString(36).slice(2),
              id: e.id,
              nom_examen: e.nom_examen || '',
              resultat: e.resultat || '',
            }))
          : [makeExamen('FROTTIS VULVAIRE', MODELE_FROTTIS)],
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
        medecin_prescripteur: defaultValues.medecin_prescripteur || '',
        renseignement_clinique: defaultValues.renseignement_clinique || '',
        examens: [makeExamen('FROTTIS VULVAIRE', MODELE_FROTTIS)],
      });
      if (defaultValues.patient_id && defaultValues.patient) {
        setSelectedPatient(defaultValues.patient);
      }
    } else {
      setFormData({
        ...initialFormData,
        examens: [makeExamen('FROTTIS VULVAIRE', MODELE_FROTTIS)],
      });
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

  // ── Ajouter un examen ────────────────────────────────────────────────────────
  const addExamen = (nom = '', resultat = '') => {
    setFormData(prev => ({
      ...prev,
      examens: [...prev.examens, makeExamen(nom, resultat)],
    }));
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 50);
  };

  // ── Supprimer un examen ─────────────────────────────────────────────────────
  const removeExamen = (index) => {
    setFormData(prev => ({
      ...prev,
      examens: prev.examens.filter((_, i) => i !== index),
    }));
  };

  // ── Mise à jour d'un examen ─────────────────────────────────────────────────
  const handleExamenChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      examens: prev.examens.map((e, i) =>
        i === index ? { ...e, [field]: value } : e
      ),
    }));
  };

  const appliquerModele = (index, modele) => {
    handleExamenChange(index, 'resultat', modele);
    toast.info('Modèle de résultats inséré avec succès');
  };

  // ── Validation ───────────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!formData.nom.trim()) errs.nom = 'Le nom est obligatoire';
    if (!formData.prenom.trim()) errs.prenom = 'Le prénom est obligatoire';

    formData.examens.forEach((e, i) => {
      if (!e.nom_examen.trim()) {
        errs[`examen_${i}_nom`] = 'Le nom de l\'examen est obligatoire';
      }
    });

    if (formData.examens.length === 0) {
      errs.examens = 'Au moins un examen est requis';
    }
    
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
        medecin_prescripteur: formData.medecin_prescripteur.trim() || null,
        renseignement_clinique: formData.renseignement_clinique.trim() || null,
        type_analyse: formData.type_analyse.trim() || 'MICROBIOLOGIE',
        technicien: formData.technicien.trim() || 'TECHNICIEN SUPERIEUR EN BIOLOGIE MEDICALE',
        conclusion: formData.conclusion.trim() || null,
        examens: formData.examens.filter(e => e.nom_examen.trim()).map(e => ({
          nom_examen: e.nom_examen.trim(),
          resultat: e.resultat ? e.resultat.trim() : null,
        })),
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
                  disabled={loading}
                  className={`mt-1.5 bg-white ${errors.nom ? 'border-red-500' : ''}`}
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
                  disabled={loading}
                  className={`mt-1.5 bg-white ${errors.prenom ? 'border-red-500' : ''}`}
                />
                {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
              </div>

              <div>
                <Label htmlFor="sexe" className="text-xs font-semibold text-gray-700">
                  Sexe
                </Label>
                <Select value={formData.sexe} onValueChange={value => handleChange('sexe', value)}>
                  <SelectTrigger className="mt-1.5 bg-white">
                    <SelectValue options={[{ value: 'F', label: 'Féminin (F)' }, { value: 'M', label: 'Masculin (M)' }]} />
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

              <div>
                <Label htmlFor="montant" className="text-xs font-semibold text-gray-700 flex items-center justify-between">
                  <span>Prix / Montant</span>
                  <span className="text-[11px] font-normal text-teal-600">({devise})</span>
                </Label>
                <div className="relative mt-1.5">
                  <Input
                    id="montant"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Ex: 25000"
                    value={formData.montant}
                    onChange={e => handleChange('montant', e.target.value)}
                    disabled={loading}
                    className="bg-white pr-12 font-medium"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-xs font-semibold text-gray-500">
                    {devise}
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="statut_paiement" className="text-xs font-semibold text-gray-700">
                  Statut de paiement
                </Label>
                <Select value={formData.statut_paiement} onValueChange={value => handleChange('statut_paiement', value)}>
                  <SelectTrigger className="mt-1.5 bg-white">
                    <SelectValue options={[{ value: 'non_paye', label: 'Non payé' }, { value: 'recu', label: 'Reçu' }, { value: 'paye', label: 'Payé' }]} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="non_paye">Non payé</SelectItem>
                    <SelectItem value="recu">Reçu</SelectItem>
                    <SelectItem value="paye">Payé</SelectItem>
                  </SelectContent>
                </Select>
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

          {/* Section 2 : Prescription & Discipline */}
          <div className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-800 uppercase tracking-wide">
              <Stethoscope className="h-4 w-4 text-teal-600" />
              <span>2. Prescription &amp; Discipline</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="medecin_prescripteur" className="text-xs font-semibold text-gray-700">
                  Médecin Prescripteur
                </Label>
                <Input
                  id="medecin_prescripteur"
                  placeholder="Ex: Dr RAKOTOZAFY Morin"
                  value={formData.medecin_prescripteur}
                  onChange={e => handleChange('medecin_prescripteur', e.target.value)}
                  disabled={loading}
                  className="mt-1.5 bg-white"
                />
              </div>

              <div>
                <Label htmlFor="renseignement_clinique" className="text-xs font-semibold text-gray-700">
                  Renseignement clinique
                </Label>
                <Input
                  id="renseignement_clinique"
                  placeholder="Ex: Leucorrhée, Bilan de santé..."
                  value={formData.renseignement_clinique}
                  onChange={e => handleChange('renseignement_clinique', e.target.value)}
                  disabled={loading}
                  className="mt-1.5 bg-white"
                />
              </div>

              <div>
                <Label htmlFor="type_analyse" className="text-xs font-semibold text-gray-700">
                  Discipline / Titre d'analyse
                </Label>
                <Input
                  id="type_analyse"
                  placeholder="Ex: MICROBIOLOGIE, HEMATOLOGIE..."
                  value={formData.type_analyse}
                  onChange={e => handleChange('type_analyse', e.target.value)}
                  disabled={loading}
                  className="mt-1.5 bg-white uppercase font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 3 : Examens & Résultats Prescrits */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                  <FileText className="h-4 w-4 text-teal-600" />
                  3. Examens &amp; Résultats Prescrits
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Saisissez les examens et leurs résultats détaillés qui apparaîtront sur le document Word.
                </p>
              </div>
            </div>

            {formData.examens.map((examen, index) => (
              <div key={examen._uid ?? examen.id ?? index} className="border border-teal-200 rounded-xl p-5 space-y-4 bg-white shadow-sm">
                <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-teal-700 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                      Examen {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => appliquerModele(index, MODELE_FROTTIS)}
                      className="text-xs text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-300 px-3 py-1 rounded-md flex items-center gap-1.5 transition-colors hover:bg-teal-100"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                      Insérer modèle Frottis Vulvaire
                    </button>
                  </div>

                  {formData.examens.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeExamen(index)}
                      disabled={loading}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 text-xs flex items-center gap-1 h-8"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Supprimer cet examen
                    </Button>
                  )}
                </div>

                <div>
                  <Label htmlFor={`examen_${index}_nom`} className="text-xs font-semibold text-gray-700">
                    Nom de l'examen <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id={`examen_${index}_nom`}
                    placeholder="Ex: FROTTIS VULVAIRE, ECBU, NFS..."
                    value={examen.nom_examen}
                    onChange={e => handleExamenChange(index, 'nom_examen', e.target.value)}
                    disabled={loading}
                    className={`mt-1.5 font-bold text-gray-900 ${errors[`examen_${index}_nom`] ? 'border-red-500' : ''}`}
                  />
                  {errors[`examen_${index}_nom`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`examen_${index}_nom`]}</p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <Label htmlFor={`examen_${index}_res`} className="text-xs font-semibold text-gray-700">
                      Résultats Détaillés &amp; Constatations
                    </Label>
                    <span className="text-[11px] text-gray-400">Structure : Titre de section ou Clé : Valeur</span>
                  </div>
                  <textarea
                    id={`examen_${index}_res`}
                    rows={7}
                    placeholder="Exemple :&#10;Sécrétion vaginale&#10;Couleur : blanchâtre&#10;Aspect : caillebottée&#10;Abondance : nombreux&#10;&#10;Examen cytologique&#10;Trichomonas : absents&#10;Leucocytes : rares"
                    value={examen.resultat || ''}
                    onChange={e => handleExamenChange(index, 'resultat', e.target.value)}
                    disabled={loading}
                    className="w-full text-xs font-mono rounded-lg border border-gray-300 bg-gray-50/50 p-3.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 leading-relaxed"
                  />
                </div>
              </div>
            ))}

            {errors.examens && (
              <p className="text-red-500 text-sm">{errors.examens}</p>
            )}

            <div ref={addBtnRef}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addExamen('', '')}
                disabled={loading}
                className="flex items-center gap-1.5 w-full justify-center border-dashed border-2 border-teal-300 text-teal-700 hover:bg-teal-50 py-2.5 rounded-xl font-medium"
              >
                <Plus className="h-4 w-4" />
                Ajouter un autre examen
              </Button>
            </div>
            <div ref={bottomRef} />
          </div>

          {/* Section 4 : Conclusion & Signataire */}
          <div className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="technicien" className="text-xs font-semibold text-gray-700">
                Titre du Signataire / Technicien
              </Label>
              <Input
                id="technicien"
                placeholder="Ex: TECHNICIEN SUPERIEUR EN BIOLOGIE MEDICALE"
                value={formData.technicien}
                onChange={e => handleChange('technicien', e.target.value)}
                disabled={loading}
                className="mt-1.5 bg-white text-xs"
              />
            </div>

            <div>
              <Label htmlFor="conclusion" className="text-xs font-semibold text-gray-700">
                Antibiogramme / Conclusion générale
              </Label>
              <Input
                id="conclusion"
                placeholder="Ex: Néant ou sensibilité aux antibiotiques..."
                value={formData.conclusion}
                onChange={e => handleChange('conclusion', e.target.value)}
                disabled={loading}
                className="mt-1.5 bg-white text-xs"
              />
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