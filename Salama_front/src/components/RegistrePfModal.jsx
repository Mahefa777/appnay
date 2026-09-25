import { useState, useEffect, useRef } from 'react';
import { X, Calendar, User, Phone, Briefcase, FileText, Clock, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Textarea } from './ui/Textarea.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import registrePfService from '../services/registrePfService.js';
import PatientSearchInput, { SelectedPatientBadge } from './PatientSearchInput.jsx';
import { apiService } from '../services/api.js';

const initialFormData = {
  patient_id: '',
  date_registre: new Date().toISOString().split('T')[0], // Automatiquement la date du jour
  nom_et_prenom: '',
  age: '',
  add_tel_prof: '',
  agent_sante: '',
  produit_ddr: '',
  ddr_pourcent: '',
  rdv: '',
};

// Fonction pour calculer le statut RDV côté frontend
const calculateRdvStatus = (rdvDate) => {
  if (!rdvDate) return 'non_planifie';
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const rdv = new Date(rdvDate);
  rdv.setHours(0, 0, 0, 0);
  
  if (rdv < today) {
    return 'en_retard';
  } else if (rdv.getTime() === today.getTime()) {
    return 'aujourdhui';
  } else {
    const diffDays = Math.ceil((rdv - today) / (1000 * 60 * 60 * 24));
    if (diffDays <= 3) {
      return 'bientot';
    } else {
      return 'a_venir';
    }
  }
};

// Fonction pour obtenir le libellé du statut RDV
const getRdvStatusLabel = (status) => {
  switch (status) {
    case 'en_retard': return 'En retard';
    case 'aujourdhui': return "Aujourd'hui";
    case 'bientot': return 'Bientôt';
    case 'a_venir': return 'À venir';
    case 'non_planifie': return 'Non planifié';
    default: return 'Inconnu';
  }
};

