import React from 'react';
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
