import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Building2, MapPin, Users, Plus, Edit, Trash2 } from 'lucide-react';
import { Input } from '../components/ui/Input.jsx';

export default function MultiLocationPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [locations] = useState([
    { id: 1, name: 'Centre Principal - Antananarivo', address: '123 Rue Principale', city: 'Antananarivo', staff: 15, active: true },
    { id: 2, name: 'Annexe - Toamasina', address: '45 Avenue Littoral', city: 'Toamasina', staff: 8, active: true },
  ]);

  const filteredLocations = locations.filter(loc =>
    loc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loc.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Multi-Sites</h1>
          <p className="text-gray-600 mt-1">Gestion de plusieurs sites/établissements</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nouveau site
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Statistiques</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-blue-600" />
                <span className="text-sm text-gray-600">Sites actifs</span>
              </div>
              <p className="text-2xl font-bold text-blue-600 mt-1">{locations.filter(l => l.active).length}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-green-600" />
                <span className="text-sm text-gray-600">Total personnel</span>
              </div>
              <p className="text-2xl font-bold text-green-600 mt-1">{locations.reduce((sum, l) => sum + l.staff, 0)}</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-purple-600" />
                <span className="text-sm text-gray-600">Villes couvertes</span>
              </div>
              <p className="text-2xl font-bold text-purple-600 mt-1">{new Set(locations.map(l => l.city)).size}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recherche</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Rechercher par nom ou ville..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {filteredLocations.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-gray-500">
              <Building2 className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">Aucun site trouvé</p>
              <p className="text-sm mt-2">Commencez par ajouter un nouveau site</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              {filteredLocations.map((location) => (
                <div key={location.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-teal-600" />
                      <h3 className="font-semibold">{location.name}</h3>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${location.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {location.active ? 'Actif' : 'Inactif'}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{location.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{location.city}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{location.staff} personnel</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4 pt-4 border-t">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Edit className="h-3 w-3 mr-1" />
                      Modifier
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 text-red-600 hover:text-red-700">
                      <Trash2 className="h-3 w-3 mr-1" />
                      Supprimer
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
