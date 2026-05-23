const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'src', 'components');
const appFile = path.join(__dirname, 'src', 'App.tsx');

const createModule = (name, title, desc) => {
  return `import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export const ${name} = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">${title}</h1>
          <p className="text-sm text-gray-500">${desc}</p>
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
`;
};

const modules = [
  { name: 'DepartmentsModule', title: 'Départements', desc: 'Gestion des départements du centre médical' },
  { name: 'InsurancesModule', title: 'Assurances', desc: 'Gestion des mutuelles et assurances' },
  { name: 'PaymentsModule', title: 'Paiements', desc: 'Historique des paiements et encaissements' },
  { name: 'MedicalDocumentsModule', title: 'Documents Médicaux', desc: 'Radios, résultats labo et autres documents joints' },
  { name: 'AdmissionsModule', title: 'Hospitalisations', desc: 'Gestion des lits et admissions des patients' }
];

// Write components
modules.forEach(m => {
  fs.writeFileSync(path.join(componentsDir, `${m.name}.tsx`), createModule(m.name, m.title, m.desc));
});

// Update App.tsx
let appContent = fs.readFileSync(appFile, 'utf8');

// Add imports
const imports = modules.map(m => `import { ${m.name} } from './components/${m.name}';`).join('\n');
appContent = appContent.replace("import { SettingsModule } from './components/SettingsModule';", `import { SettingsModule } from './components/SettingsModule';\n${imports}`);

// Add to menuItems
const menuItemsAddition = `
    { id: 'hospitalisations', label: 'Hospitalisations', icon: Calendar },
    { id: 'departements', label: 'Départements', icon: LayoutDashboard },
    { id: 'assurances', label: 'Assurances', icon: ShieldCheck },
    { id: 'paiements', label: 'Paiements', icon: CreditCard },
    { id: 'documents', label: 'Documents Médicaux', icon: Users },`;

appContent = appContent.replace("    { id: 'parametres', label: 'Paramètres', icon: Settings },", `    { id: 'parametres', label: 'Paramètres', icon: Settings },${menuItemsAddition}`);

// Add to switch
const switchAddition = `
      case 'hospitalisations': return <AdmissionsModule />;
      case 'departements': return <DepartmentsModule />;
      case 'assurances': return <InsurancesModule />;
      case 'paiements': return <PaymentsModule />;
      case 'documents': return <MedicalDocumentsModule />;`;

appContent = appContent.replace("      case 'parametres': return <SettingsModule />;", `      case 'parametres': return <SettingsModule />;${switchAddition}`);

fs.writeFileSync(appFile, appContent);

console.log("React frontend updated successfully!");
