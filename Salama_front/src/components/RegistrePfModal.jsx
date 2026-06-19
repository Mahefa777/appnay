import { useState, useEffect } from 'react';
import { X, Calendar, User, Phone, Briefcase, FileText, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Textarea } from './ui/Textarea.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import registrePfService from '../services/registrePfService.js';

const initialFormData = {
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

export default function RegistrePfModal({ isOpen, onClose, onSuccess, editingRegistre, defaultValues }) {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Réinitialiser le formulaire quand la modal s'ouvre/se ferme
  useEffect(() => {
    if (isOpen) {
      if (editingRegistre) {
        setFormData({
          date_registre: editingRegistre.date_registre || new Date().toISOString().split('T')[0], // Garder la date originale pour l'édition
          nom_et_prenom: editingRegistre.nom_et_prenom || '',
          age: editingRegistre.age || '',
          add_tel_prof: editingRegistre.add_tel_prof || '',
          agent_sante: editingRegistre.agent_sante || '',
          produit_ddr: editingRegistre.produit_ddr || '',
          ddr_pourcent: editingRegistre.ddr_pourcent || '',
          rdv: editingRegistre.rdv || '',
        });
      } else if (defaultValues) {
        setFormData(prev => ({
          ...prev,
          date_registre: defaultValues.date_registre || new Date().toISOString().split('T')[0],
          nom_et_prenom: defaultValues.nom_et_prenom || '',
          age:           defaultValues.age           || '',
          add_tel_prof:  defaultValues.add_tel_prof  || '',
        }));
      } else {
        setFormData(initialFormData);
      }
      setErrors({});
    }
  }, [isOpen, editingRegistre, defaultValues]);

  // Gérer les changements dans le formulaire
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Effacer l'erreur pour ce champ
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Valider le formulaire
  const validateForm = () => {
    const newErrors = {};

    // La date du registre est automatiquement définie, plus besoin de la valider
    if (!formData.nom_et_prenom.trim()) {
      newErrors.nom_et_prenom = 'Le nom et prénom sont obligatoires';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Soumettre le formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const dataToSubmit = {
        ...formData,
        // Ne pas envoyer les champs vides comme null
        age: formData.age || null,
        add_tel_prof: formData.add_tel_prof || null,
        agent_sante: formData.agent_sante || null,
        produit_ddr: formData.produit_ddr || null,
        ddr_pourcent: formData.ddr_pourcent || null,
        rdv: formData.rdv || null,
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
      setErrors({ general: 'Erreur de connexion au serveur' });
    } finally {
      setLoading(false);
    }
  };

  // Fermer la modal
  const handleClose = () => {
    if (!loading) {
      onClose();
    }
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
            <div>
              <Label htmlFor="nom_et_prenom" className="text-sm font-medium text-gray-700">
                Nom et Prénom *
              </Label>
              <Input
                id="nom_et_prenom"
                value={formData.nom_et_prenom}
                onChange={(e) => handleInputChange('nom_et_prenom', e.target.value)}
                placeholder="Ex: MARIETTE F"
                className="mt-1"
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
                  placeholder="Ex: 31 ans"
                  className="mt-1"
                  disabled={loading}
                />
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
            </div>

            <div>
              <Label htmlFor="agent_sante" className="text-sm font-medium text-gray-700">
                Agent de santé (Équipe de garde)
              </Label>
              <Input
                id="agent_sante"
                value={formData.agent_sante}
                onChange={(e) => handleInputChange('agent_sante', e.target.value)}
                placeholder="Ex: Inf. Marie K."
                className="mt-1"
                disabled={loading}
              />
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
              disabled={loading}
              className="min-w-[120px]"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                editingRegistre ? 'Mettre à jour' : 'Ajouter'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
