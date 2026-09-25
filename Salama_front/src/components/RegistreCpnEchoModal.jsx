import { useState, useEffect } from 'react';
import { Heart, Activity, User } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Textarea } from './ui/Textarea.jsx';
import { Label } from './ui/Label.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/Select.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import apiService from '../services/apiService.js';
import PatientSearchInput, { SelectedPatientBadge } from './PatientSearchInput.jsx';
import { toast } from 'sonner';

// ─── Valeurs initiales ────────────────────────────────────────────────────────
const today = () => new Date().toISOString().split('T')[0];

const initialCpn = {
  patient_id: '',
  date_registre: today(), nom: '', prenom: '', age: '', telephone: '',
  adresse: '', profession: '', type: 'CPN', rdv_cpn: '', ddr: '', dpa: '',
  gestite: '', parite: '', avortement: '', sa: '', observations: '',
};

const initialEcho = {
  patient_id: '',
  date_registre: today(), nom: '', prenom: '', age: '', telephone: '',
  adresse: '', profession: '', type: 'Échographie', rdv_echo: '', ddr: '', dpa_echo: '',
  gestite: '', parite: '', avortement: '', sa: '', presentation: '',
  biometrie: '', placenta: '', liquide_amniotique: '', compte_rendu: '', observations: '',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const cleanDate = (val) => {
  if (!val) return '';
  // Enlever la partie heure si présente (ex: "2026-05-11T00:00:00.000000Z" → "2026-05-11")
  return val.includes('T') ? val.split('T')[0] : val.split(' ')[0];
};

const RequiredStar = () => <span className="text-red-500"> *</span>;

// ─── Composant ────────────────────────────────────────────────────────────────
/**
 * RegistreCpnEchoModal
 * Props :
 *  - isOpen        : boolean
 *  - onClose       : () => void
 *  - onSuccess     : () => void
 *  - editingEntry  : object | null  (l'entrée à modifier)
 *  - defaultTab    : 'cpn' | 'echo' (onglet ouvert par défaut, défaut 'cpn')
 */
export default function RegistreCpnEchoModal({
  isOpen,
  onClose,
  onSuccess,
  editingEntry = null,
  defaultTab = 'cpn',
  defaultValues = null,
}) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [formData, setFormData] = useState(initialCpn);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // ── Synchroniser l'onglet par défaut ────────────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  // ── Pré-remplir si modification ─────────────────────────────────────────────
  const buildFormData = (tab, entry) => {
    const defaults = tab === 'cpn' ? initialCpn : initialEcho;
    const base = {
      patient_id:  entry?.patient_id  || defaults.patient_id || '',
      date_registre: cleanDate(entry?.date_registre) || defaults.date_registre,
      nom:        entry?.nom        || defaults.nom,
      prenom:     entry?.prenom     || defaults.prenom,
      age:        entry?.age        || defaults.age,
      telephone:  entry?.telephone  || defaults.telephone,
      adresse:    entry?.adresse    || defaults.adresse,
      profession: entry?.profession || defaults.profession,
      type:       entry?.type       || defaults.type || (tab === 'echo' ? 'Échographie' : 'CPN'),
      gestite:    entry?.gestite    || defaults.gestite,
      parite:     entry?.parite     || defaults.parite,
      avortement: entry?.avortement || defaults.avortement,
      sa:         entry?.sa         || defaults.sa,
      observations: entry?.observations ?? '',
      ...(tab === 'cpn'
        ? {
            rdv_cpn: cleanDate(entry?.rdv_cpn) || defaults.rdv_cpn,
            ddr:     cleanDate(entry?.ddr)     || defaults.ddr,
            dpa:     cleanDate(entry?.dpa)     || defaults.dpa,
          }
        : {
            rdv_echo:          cleanDate(entry?.rdv_echo)  || defaults.rdv_echo,
            ddr:               cleanDate(entry?.ddr)       || defaults.ddr,
            dpa_echo:          cleanDate(entry?.dpa_echo)  || defaults.dpa_echo,
            presentation:      entry?.presentation      || defaults.presentation,
            biometrie:         entry?.biometrie         || defaults.biometrie,
            placenta:          entry?.placenta          || defaults.placenta,
            liquide_amniotique: entry?.liquide_amniotique || defaults.liquide_amniotique,
            compte_rendu:      entry?.compte_rendu      || defaults.compte_rendu,
          }),
    };
    return base;
  };

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setSelectedPatient(null);

    if (editingEntry) {
      const entryTab = editingEntry.type === 'Échographie' ? 'echo' : 'cpn';
      if (activeTab !== entryTab) {
        setActiveTab(entryTab);
      }
      setFormData(buildFormData(entryTab, editingEntry));
      if (editingEntry.patient_id && editingEntry.patient) {
        setSelectedPatient(editingEntry.patient);
      }
    } else if (defaultValues) {
      setFormData({
        ...(activeTab === 'echo' ? initialEcho : initialCpn),
        date_registre: new Date().toISOString().split('T')[0],
        patient_id:  defaultValues.patient_id  || '',
        nom:        defaultValues.nom        || '',
        prenom:     defaultValues.prenom     || '',
        age:        defaultValues.age         || '',
        telephone:  defaultValues.telephone  || '',
        adresse:    defaultValues.adresse    || '',
        profession: defaultValues.profession || '',
        type:       activeTab === 'echo' ? 'Échographie' : 'CPN',
      });
      if (defaultValues.patient_id && defaultValues.patient) {
        setSelectedPatient(defaultValues.patient);
      }
    } else {
      setFormData(activeTab === 'cpn' ? { ...initialCpn } : { ...initialEcho });
    }
  }, [isOpen, editingEntry, activeTab, defaultValues]);

  // ── Sélection d'un patient existant ─────────────────────────────────────────
  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setFormData(prev => ({
      ...prev,
      patient_id: patient.id,
      nom:        patient.nom    || '',
      prenom:     patient.prenom || '',
      age:        patient.age   != null && patient.age !== '' ? patient.age : prev.age,
      telephone:  patient.telephone || patient.phone || '',
      adresse:    patient.adresse   || patient.address  || '',
      profession: patient.profession || '',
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
      telephone: '',
      adresse: '',
      profession: '',
    }));
  };

  // ── Changement d'onglet ─────────────────────────────────────────────────────
  const handleTabChange = (tab) => {
    if (loading) return;
    setActiveTab(tab);
    setErrors({});
    if (editingEntry) {
      setFormData(buildFormData(tab, editingEntry));
    } else {
      setFormData(tab === 'cpn' ? { ...initialCpn } : { ...initialEcho });
    }
  };

  // ── Mise à jour d'un champ ───────────────────────────────────────────────────
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  // ── Validation ───────────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!formData.date_registre) errs.date_registre = 'La date est obligatoire';
    if (!formData.nom.trim())    errs.nom    = 'Le nom est obligatoire';
    if (!formData.prenom.trim()) errs.prenom = 'Le prénom est obligatoire';
    if (!formData.type)          errs.type   = 'Le type est obligatoire';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Soumission ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      // Champs communs
      const base = {
        patient_id:  formData.patient_id ? Number(formData.patient_id) : null,
        date_registre: formData.date_registre,
        nom:        formData.nom.trim(),
        prenom:     formData.prenom.trim(),
        age:        formData.age !== '' && formData.age != null ? Number(formData.age) : null,
        telephone:  formData.telephone  || null,
        adresse:    formData.adresse    || null,
        profession: formData.profession || null,
        type:       formData.type || (activeTab === 'echo' ? 'Échographie' : 'CPN'),
        gestite:    formData.gestite    || null,
        parite:     formData.parite     || null,
        avortement: formData.avortement || null,
        sa:         formData.sa         || null,
        observations: formData.observations || null,
      };

      // Champs spécifiques selon l'onglet
      const payload = activeTab === 'cpn'
        ? { ...base, rdv_cpn: formData.rdv_cpn || null, ddr: formData.ddr || null, dpa: formData.dpa || null }
        : {
            ...base,
            rdv_echo:          formData.rdv_echo          || null,
            ddr:               formData.ddr               || null,
            dpa_echo:          formData.dpa_echo          || null,
            presentation:      formData.presentation      || null,
            biometrie:         formData.biometrie         || null,
            placenta:          formData.placenta          || null,
            liquide_amniotique: formData.liquide_amniotique || null,
            compte_rendu:      formData.compte_rendu      || null,
          };

      // Appel API unifié
      const response = editingEntry
        ? await apiService.updateRegistreCpnEcho(editingEntry.id, payload)
        : await apiService.createRegistreCpnEcho(payload);

      if (response.success) {
        toast.success(editingEntry ? 'Entrée modifiée avec succès' : 'Entrée créée avec succès');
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

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">

        {/* En-tête */}
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
            {activeTab === 'cpn'
              ? <><Heart className="h-5 w-5 text-teal-600" /> {editingEntry ? 'Modifier — Registre CPN' : 'Nouveau — Registre CPN'}</>
              : <><Activity className="h-5 w-5 text-purple-600" /> {editingEntry ? 'Modifier — Registre Echo' : 'Nouveau — Registre Echo'}</>
            }
          </DialogTitle>
        </DialogHeader>

        {/* Onglets CPN / Echo */}
        <div className="flex gap-1 border-b mb-4">
          <button
            type="button"
            onClick={() => handleTabChange('cpn')}
            className={`px-5 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === 'cpn'
                ? 'bg-teal-600 text-white border-b-2 border-teal-600'
                : 'text-gray-500 hover:text-teal-600 hover:bg-teal-50'
            }`}
          >
            <Heart className="inline h-4 w-4 mr-1" />
            CPN
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('echo')}
            className={`px-5 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === 'echo'
                ? 'bg-purple-600 text-white border-b-2 border-purple-600'
                : 'text-gray-500 hover:text-purple-600 hover:bg-purple-50'
            }`}
          >
            <Activity className="inline h-4 w-4 mr-1" />
            Echo
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* ── Section patient (commune aux 2 onglets) ── */}
          <div className="space-y-4">
            <h3 className="text-base font-medium text-gray-800 flex items-center gap-2">
              <User className="h-4 w-4" /> Informations patient
            </h3>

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
                  hint="Patient existant lié à cette entrée"
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Date registre */}
              <div>
                <Label htmlFor="date_registre">Date registre<RequiredStar /></Label>
                <Input id="date_registre" type="date" className={"mt-1" + (errors.date_registre ? ' border-red-500' : '')}
                  value={formData.date_registre}
                  onChange={e => handleChange('date_registre', e.target.value)}
                  disabled={loading} />
                {errors.date_registre && <p className="text-red-500 text-xs mt-1">{errors.date_registre}</p>}
              </div>

              {/* Profession */}
              <div>
                <Label htmlFor="profession">Profession</Label>
                <Input id="profession" placeholder="Ex: Ménagère" className="mt-1"
                  value={formData.profession}
                  onChange={e => handleChange('profession', e.target.value)}
                  disabled={loading} />
              </div>

              <div>
                <Label htmlFor="type">Type<RequiredStar /></Label>
                <Select value={formData.type} onValueChange={value => handleChange('type', value)}>
                  <SelectTrigger id="type" className={"mt-1" + (errors.type ? ' border-red-500' : '')}>
                    <SelectValue placeholder="Sélectionner le type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CPN">CPN</SelectItem>
                    <SelectItem value="Échographie">Échographie</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
              </div>

              {/* Nom */}
              <div>
                <Label htmlFor="nom">Nom<RequiredStar /></Label>
                <Input id="nom" placeholder="Ex: RAKOTO" className={"mt-1" + (errors.nom ? ' border-red-500' : '') + (selectedPatient ? ' bg-gray-50' : '')}
                  value={formData.nom}
                  onChange={e => handleChange('nom', e.target.value)}
                  readOnly={!!selectedPatient}
                  disabled={loading} />
                {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
              </div>

              {/* Prénom */}
              <div>
                <Label htmlFor="prenom">Prénom<RequiredStar /></Label>
                <Input id="prenom" placeholder="Ex: Jeanne" className={"mt-1" + (errors.prenom ? ' border-red-500' : '') + (selectedPatient ? ' bg-gray-50' : '')}
                  value={formData.prenom}
                  onChange={e => handleChange('prenom', e.target.value)}
                  readOnly={!!selectedPatient}
                  disabled={loading} />
                {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
              </div>

              {/* Âge */}
              <div>
                <Label htmlFor="age">Âge</Label>
                <Input id="age" type="number" min="0" placeholder="Ex: 23" className="mt-1"
                  value={formData.age}
                  onChange={e => handleChange('age', e.target.value)}
                  disabled={loading} />
              </div>

              {/* Téléphone */}
              <div>
                <Label htmlFor="telephone">Téléphone</Label>
                <Input id="telephone" placeholder="Ex: 034 12 345 67 / 032 98 765 43" className="mt-1"
                  value={formData.telephone}
                  onChange={e => handleChange('telephone', e.target.value)}
                  disabled={loading} />
              </div>
            </div>

            {/* Adresse pleine largeur */}
            <div>
              <Label htmlFor="adresse">Adresse</Label>
              <Input id="adresse" placeholder="Ex: Lot 12 Bis Antaninarenina" className="mt-1"
                value={formData.adresse}
                onChange={e => handleChange('adresse', e.target.value)}
                disabled={loading} />
            </div>
          </div>

          {/* ── Section CPN ── */}
          {activeTab === 'cpn' && (
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-base font-medium text-teal-700 flex items-center gap-2">
                <Heart className="h-4 w-4" /> Informations CPN
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ddr">DDR (Date Dernières Règles)</Label>
                  <Input id="ddr" type="date" className="mt-1"
                    value={formData.ddr}
                    onChange={e => handleChange('ddr', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="dpa">DPA (Date Prévue Accouchement)</Label>
                  <Input id="dpa" type="date" className="mt-1"
                    value={formData.dpa}
                    onChange={e => handleChange('dpa', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="sa">SA (Semaines d'Aménorrhée)</Label>
                  <Input id="sa" placeholder="Ex: 37 SA" className="mt-1"
                    value={formData.sa}
                    onChange={e => handleChange('sa', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="rdv_cpn">RDV CPN</Label>
                  <Input id="rdv_cpn" type="date" className="mt-1"
                    value={formData.rdv_cpn}
                    onChange={e => handleChange('rdv_cpn', e.target.value)}
                    disabled={loading} />
                </div>
              </div>

              {/* G / P / A */}
              <div>
                <Label>G / P / A (Gestité / Parité / Avortement)</Label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  <Input placeholder="G" value={formData.gestite}
                    onChange={e => handleChange('gestite', e.target.value)} disabled={loading} />
                  <Input placeholder="P" value={formData.parite}
                    onChange={e => handleChange('parite', e.target.value)} disabled={loading} />
                  <Input placeholder="A" value={formData.avortement}
                    onChange={e => handleChange('avortement', e.target.value)} disabled={loading} />
                </div>
              </div>

              <div>
                <Label htmlFor="observations_cpn">Observations</Label>
                <Textarea id="observations_cpn" rows={3} placeholder="Observations médicales..." className="mt-1"
                  value={formData.observations}
                  onChange={e => handleChange('observations', e.target.value)}
                  disabled={loading} />
              </div>
            </div>
          )}

          {/* ── Section Echo ── */}
          {activeTab === 'echo' && (
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-base font-medium text-purple-700 flex items-center gap-2">
                <Activity className="h-4 w-4" /> Informations Echo
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ddr_echo">DDR (Date Dernières Règles)</Label>
                  <Input id="ddr_echo" type="date" className="mt-1"
                    value={formData.ddr}
                    onChange={e => handleChange('ddr', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="dpa_echo">DPA Echo</Label>
                  <Input id="dpa_echo" type="date" className="mt-1"
                    value={formData.dpa_echo}
                    onChange={e => handleChange('dpa_echo', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="sa_echo">SA (Semaines d'Aménorrhée)</Label>
                  <Input id="sa_echo" placeholder="Ex: 37 SA" className="mt-1"
                    value={formData.sa}
                    onChange={e => handleChange('sa', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="rdv_echo">RDV Echo</Label>
                  <Input id="rdv_echo" type="date" className="mt-1"
                    value={formData.rdv_echo}
                    onChange={e => handleChange('rdv_echo', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="presentation">Présentation fœtale</Label>
                  <Input id="presentation" placeholder="Ex: Céphalique" className="mt-1"
                    value={formData.presentation}
                    onChange={e => handleChange('presentation', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="biometrie">Biométrie fœtale</Label>
                  <Input id="biometrie" placeholder="Ex: BIP 85mm" className="mt-1"
                    value={formData.biometrie}
                    onChange={e => handleChange('biometrie', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="placenta">Position du placenta</Label>
                  <Input id="placenta" placeholder="Ex: Fundique antérieur" className="mt-1"
                    value={formData.placenta}
                    onChange={e => handleChange('placenta', e.target.value)}
                    disabled={loading} />
                </div>
                <div>
                  <Label htmlFor="liquide_amniotique">Liquide amniotique</Label>
                  <Input id="liquide_amniotique" placeholder="Ex: Normal" className="mt-1"
                    value={formData.liquide_amniotique}
                    onChange={e => handleChange('liquide_amniotique', e.target.value)}
                    disabled={loading} />
                </div>
              </div>

              {/* G / P / A */}
              <div>
                <Label>G / P / A (Gestité / Parité / Avortement)</Label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  <Input placeholder="G" value={formData.gestite}
                    onChange={e => handleChange('gestite', e.target.value)} disabled={loading} />
                  <Input placeholder="P" value={formData.parite}
                    onChange={e => handleChange('parite', e.target.value)} disabled={loading} />
                  <Input placeholder="A" value={formData.avortement}
                    onChange={e => handleChange('avortement', e.target.value)} disabled={loading} />
                </div>
              </div>

              <div>
                <Label htmlFor="compte_rendu">Compte rendu de l'échographie</Label>
                <Textarea id="compte_rendu" rows={3} placeholder="Compte rendu..." className="mt-1"
                  value={formData.compte_rendu}
                  onChange={e => handleChange('compte_rendu', e.target.value)}
                  disabled={loading} />
              </div>

              <div>
                <Label htmlFor="observations_echo">Observations</Label>
                <Textarea id="observations_echo" rows={3} placeholder="Observations médicales..." className="mt-1"
                  value={formData.observations}
                  onChange={e => handleChange('observations', e.target.value)}
                  disabled={loading} />
              </div>
            </div>
          )}

          {/* Erreur générale */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Boutons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
              Annuler
            </Button>
            <Button
              type="submit"
              loading={loading}
              className={`min-w-[130px] ${activeTab === 'cpn' ? 'bg-teal-600 hover:bg-teal-700' : 'bg-purple-600 hover:bg-purple-700'} text-white`}
            >
              {editingEntry ? 'Mettre à jour' : `Ajouter ${activeTab === 'cpn' ? 'CPN' : 'Echo'}`}
            </Button>
          </div>

        </form>
      </DialogContent>
    </Dialog>
  );
}
