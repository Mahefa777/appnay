import { useSettings } from '../contexts/SettingsContext';

export function useFormatCurrency() {
  const { devise } = useSettings();

  const formatCurrency = (amount) => {
    const n = parseFloat(amount) || 0;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M ${devise}`;
    if (n >= 1000) return `${(n / 1000).toFixed(0)}k ${devise}`;
    return n.toLocaleString('fr-FR') + ' ' + devise;
  };

  return { formatCurrency, devise };
}
