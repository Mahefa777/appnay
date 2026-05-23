const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const componentsDir = path.join(srcDir, 'components');
const appFile = path.join(srcDir, 'App.tsx');
const viteConfigFile = path.join(__dirname, 'vite.config.ts');

// 1. ThemeProvider & ThemeToggle
const themeProviderContent = `import React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

export function ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
`;
fs.writeFileSync(path.join(componentsDir, 'ThemeProvider.tsx'), themeProviderContent);

const themeToggleContent = `import React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="relative"
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
`;
fs.writeFileSync(path.join(componentsDir, 'ThemeToggle.tsx'), themeToggleContent);

// 2. GlobalSearch (Command Palette)
const globalSearchContent = `import React, { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { Search } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

export function GlobalSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <>
      <div 
        className="relative w-full max-w-sm cursor-text hidden sm:flex items-center text-sm text-gray-500 bg-gray-100 dark:bg-gray-800 rounded-md px-3 py-2 border dark:border-gray-700"
        onClick={() => setOpen(true)}
      >
        <Search className="mr-2 h-4 w-4" />
        <span>Rechercher...</span>
        <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0 overflow-hidden shadow-2xl max-w-2xl">
            <DialogTitle className="sr-only">Recherche Globale</DialogTitle>
          <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-gray-500 [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
            <div className="flex items-center border-b px-3">
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <Command.Input 
                placeholder="Tapez une commande ou cherchez un patient..." 
                className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 border-0 focus:ring-0"
              />
            </div>
            <Command.List className="max-h-[300px] overflow-y-auto overflow-x-hidden">
              <Command.Empty className="py-6 text-center text-sm">Aucun résultat trouvé.</Command.Empty>
              <Command.Group heading="Patients">
                <Command.Item className="cursor-pointer" onSelect={() => setOpen(false)}>Jean Dupont</Command.Item>
                <Command.Item className="cursor-pointer" onSelect={() => setOpen(false)}>Marie Martin</Command.Item>
              </Command.Group>
              <Command.Group heading="Raccourcis">
                <Command.Item className="cursor-pointer" onSelect={() => setOpen(false)}>Nouveau Rendez-vous</Command.Item>
                <Command.Item className="cursor-pointer" onSelect={() => setOpen(false)}>Ajouter un Patient</Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
`;
fs.writeFileSync(path.join(componentsDir, 'GlobalSearch.tsx'), globalSearchContent);

// 3. ReportingModule with Chart.js
const reportingContent = `import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const ReportingModule = () => {
  const lineChartData = {
    labels: ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin'],
    datasets: [
      {
        label: 'Consultations',
        data: [120, 190, 150, 220, 180, 250],
        borderColor: 'rgb(13, 148, 136)', // Teal 600
        backgroundColor: 'rgba(13, 148, 136, 0.5)',
      },
    ],
  };

  const barChartData = {
    labels: ['Généraliste', 'Pédiatrie', 'Cardiologie', 'Radiologie'],
    datasets: [
      {
        label: 'Revenus (Ar)',
        data: [5000000, 3000000, 4500000, 2000000],
        backgroundColor: 'rgba(59, 130, 246, 0.7)', // Blue 500
      },
    ],
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Reporting & Analytique</h1>
          <p className="text-sm text-gray-500">Visualisez les statistiques de votre centre médical.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Évolution des consultations</CardTitle>
            <CardDescription>Sur les 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            <Line data={lineChartData} options={{ responsive: true }} />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Revenus par département</CardTitle>
            <CardDescription>Répartition du chiffre d'affaires</CardDescription>
          </CardHeader>
          <CardContent>
            <Bar data={barChartData} options={{ responsive: true }} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
`;
fs.writeFileSync(path.join(componentsDir, 'ReportingModule.tsx'), reportingContent);

// 4. Update App.tsx
let appContent = fs.readFileSync(appFile, 'utf8');

// Add ThemeProvider to the root
appContent = appContent.replace('<SidebarProvider>', '<ThemeProvider attribute="class" defaultTheme="system" enableSystem>\n    <SidebarProvider>');
appContent = appContent.replace('</SidebarProvider>', '</SidebarProvider>\n    </ThemeProvider>');

// Imports
if (!appContent.includes('ThemeToggle')) {
  const newImports = `import { ThemeProvider } from './components/ThemeProvider';\nimport { ThemeToggle } from './components/ThemeToggle';\nimport { GlobalSearch } from './components/GlobalSearch';\n`;
  appContent = appContent.replace("import { Dashboard } from './components/Dashboard';", `${newImports}\nimport { Dashboard } from './components/Dashboard';`);
}

// Replace Search with GlobalSearch and add ThemeToggle
appContent = appContent.replace(
  /<div className="relative w-full">[\s\S]*?<\/div>/m, 
  '<GlobalSearch />'
);

appContent = appContent.replace(
  /<Popover>[\s\S]*?<Bell className="h-5 w-5 text-gray-600" \/>/m,
  `<ThemeToggle />
              <Popover>
                <PopoverTrigger render={
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />`
);

fs.writeFileSync(appFile, appContent);

// 5. Update vite.config.ts for PWA
let viteContent = fs.readFileSync(viteConfigFile, 'utf8');
if (!viteContent.includes('VitePWA')) {
  viteContent = viteContent.replace("import tailwindcss", "import { VitePWA } from 'vite-plugin-pwa';\nimport tailwindcss");
  viteContent = viteContent.replace("plugins: [react(), tailwindcss()],", "plugins: [react(), tailwindcss(), VitePWA({ registerType: 'autoUpdate', manifest: { name: 'Salama Medical', short_name: 'Salama', theme_color: '#0d9488' } })],");
  fs.writeFileSync(viteConfigFile, viteContent);
}

console.log("Setup complete!");
