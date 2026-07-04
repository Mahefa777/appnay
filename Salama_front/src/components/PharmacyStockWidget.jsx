import { Package, AlertTriangle, XCircle, Clock, RefreshCw, Activity, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card.jsx';
import { Badge } from './ui/Badge.jsx';

export default function PharmacyStockWidget({ stats }) {
  if (!stats) return null;

  const items = [
    {
      label: 'Médicaments',
      value: stats.medicines_total ?? 0,
      icon: Package,
      color: 'blue',
    },
    {
      label: 'Stock bas',
      value: stats.medicines_stock_bas ?? 0,
      icon: AlertTriangle,
      color: 'orange',
      alert: (stats.medicines_stock_bas ?? 0) > 0,
    },
    {
      label: 'Rupture',
      value: stats.medicines_rupture ?? 0,
      icon: XCircle,
      color: 'red',
      alert: (stats.medicines_rupture ?? 0) > 0,
    },
    {
      label: 'Expire bientôt',
      value: stats.medicines_expiring_soon ?? 0,
      icon: Clock,
      color: 'yellow',
      alert: (stats.medicines_expiring_soon ?? 0) > 0,
    },
  ];

  const colorMap = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
    orange: { bg: 'bg-orange-100', text: 'text-orange-600' },
    red: { bg: 'bg-red-100', text: 'text-red-600' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600' },
    green: { bg: 'bg-green-100', text: 'text-green-600' },
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Package className="h-5 w-5 text-teal-600" />
          Stock Pharmacie
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map((item) => {
            const colors = colorMap[item.color] || colorMap.blue;
            return (
              <div key={item.label} className="flex items-center gap-3 p-3 rounded-lg border">
                <div className={`p-2 rounded-lg ${colors.bg}`}>
                  <item.icon className={`h-5 w-5 ${colors.text}`} />
                </div>
                <div>
                  <p className={`text-xl font-bold ${item.alert ? colors.text : 'text-gray-900'}`}>
                    {item.value}
                  </p>
                  <p className="text-xs text-gray-500">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {stats.stock_mouvements_recents?.length > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
              <Activity className="h-4 w-4" />
              Derniers mouvements
            </h4>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {stats.stock_mouvements_recents.slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center justify-between text-xs py-1 px-2 rounded hover:bg-gray-50">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      m.type === 'entree' ? 'bg-green-500' :
                      m.type === 'sortie' ? 'bg-red-500' : 'bg-gray-400'
                    }`} />
                    <span className="truncate font-medium">{m.medicine}</span>
                    <Badge variant="outline" className="text-[10px] px-1 py-0">{m.type_libelle}</Badge>
                  </div>
                  <span className="text-gray-500 ml-2 flex-shrink-0">
                    {m.type === 'entree' ? '+' : '-'}{m.quantite} → {m.stock_apres}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
