import { useState, useEffect, useCallback } from 'react';
import { User, Activity } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Badge } from './ui/Badge.jsx';
import TraitementJourAccordion from './traitement/TraitementJourAccordion.jsx';
import {
  getDateDuJour,
  genererId,
  ajouterJourSuivant,
} from '../utils/traitementUtils.js';
import apiService from '../services/apiService.js';
import PatientSearchInput, { SelectedPatientBadge } from './PatientSearchInput.jsx';
import { toast } from 'sonner';

const initialFormData = {
  patient_id: '',
  nom: '', prenom: '', age: '', sexe: '',
  adresse: '', profession: '', telephone: '', ta: '',
  temperature: '', spo2: '', fc: '', glycemie: '',
};

function creerPremierJour() {
  return {
    id: 'jour-1',
    numero: 1,
    date: getDateDuJour(),
    medicaments: [],
  };
}

function nouveauMedicament() {
  return {
    id: genererId('med'),
    nom: '',
    administrations: [],
    nbr_jours: 1,
  };
}

export default function TraitementModal({ isOpen, onClose, onSuccess, editingEntry, defaultValues, statut: statutProp }) {
  const [formData, setFormData] = useState(initialFormData);
  const [jours, setJours] = useState([creerPremierJour()]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) {
      setFormData(initialFormData);
      setJours([creerPremierJour()]);
      setSelectedPatient(null);
      setErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (editingEntry) {
      const rawTraitements = editingEntry.traitements?.data ?? editingEntry.traitements ?? [];
      const joursMap = {};

      rawTraitements.forEach((t, idx) => {
        const fallbackDate = t.date ? String(t.date).split('T')[0] : getDateDuJour();
        const administrations = [];

        for (let i = 1; i <= 5; i += 1) {
          const dateValue = t[`date_${i}`];
          const doseValue = t[`dose_${i}`];
          if (dateValue || doseValue != null) {
            administrations.push({
              id: `adm-${t.id || idx}-${i}`,
              heure: t.heure_prise || '',
              dose: doseValue != null ? String(doseValue) : '',
              date: dateValue ? String(dateValue).split('T')[0] : fallbackDate,
              index: i - 1,
            });
          }
        }

        if (administrations.length === 0 && (fallbackDate || t.qte != null || t.heure_prise)) {
          administrations.push({
            id: `adm-${t.id || idx}-fallback`,
            heure: t.heure_prise || '',
            dose: t.qte != null ? String(t.qte) : '',
            date: fallbackDate,
            index: 0,
          });
        }

        administrations.forEach((adm) => {
          const dateStr = adm.date || getDateDuJour();
          if (!joursMap[dateStr]) {
            const jourNum = Object.keys(joursMap).length + 1;
            joursMap[dateStr] = {
              id: `jour-${jourNum}`,
              numero: jourNum,
              date: dateStr,
              medicaments: [],
            };
          }
          const jour = joursMap[dateStr];
          let med = jour.medicaments.find(m => m.nom === (t.medicament || ''));
          if (!med) {
            med = {
              id: `med-${jour.numero}-${jour.medicaments.length + 1}-${idx}`,
              nom: t.medicament || '',
              administrations: [],
              nbr_jours: t.nbr_jours ?? 1,
            };
            jour.medicaments.push(med);
          }
          med.administrations[adm.index] = {
            id: adm.id,
            heure: adm.heure,
            dose: adm.dose,
          };
        });
      });

      const joursReconstruits = Object.values(joursMap)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(j => ({ ...j, medicaments: j.medicaments.map(m => ({ ...m, administrations: m.administrations || [] })) }));

      setFormData({
        patient_id:   editingEntry.patient_id   || '',
        nom:         editingEntry.nom         || '',
        prenom:      editingEntry.prenom      || '',
        age:         editingEntry.age         || '',
        sexe:        editingEntry.sexe        || '',
        adresse:     editingEntry.adresse     || '',
        profession:  editingEntry.profession  || '',
        telephone:   editingEntry.telephone   || '',
        ta:          editingEntry.ta          || '',
        temperature: editingEntry.temperature || '',
        spo2:        editingEntry.spo2        || '',
        fc:          editingEntry.fc          || '',
        glycemie:    editingEntry.glycemie    || '',
        statut:      editingEntry.statut      || 'traitement_continue',
      });
      if (editingEntry.patient_id && editingEntry.patient) {
        setSelectedPatient(editingEntry.patient);
      }
      setJours(joursReconstruits.length > 0 ? joursReconstruits : [creerPremierJour()]);
    } else if (defaultValues) {
      setFormData({
        patient_id:   defaultValues.patient_id   || '',
        nom:         defaultValues.nom         || '',
        prenom:      defaultValues.prenom      || '',
        age:         defaultValues.age         || '',
        sexe:        defaultValues.sexe        || '',
        adresse:     defaultValues.adresse     || '',
        profession:  defaultValues.profession  || '',
        telephone:   defaultValues.telephone   || '',
        ta:          defaultValues.ta          || defaultValues.tension || '',
        temperature: defaultValues.temperature || '',
        spo2:        defaultValues.spo2        || '',
        fc:          defaultValues.fc          || '',
        glycemie:    defaultValues.glycemie    || '',
        statut:      defaultValues.statut      || 'traitement_continue',
      });
      if (defaultValues.patient_id && defaultValues.patient) {
        setSelectedPatient(defaultValues.patient);
      }
      setJours([creerPremierJour()]);
    } else {
      setFormData({ ...initialFormData, statut: 'traitement_continue' });
      setJours([creerPremierJour()]);
    }
  }, [isOpen, editingEntry, defaultValues]);

  // Sélection d'un patient existant : pré-remplit la fiche du dossier
  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setFormData(prev => ({
      ...prev,
      patient_id: patient.id,
      nom:    patient.nom    || '',
      prenom: patient.prenom || '',
      age:    patient.age != null && patient.age !== '' ? patient.age : prev.age,
      sexe:   patient.sexe || patient.gender || prev.sexe,
      adresse: patient.adresse || patient.address || '',
      profession: patient.profession || '',
      telephone: patient.telephone || patient.phone || '',
      ta:          patient.tension    || prev.ta,
      temperature: patient.temperature || prev.temperature,
      spo2:        patient.spo2       || prev.spo2,
      fc:          patient.fc         || prev.fc,
      glycemie:    patient.glycemie   || prev.glycemie,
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
      profession: '',
      telephone: '',
    }));
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleAjouterJour = useCallback((jourPrecedent) => {
    setJours(prev => [...prev, ajouterJourSuivant(jourPrecedent)]);
  }, []);

  const handleAjouterMedicament = useCallback((jourId) => {
    setJours(prev =>
      prev.map(j => {
        if (j.id !== jourId) return j;
        return { ...j, medicaments: [...j.medicaments, nouveauMedicament()] };
      })
    );
  }, []);

  const handleUpdateMedicament = useCallback((jourId, medMisAJour) => {
    setJours(prev =>
      prev.map(j => {
        if (j.id !== jourId) return j;
        return {
          ...j,
          medicaments: j.medicaments.map(m =>
            m.id === medMisAJour.id ? medMisAJour : m
          ),
        };
      })
    );
  }, []);

  const validate = () => {
    const errs = {};
    if (!formData.nom.trim())    errs.nom    = 'Le nom est requis';
    if (!formData.prenom.trim()) errs.prenom = 'Le prénom est requis';
    const aUnMedicament = jours.some(j =>
      j.medicaments.some(m => m.nom.trim() !== '')
    );
    if (!aUnMedicament) errs.lignes = 'Au moins un médicament est requis';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const s = (v) => (v !== null && v !== undefined ? String(v) : '');
      // `age` est un INT en base : extraire les chiffres évite les 500
      const age = (v) => {
        if (v === null || v === undefined || v === '') return null;
        const digits = String(v).replace(/\D/g, '');
        return digits === '' ? null : parseInt(digits, 10);
      };

      // Le statut vient de: prop explicite (nouvelle création) > formData.statut (édition existante) > fallback
      const statutFinal = statutProp || formData.statut || 'traitement_continue';
      const isHospitalise = statutFinal === 'hospitalise';

      const traitements = [];

      jours.forEach(jour => {
        jour.medicaments
          .filter(m => m.nom.trim() !== '')
          .forEach(med => {
            const nbrJours = med.nbr_jours ?? 1;
            if (!isHospitalise) {
              // Mode ambulatoire : on doit envoyer exactement 3 administrations (Matin, Midi, Soir) pour préserver les colonnes
              for (let i = 0; i < 3; i++) {
                const adm = med.administrations[i];
                traitements.push({
                  medicament: med.nom.trim(),
                  date: jour.date,
                  qte: adm && adm.dose ? parseInt(adm.dose, 10) || null : null,
                  heure_prise: adm && adm.heure ? adm.heure : null,
                  type_traitement: 'normal',
                  nbr_jours: nbrJours,
                });
              }
            } else if (med.administrations.length > 0) {
              med.administrations.forEach(adm => {
                traitements.push({
                  medicament: med.nom.trim(),
                  date: jour.date,
                  qte: adm.dose ? parseInt(adm.dose, 10) || null : null,
                  heure_prise: adm.heure || null,
                  type_traitement: 'normal',
                  nbr_jours: nbrJours,
                });
              });
            } else {
              traitements.push({
                medicament: med.nom.trim(),
                date: jour.date,
                qte: null,
                heure_prise: null,
                type_traitement: 'normal',
                nbr_jours: nbrJours,
              });
            }
          });
      });


      const payload = {
        patient_id:  formData.patient_id ? Number(formData.patient_id) : null,
        nom:        s(formData.nom).trim(),
        prenom:     s(formData.prenom).trim(),
        age:        age(formData.age),
        sexe:       s(formData.sexe).trim()       || null,
        adresse:    s(formData.adresse).trim()    || null,
        profession: s(formData.profession).trim() || null,
        telephone:  s(formData.telephone).trim()  || null,
        ta:         s(formData.ta).trim()         || null,
        temperature: s(formData.temperature).trim() || null,
        spo2:       s(formData.spo2).trim()        || null,
        fc:         s(formData.fc).trim()          || null,
        glycemie:   s(formData.glycemie || '').trim() || null,
        statut:     statutFinal,
        traitements,
      };

      const response = editingEntry
        ? await apiService.updateTraitement(editingEntry.id, payload)
        : await apiService.createTraitement(payload);

      if (response.success) {
        toast.success(editingEntry ? 'Dossier modifié avec succès' : 'Dossier créé avec succès');
        onSuccess(response.data ?? response);
      } else {
        toast.error(response.message || 'Erreur lors de la sauvegarde');
        setErrors({ general: response.message || 'Erreur' });
      }
    } catch (error) {
      console.error(error);
      toast.error('Erreur de connexion au serveur');
      setErrors({ general: 'Erreur de connexion au serveur' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => { if (!loading) onClose(); };
  if (!isOpen) return null;

  const estDernierJour = (jourId) => {
    const idx = jours.findIndex(j => j.id === jourId);
    return idx === jours.length - 1;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[calc(100vw-1rem)] sm:w-[calc(100vw-2rem)] max-w-6xl max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] p-3 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2 pr-8 text-base sm:text-lg font-semibold">
            <User className="h-5 w-5 shrink-0 text-teal-600" />
            <span className="min-w-0">
              {editingEntry ? 'Modifier le dossier de traitement' : 'Nouveau dossier de traitement'}
            </span>
            {(statutProp || formData.statut) === 'hospitalise' ? (
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                Hospitalisation
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-200">
                Traitement Continu
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">

          {/* ── SECTION 1 : Patient ── */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">
              Informations Patient
            </h3>

            {/* Recherche d'un patient déjà enregistré */}
            <div className="space-y-3">
              <PatientSearchInput
                onPatientSelect={handlePatientSelect}
                loading={loading}
                label="Rechercher un patient existant (pré-remplit l'identité, les contacts et les signes vitaux)"
                placeholder="Rechercher par nom, prénom ou téléphone..."
              />
              {selectedPatient && (
                <SelectedPatientBadge
                  patient={selectedPatient}
                  onClear={handlePatientClear}
                  loading={loading}
                  hint="Patient existant rattaché à ce dossier"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <Label htmlFor="nom">Nom <span className="text-red-500">*</span></Label>
                <Input id="nom" placeholder="ANDRIANANDRASANA" className={"mt-1" + (errors.nom ? ' border-red-500' : '')}
                  value={formData.nom} onChange={e => handleInputChange('nom', e.target.value)}
                  disabled={loading} />
                {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
              </div>
              <div>
                <Label htmlFor="prenom">Prénom <span className="text-red-500">*</span></Label>
                <Input id="prenom" placeholder="Jean Claude" className={"mt-1" + (errors.prenom ? ' border-red-500' : '')}
                  value={formData.prenom} onChange={e => handleInputChange('prenom', e.target.value)}
                  disabled={loading} />
                {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
              </div>
              <div>
                <Label htmlFor="age">Âge</Label>
                <Input id="age" placeholder="18" inputMode="numeric" className="mt-1"
                  value={formData.age} onChange={e => handleInputChange('age', e.target.value)} disabled={loading} />
              </div>
              <div>
                <Label htmlFor="sexe">Sexe</Label>
                <select id="sexe" value={formData.sexe}
                  onChange={e => handleInputChange('sexe', e.target.value)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">—</option>
                  <option value="M">Masculin</option>
                  <option value="F">Féminin</option>
                </select>
              </div>
              <div>
                <Label htmlFor="telephone">Téléphone</Label>
                <Input id="telephone" placeholder="034 56 004 67" className="mt-1"
                  value={formData.telephone} onChange={e => handleInputChange('telephone', e.target.value)} disabled={loading} />
              </div>
              <div>
                <Label htmlFor="adresse">Adresse</Label>
                <Input id="adresse" placeholder="Ambohidona" className="mt-1"
                  value={formData.adresse} onChange={e => handleInputChange('adresse', e.target.value)} disabled={loading} />
              </div>
              <div>
                <Label htmlFor="profession">Profession</Label>
                <Input id="profession" placeholder="Profession" className="mt-1"
                  value={formData.profession} onChange={e => handleInputChange('profession', e.target.value)} disabled={loading} />
              </div>
            </div>
          </div>

          {/* ── SECTION 2 : Signes Vitaux ── */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1 flex items-center gap-2">
              <Activity className="h-4 w-4 shrink-0 text-teal-600" /> Signes Vitaux
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              <div>
                <Label htmlFor="ta">TA</Label>
                <Input id="ta" placeholder="13/7" className="mt-1"
                  value={formData.ta} onChange={e => handleInputChange('ta', e.target.value)} disabled={loading} />
              </div>
              <div>
                <Label htmlFor="temperature">T°</Label>
                <Input id="temperature" placeholder="36.9" className="mt-1"
                  value={formData.temperature} onChange={e => handleInputChange('temperature', e.target.value)} disabled={loading} />
              </div>
              <div>
                <Label htmlFor="spo2">SpO2</Label>
                <Input id="spo2" placeholder="98" className="mt-1"
                  value={formData.spo2} onChange={e => handleInputChange('spo2', e.target.value)} disabled={loading} />
              </div>
              <div>
                <Label htmlFor="fc">FC</Label>
                <Input id="fc" placeholder="88" className="mt-1"
                  value={formData.fc} onChange={e => handleInputChange('fc', e.target.value)} disabled={loading} />
              </div>
              <div>
                <Label htmlFor="glycemie">Glycémie</Label>
                <Input id="glycemie" placeholder="1.10" className="mt-1"
                  value={formData.glycemie} onChange={e => handleInputChange('glycemie', e.target.value)} disabled={loading} />
              </div>
            </div>
          </div>

          {/* ── SECTION 3 : Plan de Traitement (accordéon) ── */}
          <div className="min-w-0 space-y-3 border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">
              Plan de Traitement
            </h3>

            <div className="min-w-0 space-y-2">
              {jours.map((jour, index) => (
                <TraitementJourAccordion
                  key={jour.id}
                  jour={jour}
                  editable
                  estOuvertParDefaut={index === jours.length - 1}
                  onAjouterJour={estDernierJour(jour.id) ? handleAjouterJour : undefined}
                  onUpdateMedicament={handleUpdateMedicament}
                  onAjouterMedicament={handleAjouterMedicament}
                  statut={statutProp}
                />
              ))}
            </div>

            {errors.lignes && <p className="text-red-500 text-sm">{errors.lignes}</p>}
          </div>

          {/* Erreur générale */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Boutons */}
          <div className="sticky bottom-0 z-10 flex flex-col-reverse items-stretch gap-2 border-t bg-white pt-3 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:pt-4">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button type="submit" loading={loading} className="w-full sm:w-auto sm:min-w-30 bg-teal-600 hover:bg-teal-700 text-white">
              {editingEntry ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
