import { useState, useEffect } from 'react';
import { Plus, Trash2, User, Activity, PlusCircle } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

const MEDICAMENTS_SUGGESTIONS = [
  'Perfuseur', 'KT V', 'SBB 65cc', 'Becozyme', 'Gluconate de Ca', 'Vit C', 'Dolmac',
  'Perfalgan', 'Genta', 'Dexa', 'Xone', 'G5', 'AS', 'Oméprazole', 'Al', 'PCT cp',
  'Charbon actif cp', 'Cipro inj', 'Cipro cp'
];

// Ligne vide avec 3 dates par défaut — sans limite
const newLigneVide = () => ({
  medicament: '',
  type: '',
  date_1: '', dose_1: '',
  date_2: '', dose_2: '',
  date_3: '', dose_3: '',
  notes: '',
  _nbDates: 3, // croît dynamiquement sans limite
});

const initialFormData = {
  nom: '', prenom: '', age: '', adresse: '',
  profession: '', telephone: '', ta: '',
  temperature: '', spo2: '', fc: '',
};

const cleanDate = (val) => {
  if (!val) return '';
  return val.includes('T') ? val.split('T')[0] : val.split(' ')[0];
};

// Calculer combien de dates sont remplies pour une ligne (sans limite)
const getNbDatesRemplies = (ligne) => {
  let max = 3;
  let i = 4;
  while (ligne[`date_${i}`] || ligne[`dose_${i}`]) {
    max = i;
    i++;
  }
  return max;
};

