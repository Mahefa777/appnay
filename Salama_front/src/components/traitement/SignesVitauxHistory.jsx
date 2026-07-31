import { useState, useEffect } from 'react';
import { Activity, Plus, Clock, User, Save, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { Label } from '../ui/Label.jsx';
import apiService from '../../services/apiService.js';
import { toast } from 'sonner';

export default function SignesVitauxHistory({ traitementId, readOnly = false }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    ta: '',
    temperature: '',
    spo2: '',
    fc: '',
    glycemie: '',
    measured_at: new Date().toISOString().slice(0, 16)
  });

  const fetchHistory = async () => {
    setLoading(true);
    const response = await apiService.getTraitementSignesVitauxHistory(traitementId);
    if (response.success) {
      setHistory(response.data);
    } else {
      toast.error('Erreur lors du chargement de l\'historique');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traitementId]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const response = await apiService.addTraitementSignesVitaux(traitementId, formData);
    if (response.success) {
      toast.success('Constantes enregistrées avec succès');
      setShowAddForm(false);
      setFormData({
        ta: '', temperature: '', spo2: '', fc: '', glycemie: '',
        measured_at: new Date().toISOString().slice(0, 16)
      });
      fetchHistory();
    } else {
      toast.error(response.message || 'Erreur lors de l\'enregistrement');
    }
    setSaving(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Activity className="h-5 w-5 text-teal-600" />
          Suivi Clinique (Constantes)
        </h3>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={fetchHistory} disabled={loading} title="Actualiser">
            <RefreshCw className={`h-4 w-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          {!readOnly && !showAddForm && (
            <Button size="sm" onClick={() => setShowAddForm(true)} className="flex items-center gap-1 bg-teal-600 hover:bg-teal-700">
              <Plus className="h-4 w-4" />
              Nouvelle prise
            </Button>
          )}
        </div>
      </div>

      {showAddForm && !readOnly && (
        <form onSubmit={handleSubmit} className="bg-teal-50/50 border border-teal-100 rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-teal-800">Enregistrer de nouvelles constantes</h4>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="col-span-2 md:col-span-3 lg:col-span-1">
              <Label className="text-xs">Date et Heure <span className="text-red-500">*</span></Label>
              <Input 
                type="datetime-local" 
                value={formData.measured_at} 
                onChange={e => handleInputChange('measured_at', e.target.value)}
                required
                className="h-8 text-sm mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">TA</Label>
              <Input 
                placeholder="Ex: 12/8" 
                value={formData.ta} 
                onChange={e => handleInputChange('ta', e.target.value)}
                className="h-8 text-sm mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">T° (°C)</Label>
              <Input 
                placeholder="Ex: 37.5" 
                value={formData.temperature} 
                onChange={e => handleInputChange('temperature', e.target.value)}
                className="h-8 text-sm mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">SpO2 (%)</Label>
              <Input 
                placeholder="Ex: 98" 
                value={formData.spo2} 
                onChange={e => handleInputChange('spo2', e.target.value)}
                className="h-8 text-sm mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">FC (bpm)</Label>
              <Input 
                placeholder="Ex: 80" 
                value={formData.fc} 
                onChange={e => handleInputChange('fc', e.target.value)}
                className="h-8 text-sm mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Glycémie</Label>
              <Input 
                placeholder="Ex: 1.10" 
                value={formData.glycemie} 
                onChange={e => handleInputChange('glycemie', e.target.value)}
                className="h-8 text-sm mt-1"
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2 pt-2 border-t border-teal-100">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>
              Annuler
            </Button>
            <Button type="submit" size="sm" disabled={saving} className="flex items-center gap-2">
              {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Enregistrer
            </Button>
          </div>
        </form>
      )}

      {loading && !history.length ? (
        <div className="py-8 text-center text-gray-500">Chargement de l'historique...</div>
      ) : history.length === 0 ? (
        <div className="py-8 text-center text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          Aucun historique de signes vitaux pour ce dossier.
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-600 bg-gray-100 uppercase border-b">
              <tr>
                <th className="px-4 py-3"><Clock className="h-4 w-4 inline-block mr-1" /> Heure</th>
                <th className="px-4 py-3">TA</th>
                <th className="px-4 py-3">T°</th>
                <th className="px-4 py-3">SpO2</th>
                <th className="px-4 py-3">FC</th>
                <th className="px-4 py-3">Glycémie</th>
                <th className="px-4 py-3"><User className="h-4 w-4 inline-block mr-1" /> Auteur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {history.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-semibold text-gray-800">{formatTime(entry.measured_at)}</span>
                    <span className="text-gray-400 text-xs ml-2">{formatDate(entry.measured_at)}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-700">{entry.ta || '-'}</td>
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {entry.temperature ? `${entry.temperature} °C` : '-'}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {entry.spo2 ? `${entry.spo2} %` : '-'}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {entry.fc ? `${entry.fc} bpm` : '-'}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {entry.glycemie || '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {entry.personnel ? `${entry.personnel.prenom} ${entry.personnel.nom}` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
