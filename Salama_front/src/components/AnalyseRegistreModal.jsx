import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Calendar, User, Phone, MapPin } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/Select.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

// ─── Valeurs initiales ────────────────────────────────────────────────────────
const initialFormData = {
  date_analyse: new Date().toISOString().split('T')[0],
  nom: '',
  prenom: '',
  age: '',
  adresse: '',
  telephone: '',
  statut_paiement: 'non_paye',
  examens: [],
};

const makeExamen = () => ({
  _uid: Math.random().toString(36).slice(2),
  nom_examen: '',
});

// ─── Composant ────────────────────────────────────────────────────────────────
/**
 * AnalyseRegistreModal
 * Props :
 *  - isOpen        : boolean
 *  - onClose       : () => void
 *  - onSuccess     : () => void
 *  - editingAnalyse : object | null  (l'analyse à modifier)
 */
export default function AnalyseRegistreModal({
  isOpen,
  onClose,
  onSuccess,
  editingAnalyse = null,
  defaultValues = null,
}) {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const bottomRef = useRef(null);
  const addBtnRef = useRef(null);

  // ── Pré-remplir si modification ─────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    setErrors({});

    if (editingAnalyse) {
      setFormData({
        date_analyse: editingAnalyse.date_analyse || new Date().toISOString().split('T')[0],
        nom: editingAnalyse.nom || '',
        prenom: editingAnalyse.prenom || '',
        age: editingAnalyse.age || '',
        adresse: editingAnalyse.adresse || '',
        telephone: editingAnalyse.telephone || '',
        statut_paiement: editingAnalyse.statut_paiement || 'non_paye',
        examens: editingAnalyse.examens?.map(e => ({
          _uid: e.id ? String(e.id) : Math.random().toString(36).slice(2),
          id: e.id,
          nom_examen: e.nom_examen || '',
        })) || [],
      });
    } else if (defaultValues) {
      setFormData({
        ...initialFormData,
        nom: defaultValues.nom || '',
        prenom: defaultValues.prenom || '',
        age: defaultValues.age || '',
        telephone: defaultValues.telephone || '',
        adresse: defaultValues.adresse || '',
      });
    } else {
      setFormData(initialFormData);
    }
  }, [isOpen, editingAnalyse, defaultValues]);

  // ── Mise à jour d'un champ ───────────────────────────────────────────────────
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  // ── Ajouter un examen ────────────────────────────────────────────────────────
  const addExamen = () => {
    setFormData(prev => ({
      ...prev,
      examens: [...prev.examens, makeExamen()],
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
        date_analyse: formData.date_analyse,
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        age: formData.age ? parseInt(formData.age) : null,
        adresse: formData.adresse.trim() || null,
        telephone: formData.telephone.trim() || null,
        statut_paiement: formData.statut_paiement,
        examens: formData.examens.filter(e => e.nom_examen.trim()).map(e => ({
          nom_examen: e.nom_examen.trim(),
        })),
      };

      const response = editingAnalyse
        ? await apiService.updateAnalyseRegistre(editingAnalyse.id, payload)
        : await apiService.createAnalyseRegistre(payload);

      if (response.success) {
        toast.success(editingAnalyse ? 'Analyse modifiée avec succès' : 'Analyse créée avec succès');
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
      <DialogContent className="min-w-5xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
            <User className="h-5 w-5 text-blue-600" />
            {editingAnalyse ? 'Modifier l\'analyse' : 'Nouvelle analyse'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informations générales */}
          <div className="space-y-4">
            <h3 className="text-base font-medium text-gray-800">Informations générales</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="date_analyse">Date</Label>
                <Input
                  id="date_analyse"
                  type="date"
                  value={formData.date_analyse}
                  onChange={e => handleChange('date_analyse', e.target.value)}
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="nom">Nom <span className="text-red-500">*</span></Label>
                <Input
                  id="nom"
                  placeholder="Nom du patient"
                  value={formData.nom}
                  onChange={e => handleChange('nom', e.target.value)}
                  disabled={loading}
                  className={errors.nom ? 'border-red-500' : ''}
                />
                {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
              </div>

              <div>
                <Label htmlFor="prenom">Prénom <span className="text-red-500">*</span></Label>
                <Input
                  id="prenom"
                  placeholder="Prénom du patient"
                  value={formData.prenom}
                  onChange={e => handleChange('prenom', e.target.value)}
                  disabled={loading}
                  className={errors.prenom ? 'border-red-500' : ''}
                />
                {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
              </div>

              <div>
                <Label htmlFor="age">Âge</Label>
                <Input
                  id="age"
                  type="number"
                  min="0"
                  max="150"
                  placeholder="Âge en années"
                  value={formData.age}
                  onChange={e => handleChange('age', e.target.value)}
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="telephone">Téléphone</Label>
                <Input
                  id="telephone"
                  placeholder="Numéro de téléphone"
                  value={formData.telephone}
                  onChange={e => handleChange('telephone', e.target.value)}
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="statut_paiement">Statut paiement</Label>
                <Select value={formData.statut_paiement} onValueChange={value => handleChange('statut_paiement', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="non_paye">Non payé</SelectItem>
                    <SelectItem value="recu">Reçu</SelectItem>
                    <SelectItem value="paye">Payé</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-3">
                <Label htmlFor="adresse">Adresse</Label>
                <Input
                  id="adresse"
                  placeholder="Adresse du patient"
                  value={formData.adresse}
                  onChange={e => handleChange('adresse', e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Examens */}
          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-medium text-gray-800">Examens <span className="text-red-500">*</span></h3>
            </div>

            {formData.examens.map((examen, index) => (
              <div key={examen._uid ?? examen.id ?? index} className="border rounded-lg p-4 space-y-3 bg-gray-50">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Examen {index + 1}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeExamen(index)}
                    disabled={loading}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div>
                  <Label htmlFor={`examen_${index}_nom`}>Nom de l'examen <span className="text-red-500">*</span></Label>
                  <Input
                    id={`examen_${index}_nom`}
                    placeholder="Ex: UCBU, Antibiogramme, Créatininémie, HBBIC"
                    value={examen.nom_examen}
                    onChange={e => handleExamenChange(index, 'nom_examen', e.target.value)}
                    disabled={loading}
                    className={errors[`examen_${index}_nom`] ? 'border-red-500' : ''}
                  />
                  {errors[`examen_${index}_nom`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`examen_${index}_nom`]}</p>
                  )}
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
                onClick={addExamen}
                disabled={loading}
                className="flex items-center gap-1 w-full justify-center border-dashed"
              >
                <Plus className="h-4 w-4" />
                Ajouter un examen
              </Button>
            </div>
            <div ref={bottomRef} />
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
            <Button type="submit" loading={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
              {editingAnalyse ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
