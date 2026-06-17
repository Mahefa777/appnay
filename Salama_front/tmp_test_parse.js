const rawTraitements=[{
  id:15,
  medicament:'Perfuseur',
  type:'normal',
  type_traitement:'normal',
  date:null,
  nbr_jours:null,
  qte:null,
  heure_prise:'14:30',
  fait:false,
  actif:true,
  date_1:'2026-06-17',
  dose_1:'1',
  date_2:null,
  dose_2:null,
  date_3:null,
  dose_3:null,
  date_4:null,
  dose_4:null,
  date_5:null,
  dose_5:null
}];

const getDateDuJour = () => new Date().toISOString().split('T')[0];
const joursMap = {};
rawTraitements.forEach((t, idx) => {
  const fallbackDate = t.date ? String(t.date).split('T')[0] : getDateDuJour();
  const administrations = [];

  for (let i = 1; i <= 5; i += 1) {
    const dateValue = t[`date_${i}`];
    const doseValue = t[`dose_${i}`];
    if (dateValue || doseValue != null) {
      administrations.push({
        id: `adm-${t.id || idx}-${i}`,
        heure: t.heure_prise || '',
        dose: doseValue != null ? String(doseValue) : '',
        date: dateValue ? String(dateValue).split('T')[0] : fallbackDate,
      });
    }
  }

  if (administrations.length === 0 && (fallbackDate || t.qte != null || t.heure_prise)) {
    administrations.push({
      id: `adm-${t.id || idx}-fallback`,
      heure: t.heure_prise || '',
      dose: t.qte != null ? String(t.qte) : '',
      date: fallbackDate,
    });
  }

  administrations.forEach((adm) => {
    const dateStr = adm.date || getDateDuJour();
    if (!joursMap[dateStr]) {
      const jourNum = Object.keys(joursMap).length + 1;
      joursMap[dateStr] = {
        id: `jour-${jourNum}`,
        numero: jourNum,
        date: dateStr,
        medicaments: [],
      };
    }
    const jour = joursMap[dateStr];
    let med = jour.medicaments.find(m => m.nom === (t.medicament || ''));
    if (!med) {
      med = {
        id: `med-${jour.numero}-${jour.medicaments.length + 1}-${idx}`,
        nom: t.medicament || '',
        administrations: [],
        nbr_jours: t.nbr_jours ?? 1,
      };
      jour.medicaments.push(med);
    }
    med.administrations.push({
      id: adm.id,
      heure: adm.heure,
      dose: adm.dose,
    });
  });
});

const joursReconstruits = Object.values(joursMap)
  .sort((a, b) => a.date.localeCompare(b.date))
  .map(j => ({ ...j, medicaments: j.medicaments.map(m => ({ ...m, administrations: m.administrations || [] })) }));

console.log(JSON.stringify(joursReconstruits, null, 2));
