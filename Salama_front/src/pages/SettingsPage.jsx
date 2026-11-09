import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Modal, ModalHeader, ModalBody, ModalFooter, ConfirmModal } from '../components/ui/Modal.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { toast } from 'sonner';
import { Save, Building2, CheckCircle2, Upload, Link2, X, ImageIcon, Headphones, DollarSign, Tag, Plus, Edit, Search, Check, Layers, Trash2 } from 'lucide-react';
import SupportContactModal from '../components/SupportContactModal.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';

// ─────────────────────────────────────────────────────────────
// Correspondance prestation ↔ module réellement présent dans l'application.
// Seules les prestations rattachées à un module sont affichées par défaut
// dans la grille tarifaire (voir filtre « hors module » ci-dessous).
// ─────────────────────────────────────────────────────────────
const MODULE_BY_CATEGORY = {
  'Consultations': 'Module Consultations',
  'Consultation': 'Module Consultations',
  'Laboratoire': 'Module Analyses',
  'Soins & Traitements': 'Module Traitements',
  'Échographie & Maternité': 'Registres CPN / Écho / PF',
};

const MODULE_BY_CODE = {
  'CONS-GEN': 'Module Consultations',
  'CONS-SPE': 'Module Consultations',
  'CONS-URG': 'Module Consultations',
  'NFS': 'Module Analyses',
  'GLYC': 'Module Analyses',
  'GE-TEST': 'Module Analyses',
  'ECBU': 'Module Analyses',
  'TP-INR': 'Module Analyses',
  'INJ-IM': 'Module Traitements',
  'INJ-IV': 'Module Traitements',
  'PANS-SIMP': 'Module Traitements',
  'SUT-PET': 'Module Traitements',
  'ECHO-OBST': 'Registres CPN / Écho',
  'ECHO-ABD': 'Registres CPN / Écho',
  'CONS-CPN': 'Registres CPN / Écho',
  'CONS-PF': 'Registre PF',
};

const getModuleLabel = (service) =>
  MODULE_BY_CODE[service?.code] || MODULE_BY_CATEGORY[service?.category] || null;

const CATEGORY_OPTIONS = [
  { value: 'Consultations', label: 'Consultations (module Consultations)' },
  { value: 'Laboratoire', label: 'Laboratoire / Analyses (module Analyses)' },
  { value: 'Soins & Traitements', label: 'Soins & Traitements (module Traitements)' },
  { value: 'Échographie & Maternité', label: 'Registres CPN / Écho / PF' },
  { value: 'Autre', label: 'Autre (hors module)' },
];

const resolveLogoUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;
  try {
    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
    const apiOrigin = new URL(apiBase).origin;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      const parsed = new URL(url);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        return `${apiOrigin}${parsed.pathname}${parsed.search}`;
      }
      return url;
    }
    return `${apiOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
  } catch {
    return url;
  }
};

export default function SettingsPage() {
  const { settings, reload, updateSettings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(
    searchParams.get('onglet') === 'tarifs' ? 'tarifs' : 'general'
  );

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'tarifs') {
      setSearchParams({ onglet: 'tarifs' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  // ── Formulaire Informations Générales ──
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
  const [logoMode, setLogoMode]     = useState('url');
  const [logoFile, setLogoFile]     = useState(null);
  const [logoPreview, setLogoPreview] = useState(settings?.logo_url || null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const fileInputRef = useRef(null);

  // ── État Onglet Tarifs des Prestations ──
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState('');
  // Afficher aussi les prestations sans module correspondant (masquées par défaut)
  const [showOffModuleServices, setShowOffModuleServices] = useState(false);
  // Confirmation de suppression d'une prestation
  const [confirmDeleteService, setConfirmDeleteService] = useState(null);
  const [deletingService, setDeletingService] = useState(false);

  // Modale d'ajout / modification de tarif
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceFormData, setServiceFormData] = useState({
    code: '',
    name: '',
    price: '',
    category: 'Consultations',
    description: '',
    duration_minutes: '',
  });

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

  // Chargement du catalogue des tarifs
  const fetchServices = useCallback(async () => {
    setLoadingServices(true);
    try {
      const res = await apiService.getBillingCatalog();
      if (res.success && res.data) {
        setServices(res.data);
      }
    } catch (err) {
      toast.error('Erreur lors du chargement des tarifs');
    } finally {
      setLoadingServices(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'tarifs') {
      fetchServices();
    }
  }, [activeTab, fetchServices]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setSaved(false);
    if (field === 'logo_url') setLogoPreview(value || null);
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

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

    const reader = new FileReader();
    reader.onload = (ev) => setLogoPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleUploadFile = async () => {
    if (!logoFile) return;
    setUploadingLogo(true);
    try {
      const res = await apiService.uploadLogoParametres(logoFile);
      if (res.success) {
        let url = res.logo_url || res.data?.logo_url || res.data?.url || res.url;
        if (url) {
          handleChange('logo_url', url);
          return url;
        }
      }
    } catch (error) {
      toast.error('Erreur lors de l\'upload');
    } finally {
      setUploadingLogo(false);
    }
  };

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

    let finalLogoUrl = form.logo_url;
    if (logoFile) {
      const uploadedUrl = await handleUploadFile();
      if (uploadedUrl) {
        finalLogoUrl = uploadedUrl;
      }
    }

    const payload = { ...form, logo_url: finalLogoUrl };

    setSaving(true);
    try {
      const res = await apiService.updateParametresCentre(payload);
      if (res.success) {
        const dbData = res.data;
        updateSettings(dbData);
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
        setLogoPreview(dbData?.logo_url || null);
        setSaved(true);
        toast.success('Paramètres généraux mis à jour');
        reload();
        setTimeout(() => setSaved(false), 3000);
      } else {
        toast.error(res.message || 'Erreur de sauvegarde');
      }
    } catch (error) {
      toast.error('Erreur de sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  // ── Gestion des Tarifs & Prestations ──
  const handleOpenServiceModal = (service = null) => {
    if (service) {
      setEditingService(service);
      setServiceFormData({
        code: service.code || '',
        name: service.name || '',
        price: service.price || '',
        category: service.category || 'Consultations',
        description: service.description || '',
        duration_minutes: service.duration_minutes || '',
      });
    } else {
      setEditingService(null);
      setServiceFormData({
        code: '',
        name: '',
        price: '',
        category: 'Consultations',
        description: '',
        duration_minutes: '15',
      });
    }
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!serviceFormData.code || !serviceFormData.name || serviceFormData.price === '') {
      toast.error('Veuillez renseigner le code, le nom et le tarif.');
      return;
    }

    try {
      if (editingService) {
        const res = await apiService.updateBillingService(editingService.id, serviceFormData);
        if (res.success) {
          toast.success('Tarif de la prestation mis à jour');
          setIsServiceModalOpen(false);
          fetchServices();
        } else {
          toast.error(res.message || 'Erreur');
        }
      } else {
        const res = await apiService.createBillingService(serviceFormData);
        if (res.success) {
          toast.success('Nouvelle prestation enregistrée au tarif');
          setIsServiceModalOpen(false);
          fetchServices();
        } else {
          toast.error(res.message || 'Erreur');
        }
      }
    } catch (err) {
      toast.error('Erreur lors de la sauvegarde du tarif');
    }
  };

  const handleToggleServiceStatus = async (id) => {
    try {
      const res = await apiService.toggleBillingServiceStatus(id);
      if (res.success) {
        toast.success('Statut du tarif modifié');
        fetchServices();
      }
    } catch (err) {
      toast.error('Erreur lors du changement de statut');
    }
  };

  // ── Suppression d'une prestation de la grille tarifaire ──
  const handleDeleteService = async () => {
    const service = confirmDeleteService;
    if (!service) return;

    setDeletingService(true);
    try {
      const res = await apiService.deleteBillingService(service.id);
      if (res.success) {
        toast.success(res.message || `Prestation « ${service.name} » supprimée`);
        setConfirmDeleteService(null);
        fetchServices();
      } else {
        toast.error(res.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      toast.error('Erreur lors de la suppression de la prestation');
    } finally {
      setDeletingService(false);
    }
  };

  const offModuleCount = services.filter((s) => !getModuleLabel(s)).length;

  const filteredServices = services.filter((s) => {
    const matchesSearch =
      s.name?.toLowerCase().includes(serviceSearch.toLowerCase()) ||
      s.code?.toLowerCase().includes(serviceSearch.toLowerCase());
    const matchesCategory = serviceCategoryFilter ? s.category === serviceCategoryFilter : true;
    // Par défaut : uniquement les prestations rattachées à un module existant
    const matchesModule = showOffModuleServices ? true : !!getModuleLabel(s);
    return matchesSearch && matchesCategory && matchesModule;
  });

  const categories = Array.from(new Set(services.map((s) => s.category).filter(Boolean)));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* En-tête principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paramètres de l'établissement</h1>
          <p className="text-sm text-gray-500 mt-1">
            Configuration globale du centre, coordonnées et grille tarifaire des prestations médicales.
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
        </div>
      </div>

      {/* Onglets de navigation */}
      <div className="flex bg-transparent border-b border-gray-300 rounded-t-xl px-2 gap-2">
        <button
          onClick={() => handleTabChange('general')}
          className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors inline-flex items-center gap-2 border-b-2 ${
            activeTab === 'general'
              ? 'border-teal-600 text-teal-700 bg-teal-50/50'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Coordonnées & Centre
        </button>
        <button
          onClick={() => handleTabChange('tarifs')}
          className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors inline-flex items-center gap-2 border-b-2 ${
            activeTab === 'tarifs'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Tarifs des Prestations & Actes
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          ONGLET 1 : INFORMATIONS GÉNÉRALES
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'general' && (
        <Card className="rounded-t-none border-t-0 shadow-xs">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100">
                <Building2 className="h-5 w-5 text-teal-600" />
              </div>
              <div>
                <CardTitle>Informations générales du centre</CardTitle>
                <p className="text-sm text-gray-500">Ces informations apparaissent sur les ordonnances, factures et documents officiels.</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Nom du centre */}
                <div className="md:col-span-2">
                  <Label htmlFor="nom_centre" className="text-gray-700 font-medium">
                    Nom du centre médical <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="nom_centre"
                    value={form.nom_centre}
                    onChange={(e) => handleChange('nom_centre', e.target.value)}
                    placeholder="ex: Centre Médical Salama"
                    className={`mt-1.5 ${formErrors.nom_centre ? 'border-red-400 focus:ring-red-300' : ''}`}
                  />
                  {formErrors.nom_centre && (
                    <p className="text-xs text-red-500 mt-1">{formErrors.nom_centre}</p>
                  )}
                </div>

                {/* Médecin Directeur */}
                <div>
                  <Label htmlFor="medecin_directeur" className="text-gray-700 font-medium">
                    Médecin Directeur / Responsable
                  </Label>
                  <Input
                    id="medecin_directeur"
                    value={form.medecin_directeur}
                    onChange={(e) => handleChange('medecin_directeur', e.target.value)}
                    placeholder="ex: Dr. Rakoto"
                    className="mt-1.5"
                  />
                </div>

                {/* Devise */}
                <div>
                  <Label htmlFor="devise" className="text-gray-700 font-medium">
                    Devise par défaut
                  </Label>
                  <Input
                    id="devise"
                    value={form.devise}
                    onChange={(e) => handleChange('devise', e.target.value)}
                    placeholder="Ar, FCFA, EUR, USD..."
                    className="mt-1.5"
                  />
                </div>

                {/* Adresse */}
                <div>
                  <Label htmlFor="adresse" className="text-gray-700 font-medium">Adresse</Label>
                  <Input
                    id="adresse"
                    value={form.adresse}
                    onChange={(e) => handleChange('adresse', e.target.value)}
                    placeholder="ex: Lot II B 123 Rue Principale"
                    className="mt-1.5"
                  />
                </div>

                {/* Ville */}
                <div>
                  <Label htmlFor="ville" className="text-gray-700 font-medium">Ville</Label>
                  <Input
                    id="ville"
                    value={form.ville}
                    onChange={(e) => handleChange('ville', e.target.value)}
                    placeholder="ex: Antananarivo"
                    className="mt-1.5"
                  />
                </div>

                {/* Téléphone */}
                <div>
                  <Label htmlFor="telephone" className="text-gray-700 font-medium">Téléphone</Label>
                  <Input
                    id="telephone"
                    value={form.telephone}
                    onChange={(e) => handleChange('telephone', e.target.value)}
                    placeholder="ex: +261 34 00 000 00"
                    className="mt-1.5"
                  />
                </div>

                {/* Email */}
                <div>
                  <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="ex: contact@salama-sante.mg"
                    className="mt-1.5"
                  />
                </div>
              </div>

              {/* Logo */}
              <div className="pt-4 border-t border-gray-100">
                <Label className="text-gray-700 font-medium block mb-2">Logo du centre</Label>
                <div className="flex gap-2 mb-3">
                  <Button
                    type="button"
                    size="sm"
                    variant={logoMode === 'url' ? 'default' : 'outline'}
                    onClick={() => setLogoMode('url')}
                    className={logoMode === 'url' ? 'bg-teal-600 text-white' : ''}
                  >
                    <Link2 className="w-3.5 h-3.5 mr-1.5" /> URL directe
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={logoMode === 'file' ? 'default' : 'outline'}
                    onClick={() => setLogoMode('file')}
                    className={logoMode === 'file' ? 'bg-teal-600 text-white' : ''}
                  >
                    <Upload className="w-3.5 h-3.5 mr-1.5" /> Importer une image
                  </Button>
                </div>

                {logoMode === 'url' ? (
                  <Input
                    value={form.logo_url}
                    onChange={(e) => handleChange('logo_url', e.target.value)}
                    placeholder="https://exemple.com/logo.png"
                  />
                ) : (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                    />
                  </div>
                )}

                {logoPreview && (
                  <div className="mt-3 flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <img src={resolveLogoUrl(logoPreview)} alt="Aperçu logo" className="h-12 w-auto max-w-[120px] object-contain rounded" />
                    <span className="text-xs text-gray-500">Aperçu du logo</span>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-200">
                <Button
                  type="submit"
                  disabled={saving || uploadingLogo}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Enregistrement...' : 'Enregistrer les coordonnées'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ONGLET 2 : TARIFS DES PRESTATIONS & ACTES (CENTRALISÉ)
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'tarifs' && (
        <Card className="rounded-t-none border-t-0 shadow-xs space-y-6">
          <CardHeader className="pb-2">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <CardTitle>Grille Tarifaire des Activités Médicales</CardTitle>
                  {/* <p className="text-sm text-gray-500">
                    Seules les prestations <strong>rattachées à un module existant</strong> sont affichées
                    (Consultations, Analyses, Traitements, Registres CPN / Écho / PF). Le tarif est appliqué
                    automatiquement pour les <strong>consultations</strong> (code <code>CONS-GEN</code>) et les
                    <strong> examens d'analyses</strong> (code de l'examen).
                  </p> */}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => handleOpenServiceModal()} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Ajouter
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Filtres et recherche */}
            <div className="flex flex-wrap gap-3 items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Rechercher par code ou libellé..."
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  className="pl-9 bg-white"
                />
              </div>
              <select
                value={serviceCategoryFilter}
                onChange={(e) => setServiceCategoryFilter(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
              >
                <option value="">Toutes les catégories ({services.length})</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              {offModuleCount > 0 && (
                <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showOffModuleServices}
                    onChange={(e) => setShowOffModuleServices(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-600 focus:ring-slate-400"
                  />
                  Afficher les prestations hors module ({offModuleCount})
                </label>
              )}
            </div>

            {/* Tableau des tarifs */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="w-32">Code Acte</TableHead>
                    <TableHead>Libellé de l'acte médical</TableHead>
                    <TableHead>Catégorie / Module</TableHead>
                    <TableHead className="text-right">Tarif unitaire</TableHead>
                    <TableHead className="text-center">Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingServices ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                        Chargement des tarifs en cours...
                      </TableCell>
                    </TableRow>
                  ) : filteredServices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                        {showOffModuleServices
                          ? 'Aucun acte trouvé dans le catalogue.'
                          : 'Aucune prestation liée à un module existant. Activez « Afficher les prestations hors module » ou ajoutez un acte.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredServices.map((service) => (
                      <TableRow key={service.id} className="hover:bg-slate-50/80">
                        <TableCell className="font-mono text-xs font-bold text-slate-800">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {service.code || '-'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-slate-900">{service.name}</div>
                          {service.description && (
                            <div className="text-xs text-slate-400 mt-0.5 truncate max-w-sm">{service.description}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200 text-xs">
                            {service.category || 'Général'}
                          </Badge>
                          <div className={`text-[11px] mt-1 ${getModuleLabel(service) ? 'text-emerald-600 font-medium' : 'text-amber-600'}`}>
                            {getModuleLabel(service) || 'Hors module'}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-bold text-emerald-700 text-sm">
                          {Number(service.price).toLocaleString('fr-FR')} {form.devise || 'Ar'}
                        </TableCell>
                        <TableCell className="text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleServiceStatus(service.id)}
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                              service.is_active
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {service.is_active ? 'Actif' : 'Inactif'}
                          </button>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="sm" onClick={() => handleOpenServiceModal(service)} title="Modifier">
                              <Edit className="w-3.5 h-3.5 mr-1" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setConfirmDeleteService(service)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              title="Supprimer cette prestation de la grille tarifaire"
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modale d'ajout/modification de tarif */}
      {isServiceModalOpen && (
        <Modal isOpen={isServiceModalOpen} onClose={() => setIsServiceModalOpen(false)}>
          <ModalHeader>
            <h3 className="text-lg font-bold text-slate-900">
              {editingService ? 'Modifier le tarif de l\'acte' : 'Ajouter un acte au catalogue'}
            </h3>
          </ModalHeader>
          <form onSubmit={handleSaveService}>
            <ModalBody className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="code" className="text-xs font-semibold text-slate-700 uppercase mb-1">
                    Code Prestation *
                  </Label>
                  <Input
                    id="code"
                    placeholder="ex: CONS-GEN, NFS, GLYC"
                    value={serviceFormData.code}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, code: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category" className="text-xs font-semibold text-slate-700 uppercase mb-1">
                    Catégorie
                  </Label>
                  <select
                    id="category"
                    value={serviceFormData.category}
                    onChange={(e) => setServiceFormData({ ...serviceFormData, category: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                    {/* Catégorie existante hors liste (données historiques) */}
                    {serviceFormData.category && !CATEGORY_OPTIONS.some((o) => o.value === serviceFormData.category) && (
                      <option value={serviceFormData.category}>{serviceFormData.category} (hors module)</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <Label htmlFor="name" className="text-xs font-semibold text-slate-700 uppercase mb-1">
                  Nom / Libellé de l'acte *
                </Label>
                <Input
                  id="name"
                  placeholder="ex: Consultation de médecine générale"
                  value={serviceFormData.name}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="price" className="text-xs font-semibold text-slate-700 uppercase mb-1">
                  Tarif appliqué ({form.devise || 'Ar'}) *
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={serviceFormData.price}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, price: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-xs font-semibold text-slate-700 uppercase mb-1">
                  Description / Remarques (optionnel)
                </Label>
                <Input
                  id="description"
                  placeholder="Détails ou indications sur l'acte"
                  value={serviceFormData.description}
                  onChange={(e) => setServiceFormData({ ...serviceFormData, description: e.target.value })}
                />
              </div>
            </ModalBody>
            <ModalFooter className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsServiceModalOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {editingService ? 'Enregistrer le tarif' : 'Créer l\'acte'}
              </Button>
            </ModalFooter>
          </form>
        </Modal>
      )}

      {/* Confirmation de suppression d'une prestation tarifaire */}
      <ConfirmModal
        isOpen={!!confirmDeleteService}
        onClose={() => setConfirmDeleteService(null)}
        onConfirm={handleDeleteService}
        isLoading={deletingService}
        title="Supprimer la prestation"
        message={`Êtes-vous sûr de vouloir supprimer « ${confirmDeleteService?.name} » (${confirmDeleteService?.code}) de la grille tarifaire ? Cette prestation n'apparaîtra plus dans les paramètres ; les factures déjà émises conservent son libellé.`}
        confirmText="Supprimer"
        confirmVariant="destructive"
      />

      {/* Carte Support */}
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
                  Besoin d'aide pour configurer la tarification ou les paramètres de votre centre ?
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

      <SupportContactModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />
    </div>
  );
}
