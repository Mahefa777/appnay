import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../services/apiService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card.jsx';
import { toast } from 'sonner';
import {
  Save, ArrowLeft, CheckCircle2, Upload, Link2, X, Loader2,
  Globe, Shield, Bell, Sliders, AlertTriangle, Info,
  Mail, Phone, MapPin, Lock, FileText, Check, AlertCircle,
  Clock, ShieldAlert, Sparkles, Server, MessageCircle, Facebook
} from 'lucide-react';

const DEVISES = [
  { value: 'Ar', label: 'Ar — Ariary Malagasy' },
  { value: '€', label: '€ — Euro' },
  { value: '$', label: '$ — Dollar US' },
  { value: 'FCFA', label: 'FCFA — Franc CFA' },
];

export default function SuperAdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('branding');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Form State
  const [form, setForm] = useState({
    // Branding & Identité
    app_name: '',
    app_slogan: '',
    app_logo_url: '',
    email_support: '',
    telephone_support: '',
    whatsapp_number: '',
    facebook_url: '',
    heures_support: '',
    adresse_siege: '',
    site_web: '',
    devise_defaut: 'Ar',

    // Système & Établissements
    mode_maintenance: false,
    message_maintenance: '',
    allow_etablissement_registration: true,
    duree_essai_jours: 14,
    max_upload_size_mb: 10,
    session_timeout_minutes: 120,

    // Sécurité
    force_strong_passwords: false,
    max_login_attempts: 5,

    // Notifications & Alertes
    notification_email_admin: '',
    alerte_expiration_jours: 7,
    notifier_nouvelle_inscription: true,
    notifier_demande_upgrade: true,

    // Légal
    cgu_url: '',
    confidentialite_url: '',
    mentions_legales: '',
  });

  // Logo upload state
  const [logoMode, setLogoMode] = useState('url');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const fileInputRef = useRef(null);

  // Charger les paramètres depuis l'API SuperAdmin
  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await apiService.getSuperadminSettings();
      if (res.success && res.data) {
        const data = res.data;
        setForm({
          app_name: data.app_name || 'Salama',
          app_slogan: data.app_slogan || '',
          app_logo_url: data.app_logo_url || '',
          email_support: data.email_support || '',
          telephone_support: data.telephone_support || '',
          whatsapp_number: data.whatsapp_number || '',
          facebook_url: data.facebook_url || '',
          heures_support: data.heures_support || '',
          adresse_siege: data.adresse_siege || '',
          site_web: data.site_web || '',
          devise_defaut: data.devise_defaut || 'Ar',

          mode_maintenance: !!data.mode_maintenance,
          message_maintenance: data.message_maintenance || '',
          allow_etablissement_registration: data.allow_etablissement_registration !== false,
          duree_essai_jours: Number(data.duree_essai_jours) || 14,
          max_upload_size_mb: Number(data.max_upload_size_mb) || 10,
          session_timeout_minutes: Number(data.session_timeout_minutes) || 120,

          force_strong_passwords: !!data.force_strong_passwords,
          max_login_attempts: Number(data.max_login_attempts) || 5,

          notification_email_admin: data.notification_email_admin || '',
          alerte_expiration_jours: Number(data.alerte_expiration_jours) || 7,
          notifier_nouvelle_inscription: data.notifier_nouvelle_inscription !== false,
          notifier_demande_upgrade: data.notifier_demande_upgrade !== false,

          cgu_url: data.cgu_url || '',
          confidentialite_url: data.confidentialite_url || '',
          mentions_legales: data.mentions_legales || '',
        });
        setLogoPreview(data.app_logo_url || null);
      } else {
        toast.error(res.message || 'Impossible de charger les paramètres');
      }
    } catch (err) {
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setSaved(false);
    if (field === 'app_logo_url') setLogoPreview(value || null);
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/svg+xml', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Format non supporté. JPG, PNG, GIF, SVG ou WebP.');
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
    if (!logoFile) return null;
    setUploadingLogo(true);
    try {
      const res = await apiService.uploadSuperadminLogo(logoFile);
      if (res.success) {
        const url = res.logo_url;
        setForm(prev => ({ ...prev, app_logo_url: url }));
        setLogoPreview(url);
        setLogoFile(null);
        toast.success('Logo officiel de la plateforme enregistré');
        return url;
      } else {
        toast.error(res.message || "Erreur lors de l'upload");
        return null;
      }
    } catch {
      toast.error("Erreur lors de l'upload du logo");
      return null;
    } finally {
      setUploadingLogo(false);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    setForm(prev => ({ ...prev, app_logo_url: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const newErrors = {};
    if (!form.app_name?.trim()) newErrors.app_name = 'Le nom de la plateforme est obligatoire';
    if (!form.devise_defaut?.trim()) newErrors.devise_defaut = 'La devise par défaut est requise';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Veuillez corriger les champs obligatoires');
      return;
    }
    setErrors({});

    let finalLogoUrl = form.app_logo_url;
    if (logoFile) {
      const uploadedUrl = await handleUploadFile();
      if (uploadedUrl) finalLogoUrl = uploadedUrl;
    }

    const payload = {
      ...form,
      app_logo_url: finalLogoUrl,
      duree_essai_jours: parseInt(form.duree_essai_jours, 10) || 14,
      max_upload_size_mb: parseInt(form.max_upload_size_mb, 10) || 10,
      session_timeout_minutes: parseInt(form.session_timeout_minutes, 10) || 120,
      max_login_attempts: parseInt(form.max_login_attempts, 10) || 5,
      alerte_expiration_jours: parseInt(form.alerte_expiration_jours, 10) || 7,
    };

    setSaving(true);
    try {
      const res = await apiService.updateSuperadminSettings(payload);
      if (res.success) {
        setSaved(true);
        toast.success('Paramètres globaux du système enregistrés avec succès');
        setTimeout(() => setSaved(false), 3500);
      } else {
        toast.error(res.message || 'Erreur lors de la sauvegarde');
      }
    } catch {
      toast.error('Erreur de communication avec le serveur');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'branding', label: 'Plateforme & Marque', icon: Globe, count: null },
    { id: 'system', label: 'Système & Établissements', icon: Server, badge: form.mode_maintenance ? 'Maintenance' : null },
    { id: 'notifications', label: 'Alertes & Notifications', icon: Bell, count: null },
    { id: 'security', label: 'Sécurité & Légal', icon: Shield, count: null },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-9 w-9 animate-spin text-purple-600" />
        <p className="text-sm font-medium text-slate-500">Chargement des paramètres globaux...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Super Administration Système</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Paramètres Globaux du Système
                {form.mode_maintenance && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    Mode Maintenance Activé
                  </span>
                )}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {saved && (
                <div className="flex items-center gap-1.5 text-emerald-600 text-sm font-medium bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="h-4 w-4" /> Enregistré
                </div>
              )}
              <Link
                to="/tritor52"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white rounded-lg border border-slate-300 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm"
              >
                <ArrowLeft className="h-4 w-4" /> Retour au Dashboard
              </Link>
              <Button
                onClick={handleSubmit}
                loading={saving}
                className="bg-purple-600 hover:bg-purple-700 text-white font-medium shadow-sm transition-all"
              >
                {saving ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Enregistrement...</>
                ) : (
                  <><Save className="h-4 w-4 mr-2" /> Enregistrer les modifications</>
                )}
              </Button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 border-t border-slate-100 -mb-px overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                    isActive
                      ? 'border-purple-600 text-purple-700 bg-purple-50/40'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-purple-600' : 'text-slate-400'}`} />
                  {tab.label}
                  {tab.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500 text-white">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Distinction Banner */}
        <div className="mb-6 rounded-xl border border-purple-200 bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 p-4 shadow-sm flex items-start gap-3.5">
          <div className="p-2 rounded-lg bg-purple-600 text-white shrink-0 mt-0.5">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-purple-900">Périmètre Global SuperAdmin</h4>
            <p className="text-xs text-purple-700 mt-0.5 leading-relaxed">
              Ces paramètres s'appliquent à l'ensemble de la plateforme logicielle Salama (tous établissements confondus).
              Les centres médicaux conservent chacun leurs paramètres internes (adresse de clinique, médecin directeur, etc.) configurés dans leur propre portail.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* TAB 1: BRANDING & IDENTITÉ */}
          {activeTab === 'branding' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Globe className="h-5 w-5 text-purple-600" />
                      Identité de la Plateforme SaaS
                    </CardTitle>
                    <CardDescription>
                      Nom commercial, devise officielle et sous-titre visibles sur le portail public et les emails généraux.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="app_name">
                          Nom de la Plateforme <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="app_name"
                          value={form.app_name}
                          onChange={(e) => handleChange('app_name', e.target.value)}
                          placeholder="Salama"
                          className={errors.app_name ? 'border-red-500' : ''}
                        />
                        {errors.app_name && <p className="text-red-500 text-xs mt-1">{errors.app_name}</p>}
                      </div>

                      <div>
                        <Label htmlFor="devise_defaut">
                          Devise Système par défaut <span className="text-red-500">*</span>
                        </Label>
                        <select
                          id="devise_defaut"
                          value={form.devise_defaut}
                          onChange={(e) => handleChange('devise_defaut', e.target.value)}
                          className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        >
                          {DEVISES.map(d => (
                            <option key={d.value} value={d.value}>{d.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor="app_slogan">Slogan ou Description courte</Label>
                        <Input
                          id="app_slogan"
                          value={form.app_slogan}
                          onChange={(e) => handleChange('app_slogan', e.target.value)}
                          placeholder="Système Intégré de Gestion de Centres Médicaux et Cliniques"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor="site_web">Site Web Officiel / Portail public</Label>
                        <Input
                          id="site_web"
                          value={form.site_web}
                          onChange={(e) => handleChange('site_web', e.target.value)}
                          placeholder="https://salama.mg"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-200 shadow-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Mail className="h-5 w-5 text-purple-600" />
                      Contact Support & Assistance
                    </CardTitle>
                    <CardDescription>
                      Coordonnées officielles de l'éditeur du logiciel pour l'assistance aux administrateurs de cliniques.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="email_support">Email du Support Technique</Label>
                        <div className="relative">
                          <Mail className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                          <Input
                            id="email_support"
                            type="email"
                            value={form.email_support}
                            onChange={(e) => handleChange('email_support', e.target.value)}
                            placeholder="support@salama.mg"
                            className="pl-9"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="telephone_support">Téléphone d'Assistance</Label>
                        <div className="relative">
                          <Phone className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                          <Input
                            id="telephone_support"
                            value={form.telephone_support}
                            onChange={(e) => handleChange('telephone_support', e.target.value)}
                            placeholder="+261 34 00 000 00"
                            className="pl-9"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="whatsapp_number">Numéro WhatsApp (Assistance directe)</Label>
                        <div className="relative">
                          <MessageCircle className="h-4 w-4 absolute left-3 top-3 text-emerald-500" />
                          <Input
                            id="whatsapp_number"
                            value={form.whatsapp_number}
                            onChange={(e) => handleChange('whatsapp_number', e.target.value)}
                            placeholder="+261 34 00 000 00"
                            className="pl-9"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="facebook_url">Page Facebook officielle</Label>
                        <div className="relative">
                          <Facebook className="h-4 w-4 absolute left-3 top-3 text-blue-600" />
                          <Input
                            id="facebook_url"
                            value={form.facebook_url}
                            onChange={(e) => handleChange('facebook_url', e.target.value)}
                            placeholder="https://facebook.com/salama.mg"
                            className="pl-9"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor="heures_support">Horaires & Disponibilité du Support</Label>
                        <div className="relative">
                          <Clock className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                          <Input
                            id="heures_support"
                            value={form.heures_support}
                            onChange={(e) => handleChange('heures_support', e.target.value)}
                            placeholder="Lundi - Vendredi: 08h00 - 17h00, Samedi: 08h00 - 12h00"
                            className="pl-9"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor="adresse_siege">Adresse du Siège Social / Direction</Label>
                        <div className="relative">
                          <MapPin className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                          <Input
                            id="adresse_siege"
                            value={form.adresse_siege}
                            onChange={(e) => handleChange('adresse_siege', e.target.value)}
                            placeholder="Antananarivo, Madagascar"
                            className="pl-9"
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar Logo & Live Preview */}
              <div className="space-y-6">
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-purple-600" />
                      Logo Officiel SaaS
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Affiché sur le portail d'accueil, les formulaires de connexion et les e-mails système.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs">
                      <button
                        type="button"
                        onClick={() => setLogoMode('url')}
                        className={`flex-1 py-1.5 px-3 font-medium flex items-center justify-center gap-1.5 transition-colors ${
                          logoMode === 'url' ? 'bg-purple-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Link2 className="h-3 w-3" /> Par URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setLogoMode('file')}
                        className={`flex-1 py-1.5 px-3 font-medium flex items-center justify-center gap-1.5 transition-colors border-l border-slate-200 ${
                          logoMode === 'file' ? 'bg-purple-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Upload className="h-3 w-3" /> Fichier local
                      </button>
                    </div>

                    {logoMode === 'url' ? (
                      <div>
                        <Input
                          value={form.app_logo_url}
                          onChange={(e) => handleChange('app_logo_url', e.target.value)}
                          placeholder="https://domaine.mg/assets/logo.png"
                          className="text-xs"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50/50 transition-colors"
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/gif,image/svg+xml,image/webp"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                          <Upload className="h-6 w-6 text-slate-400 mx-auto mb-1" />
                          <p className="text-xs font-medium text-slate-700 truncate">
                            {logoFile ? logoFile.name : 'Choisir une image'}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">PNG, SVG, JPG (Max 2 Mo)</p>
                        </div>
                        {logoFile && (
                          <div className="flex items-center justify-between pt-1">
                            <Button
                              type="button"
                              onClick={handleUploadFile}
                              loading={uploadingLogo}
                              className="bg-purple-600 hover:bg-purple-700 text-white text-xs h-8 px-3"
                            >
                              Uploader maintenant
                            </Button>
                            <button
                              type="button"
                              onClick={removeLogo}
                              className="text-xs text-red-500 hover:text-red-700"
                            >
                              Annuler
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {logoPreview && (
                      <div className="relative border border-slate-200 rounded-xl p-3 bg-slate-50 flex items-center justify-center">
                        <img
                          src={logoPreview}
                          alt="Logo Preview"
                          className="max-h-16 max-w-full object-contain"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <button
                          type="button"
                          onClick={removeLogo}
                          className="absolute top-1.5 right-1.5 p-1 bg-white rounded-full shadow-sm text-slate-400 hover:text-red-500 border border-slate-200"
                          title="Supprimer le logo"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Live Platform Preview Widget */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                    Aperçu En-tête Plateforme
                  </p>
                  <div className="rounded-lg bg-gradient-to-r from-slate-900 to-slate-800 text-white p-3.5 shadow-inner">
                    <div className="flex items-center gap-3">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Logo"
                          className="h-9 w-9 object-contain rounded bg-white/10 p-1"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-lg bg-purple-600 flex items-center justify-center font-bold text-white text-base shrink-0">
                          {(form.app_name || 'S').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-sm tracking-tight text-white truncate">
                          {form.app_name || 'Salama'}
                        </h4>
                        <p className="text-[11px] text-slate-300 truncate">
                          {form.app_slogan || 'Gestion Médicale Intégrée'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 text-center">
                    Devise active : <strong className="text-slate-700">{form.devise_defaut}</strong>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SYSTÈME & ÉTABLISSEMENTS */}
          {activeTab === 'system' && (
            <div className="space-y-6 max-w-4xl">
              {/* Maintenance Mode Card */}
              <Card className={`border shadow-sm transition-all ${
                form.mode_maintenance ? 'border-amber-400 bg-amber-50/20' : 'border-slate-200'
              }`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${
                        form.mode_maintenance ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold text-slate-900">
                          Mode Maintenance de la Plateforme
                        </CardTitle>
                        <CardDescription>
                          Suspend l'accès des établissements tout en maintenant l'accès aux SuperAdmins.
                        </CardDescription>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.mode_maintenance}
                        onChange={(e) => handleChange('mode_maintenance', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    </label>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pt-2">
                  {form.mode_maintenance && (
                    <div className="rounded-lg bg-amber-100/70 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                      <div>
                        <strong>Attention :</strong> Le mode maintenance est présentement <u>activé</u>.
                        Les utilisateurs réguliers des établissements recevront le message ci-dessous lorsqu'ils tenteront de se connecter.
                      </div>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="message_maintenance">Message de Maintenance Affiché aux Utilisateurs</Label>
                    <textarea
                      id="message_maintenance"
                      rows={3}
                      value={form.message_maintenance}
                      onChange={(e) => handleChange('message_maintenance', e.target.value)}
                      placeholder="La plateforme Salama est actuellement en cours de maintenance programmée..."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Inscriptions & Nouvelles Cliniques */}
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Server className="h-5 w-5 text-purple-600" />
                    Règles d'Inscription des Nouveaux Établissements
                  </CardTitle>
                  <CardDescription>
                    Définir comment les nouveaux centres médicaux sont accueillis sur la plateforme.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Toggle registration */}
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">
                        Autoriser les Nouvelles Inscriptions en Libre-Service
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Si désactivé, seuls les SuperAdmins peuvent créer et provisionner de nouveaux établissements.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer ml-4">
                      <input
                        type="checkbox"
                        checked={form.allow_etablissement_registration}
                        onChange={(e) => handleChange('allow_etablissement_registration', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <Label htmlFor="duree_essai_jours" className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-purple-600" />
                        Période d'Essai Gratuit
                      </Label>
                      <div className="mt-1 relative">
                        <Input
                          id="duree_essai_jours"
                          type="number"
                          min={0}
                          max={365}
                          value={form.duree_essai_jours}
                          onChange={(e) => handleChange('duree_essai_jours', e.target.value)}
                        />
                        <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">jours</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">Durée par défaut lors de la création d'un centre.</p>
                    </div>

                    <div>
                      <Label htmlFor="max_upload_size_mb" className="flex items-center gap-1.5">
                        <Upload className="h-4 w-4 text-purple-600" />
                        Taille Max des Uploads
                      </Label>
                      <div className="mt-1 relative">
                        <Input
                          id="max_upload_size_mb"
                          type="number"
                          min={1}
                          max={100}
                          value={form.max_upload_size_mb}
                          onChange={(e) => handleChange('max_upload_size_mb', e.target.value)}
                        />
                        <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">Mo / fichier</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">Documents médicaux, imageries et logos.</p>
                    </div>

                    <div>
                      <Label htmlFor="session_timeout_minutes" className="flex items-center gap-1.5">
                        <Lock className="h-4 w-4 text-purple-600" />
                        Expiration de Session
                      </Label>
                      <div className="mt-1 relative">
                        <Input
                          id="session_timeout_minutes"
                          type="number"
                          min={15}
                          max={1440}
                          value={form.session_timeout_minutes}
                          onChange={(e) => handleChange('session_timeout_minutes', e.target.value)}
                        />
                        <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">minutes</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">Déconnexion automatique en cas d'inactivité.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 3: ALERTES & NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-6 max-w-4xl">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Bell className="h-5 w-5 text-purple-600" />
                    Destinataire des Alertes d'Administration
                  </CardTitle>
                  <CardDescription>
                    Adresse email recevant les notifications d'événements critiques sur la plateforme.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="max-w-md">
                    <Label htmlFor="notification_email_admin">Email d'Alerte SuperAdmin</Label>
                    <div className="relative mt-1">
                      <Mail className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                      <Input
                        id="notification_email_admin"
                        type="email"
                        value={form.notification_email_admin}
                        onChange={(e) => handleChange('notification_email_admin', e.target.value)}
                        placeholder="admin@salama.mg"
                        className="pl-9"
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Reçoit les copies des alertes de sécurité, nouvelles créations et expirations de plans.
                    </p>
                  </div>

                  <div className="max-w-xs">
                    <Label htmlFor="alerte_expiration_jours">Alerter avant expiration d'abonnement</Label>
                    <div className="relative mt-1">
                      <Input
                        id="alerte_expiration_jours"
                        type="number"
                        min={1}
                        max={60}
                        value={form.alerte_expiration_jours}
                        onChange={(e) => handleChange('alerte_expiration_jours', e.target.value)}
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">jours avant</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Délai pour notifier l'établissement et le superadmin d'un abonnement arrivant à terme.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Sliders className="h-5 w-5 text-purple-600" />
                    Déclencheurs de Notification Automatique
                  </CardTitle>
                  <CardDescription>
                    Sélectionnez les événements déclenchant un message au SuperAdmin.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <h5 className="text-sm font-semibold text-slate-800">
                        Notification lors de la création d'un nouvel établissement
                      </h5>
                      <p className="text-xs text-slate-500">
                        Envoyer un e-mail au SuperAdmin dès qu'une nouvelle clinique est enregistrée.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer ml-4">
                      <input
                        type="checkbox"
                        checked={form.notifier_nouvelle_inscription}
                        onChange={(e) => handleChange('notifier_nouvelle_inscription', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <h5 className="text-sm font-semibold text-slate-800">
                        Notification lors d'une demande de changement de formule / upgrade
                      </h5>
                      <p className="text-xs text-slate-500">
                        Alerter quand un gérant demande à passer à un plan supérieur (Pro, Premium, etc.).
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer ml-4">
                      <input
                        type="checkbox"
                        checked={form.notifier_demande_upgrade}
                        onChange={(e) => handleChange('notifier_demande_upgrade', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 4: SÉCURITÉ & LÉGAL */}
          {activeTab === 'security' && (
            <div className="space-y-6 max-w-4xl">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-purple-600" />
                    Politiques de Sécurité Globale
                  </CardTitle>
                  <CardDescription>
                    Règles d'authentification applicables à l'ensemble des comptes du système.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <h5 className="text-sm font-semibold text-slate-800">
                        Exiger des Mots de Passe Complexes
                      </h5>
                      <p className="text-xs text-slate-500">
                        Imposer au moins 8 caractères incluant majuscule, chiffre et caractère spécial.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer ml-4">
                      <input
                        type="checkbox"
                        checked={form.force_strong_passwords}
                        onChange={(e) => handleChange('force_strong_passwords', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>

                  <div className="max-w-xs">
                    <Label htmlFor="max_login_attempts">Tentatives de Connexion Échouées Max</Label>
                    <div className="relative mt-1">
                      <Input
                        id="max_login_attempts"
                        type="number"
                        min={3}
                        max={20}
                        value={form.max_login_attempts}
                        onChange={(e) => handleChange('max_login_attempts', e.target.value)}
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">essais</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Verrouille temporairement le compte après un nombre consécutif d'échecs.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-purple-600" />
                    Conditions & Mentions Légales
                  </CardTitle>
                  <CardDescription>
                    Liens vers la documentation juridique et textes légaux de la plateforme.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cgu_url">URL des Conditions Générales d'Utilisation (CGU)</Label>
                      <Input
                        id="cgu_url"
                        value={form.cgu_url}
                        onChange={(e) => handleChange('cgu_url', e.target.value)}
                        placeholder="https://salama.mg/cgu"
                      />
                    </div>

                    <div>
                      <Label htmlFor="confidentialite_url">URL de la Politique de Confidentialité</Label>
                      <Input
                        id="confidentialite_url"
                        value={form.confidentialite_url}
                        onChange={(e) => handleChange('confidentialite_url', e.target.value)}
                        placeholder="https://salama.mg/privacy"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="mentions_legales">Mentions Légales & Copyright</Label>
                    <textarea
                      id="mentions_legales"
                      rows={3}
                      value={form.mentions_legales}
                      onChange={(e) => handleChange('mentions_legales', e.target.value)}
                      placeholder="© 2026 Salama. Tous droits réservés."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Sticky Bottom Save Bar */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Info className="h-4 w-4 text-purple-500" />
              <span>Les paramètres enregistrés sont répercutés instantanément sur toute la plateforme.</span>
            </div>

            <Button
              type="submit"
              loading={saving}
              className="bg-purple-600 hover:bg-purple-700 text-white font-medium shadow-sm transition-all px-6 py-2.5"
            >
              {saving ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Enregistrement en cours...</>
              ) : (
                <><Save className="h-4 w-4 mr-2" /> Enregistrer les Paramètres Globaux</>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
