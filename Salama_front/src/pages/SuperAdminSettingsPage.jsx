import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';
import { Save, Building2, ArrowLeft } from 'lucide-react';

export default function SuperAdminSettingsPage() {
  const { settings, reload } = useSettings();
  const [form, setForm] = useState({
    nom_centre: settings?.nom_centre || '',
    adresse: settings?.adresse || '',
    telephone: settings?.telephone || '',
    email: settings?.email || '',
    logo_url: settings?.logo_url || '',
    devise: settings?.devise || 'Ar',
    medecin_directeur: settings?.medecin_directeur || '',
  });
  const [loading, setLoading] = useState(!settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        nom_centre: settings.nom_centre || '',
        adresse: settings.adresse || '',
        telephone: settings.telephone || '',
        email: settings.email || '',
        logo_url: settings.logo_url || '',
        devise: settings.devise || 'Ar',
        medecin_directeur: settings.medecin_directeur || '',
      });
      setLoading(false);
    }
  }, [settings]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiService.updateParametresCentre(form);
      if (res.success) {
        toast.success('Paramètres mis à jour avec succès');
        reload();
      } else {
        toast.error(res.message || 'Erreur de sauvegarde');
      }
    } catch {
      toast.error('Erreur de sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <Building2 className="h-4 w-4" />
              <span>Super Admin</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Paramètres du centre</h1>
            <p className="text-gray-500 mt-1">Configurez les informations de votre établissement médical</p>
          </div>
          <Link
            to="/tritor52"
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100">
                <Building2 className="h-5 w-5 text-teal-600" />
              </div>
              <div>
                <CardTitle>Informations générales</CardTitle>
                <p className="text-sm text-gray-500">Ces informations apparaissent sur les documents et factures</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Label>Nom du centre médical</Label>
                  <Input
                    value={form.nom_centre}
                    onChange={(e) => handleChange('nom_centre', e.target.value)}
                    placeholder="Centre Médical Salama"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Adresse</Label>
                  <Input
                    value={form.adresse}
                    onChange={(e) => handleChange('adresse', e.target.value)}
                    placeholder="Rue Exemple, Antananarivo"
                  />
                </div>
                <div>
                  <Label>Téléphone</Label>
                  <Input
                    value={form.telephone}
                    onChange={(e) => handleChange('telephone', e.target.value)}
                    placeholder="034 00 000 00"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="contact@centre.mg"
                  />
                </div>
                <div>
                  <Label>Médecin directeur</Label>
                  <Input
                    value={form.medecin_directeur}
                    onChange={(e) => handleChange('medecin_directeur', e.target.value)}
                    placeholder="Dr. Nom du directeur"
                  />
                </div>
                <div>
                  <Label>Devise</Label>
                  <select
                    value={form.devise}
                    onChange={(e) => handleChange('devise', e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Ar">Ar — Ariary</option>
                    <option value="€">€ — Euro</option>
                    <option value="$">$ — Dollar US</option>
                    <option value="FCFA">FCFA — Franc CFA</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <Label>Logo (URL)</Label>
                  <Input
                    value={form.logo_url}
                    onChange={(e) => handleChange('logo_url', e.target.value)}
                    placeholder="https://exemple.com/logo.png"
                  />
                  {form.logo_url && (
                    <div className="mt-2">
                      <img
                        src={form.logo_url}
                        alt="Aperçu du logo"
                        className="h-16 w-auto object-contain rounded border"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-200">
                <Button type="submit" disabled={saving} className="bg-teal-600 hover:bg-teal-700 text-white">
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
