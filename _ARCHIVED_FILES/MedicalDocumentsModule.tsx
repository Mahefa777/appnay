import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export const MedicalDocumentsModule = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Documents Médicaux</h1>
          <p className="text-sm text-gray-500">Radios, résultats labo et autres documents joints</p>
        </div>
        <Button className="bg-teal-600 hover:bg-teal-700">
          <Plus className="mr-2 h-4 w-4" /> Ajouter
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Liste des éléments</CardTitle>
          <CardDescription>Gérez les enregistrements depuis cette interface.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg bg-gray-50/50">
            <p className="text-sm font-medium text-gray-900">Aucune donnée pour le moment</p>
            <p className="text-sm text-gray-500 mt-1">Cliquez sur ajouter pour commencer.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