export default function TraitementModal({ isOpen, onClose, onSuccess, editingEntry }) {
  const [formData, setFormData] = useState(initialFormData);
  const [lignes, setLignes] = useState([newLigneVide()]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Réinitialiser à la fermeture
  useEffect(() => {
    if (!isOpen) {
      setFormData(initialFormData);
      setLignes([newLigneVide()]);
      setErrors({});
    }
  }, [isOpen]);

  // Pré-remplir en mode édition
  useEffect(() => {
    if (!isOpen) return;
    if (editingEntry) {
      setFormData({
        nom:         editingEntry.nom         || '',
        prenom:      editingEntry.prenom      || '',
        age:         editingEntry.age         || '',
        adresse:     editingEntry.adresse     || '',
        profession:  editingEntry.profession  || '',
        telephone:   editingEntry.telephone   || '',
        ta:          editingEntry.ta          || '',
        temperature: editingEntry.temperature || '',
        spo2:        editingEntry.spo2        || '',
        fc:          editingEntry.fc          || '',
      });
      const lignesSource = editingEntry.traitements ?? [];
      const lignesNettoyees = lignesSource.map(ligne => {
        const l = {
          ...newLigneVide(),
          medicament: ligne.medicament || '',
          type:       ligne.type       || '',
          date_1: cleanDate(ligne.date_1), dose_1: ligne.dose_1 || '',
          date_2: cleanDate(ligne.date_2), dose_2: ligne.dose_2 || '',
          date_3: cleanDate(ligne.date_3), dose_3: ligne.dose_3 || '',
          date_4: cleanDate(ligne.date_4), dose_4: ligne.dose_4 || '',
          date_5: cleanDate(ligne.date_5), dose_5: ligne.dose_5 || '',
          notes: ligne.notes || '',
        };
        l._nbDates = getNbDatesRemplies(l);
        return l;
      });
      setLignes(lignesNettoyees.length > 0 ? lignesNettoyees : [newLigneVide()]);
    } else {
      setFormData(initialFormData);
      setLignes([newLigneVide()]);
    }
  }, [isOpen, editingEntry]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const addLigne = () => setLignes(prev => [...prev, newLigneVide()]);

  const removeLigne = (index) => {
    if (lignes.length > 1) setLignes(prev => prev.filter((_, i) => i !== index));
  };

  // Ajouter une date à une ligne — sans limite
  const addDateToLigne = (index) => {
    setLignes(prev => prev.map((ligne, i) => {
      if (i !== index) return ligne;
      const next = ligne._nbDates + 1;
      // Auto-incrémenter la date : prendre la dernière date saisie + 1 jour
      const lastDate = ligne[`date_${ligne._nbDates}`];
      let nextDate = '';
      if (lastDate) {
        const d = new Date(lastDate);
        d.setDate(d.getDate() + 1);
        nextDate = d.toISOString().split('T')[0];
      }
      return { ...ligne, _nbDates: next, [`date_${next}`]: nextDate, [`dose_${next}`]: '' };
    }));
  };

  const handleLigneChange = (index, field, value) => {
    setLignes(prev =>
      prev.map((ligne, i) => {
        if (i !== index) return ligne;

        const updated = { ...ligne, [field]: value };

        // Si on modifie une date
        if (field.startsWith('date_')) {
          const currentIndex = parseInt(field.split('_')[1]);

          // Auto-incrémenter toutes les dates suivantes
          if (value) {
            for (let n = currentIndex + 1; n <= ligne._nbDates; n++) {
              const d = new Date(value);
              d.setDate(d.getDate() + (n - currentIndex));

              updated[`date_${n}`] = d.toISOString().split('T')[0];
            }
          }
        }

        return updated;
      })
    );
  };

  const selectMedicamentSuggestion = (index, medicament) => {
    handleLigneChange(index, 'medicament', medicament);
  };

  const validate = () => {
    const errs = {};
    if (!formData.nom.trim())    errs.nom    = 'Le nom est requis';
    if (!formData.prenom.trim()) errs.prenom = 'Le prénom est requis';
    if (lignes.filter(l => l.medicament.trim() !== '').length === 0)
      errs.lignes = 'Au moins un médicament est requis';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        nom:        formData.nom.trim(),
        prenom:     formData.prenom.trim(),
        age:        formData.age.trim(),
        adresse:    formData.adresse.trim()    || null,
        profession: formData.profession.trim() || null,
        telephone:  formData.telephone.trim()  || null,
        ta:          formData.ta.trim()          || null,
        temperature: formData.temperature.trim() || null,
        spo2:        formData.spo2.trim()        || null,
        fc:          formData.fc.trim()          || null,
        traitements: lignes
          .filter(l => l.medicament.trim() !== '')
          .map(l => {
            const t = {
              medicament: l.medicament.trim(),
              type:  l.type?.trim()  || null,
              notes: l.notes?.trim() || null,
            };
            // Envoyer toutes les dates dynamiquement (sans limite)
            for (let n = 1; n <= l._nbDates; n++) {
              t[`date_${n}`] = l[`date_${n}`] || null;
              t[`dose_${n}`] = l[`dose_${n}`]?.trim() || null;
            }
            return t;
          }),
      };
      const response = editingEntry
        ? await apiService.updateTraitement(editingEntry.id, payload)
        : await apiService.createTraitement(payload);

      if (response.success) {
        toast.success(editingEntry ? 'Dossier modifié avec succès' : 'Dossier créé avec succès');
        onSuccess();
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

  // En-têtes des colonnes de dates — on prend le max de _nbDates parmi toutes les lignes
  const maxDates = Math.max(...lignes.map(l => l._nbDates), 3);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="min-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
            <User className="h-5 w-5 text-teal-600" />
            {editingEntry ? 'Modifier le dossier de traitement' : 'Nouveau dossier de traitement'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* ── SECTION 1 : Patient ── */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">
              Informations Patient
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="nom">Nom *</Label>
                <Input id="nom" placeholder="ANDRIANANDRASANA" className="mt-1"
                  value={formData.nom} onChange={e => handleInputChange('nom', e.target.value)} disabled={loading} />
                {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
              </div>
              <div>
                <Label htmlFor="prenom">Prénom *</Label>
                <Input id="prenom" placeholder="Jean Claude" className="mt-1"
                  value={formData.prenom} onChange={e => handleInputChange('prenom', e.target.value)} disabled={loading} />
                {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
              </div>
              <div>
                <Label htmlFor="age">Âge</Label>
                <Input id="age" placeholder="18 ans" className="mt-1"
                  value={formData.age} onChange={e => handleInputChange('age', e.target.value)} disabled={loading} />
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
              <Activity className="h-4 w-4 text-teal-600" /> Signes Vitaux
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
            </div>
          </div>

          {/* ── SECTION 3 : Tableau Traitements ── */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider border-b pb-1">
              Traitements
            </h3>

            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    {/* Médicament */}
                    <th className="border-b border-r border-gray-200 px-3 py-2 text-left font-semibold text-gray-700 min-w-[160px]">
                      Médicament
                    </th>
                    {/* Type */}
                    <th className="border-b border-r border-gray-200 px-2 py-2 text-left font-semibold text-gray-700 w-50">
                      Type
                    </th>
                    {/* Colonnes Date/Dose — 3 affichées par défaut, max 5 */}
                    {Array.from({ length: maxDates }, (_, i) => i + 1).map(n => (
                      <th
                        key={`th-date-${n}`}
                        colSpan={2}
                        className="border-b border-r border-gray-200 px-2 py-2 text-center font-semibold text-teal-700 min-w-[200px]"
                      >
                        Date {n} / Dose {n}
                      </th>
                    ))}
                    {/* Actions */}
                    <th className="border-b border-gray-200 px-2 py-2 text-center font-semibold text-gray-700 w-24">
                      Actions
                    </th>
                  </tr>
                  {/* Sous-en-têtes Date / Dose pour chaque colonne */}
                  <tr className="bg-gray-50 text-xs text-gray-500">
                    <th className="border-b border-r border-gray-200 px-3 py-1" />
                    <th className="border-b border-r border-gray-200 px-2 py-1" />
                    {Array.from({ length: maxDates }, (_, i) => i + 1).map(n => (
                      [
                        <th key={`sub-date-${n}`} className="border-b border-r border-gray-200 px-2 py-1 text-center font-normal">
                          Date
                        </th>,
                        <th key={`sub-dose-${n}`} className="border-b border-r border-gray-200 px-2 py-1 text-center font-normal">
                          Dose
                        </th>
                      ]
                    ))}
                    <th className="border-b border-gray-200 px-2 py-1" />
                  </tr>
                </thead>
                <tbody>
                  {lignes.map((ligne, index) => (
                    <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>

                      {/* Médicament avec suggestions */}
                      <td className="border-b border-r border-gray-200 px-2 py-1 align-top">
                        <div className="relative">
                          <Input
                            value={ligne.medicament}
                            onChange={e => handleLigneChange(index, 'medicament', e.target.value)}
                            placeholder="Médicament"
                            disabled={loading}
                            className="w-full h-8 text-sm"
                          />
                          {ligne.medicament === '' && (
                            <div className="absolute z-20 w-56 bg-white border border-gray-200 rounded-md shadow-lg mt-1 max-h-36 overflow-y-auto">
                              {MEDICAMENTS_SUGGESTIONS.map(med => (
                                <button key={med} type="button"
                                  onClick={() => selectMedicamentSuggestion(index, med)}
                                  className="w-full text-left px-3 py-1.5 hover:bg-teal-50 text-sm"
                                  disabled={loading}
                                >
                                  {med}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Type */}
                      <td className="border-b border-r border-gray-200 px-1 py-1">
                        <Input
                          value={ligne.type}
                          onChange={e => handleLigneChange(index, 'type', e.target.value)}
                          placeholder="cp/inj"
                          disabled={loading}
                          className="w-full h-8 text-sm"
                        />
                      </td>

                      {/* Colonnes Date + Dose — afficher jusqu'à _nbDates, griser le reste */}
                      {Array.from({ length: maxDates }, (_, i) => i + 1).map(n => {
                        const visible = n <= ligne._nbDates;
                        return [
                          <td key={`date-${index}-${n}`} className="border-b border-r border-gray-200 px-1 py-1">
                            {visible ? (
                              <Input
                                type="date"
                                value={ligne[`date_${n}`]}
                                onChange={e => handleLigneChange(index, `date_${n}`, e.target.value)}
                                disabled={loading}
                                className="w-full h-8 text-xs"
                              />
                            ) : (
                              <div className="h-8 bg-gray-100 rounded opacity-40" />
                            )}
                          </td>,
                          <td key={`dose-${index}-${n}`} className="border-b border-r border-gray-200 px-1 py-1">
                            {visible ? (
                              <Input
                                value={ligne[`dose_${n}`]}
                                onChange={e => handleLigneChange(index, `dose_${n}`, e.target.value)}
                                placeholder="dose"
                                disabled={loading}
                                className="w-16 h-8 text-sm text-center"
                              />
                            ) : (
                              <div className="h-8 bg-gray-100 rounded opacity-40" />
                            )}
                          </td>
                        ];
                      })}

                      {/* Actions : + date et supprimer ligne */}
                      <td className="border-b border-gray-200 px-2 py-1 text-center align-middle">
                        <div className="flex items-center justify-center gap-1">
                          {/* Bouton + date — sans limite */}
                          <button
                            type="button"
                            onClick={() => addDateToLigne(index)}
                            disabled={loading}
                            title="Ajouter une date (auto-incrémentée)"
                            className="p-1 text-teal-600 hover:text-teal-800 hover:bg-teal-50 rounded transition-colors"
                          >
                            <PlusCircle className="h-4 w-4" />
                          </button>
                          {/* Bouton supprimer ligne */}
                          <button
                            type="button"
                            onClick={() => removeLigne(index)}
                            disabled={loading || lignes.length === 1}
                            title="Supprimer ce médicament"
                            className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors disabled:opacity-30"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {errors.lignes && <p className="text-red-500 text-sm">{errors.lignes}</p>}

            <Button type="button" variant="outline" size="sm" onClick={addLigne} disabled={loading}
              className="flex items-center gap-1 border-teal-500 text-teal-600 hover:bg-teal-50">
              <Plus className="h-4 w-4" />
              Ajouter médicament
            </Button>
          </div>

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
            <Button type="submit" disabled={loading} className="bg-teal-600 hover:bg-teal-700 text-white min-w-[120px]">
              {loading
                ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mx-auto" />
                : editingEntry ? 'Mettre à jour' : 'Créer'
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}