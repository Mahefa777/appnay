import { useState } from 'react';
import { 
  Shield, 
  Lock, 
  Key, 
  Eye, 
  History, 
  AlertTriangle,
  CheckCircle2,
  XCircle,
  UserCheck,
  Globe
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';

export function SecurityModule() {
  const [logs] = useState([
    { id: 1, user: 'Dr. Mahefa', action: 'Connexion réussie', ip: '192.168.1.1', time: 'Il y a 2 min', status: 'success' },
    { id: 2, user: 'Mme. Rasoa', action: 'Modification dossier P001', ip: '192.168.1.5', time: 'Il y a 15 min', status: 'success' },
    { id: 3, user: 'Inconnu', action: 'Tentative de connexion échouée', ip: '45.12.89.2', time: 'Il y a 1h', status: 'error' },
    { id: 4, user: 'M. Rakoto', action: 'Exportation stock Excel', ip: '192.168.1.12', time: 'Il y a 3h', status: 'warning' },
  ]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sécurité & Conformité</h1>
          <p className="text-gray-500">Surveillez les accès et gérez la sécurité de vos données.</p>
        </div>
        <Button className="bg-red-600 hover:bg-red-700">
          <AlertTriangle className="mr-2 h-4 w-4" /> Rapport d'incident
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">État du Système</CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Sécurisé</div>
            <p className="text-xs text-gray-500 mt-1">Dernière analyse: il y a 10 min</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Alertes Critiques</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">0</div>
            <p className="text-xs text-gray-500 mt-1">Aucune menace détectée</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Sessions Actives</CardTitle>
            <UserCheck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-gray-500 mt-1">Utilisateurs connectés</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="logs" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="logs">Journaux d'audit</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
          <TabsTrigger value="backups">Sauvegardes</TabsTrigger>
        </TabsList>
        
        <TabsContent value="logs" className="mt-6">
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Adresse IP</TableHead>
                  <TableHead>Heure</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium">{log.user}</TableCell>
                    <TableCell>{log.action}</TableCell>
                    <TableCell className="font-mono text-xs text-gray-500">{log.ip}</TableCell>
                    <TableCell className="text-gray-500">{log.time}</TableCell>
                    <TableCell>
                      {log.status === 'success' && <Badge className="bg-green-100 text-green-700 hover:bg-green-100"><CheckCircle2 className="w-3 h-3 mr-1" /> Succès</Badge>}
                      {log.status === 'error' && <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" /> Échec</Badge>}
                      {log.status === 'warning' && <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100"><AlertTriangle className="w-3 h-3 mr-1" /> Alerte</Badge>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="permissions" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lock className="w-5 h-5 text-teal-600" /> Rôles & Accès
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { role: 'Administrateur', access: 'Accès total au système' },
                  { role: 'Médecin', access: 'Dossiers patients, Agenda, Prescriptions' },
                  { role: 'Infirmier', access: 'Signes vitaux, Agenda, Dossiers (lecture)' },
                  { role: 'Pharmacien', access: 'Gestion des stocks, Facturation' },
                ].map((r, i) => (
                  <div key={i} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-bold text-sm">{r.role}</p>
                      <p className="text-xs text-gray-500">{r.access}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-teal-600">Configurer</Button>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Key className="w-5 h-5 text-blue-600" /> Sécurité des Comptes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-bold text-sm">Double Authentification (2FA)</p>
                    <p className="text-xs text-gray-500">Recommandé pour tous les comptes</p>
                  </div>
                  <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Activé</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-bold text-sm">Expiration des mots de passe</p>
                    <p className="text-xs text-gray-500">Tous les 90 jours</p>
                  </div>
                  <Badge variant="outline" className="text-teal-600 border-teal-200 bg-teal-50">Activé</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-bold text-sm">Restriction par IP</p>
                    <p className="text-xs text-gray-500">Accès limité au réseau local</p>
                  </div>
                  <Badge variant="outline" className="text-gray-400">Désactivé</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="backups" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="w-5 h-5 text-purple-600" /> Historique des Sauvegardes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { date: 'Aujourd\'hui, 04:00', size: '1.2 GB', status: 'Réussi' },
                  { date: 'Hier, 04:00', size: '1.1 GB', status: 'Réussi' },
                  { date: '07/04/2026, 04:00', size: '1.1 GB', status: 'Réussi' },
                ].map((b, i) => (
                  <div key={i} className="flex justify-between items-center p-3 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <Globe className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="font-medium text-sm">Sauvegarde Cloud Automatique</p>
                        <p className="text-xs text-gray-500">{b.date} • {b.size}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge className="bg-green-100 text-green-700">{b.status}</Badge>
                      <Button variant="ghost" size="sm">Restaurer</Button>
                    </div>
                  </div>
                ))}
                <Button className="w-full mt-4 bg-teal-600 hover:bg-teal-700">Lancer une sauvegarde manuelle</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
