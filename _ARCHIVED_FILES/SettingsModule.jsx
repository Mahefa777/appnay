import { useState } from 'react';
import { 
  Settings, 
  Building2, 
  Bell, 
  Database, 
  Cloud, 
  Languages, 
  Palette,
  Save,
  Info,
  Smartphone
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { toast } from 'sonner';

export function SettingsModule() {
  const [clinicInfo, setClinicInfo] = useState({
    name: 'Centre Médical Salama',
    address: 'Antananarivo, Madagascar',
    phone: '+261 34 00 000 00',
    email: 'contact@salama.mg',
    nif: '1234567890',
    stat: '0987654321'
  });

  const handleSave = () => {
    toast.success('Paramètres enregistrés avec succès');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
          <p className="text-gray-500">Configurez votre établissement et personnalisez l'application.</p>
        </div>
        <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" /> Enregistrer les modifications
        </Button>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full max-w-2xl grid-cols-4">
          <TabsTrigger value="general">Général</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="display">Affichage</TabsTrigger>
          <TabsTrigger value="system">Système</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-teal-600" /> Informations de l'Établissement
              </CardTitle>
              <CardDescription>Ces informations apparaîtront sur vos factures et documents officiels.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nom de la clinique</label>
                  <Input value={clinicInfo.name} onChange={e => setClinicInfo({...clinicInfo, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email de contact</label>
                  <Input value={clinicInfo.email} onChange={e => setClinicInfo({...clinicInfo, email: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Téléphone</label>
                  <Input value={clinicInfo.phone} onChange={e => setClinicInfo({...clinicInfo, phone: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Adresse</label>
                  <Input value={clinicInfo.address} onChange={e => setClinicInfo({...clinicInfo, address: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">NIF</label>
                  <Input value={clinicInfo.nif} onChange={e => setClinicInfo({...clinicInfo, nif: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">STAT</label>
                  <Input value={clinicInfo.stat} onChange={e => setClinicInfo({...clinicInfo, stat: e.target.value})} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" /> À propos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Version de l'application</span>
                  <span className="font-mono">v2.4.0-stable</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Dernière mise à jour</span>
                  <span>08 Avril 2026</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Licence</span>
                  <span className="text-teal-600 font-medium">Enterprise Edition</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-orange-600" /> Préférences de Notification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Rappels de rendez-vous (SMS)', active: true },
                { label: 'Alertes de stock bas (Email)', active: true },
                { label: 'Rapports financiers hebdomadaires', active: false },
                { label: 'Notifications système', active: true },
              ].map((n, i) => (
                <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm font-medium">{n.label}</span>
                  <div className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${n.active ? 'bg-teal-600' : 'bg-gray-200'}`}>
                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${n.active ? 'right-1' : 'left-1'}`}></div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="display" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-purple-600" /> Thème & Apparence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 border-2 border-teal-600 rounded-xl bg-white text-center cursor-pointer">
                  <div className="w-full h-12 bg-gray-50 rounded mb-2 border"></div>
                  <span className="text-xs font-bold">Clair</span>
                </div>
                <div className="p-4 border rounded-xl bg-gray-900 text-center cursor-pointer opacity-50">
                  <div className="w-full h-12 bg-gray-800 rounded mb-2"></div>
                  <span className="text-xs font-bold text-white">Sombre</span>
                </div>
                <div className="p-4 border rounded-xl bg-gray-100 text-center cursor-pointer opacity-50">
                  <div className="w-full h-12 bg-white rounded mb-2 border"></div>
                  <span className="text-xs font-bold">Système</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Languages className="w-4 h-4" /> Langue de l'interface
                </label>
                <select className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                  <option>Français (FR)</option>
                  <option>Malagasy (MG)</option>
                  <option>English (US)</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-600" /> Base de Données
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg">
                  <p className="text-xs text-blue-700 font-medium mb-1">Espace utilisé</p>
                  <div className="flex justify-between items-end">
                    <span className="text-2xl font-bold text-blue-900">1.2 GB</span>
                    <span className="text-xs text-blue-600">sur 10 GB</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-1.5 mt-2">
                    <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '12%' }}></div>
                  </div>
                </div>
                <Button variant="outline" className="w-full">Nettoyer les fichiers temporaires</Button>
                <Button variant="outline" className="w-full text-red-600 hover:bg-red-50">Réinitialiser les données</Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-teal-600" /> Synchronisation Cloud
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">Accès Mobile</span>
                  </div>
                  <span className="text-xs text-green-600 font-bold">ACTIF</span>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <Cloud className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">Sauvegarde Auto</span>
                  </div>
                  <span className="text-xs text-green-600 font-bold">ACTIF</span>
                </div>
                <Button className="w-full bg-teal-600 hover:bg-teal-700">Vérifier les mises à jour</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
