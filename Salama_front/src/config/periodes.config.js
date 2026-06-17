const PERIODES = [
  { nom: 'Matin', debut: '06:00', fin: '11:59', ordre: 1 },
  { nom: 'Midi',  debut: '12:00', fin: '16:59', ordre: 2 },
  { nom: 'Soir',  debut: '17:00', fin: '21:59', ordre: 3 },
  { nom: 'Nuit',  debut: '22:00', fin: '05:59', ordre: 4 },
];

export function getPeriodesConfig() {
  return PERIODES;
}

export default PERIODES;
