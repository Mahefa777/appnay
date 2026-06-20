import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  Calendar, 
  Clock, 
  Stethoscope, 
  FileText, 
  DollarSign, 
  Plus,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/Select.jsx';
import { Textarea } from './ui/Textarea.jsx';
import { Badge } from './ui/Badge.jsx';
import { toast } from 'sonner';

export default function ConsultationModal({ 
  isOpen, 
  onClose, 
  onSave, 
  patients = [], 
  editingConsultation = null,
  loading = false 
}) {
  const [formData, setFormData] = useState({
    patient_id: '',
    date_consultation: '',
    heure_consultation: '',
    motif: '',
    type_consultation: 'generale',
    observations: '',
    montant: '',
    statut_paiement: 'non_paye'
  });

  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState('patient');

  useEffect(() => {
    if (editingConsultation) {
      setFormData({
        patient_id: editingConsultation.patient_id || '',
        date_consultation: editingConsultation.date_consultation || '',
        heure_consultation: editingConsultation.heure_consultation || '',
        motif: editingConsultation.motif || '',
        type_consultation: editingConsultation.type_consultation || 'generale',
        observations: editingConsultation.observations || '',
        montant: editingConsultation.montant || '',
        statut_paiement: editingConsultation.statut_paiement || 'non_paye'
      });
    } else {
      resetForm();
    }
  }, [editingConsultation, isOpen]);

  const resetForm = () => {
    setFormData({
      patient_id: '',
      date_consultation: new Date().toISOString().split('T')[0],
      heure_consultation: new Date().toTimeString().slice(0, 5),
      motif: '',
      type_consultation: 'generale',
      observations: '',
      montant: '',
      statut_paiement: 'non_paye'
    });
    setErrors({});
    setActiveTab('patient');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.patient_id) {
      newErrors.patient_id = 'Veuillez sélectionner un patient';
    }
    
    if (!formData.date_consultation) {
      newErrors.date_consultation = 'Veuillez sélectionner une date';
    }
    
    if (!formData.motif) {
      newErrors.motif = 'Veuillez renseigner le motif';
    }
    
    if (formData.montant && isNaN(formData.montant)) {
      newErrors.montant = 'Le montant doit être un nombre';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }
    
    onSave(formData);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const tabs = [
    { id: 'patient', label: 'Patient', icon: User },
    { id: 'consultation', label: 'Consultation', icon: Stethoscope },
    { id: 'medical', label: 'Médical', icon: FileText },
    { id: 'admin', label: 'Admin', icon: DollarSign }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 backdrop-blur-sm bg-white/30 transition-opacity"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-4xl bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-50 rounded-lg">
                  <Stethoscope className="h-6 w-6 text-teal-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingConsultation ? 'Modifier la consultation' : 'Nouvelle consultation'}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {editingConsultation ? 'Mettre à jour les informations' : 'Ajouter une nouvelle consultation'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-gray-50 border-b border-gray-200 px-6">
            <div className="flex space-x-1 -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'border-teal-500 text-teal-600 bg-white'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            {/* Patient Tab */}
            {activeTab === 'patient' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="patient_id" className="text-sm font-medium text-gray-700">
                      Patient <span className="text-red-500">*</span>
                    </Label>
                    <Select 
                      value={formData.patient_id} 
                      onValueChange={(value) => handleSelectChange('patient_id', value)}
                    >
                      <SelectTrigger className={errors.patient_id ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Sélectionner un patient" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(patients) && patients.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id.toString()}>
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              {patient.nom_complet}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.patient_id && (
                      <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.patient_id}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="date_consultation" className="text-sm font-medium text-gray-700">
                      Date de consultation <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="date_consultation"
                      name="date_consultation"
                      type="date"
                      value={formData.date_consultation}
                      onChange={handleInputChange}
                      className={errors.date_consultation ? 'border-red-500' : ''}
                    />
                    {errors.date_consultation && (
                      <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.date_consultation}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="heure_consultation" className="text-sm font-medium text-gray-700">
                      Heure de consultation
                    </Label>
                    <Input
                      id="heure_consultation"
                      name="heure_consultation"
                      type="time"
                      value={formData.heure_consultation}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="type_consultation" className="text-sm font-medium text-gray-700">
                      Type de consultation
                    </Label>
                    <Select 
                      value={formData.type_consultation} 
                      onValueChange={(value) => handleSelectChange('type_consultation', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="generale">Générale</SelectItem>
                        <SelectItem value="specialisee">Spécialisée</SelectItem>
                        <SelectItem value="urgence">Urgence</SelectItem>
                        <SelectItem value="controle">Contrôle</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Consultation Tab */}
            {activeTab === 'consultation' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="motif" className="text-sm font-medium text-gray-700">
                    Motif de consultation <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="motif"
                    name="motif"
                    value={formData.motif}
                    onChange={handleInputChange}
                    placeholder="Ex: Mal de tête, fièvre, contrôle routine..."
                    className={errors.motif ? 'border-red-500' : ''}
                  />
                  {errors.motif && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.motif}
                    </p>
                  )}
                </div>

              </div>
            )}

            {/* Observations */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="observations" className="text-sm font-medium text-gray-700">
                  Observations
                </Label>
                <Textarea
                  id="observations"
                  name="observations"
                  value={formData.observations}
                  onChange={handleInputChange}
                  placeholder="Notes supplémentaires, recommandations..."
                  rows={3}
                />
              </div>
            </div>

            {/* Admin Tab */}
            {activeTab === 'admin' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="montant" className="text-sm font-medium text-gray-700">
                      Montant (Ar)
                    </Label>
                    <Input
                      id="montant"
                      name="montant"
                      type="number"
                      value={formData.montant}
                      onChange={handleInputChange}
                      placeholder="25000"
                      className={errors.montant ? 'border-red-500' : ''}
                    />
                    {errors.montant && (
                      <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.montant}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="statut_paiement" className="text-sm font-medium text-gray-700">
                      Statut de paiement
                    </Label>
                    <Select 
                      value={formData.statut_paiement} 
                      onValueChange={(value) => handleSelectChange('statut_paiement', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="paye">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            Payée
                          </div>
                        </SelectItem>
                        <SelectItem value="pending">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-yellow-500" />
                            En attente
                          </div>
                        </SelectItem>
                        <SelectItem value="non_paye">
                          <div className="flex items-center gap-2">
                            <X className="h-4 w-4 text-red-500" />
                            Impayée
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Payment Status Preview */}
                {formData.statut_paiement && (
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm font-medium text-gray-700 mb-2">Aperçu du statut:</p>
                    <Badge className={
                      formData.statut_paiement === 'paye' ? 'bg-green-100 text-green-800' :
                      formData.statut_paiement === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {formData.statut_paiement === 'paye' ? 'Payée' :
                       formData.statut_paiement === 'pending' ? 'En attente' : 'Impayée'}
                    </Badge>
                  </div>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200 mt-6">
              <div className="text-sm text-gray-600">
                Les champs avec <span className="text-red-500">*</span> sont obligatoires
              </div>
              <div className="flex gap-3">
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
                  className="flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      {editingConsultation ? 'Modifier' : 'Créer'}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
