import { useState } from 'react';
import { Settings, Building, Phone, Mail, Globe, Palette, Bell, Database, Shield, Save, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  
  const [generalSettings, setGeneralSettings] = useState({
    centerName: 'Centre Médical Salama',
    address: '123 Rue de la Santé, Antananarivo, Madagascar',
    phone: '+261 34 00 000 00',
    email: 'contact@salama-medical.mg',
    website: 'www.salama-medical.mg',
    logo: '',
    timezone: 'Indian/Antananarivo',
    language: 'fr',
    currency: 'MGA'
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
    lowStockAlerts: true,
    systemUpdates: false,
    marketingEmails: false
  });

  const [systemSettings, setSystemSettings] = useState({
    backupFrequency: 'daily',
    dataRetention: '365',
    sessionTimeout: '30',
    maxFileSize: '10',
    enableTwoFactor: false,
    maintenanceMode: false
  });

  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'light',
    primaryColor: '#14b8a6',
    sidebarCollapsed: false,
    compactMode: false,
    showTooltips: true
  });

  const tabs = [
    { id: 'general', label: 'Général', icon: Building },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'system', label: 'Système', icon: Database },
    { id: 'appearance', label: 'Apparence', icon: Palette },
    { id: 'security', label: 'Sécurité', icon: Shield }
  ];

  const handleSave = async (section) => {
    setLoading(true);
    try {
      // Simuler la sauvegarde
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Paramètres sauvegardés avec succès');
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde des paramètres');
    } finally {
      setLoading(false);
    }
  };

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium">Nom du centre</label>
          <Input
            value={generalSettings.centerName}
            onChange={(e) => setGeneralSettings({...generalSettings, centerName: e.target.value})}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Téléphone</label>
          <Input
            value={generalSettings.phone}
            onChange={(e) => setGeneralSettings({...generalSettings, phone: e.target.value})}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Email</label>
          <Input
            type="email"
            value={generalSettings.email}
            onChange={(e) => setGeneralSettings({...generalSettings, email: e.target.value})}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Site web</label>
          <Input
            value={generalSettings.website}
            onChange={(e) => setGeneralSettings({...generalSettings, website: e.target.value})}
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium">Adresse</label>
          <Input
            value={generalSettings.address}
            onChange={(e) => setGeneralSettings({...generalSettings, address: e.target.value})}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="text-sm font-medium">Fuseau horaire</label>
          <select
            value={generalSettings.timezone}
            onChange={(e) => setGeneralSettings({...generalSettings, timezone: e.target.value})}
            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="Indian/Antananarivo">Indian/Antananarivo</option>
            <option value="Europe/Paris">Europe/Paris</option>
            <option value="UTC">UTC</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Langue</label>
          <select
            value={generalSettings.language}
            onChange={(e) => setGeneralSettings({...generalSettings, language: e.target.value})}
            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
            <option value="mg">Malagasy</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Devise</label>
          <select
            value={generalSettings.currency}
            onChange={(e) => setGeneralSettings({...generalSettings, currency: e.target.value})}
            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="MGA">MGA - Ariary Malgache</option>
            <option value="EUR">EUR - Euro</option>
            <option value="USD">USD - Dollar Américain</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries({
          emailNotifications: 'Notifications par email',
          smsNotifications: 'Notifications par SMS',
          appointmentReminders: 'Rappels de rendez-vous',
          lowStockAlerts: 'Alertes de stock faible',
          systemUpdates: 'Mises à jour système',
          marketingEmails: 'Emails marketing'
        }).map(([key, label]) => (
          <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <div className="font-medium">{label}</div>
              <div className="text-sm text-gray-500">
                {key === 'emailNotifications' && 'Recevoir les notifications par email'}
                {key === 'smsNotifications' && 'Recevoir les notifications par SMS'}
                {key === 'appointmentReminders' && 'Rappels automatiques des rendez-vous'}
                {key === 'lowStockAlerts' && 'Alertes quand le stock est faible'}
                {key === 'systemUpdates' && 'Notifications des mises à jour système'}
                {key === 'marketingEmails' && 'Emails promotionnels et newsletters'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={notificationSettings[key]}
              onChange={(e) => setNotificationSettings({...notificationSettings, [key]: e.target.checked})}
              className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
            />
          </div>
        ))}
      </div>
    </div>
  );

  const renderSystemSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium">Fréquence de sauvegarde</label>
          <select
            value={systemSettings.backupFrequency}
            onChange={(e) => setSystemSettings({...systemSettings, backupFrequency: e.target.value})}
            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="hourly">Toutes les heures</option>
            <option value="daily">Quotidienne</option>
            <option value="weekly">Hebdomadaire</option>
            <option value="monthly">Mensuelle</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Rétention des données (jours)</label>
          <Input
            type="number"
            value={systemSettings.dataRetention}
            onChange={(e) => setSystemSettings({...systemSettings, dataRetention: e.target.value})}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Timeout de session (minutes)</label>
          <Input
            type="number"
            value={systemSettings.sessionTimeout}
            onChange={(e) => setSystemSettings({...systemSettings, sessionTimeout: e.target.value})}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Taille max fichier (MB)</label>
          <Input
            type="number"
            value={systemSettings.maxFileSize}
            onChange={(e) => setSystemSettings({...systemSettings, maxFileSize: e.target.value})}
          />
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <div className="font-medium">Authentification à deux facteurs</div>
            <div className="text-sm text-gray-500">Renforcer la sécurité avec 2FA</div>
          </div>
          <input
            type="checkbox"
            checked={systemSettings.enableTwoFactor}
            onChange={(e) => setSystemSettings({...systemSettings, enableTwoFactor: e.target.checked})}
            className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
          />
        </div>
        
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <div className="font-medium">Mode maintenance</div>
            <div className="text-sm text-gray-500">Mettre le site en maintenance</div>
          </div>
          <input
            type="checkbox"
            checked={systemSettings.maintenanceMode}
            onChange={(e) => setSystemSettings({...systemSettings, maintenanceMode: e.target.checked})}
            className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
          />
        </div>
      </div>
    </div>
  );

  const renderAppearanceSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium">Thème</label>
          <select
            value={appearanceSettings.theme}
            onChange={(e) => setAppearanceSettings({...appearanceSettings, theme: e.target.value})}
            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="light">Clair</option>
            <option value="dark">Sombre</option>
            <option value="auto">Automatique</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Couleur principale</label>
          <Input
            type="color"
            value={appearanceSettings.primaryColor}
            onChange={(e) => setAppearanceSettings({...appearanceSettings, primaryColor: e.target.value})}
          />
        </div>
      </div>
      
      <div className="space-y-4">
        {Object.entries({
          sidebarCollapsed: 'Barre latérale réduite',
          compactMode: 'Mode compact',
          showTooltips: 'Afficher les info-bulles'
        }).map(([key, label]) => (
          <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <div className="font-medium">{label}</div>
              <div className="text-sm text-gray-500">
                {key === 'sidebarCollapsed' && 'Réduire la barre latérale par défaut'}
                {key === 'compactMode' && 'Affichage plus compact de l\'interface'}
                {key === 'showTooltips' && 'Afficher les info-bulles au survol'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={appearanceSettings[key]}
              onChange={(e) => setAppearanceSettings({...appearanceSettings, [key]: e.target.checked})}
              className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
            />
          </div>
        ))}
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return renderGeneralSettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'system':
        return renderSystemSettings();
      case 'appearance':
        return renderAppearanceSettings();
      default:
        return renderGeneralSettings();
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
          <p className="text-gray-500">Configurez les paramètres du système et de l'application.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Réinitialiser
          </Button>
          <Button className="bg-teal-600 hover:bg-teal-700" onClick={() => handleSave(activeTab)} disabled={loading}>
            <Save className="mr-2 h-4 w-4" />
            {loading ? 'Sauvegarde...' : 'Sauvegarder'}
          </Button>
        </div>
      </div>

      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
