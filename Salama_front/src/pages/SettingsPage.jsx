import { useState, useEffect, useRef } from 'react';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';
import {
  Save, Building2, CheckCircle2, Upload, Link2,
  X, ImageIcon, Loader2, Headphones
} from 'lucide-react';
import SupportContactModal from '../components/SupportContactModal.jsx';

export default function SettingsPage() {
  const { settings, reload, updateSettings } = useSettings();
  const [form, setForm] = useState({
    nom_centre:        settings?.nom_centre || '',
    adresse:           settings?.adresse || '',
    telephone:         settings?.telephone || '',
    email:             settings?.email || '',
    ville:             settings?.ville || '',
    logo_url:          settings?.logo_url || '',
    devise:            settings?.devise || 'Ar',
    medecin_directeur: settings?.medecin_directeur || '',
  });
  const [loading, setLoading] = useState(!settings);
  const [saving, setSaving]         = useState(false);
  const [saved, setSaved]           = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [showSupportModal, setShowSupportModal] = useState(false);

  // Logo
  const [logoMode, setLogoMode]     = useState('url');   // 'url' | 'file'
  const [logoFile, setLogoFile]     = useState(null);    // File object
  const [logoPreview, setLogoPreview] = useState(settings?.logo_url || null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const fileInputRef = useRef(null);

  // Synchronisation premier chargement
  useEffect(() => {
    if (settings) {
      setForm(prev => ({
        ...prev,
        nom_centre:        settings?.nom_centre || prev.nom_centre,
        adresse:           settings?.adresse || prev.adresse,
        telephone:         settings?.telephone || prev.telephone,
        email:             settings?.email || prev.email,
        ville:             settings?.ville || prev.ville,
        logo_url:          settings?.logo_url || prev.logo_url,
        devise:            settings?.devise || prev.devise,
        medecin_directeur: settings?.medecin_directeur || prev.medecin_directeur,
      }));
      setLogoPreview(settings?.logo_url || null);
      setLoading(false);
    }
  }, [settings]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setSaved(false);
    if (field === 'logo_url') setLogoPreview(value || null);
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: undefined }));
  };

  // ── Sélection d'un fichier local ────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validation côté client
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/svg+xml', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Format non supporté. Utilisez JPG, PNG, GIF, SVG ou WebP.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Fichier trop volumineux (max 2 Mo).');
      return;
    }

    setLogoFile(file);
    setSaved(false);

    // Aperçu local immédiat (avant upload)
    const reader = new FileReader();
    reader.onload = (ev) => setLogoPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  // ── Upload du fichier vers le serveur ───────────────────────────────
  const handleUploadFile = async () => {
    if (!logoFile) return;
    setUploadingLogo(true);
    try {
      const res = await apiService.uploadLogoParametres(logoFile);
      
      if (res.success) {
        // Gérer différents formats de réponse possibles
        let url = res.logo_url || res.data?.logo_url || res.data?.url || res.url;
        
        if (!url) {
          console.error('Réponse upload sans URL:', res);
          toast.error('Erreur: URL du logo non retournée par le serveur');
          return null;
        }
        
        // Convertir en URL absolue si c'est une URL relative
        if (url.startsWith('/')) {
          const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
          url = apiBaseUrl + url;
        }
        
        setForm(prev => ({ ...prev, logo_url: url }));
        setLogoPreview(url);
        setLogoFile(null);
        // Mise à jour temps réel dans toute l'app
        updateSettings({ logo_url: url });
        toast.success('Logo uploadé avec succès');
        return url;  // ✅ Retourner l'URL pour que handleSubmit puisse l'utiliser
      } else {
        toast.error(res.message || 'Erreur d\'upload');
        return null;
      }
    } catch (error) {
      console.error('Erreur upload logo:', error);
      toast.error('Erreur lors de l\'upload du logo');
      return null;
    } finally {
      setUploadingLogo(false);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    setForm(prev => ({ ...prev, logo_url: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Sauvegarde globale ──────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!form.nom_centre?.trim()) newErrors.nom_centre = 'Le nom du centre est obligatoire';
    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }
    setFormErrors({});

    // Si un fichier est en attente d'upload, l'uploader ET récupérer l'URL
    let finalLogoUrl = form.logo_url;
    if (logoFile) {
      const uploadedUrl = await handleUploadFile();
      if (uploadedUrl) {
        finalLogoUrl = uploadedUrl;  // ✅ Utiliser l'URL fraîchement uploadée
      }
    }

    // Payload finale avec la bonne logo_url
    const payload = { ...form, logo_url: finalLogoUrl };

    setSaving(true);
    try {
      const res = await apiService.updateParametresCentre(payload);
      
      if (res.success) {
        // Utiliser les données fraîches depuis la base de données (réponse du backend)
        const dbData = res.data;
        
        // Mise à jour temps réel dans SettingsContext avec les données de la base
        updateSettings(dbData);
        
        // Mettre à jour le formulaire avec les données de la base
        setForm({
          nom_centre:        dbData?.nom_centre || '',
          adresse:           dbData?.adresse || '',
          telephone:         dbData?.telephone || '',
          email:             dbData?.email || '',
          ville:             dbData?.ville || '',
          logo_url:          dbData?.logo_url || '',
          devise:            dbData?.devise || 'Ar',
          medecin_directeur: dbData?.medecin_directeur || '',
        });
        
        // Mettre à jour l'aperçu du logo
        setLogoPreview(dbData?.logo_url || null);
        
        setSaved(true);
        toast.success('Paramètres mis à jour — visibles immédiatement sur toute l\'application');
        reload();
        setTimeout(() => setSaved(false), 3000);
      } else {
        toast.error(res.message || 'Erreur de sauvegarde');
      }
    } catch (error) {
      console.error('Erreur sauvegarde paramètres:', error);
      toast.error('Erreur de sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paramètres du centre</h1>
          <p className="text-sm text-gray-500 mt-1">
            Les modifications sont appliquées immédiatement sur toute l'application
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowSupportModal(true)}
            className="border-teal-200 text-teal-700 hover:bg-teal-50 hover:border-teal-300 font-medium text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-2xs"
          >
            <Headphones className="w-4 h-4 text-teal-600" />
            <span>Contacter le support</span>
          </Button>
          {saved && (
            <div className="flex items-center gap-2 text-green-600 text-sm font-medium animate-in fade-in duration-300">
              <CheckCircle2 className="h-4 w-4" /> Appliqué en temps réel
            </div>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100">
              <Building2 className="h-5 w-5 text-teal-600" />
            </div>
            <div>
              <CardTitle>Informations générales</CardTitle>
              <p className="text-sm text-gray-500">Ces informations apparaissent sur les documents et dans la barre latérale</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Nom du centre */}
              <div className="md:col-span-2">
                <Label>
                  Nom du centre médical <span className="text-red-500">*</span>
                  <span className="ml-2 text-xs text-teal-600 font-normal">(visible dans la barre latérale)</span>
                </Label>
                <Input
                  value={form.nom_centre}
                  onChange={(e) => handleChange('nom_centre', e.target.value)}
                  placeholder="Centre Médical Salama"
                  className={formErrors.nom_centre ? 'border-red-500' : ''}
                />
                {formErrors.nom_centre && <p className="text-red-500 text-sm mt-1">{formErrors.nom_centre}</p>}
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
                <Label>Ville</Label>
                <Input
                  value={form.ville}
                  onChange={(e) => handleChange('ville', e.target.value)}
                  placeholder="Antananarivo"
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

              {/* ── Section Logo ── */}
              <div className="md:col-span-2">
                <Label>
                  <span className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-gray-400" />
                    Logo
                    <span className="text-xs text-teal-600 font-normal">(visible dans la barre latérale)</span>
                  </span>
                </Label>

                {/* Onglets Mode */}
                <div className="flex mt-2 mb-3 rounded-lg border border-gray-200 overflow-hidden w-fit">
                  <button
                    type="button"
                    onClick={() => setLogoMode('url')}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
                      logoMode === 'url'
                        ? 'bg-teal-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Link2 className="h-3.5 w-3.5" /> URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoMode('file')}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors border-l border-gray-200 ${
                      logoMode === 'file'
                        ? 'bg-teal-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" /> Fichier local
                  </button>
                </div>

                {/* Mode URL */}
                {logoMode === 'url' && (
                  <Input
                    value={form.logo_url}
                    onChange={(e) => handleChange('logo_url', e.target.value)}
                    placeholder="https://exemple.com/logo.png"
                  />
                )}

                {/* Mode Fichier local */}
                {logoMode === 'file' && (
                  <div className="space-y-3">
                    {/* Zone de dépôt */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="relative border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50 transition-colors group"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/gif,image/svg+xml,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <Upload className="h-8 w-8 text-gray-400 group-hover:text-teal-500 mx-auto mb-2 transition-colors" />
                      <p className="text-sm font-medium text-gray-700 group-hover:text-teal-700">
                        {logoFile ? logoFile.name : 'Cliquez pour choisir un fichier'}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        JPG, PNG, GIF, SVG, WebP — max 2 Mo
                      </p>
                    </div>

                    {/* Bouton upload immédiat */}
                    {logoFile && (
                      <div className="flex items-center gap-3">
                        <Button
                          type="button"
                          onClick={handleUploadFile}
                          loading={uploadingLogo}
                          className="bg-teal-600 hover:bg-teal-700 text-white text-sm"
                        >
                          {uploadingLogo ? (
                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Upload en cours...</>
                          ) : (
                            <><Upload className="h-4 w-4 mr-2" /> Uploader le logo</>
                          )}
                        </Button>
                        <button
                          type="button"
                          onClick={removeLogo}
                          className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
                        >
                          <X className="h-3.5 w-3.5" /> Annuler
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Aperçu du logo (commun aux deux modes) */}
                {logoPreview && (
                  <div className="mt-4 flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div className="relative group">
                      <img
                        src={logoPreview}
                        alt="Aperçu du logo"
                        className="h-16 w-auto max-w-[120px] object-contain rounded-lg border bg-white p-1 shadow-sm"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">Aperçu du logo</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {logoFile
                          ? `Fichier local — ${(logoFile.size / 1024).toFixed(0)} Ko (non encore uploadé)`
                          : 'URL externe ou logo uploadé'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={removeLogo}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Supprimer le logo"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Aperçu sidebar en direct */}
            <div className="rounded-xl border-2 border-dashed border-teal-200 bg-teal-50 p-4">
              <p className="text-xs font-medium text-teal-700 mb-3 uppercase tracking-wide">
                Aperçu barre latérale (temps réel)
              </p>
              <div className="flex items-center gap-3 bg-white rounded-lg px-4 py-3 shadow-sm border border-gray-200 max-w-xs">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo"
                    className="h-8 w-auto object-contain flex-shrink-0"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {(form.nom_centre || 'C').charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-sm font-semibold text-gray-800 truncate">
                  {form.nom_centre || 'Centre Médical'}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-200">
              <Button
                type="submit"
                loading={saving || uploadingLogo}
                className={`transition-all duration-300 text-white ${
                  saved ? 'bg-green-600 hover:bg-green-700' : 'bg-teal-600 hover:bg-teal-700'
                }`}
              >
                {saved ? (
                  <><CheckCircle2 className="h-4 w-4 mr-2" /> Enregistré</>
                ) : (
                  <><Save className="h-4 w-4 mr-2" /> Enregistrer les paramètres</>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Carte Support & Assistance Technique */}
      <Card className="border-teal-100 bg-gradient-to-r from-teal-50/60 to-emerald-50/60">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">Support & Assistance Technique</h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Besoin d'aide pour configurer votre centre ou d'une assistance des superadministrateurs ?
                </p>
              </div>
            </div>
            <Button
              type="button"
              onClick={() => setShowSupportModal(true)}
              className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium shrink-0 px-4 py-2 inline-flex items-center gap-1.5 shadow-xs"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Contacter le support</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Modale d'informations de support */}
      <SupportContactModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />
    </div>
  );
}
