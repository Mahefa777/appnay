import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Activity, ClipboardList } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Card, CardContent } from '../components/ui/Card.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import TraitementPlanView from '../components/traitement/TraitementPlanView.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import {
  construirePlanDepuisDossier,
  serialiserPlanPourApi,
  verifierStockDuPlan,
} from '../utils/traitementPlanUtils.js';

const LIBELLE_STATUT = {
  hospitalise: { texte: 'Hospitalisé', classe: 'bg-blue-100 text-blue-700 border-blue-200' },
  observation: { texte: 'Observation', classe: 'bg-orange-100 text-orange-700 border-orange-200' },
  echographie: { texte: 'Échographie', classe: 'bg-purple-100 text-purple-700 border-purple-200' },
  traitement_continue: { texte: 'Traitement continu', classe: 'bg-teal-100 text-teal-700 border-teal-200' },
};

/**
 * Page « Plan de traitement » d'un dossier : édition du plan (mêmes jours /
 * médicaments / prises que le formulaire) et suivi des constantes, chaque prise
 * étant datée par sa propre heure de mesure.
 */
export default function TraitementPlanPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dossier, setDossier] = useState(null);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erreur, setErreur] = useState('');

  const chargerDossier = useCallback(async () => {
    try {
      const res = await apiService.getTraitement(id);
      const data = res?.data?.data ?? res?.data ?? null;

      if (!res?.success || !data) {
        setErreur(res?.message || 'Dossier de traitement introuvable');
        return;
      }

      setErreur('');
      setDossier(data);
      setPlan(construirePlanDepuisDossier(data));
    } catch (e) {
      setErreur(e?.message || 'Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    chargerDossier();
  }, [chargerDossier]);

  const enregistrerPlan = async (planARenvoyer) => {
    if (!id) return;

    // Un médicament en rupture annule l'enregistrement : on prévient d'abord.
    const alertes = verifierStockDuPlan(planARenvoyer);
    if (alertes.length > 0) {
      toast.error('Stock insuffisant :\n' + alertes.join('\n'), { duration: 6000 });
      return;
    }

    setSaving(true);
    try {
      const res = await apiService.updateTraitement(id, serialiserPlanPourApi(planARenvoyer));

      if (res.success) {
        toast.success('Plan de traitement mis à jour');
        await chargerDossier();
      } else {
        toast.error(res.message || 'Erreur lors de la sauvegarde du plan');
      }
    } catch (e) {
      toast.error(e?.message || 'Erreur de connexion au serveur');
    } finally {
      setSaving(false);
    }
  };
if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <Spinner size={32} />
        <p className="text-gray-500 text-sm">Chargement du plan de traitement…</p>
      </div>
    );
  }

  if (erreur || !plan) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-10 space-y-4">
        <p className="text-red-600">{erreur || 'Dossier introuvable'}</p>
        <Button variant="outline" onClick={() => navigate('/traitements')} className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Retour au registre
        </Button>
      </div>
    );
  }

  const statut = LIBELLE_STATUT[dossier?.statut] || LIBELLE_STATUT.traitement_continue;
  const constantes = [
    { label: 'TA', valeur: dossier?.ta },
    { label: 'T°', valeur: dossier?.temperature ? `${dossier.temperature} °C` : null },
    { label: 'SpO2', valeur: dossier?.spo2 ? `${dossier.spo2} %` : null },
    { label: 'FC', valeur: dossier?.fc ? `${dossier.fc} bpm` : null },
    { label: 'Glycémie', valeur: dossier?.glycemie },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => navigate('/traitements')}
          className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Retour
        </Button>
        <Badge className={statut.classe}>{statut.texte}</Badge>
        {dossier?.patient_id && (
          <span className="text-sm text-gray-500">Fiche patient nº {dossier.patient_id}</span>
        )}
      </div>

      {/* Dernières constantes connues : elles évoluent à chaque test enregistré. */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Activity className="h-4 w-4 text-teal-600" /> Dernières constantes
          </span>
          {constantes.map(({ label, valeur }) => (
            <span key={label} className="text-sm text-gray-600">
              <span className="text-gray-400">{label} : </span>
              <span className="font-medium text-gray-800">{valeur || '-'}</span>
            </span>
          ))}
        </CardContent>
      </Card>

      <TraitementPlanView
        patient={plan.patient}
        joursExistants={plan.jours}
        onRetour={() => navigate('/traitements')}
        onSave={enregistrerPlan}
        saving={saving}
        statut={dossier?.statut || 'traitement_continue'}
        onConstantesChange={chargerDossier}
      />

      {/* <p className="flex items-center gap-2 text-xs text-gray-400">
        <ClipboardList className="h-3 w-3" />
        Le plan et les prises de constantes sont enregistrés séparément : chaque
        test conserve son heure de mesure dans l'historique.
      </p> */}
    </div>
  );
}