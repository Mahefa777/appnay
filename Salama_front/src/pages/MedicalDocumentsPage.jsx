import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Upload, FileText, Download, Trash2, Search } from 'lucide-react';
import { Input } from '../components/ui/Input.jsx';

export default function MedicalDocumentsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [documents] = useState([
    { id: 1, name: 'Resultat_Labo_Patient1.pdf', type: 'PDF', date: '2024-01-15', patient: 'Jean Dupont' },
    { id: 2, name: 'Radio_Patient2.jpg', type: 'Image', date: '2024-01-14', patient: 'Marie Razafy' },
  ]);

  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.patient.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Documents Médicaux</h1>
          <p className="text-gray-600 mt-1">Gestion des documents, images et résultats</p>
        </div>
        <Button>
          <Upload className="h-4 w-4 mr-2" />
          Nouveau document
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recherche</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Input
              placeholder="Rechercher par nom ou patient..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {filteredDocuments.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-gray-500">
              <FileText className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">Aucun document trouvé</p>
              <p className="text-sm mt-2">Commencez par ajouter un nouveau document</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4">Nom</th>
                    <th className="text-left p-4">Type</th>
                    <th className="text-left p-4">Patient</th>
                    <th className="text-left p-4">Date</th>
                    <th className="text-right p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-gray-400" />
                          {doc.name}
                        </div>
                      </td>
                      <td className="p-4">{doc.type}</td>
                      <td className="p-4">{doc.patient}</td>
                      <td className="p-4">{doc.date}</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="sm">
                            <Download className="h-3 w-3" />
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
