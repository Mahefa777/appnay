import { useState, useEffect, useRef } from 'react';
import { Package, Plus, Trash2 } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/Select.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

// ─── Valeurs initiales ────────────────────────────────────────────────────────
const initialFormData = {
  nom: '',
  quantite: 1,
  categorie: '',
  observation: '',
  est_ensemble: false,
  composants: [],
};

const makeComposant = () => ({
  _uid: Math.random().toString(36).slice(2),
  nom_composant: '',
  quantite: 1,
  observation: '',
});

// ─── Composant ────────────────────────────────────────────────────────────────
/**
 * MaterielModal
 * Props :
 *  - isOpen        : boolean
 *  - onClose       : () => void
 *  - onSuccess     : () => void
 *  - editingMateriel  : object | null  (le matériel à modifier)
 */
export default function MaterielModal({
  isOpen,
  onClose,
  onSuccess,
  editingMateriel = null,
}) {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [ categories, setCategories] = useState([]);
  const bottomRef = useRef(null);
  const addBtnRef = useRef(null);

  // ── Charger les catégories ───────────────────────────────────────────────────
  useEffect(() => {
    const loadCategories = async () => {
      const response = await apiService.getMaterielCategories();
      if (response.success) {
        setCategories(response.data);
      }
    };
    loadCategories();
  }, []);

  // ── Pré-remplir si modification ─────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    setErrors({});

    if (editingMateriel) {
      setFormData({
        nom: editingMateriel.nom || '',
        quantite: editingMateriel.quantite || 1,
        categorie: editingMateriel.categorie || '',
        observation: editingMateriel.observation || '',
        est_ensemble: editingMateriel.est_ensemble || false,
        composants: editingMateriel.composants?.map(c => ({
          _uid: c.id ? String(c.id) : Math.random().toString(36).slice(2),
          id: c.id,
          nom_composant: c.nom_composant || '',
          quantite: c.quantite || 1,
          observation: c.observation || '',
        })) || [],
      });
    } else {
      setFormData(initialFormData);
    }
  }, [isOpen, editingMateriel]);

  // ── Mise à jour d'un champ ───────────────────────────────────────────────────
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  // ── Ajouter un composant ─────────────────────────────────────────────────────
  const addComposant = () => {
    setFormData(prev => ({
      ...prev,
      composants: [...prev.composants, makeComposant()],
    }));
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 50);
  };

  // ── Supprimer un composant ───────────────────────────────────────────────────
  const removeComposant = (index) => {
    setFormData(prev => ({
      ...prev,
      composants: prev.composants.filter((_, i) => i !== index),
    }));
  };

  // ── Mise à jour d'un composant ───────────────────────────────────────────────
  const handleComposantChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      composants: prev.composants.map((c, i) =>
        i === index ? { ...c, [field]: value } : c
      ),
    }));
  };

  // ── Validation ───────────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!formData.nom.trim()) errs.nom = 'Le nom est obligatoire';
    if (formData.quantite < 0) errs.quantite = 'La quantité doit être positive';
    
    if (formData.est_ensemble) {
      formData.composants.forEach((c, i) => {
        if (!c.nom_composant.trim()) {
          errs[`composant_${i}_nom`] = 'Le nom du composant est obligatoire';
        }
      });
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
        nom: formData.nom.trim(),
        quantite: formData.quantite || 1,
        categorie: formData.categorie || null,
        observation: formData.observation || null,
        est_ensemble: formData.est_ensemble,
        composants: formData.est_ensemble ? formData.composants.filter(c => c.nom_composant.trim()) : [],
      };

      const response = editingMateriel
        ? await apiService.updateMateriel(editingMateriel.id, payload)
        : await apiService.createMateriel(payload);

      if (response.success) {
        toast.success(editingMateriel ? 'Matériel modifié avec succès' : 'Matériel créé avec succès');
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
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">

        {/* En-tête */}
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
            <Package className="h-5 w-5 text-blue-600" />
            {editingMateriel ? 'Modifier le matériel' : 'Nouveau matériel'}
          </DialogTitle>
        </DialogHeader>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Informations générales */}
          <div className="space-y-4">
            <h3 className="text-base font-medium text-gray-800">Informations générales</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nom">Nom du matériel <span className="text-red-500">*</span></Label>
                <Input
                  id="nom"
                  placeholder="Ex: Glucomètre, Boite à pansement"
                  value={formData.nom}
                  onChange={e => handleChange('nom', e.target.value)}
                  disabled={loading}
                  className={errors.nom ? 'border-red-500' : ''}
                />
                {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
              </div>

              <div>
                <Label htmlFor="quantite">Quantité</Label>
                <Input
                  id="quantite"
                  type="number"
                  min="0"
                  value={formData.quantite}
                  onChange={e => handleChange('quantite', parseInt(e.target.value) || 0)}
                  disabled={loading}
                  className={errors.quantite ? 'border-red-500' : ''}
                />
                {errors.quantite && <p className="text-red-500 text-xs mt-1">{errors.quantite}</p>}
              </div>

              <div>
                <Label htmlFor="categorie">Catégorie</Label>
                <Select value={formData.categorie} onValueChange={value => handleChange('categorie', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Aucune</SelectItem>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                    <SelectItem value="Diagnostic">Diagnostic</SelectItem>
                    <SelectItem value="Soins">Soins</SelectItem>
                    <SelectItem value="Accouchement">Accouchement</SelectItem>
                    <SelectItem value="Mobilier">Mobilier</SelectItem>
                    <SelectItem value="Hygiène">Hygiène</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="observation">Observation</Label>
                <Input
                  id="observation"
                  placeholder="Ex: Adulte, Bébé"
                  value={formData.observation}
                  onChange={e => handleChange('observation', e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="est_ensemble"
                checked={formData.est_ensemble}
                onChange={e => handleChange('est_ensemble', e.target.checked)}
                disabled={loading}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
              />
              <Label htmlFor="est_ensemble" className="font-medium">
                C'est un ensemble/kit contenant plusieurs composants
              </Label>
            </div>
          </div>

          {/* Composants (si ensemble) */}
          {formData.est_ensemble && (
            <div className="space-y-4 border-t pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-medium text-gray-800">Composants de l'ensemble</h3>
              </div>

              {formData.composants.map((composant, index) => (
                <div key={composant._uid ?? composant.id ?? index} className="border rounded-lg p-4 space-y-3 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Composant {index + 1}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeComposant(index)}
                      disabled={loading}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <Label htmlFor={`composant_${index}_nom`}>Nom du composant <span className="text-red-500">*</span></Label>
                      <Input
                        id={`composant_${index}_nom`}
                        placeholder="Ex: Pince de Kocher avec griffe"
                        value={composant.nom_composant}
                        onChange={e => handleComposantChange(index, 'nom_composant', e.target.value)}
                        disabled={loading}
                        className={errors[`composant_${index}_nom`] ? 'border-red-500' : ''}
                      />
                      {errors[`composant_${index}_nom`] && (
                        <p className="text-red-500 text-xs mt-1">{errors[`composant_${index}_nom`]}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor={`composant_${index}_quantite`}>Quantité</Label>
                      <Input
                        id={`composant_${index}_quantite`}
                        type="number"
                        min="0"
                        value={composant.quantite}
                        onChange={e => handleComposantChange(index, 'quantite', parseInt(e.target.value) || 0)}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor={`composant_${index}_observation`}>Observation</Label>
                    <Input
                      id={`composant_${index}_observation`}
                      placeholder="Ex: Hampiasaina hanapahana"
                      value={composant.observation}
                      onChange={e => handleComposantChange(index, 'observation', e.target.value)}
                      disabled={loading}
                    />
                  </div>
                </div>
              ))}

              {formData.composants.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  Aucun composant ajouté. Cliquez sur "Ajouter un composant" pour commencer.
                </p>
              )}

              <div ref={addBtnRef}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addComposant}
                  disabled={loading}
                  className="flex items-center gap-1 w-full justify-center border-dashed"
                >
                  <Plus className="h-4 w-4" />
                  Ajouter un composant
                </Button>
              </div>
              <div ref={bottomRef} />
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
            <Button type="submit" loading={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
              {editingMateriel ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>

        </form>
      </DialogContent>
    </Dialog>
  );
}