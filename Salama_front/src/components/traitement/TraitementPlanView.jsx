import { useState, useCallback } from 'react';
import { Plus, ArrowLeft, User, Activity, ClipboardList } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent } from '../ui/Card.jsx';
import TraitementJourAccordion from './TraitementJourAccordion.jsx';
import SignesVitauxHistory from './SignesVitauxHistory.jsx';
import {
  ajouterJourSuivant,
  getDateDuJour,
  genererId,
} from '../../utils/traitementUtils.js';

const NOUVEAU_MEDICAMENT = () => ({
  id: genererId('med'),
  nom: '',
  administrations: [],
});

function creerPremierJour() {
  return {
    id: 'jour-1',
    numero: 1,
    date: getDateDuJour(),
    medicaments: [],
  };
}

export default function TraitementPlanView({
  patient,
  onRetour,
  joursExistants,
  onSave,
  saving,
  statut,
  onConstantesChange,
}) {
  const [jours, setJours] = useState(() =>
    joursExistants && joursExistants.length > 0
      ? joursExistants
      : [creerPremierJour()]
  );
  const [activeTab, setActiveTab] = useState('plan');

  const handleAjouterJour = useCallback((jourPrecedent) => {
    setJours((prev) => [...prev, ajouterJourSuivant(jourPrecedent)]);
  }, []);

  const handleAjouterMedicament = useCallback((jourId) => {
    setJours((prev) =>
      prev.map((j) => {
        if (j.id !== jourId) return j;
        return { ...j, medicaments: [...j.medicaments, NOUVEAU_MEDICAMENT()] };
      })
    );
  }, []);

  const handleUpdateMedicament = useCallback((jourId, medicamentMisAJour) => {
    setJours((prev) =>
      prev.map((j) => {
        if (j.id !== jourId) return j;
        return {
          ...j,
          medicaments: j.medicaments.map((m) =>
            m.id === medicamentMisAJour.id ? medicamentMisAJour : m
          ),
        };
      })
    );
  }, []);

  const handleSavePlan = () => {
    if (!onSave) return;
    onSave({ patient, jours });
  };

  const estDernierJour = (jourId) => {
    const idx = jours.findIndex((j) => j.id === jourId);
    return idx === jours.length - 1;
  };

  const hasMedicaments = jours.some((j) => j.medicaments.length > 0);

  const TABS = [
    { key: 'plan', label: 'Plan de Traitement', icon: ClipboardList },
    { key: 'signes', label: 'Suivi Clinique', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* {onRetour && (
            <Button variant="ghost" size="sm" onClick={onRetour} className="flex items-center gap-1">
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
          )} */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {activeTab === 'plan' ? 'Plan de Traitement' : 'Suivi Clinique'}
            </h1>
            {patient && (
              <p className="text-sm text-gray-500 mt-0.5 flex items-center uppercase gap-1.5">
                <User className="h-3.5 w-3.5 text-emerald-500" />
                {patient.nom} {patient.prenom}
                {patient.age && <span className="text-gray-400"> {patient.age} ans</span>}
              </p>
            )}
          </div>
        </div>

        {onSave && activeTab === 'plan' && (
          <Button onClick={handleSavePlan} loading={saving} className="flex items-center gap-2">
            Enregistrer le plan
          </Button>
        )}
      </div>

      {/* Tabs — visible pour tous les dossiers */}
      <div className="flex border-b border-gray-200 gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-teal-600 text-teal-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
        })}
      </div>

      {/* Tab: Plan de Traitement */}
      {activeTab === 'plan' && (
        <>
          {jours.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <p className="text-gray-400 mb-4">Aucun jour de traitement planifié</p>
                  <Button onClick={() => setJours([creerPremierJour()])} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Commencer le plan
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {jours.map((jour, index) => (
                <TraitementJourAccordion
                  key={jour.id}
                  jour={jour}
                  editable
                  estOuvertParDefaut={index === jours.length - 1}
                  onAjouterJour={estDernierJour(jour.id) ? handleAjouterJour : undefined}
                  onUpdateMedicament={handleUpdateMedicament}
                  onAjouterMedicament={handleAjouterMedicament}
                  statut={statut}
                />
              ))}
            </div>
          )}

          {hasMedicaments && (
            <div className="text-sm text-gray-500">
              {/* Ce plan est modifiable. Ajoutez, éditez ou supprimez des médicaments puis cliquez sur « Enregistrer le plan ». */}
            </div>
          )}
        </>
      )}

      {/* Tab: Suivi Clinique (Signes Vitaux) — disponible pour tous */}
      {activeTab === 'signes' && patient?.id && (
        <SignesVitauxHistory
          traitementId={patient.id}
          readOnly={false}
          onChange={onConstantesChange}
        />
      )}
    </div>
  );
}