// Fonction pour obtenir la couleur du statut RDV
const getRdvStatusColor = (status) => {
  switch (status) {
    case 'en_retard': return 'bg-red-100 text-red-800';
    case 'aujourdhui': return 'bg-orange-100 text-orange-800';
    case 'bientot': return 'bg-yellow-100 text-yellow-800';
    case 'a_venir': return 'bg-blue-100 text-blue-800';
    case 'non_planifie': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export default function RegistrePfModal({ isOpen, onClose, onSuccess, editingRegistre, defaultValues, currentPersonnel }) {
  const [formData, setFormData] = useState(initialFormData);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [personnelList, setPersonnelList] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Charger la liste du personnel
  useEffect(() => {
    if (isOpen) {
      apiService.personnel.getAll()
        .then(response => {
          const data = response.data?.data || response.data || [];
          setPersonnelList(Array.isArray(data) ? data : []);
        })
        .catch(() => {});
    }
  }, [isOpen]);

  // Fermer le dropdown au clic extérieur
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
          inputRef.current && !inputRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Obtenir le segment courant (après la dernière virgule)
  const getCurrentSegment = (value) => {
    const parts = value.split(',');
    return parts[parts.length - 1].trim();
  };

  // Remplacer le dernier segment
  const replaceLastSegment = (value, selection) => {
    const parts = value.split(',');
    parts[parts.length - 1] = selection;
    return parts.join(', ');
  };

  // Filtrer les suggestions selon le segment courant
  const filteredSuggestions = personnelList
    .filter(p => {
      const segment = getCurrentSegment(formData.agent_sante).toLowerCase();
      if (!segment) return false;
      const fullName = (p.nom_complet || `${p.prenom || ''} ${p.nom || ''}`.trim()).toLowerCase();
      return fullName.includes(segment) && !formData.agent_sante.split(',').some(existing =>
        existing.trim().toLowerCase() === fullName
      );
    })
    .slice(0, 8);

  // Réinitialiser le formulaire quand la modal s'ouvre/se ferme
  useEffect(() => {
    if (isOpen) {
      setSelectedPatient(null);
      if (editingRegistre) {
        setFormData({
          patient_id: editingRegistre.patient_id || '',
          date_registre: editingRegistre.date_registre || new Date().toISOString().split('T')[0],
          nom_et_prenom: editingRegistre.nom_et_prenom || '',
          age: editingRegistre.age || '',
          add_tel_prof: editingRegistre.add_tel_prof || '',
          agent_sante: editingRegistre.agent_sante || '',
          produit_ddr: editingRegistre.produit_ddr || '',
          ddr_pourcent: editingRegistre.ddr_pourcent || '',
          rdv: editingRegistre.rdv || '',
        });
        // Restaurer le patient déjà lié (édition d'une entrée rattachée)
        if (editingRegistre.patient_id && editingRegistre.patient) {
          setSelectedPatient(editingRegistre.patient);
        }
      } else if (defaultValues) {
        setFormData(prev => ({
          ...prev,
          patient_id: defaultValues.patient_id || '',
          date_registre: defaultValues.date_registre || new Date().toISOString().split('T')[0],
          nom_et_prenom: defaultValues.nom_et_prenom || '',
          age:           defaultValues.age           || '',
          add_tel_prof:  defaultValues.add_tel_prof  || '',
          // Agent de santé pré-rempli depuis l'équipe de garde de la consultation
          agent_sante:   defaultValues.agent_sante   || defaultValues.equipe_garde || currentPersonnel?.nom_complet || '',
          // Date du prochain RDV pré-remplie depuis la consultation
          rdv:           defaultValues.rdv           || defaultValues.prochain_rdv || defaultValues.follow_up_date || '',
        }));
        // Patient transmis depuis la consultation
        if (defaultValues.patient_id && defaultValues.patient) {
          setSelectedPatient(defaultValues.patient);
        } else if (defaultValues.patient_id) {
          setSelectedPatient({
            id: defaultValues.patient_id,
            nom: defaultValues.patient?.nom || defaultValues.nom || '',
            prenom: defaultValues.patient?.prenom || defaultValues.prenom || '',
          });
        }
      } else {
        setFormData({
          ...initialFormData,
          agent_sante: currentPersonnel?.nom_complet || '',
        });
      }
      setErrors({});
      setShowSuggestions(false);
      setActiveSuggestionIndex(-1);
    }
  }, [isOpen, editingRegistre, defaultValues, currentPersonnel]);

  // ⚠️ La colonne `age` est un INT en base : on envoie un entier pur.
  // Extraire les chiffres évite les 500 sur les saisies du type "31 ans".
  const toIntOrNull = (value) => {
    if (value === null || value === undefined) return null;
    const digits = String(value).replace(/\D/g, '');
    if (digits === '') return null;
    const n = parseInt(digits, 10);
    return Number.isFinite(n) ? n : null;
  };

  // Sélection d'un patient existant : pré-remplit les champs du registre
  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setFormData(prev => ({
      ...prev,
      patient_id: patient.id,
      nom_et_prenom: [patient.nom, patient.prenom].filter(Boolean).join(' ').trim() || prev.nom_et_prenom,
      age: toIntOrNull(patient.age) ?? prev.age,
      add_tel_prof: [patient.adresse, patient.telephone, patient.profession]
        .filter(Boolean)
        .join(' / ') || prev.add_tel_prof,
    }));
  };

  const handlePatientClear = () => {
    setSelectedPatient(null);
    setFormData(prev => ({
      ...prev,
      patient_id: '',
      nom_et_prenom: '',
      age: '',
      add_tel_prof: '',
    }));
  };

  // Gérer les changements dans le formulaire
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Gérer le champ agent_sante avec suggestions
  const handleAgentSanteChange = (e) => {
    const value = e.target.value;
    handleInputChange('agent_sante', value);
    setShowSuggestions(true);
    setActiveSuggestionIndex(-1);
  };

  const selectSuggestion = (person) => {
    const name = person.nom_complet || `${person.prenom || ''} ${person.nom || ''}`.trim();
    const currentVal = formData.agent_sante;
    const newVal = replaceLastSegment(currentVal, name);
    handleInputChange('agent_sante', newVal);
    setShowSuggestions(false);
    setActiveSuggestionIndex(-1);
    inputRef.current?.focus();
  };

  const handleAgentSanteKeyDown = (e) => {
    if (!showSuggestions || filteredSuggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIndex(prev => (prev < filteredSuggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIndex(prev => (prev > 0 ? prev - 1 : filteredSuggestions.length - 1));
    } else if (e.key === 'Enter' && activeSuggestionIndex >= 0) {
      e.preventDefault();
      selectSuggestion(filteredSuggestions[activeSuggestionIndex]);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  // Valider le formulaire
  const validateForm = () => {
    const newErrors = {};
    if (!formData.nom_et_prenom.trim()) {
      newErrors.nom_et_prenom = 'Le nom et prénom sont obligatoires';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Soumettre le formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      // ── Payload strict : seulement les champs connus du modèle backend ──
      // Les chaînes vides sont converties en null pour les champs date/nullable
      const toNullIfEmpty = (v) => (v === '' || v === undefined ? null : v);
      // `age` est un INT en base : une chaîne ("31 ans") provoquerait un 500
      const toAgeOrNull = (v) => {
        if (v === '' || v === null || v === undefined) return null;
        const digits = String(v).replace(/\D/g, '');
        return digits === '' ? null : parseInt(digits, 10);
      };

      const dataToSubmit = {
        patient_id:    toNullIfEmpty(formData.patient_id),
        date_registre: toNullIfEmpty(formData.date_registre) ?? new Date().toISOString().split('T')[0],
        nom_et_prenom: formData.nom_et_prenom || '',
        age:           toAgeOrNull(formData.age),
        add_tel_prof:  toNullIfEmpty(formData.add_tel_prof),
        agent_sante:   toNullIfEmpty(formData.agent_sante),
        produit_ddr:   toNullIfEmpty(formData.produit_ddr),
        ddr_pourcent:  toNullIfEmpty(formData.ddr_pourcent),
        rdv:           toNullIfEmpty(formData.rdv),
        // etablissement_id est géré côté serveur (header ou auth)
      };

      let response;
      if (editingRegistre) {
        response = await registrePfService.updateRegistrePf(editingRegistre.id, dataToSubmit);
      } else {
        response = await registrePfService.createRegistrePf(dataToSubmit);
      }

      if (response.success) {
        toast.success(editingRegistre ? 'Entrée mise à jour avec succès' : 'Entrée ajoutée avec succès');
        onSuccess();
      } else {
        setErrors({ general: 'Erreur lors de la sauvegarde' });
      }
    } catch (error) {
      console.error('Submit error:', error);
      if (error.response?.status === 422) {
        const validationErrors = error.response.data?.errors || {};
        const errorMessage = error.response.data?.message || 'Veuillez corriger les erreurs ci-dessous';
        // Log détaillé pour debug
        console.error('Validation errors 422:', JSON.stringify(validationErrors, null, 2));
        console.error('Payload envoyé qui a causé l\'erreur – vérifiez les champs date');
        setErrors({ ...validationErrors, general: errorMessage });
        // Afficher les erreurs dans un toast lisible
        const firstError = Object.values(validationErrors)[0];
        if (firstError) {
          toast.error(Array.isArray(firstError) ? firstError[0] : firstError);
        }
      } else {
        setErrors({ general: `Erreur serveur (${error.response?.status || 'réseau'})` });
        toast.error('Erreur de connexion au serveur');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) onClose();
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {editingRegistre ? 'Modifier l\'entrée' : 'Nouvelle entrée - Registre PF'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informations principales */}
          <div className="space-y-4">
            {/* Recherche d'un patient déjà enregistré */}
            <div>
              <PatientSearchInput
                onPatientSelect={handlePatientSelect}
                loading={loading}
                label="Rechercher un patient existant (pré-remplit le nom, l'âge et le contact)"
                placeholder="Rechercher par nom, prénom ou téléphone..."
              />
            </div>

            {selectedPatient ? (
              <SelectedPatientBadge
                patient={selectedPatient}
                onClear={handlePatientClear}
                loading={loading}
                hint="Patient existant lié à cette entrée"
              />
            ) : null}

            <div>
              <Label htmlFor="nom_et_prenom" className="text-sm font-medium text-gray-700">
                Nom et Prénom <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nom_et_prenom"
                value={formData.nom_et_prenom}
                onChange={(e) => handleInputChange('nom_et_prenom', e.target.value)}
                placeholder="Ex: MARIETTE F"
                readOnly={!!selectedPatient}
                className={"mt-1" + (errors.nom_et_prenom ? ' border-red-500' : '') + (selectedPatient ? ' bg-gray-50' : '')}
                disabled={loading}
              />
              {errors.nom_et_prenom && (
                <p className="text-red-500 text-sm mt-1">{errors.nom_et_prenom}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age" className="text-sm font-medium text-gray-700">
                  Âge
                </Label>
                <Input
                  id="age"
                  value={formData.age}
                  onChange={(e) => handleInputChange('age', e.target.value)}
                  placeholder="Ex: 31"
                  inputMode="numeric"
                  className="mt-1"
                  disabled={loading}
                />
                {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
              </div>

              <div>
                <Label htmlFor="rdv" className="text-sm font-medium text-gray-700">
                  Date du prochain RDV
                </Label>
                <Input
                  id="rdv"
                  type="date"
                  value={formData.rdv}
                  onChange={(e) => handleInputChange('rdv', e.target.value)}
                  className="mt-1"
                  disabled={loading}
                  min={formData.date_registre}
                />
                {errors.rdv && <p className="text-red-500 text-sm mt-1">{errors.rdv}</p>}
              </div>
            </div>

            <div>
                <Label htmlFor="add_tel_prof" className="text-sm font-medium text-gray-700">
                  ADD / Téléphone / Profession
                </Label>
                <Textarea
                  id="add_tel_prof"
                  value={formData.add_tel_prof}
                  onChange={(e) => handleInputChange('add_tel_prof', e.target.value)}
                  placeholder="Adresse / Téléphone / Profession"
                  rows={2}
                  className="mt-1"
                  disabled={loading}
                />
                {errors.add_tel_prof && <p className="text-red-500 text-sm mt-1">{errors.add_tel_prof}</p>}
              </div>

            <div className="relative">
              <Label htmlFor="agent_sante" className="text-sm font-medium text-gray-700">
                Agent de santé (Équipe de garde)
              </Label>
              <div className="relative mt-1">
                <Input
                  ref={inputRef}
                  id="agent_sante"
                  value={formData.agent_sante}
                  onChange={handleAgentSanteChange}
                  onFocus={() => { if (getCurrentSegment(formData.agent_sante)) setShowSuggestions(true); }}
                  onKeyDown={handleAgentSanteKeyDown}
                  placeholder="Ex: Inf. Marie K., Dr. Jean D."
                  disabled={loading}
                />
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <div
                    ref={dropdownRef}
                    className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto"
                  >
                    {filteredSuggestions.map((person, index) => {
                      const name = person.nom_complet || `${person.prenom || ''} ${person.nom || ''}`.trim();
                      return (
                        <button
                          key={person.id}
                          type="button"
                          onMouseDown={(e) => { e.preventDefault(); selectSuggestion(person); }}
                          className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-blue-50 ${
                            index === activeSuggestionIndex ? 'bg-blue-50' : ''
                          }`}
                        >
                          <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                          <span className="flex-1 truncate">{name}</span>
                          {person.poste && (
                            <span className="text-xs text-gray-400 capitalize">{person.poste}</span>
                          )}
                          {index === activeSuggestionIndex && (
                            <Check className="h-3.5 w-3.5 text-blue-600 flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Saisissez le nom pour voir les suggestions. Séparez plusieurs agents par des virgules.
              </p>
              {errors.agent_sante && <p className="text-red-500 text-sm mt-1">{errors.agent_sante}</p>}
            </div>
          </div>

          {/* Informations DDR */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Informations DDR
            </h3>

            <div>
                <Label htmlFor="produit_ddr" className="text-sm font-medium text-gray-700">
                  Produit / DDR
                </Label>
                <Input
                  id="produit_ddr"
                  value={formData.produit_ddr}
                  onChange={(e) => handleInputChange('produit_ddr', e.target.value)}
                  placeholder="Ex: DDR 2, Triclo, cl dése..."
                  className="mt-1"
                  disabled={loading}
                />
                {errors.produit_ddr && <p className="text-red-500 text-sm mt-1">{errors.produit_ddr}</p>}
              </div>

            <div>
                <Label htmlFor="ddr_pourcent" className="text-sm font-medium text-gray-700">
                  DDR % (détail DDR + observations)
                </Label>
                <Textarea
                  id="ddr_pourcent"
                  value={formData.ddr_pourcent}
                  onChange={(e) => handleInputChange('ddr_pourcent', e.target.value)}
                  placeholder="Détails DDR et observations"
                  rows={3}
                  className="mt-1"
                  disabled={loading}
                />
                {errors.ddr_pourcent && <p className="text-red-500 text-sm mt-1">{errors.ddr_pourcent}</p>}
              </div>
          </div>

          {/* Aperçu */}
          {formData.nom_et_prenom && (
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Aperçu de l'entrée:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-600">Date (automatique):</span>
                  <span className="ml-2 font-medium">{formData.date_registre}</span>
                </div>
                <div>
                  <span className="text-gray-600">Nom:</span>
                  <span className="ml-2 font-medium">{formData.nom_et_prenom}</span>
                </div>
                {formData.age && (
                  <div>
                    <span className="text-gray-600">Âge:</span>
                    <span className="ml-2 font-medium">{formData.age}</span>
                  </div>
                )}
                {formData.rdv && (
                  <div>
                    <span className="text-gray-600">RDV:</span>
                    <span className="ml-2 font-medium">{formData.rdv}</span>
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getRdvStatusColor(calculateRdvStatus(formData.rdv))}`}>
                      {getRdvStatusLabel(calculateRdvStatus(formData.rdv))}
                    </span>
                  </div>
                )}
                {!formData.rdv && (
                  <div>
                    <span className="text-gray-600">Statut RDV:</span>
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getRdvStatusColor('non_planifie')}`}>
                      {getRdvStatusLabel('non_planifie')}
                    </span>
                  </div>
                )}
                {formData.produit_ddr && (
                  <div className="col-span-2">
                    <span className="text-gray-600">Produit/DDR:</span>
                    <span className="ml-2 font-medium">{formData.produit_ddr}</span>
                  </div>
                )}
                {formData.agent_sante && (
                  <div>
                    <span className="text-gray-600">Agent de santé:</span>
                    <span className="ml-2 font-medium">{formData.agent_sante}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Erreur générale */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="min-w-[120px]"
            >
              {editingRegistre ? 'Mettre à jour' : 'Ajouter'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
