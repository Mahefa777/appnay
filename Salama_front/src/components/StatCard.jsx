import React from 'react';
import { Card, CardContent } from './ui/Card.jsx';

/**
 * Palette de couleurs pour les tuiles de statistiques.
 * Chaque entrée associe le fond de l'icône et sa couleur de trait.
 */
export const STAT_COLORS = {
  teal:   { bg: 'bg-teal-100',   text: 'text-teal-700'   },
  blue:   { bg: 'bg-blue-100',   text: 'text-blue-700'   },
  green:  { bg: 'bg-green-100',  text: 'text-green-700'  },
  amber:  { bg: 'bg-amber-100',  text: 'text-amber-700'  },
  orange: { bg: 'bg-orange-100', text: 'text-orange-700' },
  red:    { bg: 'bg-red-100',    text: 'text-red-700'    },
  purple: { bg: 'bg-purple-100', text: 'text-purple-700' },
  indigo: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  pink:   { bg: 'bg-pink-100',   text: 'text-pink-700'   },
  slate:  { bg: 'bg-slate-100',  text: 'text-slate-700'  },
};

/**
 * Tuile de statistique partagée par tous les modules.
 *
 * Design : icône dans un carré arrondi teinté à gauche, libellé en petit
 * gris au-dessus de la valeur en gras, sous-titre optionnel en dessous.
 *
 * @param {React.ComponentType} icon    Icône lucide affichée à gauche
 * @param {string}              label   Libellé de l'indicateur
 * @param {React.ReactNode}     value   Valeur principale
 * @param {React.ReactNode}     [sub]   Complément affiché sous la valeur
 * @param {string}              [color] Clé de STAT_COLORS (défaut : 'teal')
 * @param {string}              [valueClassName] Classes additionnelles sur la valeur
 */
export default function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color = 'teal',
  valueClassName = 'text-gray-900',
  className = '',
  ...props
}) {
  const palette = STAT_COLORS[color] || STAT_COLORS.teal;

  return (
    <Card className={className} {...props}>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`p-2 rounded-lg shrink-0 ${palette.bg}`}>
          {Icon ? <Icon className={`h-5 w-5 ${palette.text}`} /> : null}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-gray-500 font-medium truncate">{label}</p>
          <p className={`text-lg font-bold truncate ${valueClassName}`}>{value}</p>
          {sub != null && sub !== '' && (
            <p className="text-xs text-gray-400 truncate">{sub}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
