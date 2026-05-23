import { useState, useEffect } from 'react';
import { X, Calendar, User, Phone, Briefcase, FileText, Clock, Activity } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Textarea } from './ui/Textarea.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

const initialFormData = {
  date_registre: new Date().toISOString().split('T')[0], // Automatiquement la date du jour
  nom: '',
  prenom: '',
  age: '',
  telephone: '',
  adresse: '',
  profession: '',
  rdv_echo: '',
  ddr: '',
  dpa_echo: '',
  gestite: '',
  parite: '',
  avortement: '',
  sa: '',
  presentation: '',
  biometrie: '',
  placenta: '',
  liquide_amniotique: '',
  compte_rendu: '',
  observations: '',
};

export default function RegistreEchoModal({ isOpen, onClose, onSuccess, editingEntry }) {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Réinitialiser le formulaire quand la modal s'ouvre/se ferme
  useEffect(() => {
    if (isOpen) {
      if (editingEntry) {
        setFormData({
          date_registre: editingEntry.date_registre || new Date().toISOString().split('T')[0],
          nom: editingEntry.nom || '',
          prenom: editingEntry.prenom || '',
          age: editingEntry.age || '',
          telephone: editingEntry.telephone || '',
          adresse: editingEntry.adresse || '',
          profession: editingEntry.profession || '',
          rdv_echo: editingEntry.rdv_echo || '',
          ddr: editingEntry.ddr || '',
          dpa_echo: editingEntry.dpa_echo || '',
          gestite: editingEntry.gestite || '',
          parite: editingEntry.parite || '',
          avortement: editingEntry.avortement || '',
          sa: editingEntry.sa || '',
          presentation: editingEntry.presentation || '',
          biometrie: editingEntry.biometrie || '',
          placenta: editingEntry.placenta || '',
          liquide_amniotique: editingEntry.liquide_amniotique || '',
          compte_rendu: editingEntry.compte_rendu || '',
          observations: editingEntry.observations || '',
        });
      } else {
        setFormData(initialFormData);
      }
      setErrors({});
    }
  }, [isOpen, editingEntry]);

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

    if (!formData.date_registre) {
      newErrors.date_registre = 'La date du registre est obligatoire';
    }
    if (!formData.nom.trim()) {
      newErrors.nom = 'Le nom est obligatoire';
    }
    if (!formData.prenom.trim()) {
      newErrors.prenom = 'Le prénom est obligatoire';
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
        date_registre: formData.date_registre,
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        age: formData.age || null,
        telephone: formData.telephone || null,
        adresse: formData.adresse || null,
        profession: formData.profession || null,
        rdv_echo: formData.rdv_echo || null,
        ddr: formData.ddr || null,
        dpa_echo: formData.dpa_echo || null,
        gestite: formData.gestite || null,
        parite: formData.parite || null,
        avortement: formData.avortement || null,
        sa: formData.sa || null,
        presentation: formData.presentation || null,
        biometrie: formData.biometrie || null,
        placenta: formData.placenta || null,
        liquide_amniotique: formData.liquide_amniotique || null,
        compte_rendu: formData.compte_rendu || null,
        observations: formData.observations || null,
      };

      let response;
      if (editingEntry) {
        response = await apiService.updateRegistreEcho(editingEntry.id, dataToSubmit);
      } else {
        response = await apiService.createRegistreEcho(dataToSubmit);
      }

      if (response.success) {
        toast.success(editingEntry ? 'Entrée modifiée avec succès' : 'Entrée créée avec succès');
        onSuccess();
      } else {
        toast.error('Erreur lors de la sauvegarde');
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

  // Fermer la modal
  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            {editingEntry ? 'Modifier l\'entrée' : 'Nouvelle entrée - Registre Echo'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section Informations patient */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <User className="h-5 w-5" />
              Informations patient
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date_registre" className="text-sm font-medium text-gray-700">
                  Date registre *
                </Label>
                <Input
                  id="date_registre"
                  type="date"
                  value={formData.date_registre}
                  onChange={(e) => handleInputChange('date_registre', e.target.value)}
                  className="mt-1"
                  disabled={loading}
                />
                {errors.date_registre && (
                  <p className="text-red-500 text-sm mt-1">{errors.date_registre}</p>
                )}
              </div>

              <div>
                <Label htmlFor="profession" className="text-sm font-medium text-gray-700">
                  Profession
                </Label>
                <Input
                  id="profession"
                  value={formData.profession}
                  onChange={(e) => handleInputChange('profession', e.target.value)}
                  placeholder="Ex: Infirmière"
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="nom" className="text-sm font-medium text-gray-700">
                  Nom *
                </Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => handleInputChange('nom', e.target.value)}
                  placeholder="Ex: RAKOTO"
                  className="mt-1"
                  disabled={loading}
                />
                {errors.nom && (
                  <p className="text-red-500 text-sm mt-1">{errors.nom}</p>
                )}
              </div>

              <div>
                <Label htmlFor="prenom" className="text-sm font-medium text-gray-700">
                  Prénom *
                </Label>
                <Input
                  id="prenom"
                  value={formData.prenom}
                  onChange={(e) => handleInputChange('prenom', e.target.value)}
                  placeholder="Ex: Jeanne"
                  className="mt-1"
                  disabled={loading}
                />
                {errors.prenom && (
                  <p className="text-red-500 text-sm mt-1">{errors.prenom}</p>
                )}
              </div>

              <div>
                <Label htmlFor="age" className="text-sm font-medium text-gray-700">
                  Âge
                </Label>
                <Input
                  id="age"
                  value={formData.age}
                  onChange={(e) => handleInputChange('age', e.target.value)}
                  placeholder="Ex: 23 ans"
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="telephone" className="text-sm font-medium text-gray-700">
                  Téléphone
                </Label>
                <Input
                  id="telephone"
                  value={formData.telephone}
                  onChange={(e) => handleInputChange('telephone', e.target.value)}
                  placeholder="Ex: 034 12 345 678 / 032 98 765 432"
                  className="mt-1"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="adresse" className="text-sm font-medium text-gray-700">
                Adresse
              </Label>
              <Textarea
                id="adresse"
                value={formData.adresse}
                onChange={(e) => handleInputChange('adresse', e.target.value)}
                placeholder="Ex: Lot 12 Bis Antaninarenina"
                rows={2}
                className="mt-1"
                disabled={loading}
              />
            </div>
          </div>

          {/* Section Informations Echo */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Informations Echo
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ddr" className="text-sm font-medium text-gray-700">
                  DDR (Date Dernières Règles)
                </Label>
                <Input
                  id="ddr"
                  type="date"
                  value={formData.ddr}
                  onChange={(e) => handleInputChange('ddr', e.target.value)}
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="dpa_echo" className="text-sm font-medium text-gray-700">
                  DPA Echo
                </Label>
                <Input
                  id="dpa_echo"
                  type="date"
                  value={formData.dpa_echo}
                  onChange={(e) => handleInputChange('dpa_echo', e.target.value)}
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="sa" className="text-sm font-medium text-gray-700">
                  SA (Semaines d'Aménorrhée)
                </Label>
                <Input
                  id="sa"
                  value={formData.sa}
                  onChange={(e) => handleInputChange('sa', e.target.value)}
                  placeholder="Ex: 37 SA"
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="rdv_echo" className="text-sm font-medium text-gray-700">
                  RDV Echo
                </Label>
                <Input
                  id="rdv_echo"
                  type="date"
                  value={formData.rdv_echo}
                  onChange={(e) => handleInputChange('rdv_echo', e.target.value)}
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="presentation" className="text-sm font-medium text-gray-700">
                  Présentation fœtale
                </Label>
                <Input
                  id="presentation"
                  value={formData.presentation}
                  onChange={(e) => handleInputChange('presentation', e.target.value)}
                  placeholder="Présentation fœtale"
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="biometrie" className="text-sm font-medium text-gray-700">
                  Biométrie fœtale
                </Label>
                <Input
                  id="biometrie"
                  value={formData.biometrie}
                  onChange={(e) => handleInputChange('biometrie', e.target.value)}
                  placeholder="Biométrie fœtale"
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="placenta" className="text-sm font-medium text-gray-700">
                  Position du placenta
                </Label>
                <Input
                  id="placenta"
                  value={formData.placenta}
                  onChange={(e) => handleInputChange('placenta', e.target.value)}
                  placeholder="Position du placenta"
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="liquide_amniotique" className="text-sm font-medium text-gray-700">
                  Liquide amniotique
                </Label>
                <Input
                  id="liquide_amniotique"
                  value={formData.liquide_amniotique}
                  onChange={(e) => handleInputChange('liquide_amniotique', e.target.value)}
                  placeholder="Liquide amniotique"
                  className="mt-1"
                  disabled={loading}
                />
              </div>
            </div>

            {/* G / P / A sur la même ligne */}
            <div>
              <Label className="text-sm font-medium text-gray-700">
                G / P / A (Gestite / Parité / Avortement)
              </Label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                <Input
                  value={formData.gestite}
                  onChange={(e) => handleInputChange('gestite', e.target.value)}
                  placeholder="G"
                  disabled={loading}
                />
                <Input
                  value={formData.parite}
                  onChange={(e) => handleInputChange('parite', e.target.value)}
                  placeholder="P"
                  disabled={loading}
                />
                <Input
                  value={formData.avortement}
                  onChange={(e) => handleInputChange('avortement', e.target.value)}
                  placeholder="A"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="compte_rendu" className="text-sm font-medium text-gray-700">
                Compte rendu de l'échographie
              </Label>
              <Textarea
                id="compte_rendu"
                value={formData.compte_rendu}
                onChange={(e) => handleInputChange('compte_rendu', e.target.value)}
                placeholder="Compte rendu de l'échographie..."
                rows={4}
                className="mt-1"
                disabled={loading}
              />
            </div>

            <div>
              <Label htmlFor="observations" className="text-sm font-medium text-gray-700">
                Observations
              </Label>
              <Textarea
                id="observations"
                value={formData.observations}
                onChange={(e) => handleInputChange('observations', e.target.value)}
                placeholder="Observations médicales..."
                rows={4}
                className="mt-1"
                disabled={loading}
              />
            </div>
          </div>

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
                editingEntry ? 'Mettre à jour' : 'Ajouter'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
