import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import { RotateCcw, Trash2, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';

const AUTO_SAVE_INTERVAL_MS = 15000; // 15 secondes exactement

/**
 * Hook d'auto-sauvegarde continue et de Crash-Recovery.
 * Préserve le travail du soignant face aux coupures de courant brutales et crashs machine.
 *
 * @param {Object} options
 * @param {string} options.formKey - Identifiant unique du formulaire (ex: 'consultation', 'patient')
 * @param {Object} options.formData - État actuel du formulaire
 * @param {Function} options.onRestore - Callback pour réinjecter les données restaurées
 * @param {boolean} [options.isEditing=false] - Vrai si modification d'un élément existant
 * @param {boolean} [options.enabled=true] - Activer l'auto-sauvegarde
 * @param {Function} [options.hasMeaningfulData] - Fonction optionnelle pour tester si le formulaire n'est pas vide
 */
export function useCrashRecovery({
  formKey,
  formData,
  onRestore,
  isEditing = false,
  enabled = true,
  hasMeaningfulData = null,
}) {
  const storageKey = `salama_draft_${formKey}`;
  const [draftDetected, setDraftDetected] = useState(null);
  const [lastSaved, setLastSaved] = useState(null);
  const autoSaveTimerRef = useRef(null);

  // Vérifier si les données contiennent des valeurs significatives (non vides)
  const isFormDirty = useCallback((data) => {
    if (!data) return false;
    if (typeof hasMeaningfulData === 'function') {
      return hasMeaningfulData(data);
    }
    // Test générique : au moins un champ texte non vide
    return Object.entries(data).some(([key, val]) => {
      if (['date_consultation', 'heure_consultation', 'type_consultation', 'statut', 'statut_paiement', 'medecin_id'].includes(key)) {
        return false;
      }
      return val && String(val).trim().length > 0;
    });
  }, [hasMeaningfulData]);

  // ── 1. Détection au montage : Y a-t-il un travail interrompu par une coupure ? ──
  useEffect(() => {
    if (!enabled || isEditing) return;

    try {
      const rawDraft = localStorage.getItem(storageKey);
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft);
        // Si le brouillon a des données et date de plus de 5 secondes (session précédente)
        if (parsed?.data && isFormDirty(parsed.data)) {
          setDraftDetected(parsed);
        }
      }
    } catch (e) {
      console.warn('Erreur lors de la lecture du brouillon crash-recovery:', e);
    }
  }, [enabled, isEditing, storageKey, isFormDirty]);

  // ── 2. Sauvegarde automatique toutes les 15 secondes ──
  useEffect(() => {
    if (!enabled) return;

    const saveDraft = () => {
      if (isFormDirty(formData)) {
        try {
          const draftPayload = {
            data: formData,
            timestamp: new Date().toISOString(),
            formattedTime: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            formattedDate: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
          };
          localStorage.setItem(storageKey, JSON.stringify(draftPayload));
          setLastSaved(draftPayload.formattedTime);
        } catch (e) {
          console.warn('Erreur sauvegarde crash-recovery:', e);
        }
      }
    };

    // Auto-save périodique
    autoSaveTimerRef.current = setInterval(saveDraft, AUTO_SAVE_INTERVAL_MS);

    return () => {
      if (autoSaveTimerRef.current) clearInterval(autoSaveTimerRef.current);
    };
  }, [enabled, formData, isFormDirty, storageKey]);

  // ── 3. Actions utilisateur ──

  // Restaurer le travail récupéré
  const restoreDraft = useCallback(() => {
    if (draftDetected?.data && typeof onRestore === 'function') {
      onRestore(draftDetected.data);
      toast.success('Données restaurées avec succès', {
        description: `Votre travail interrompu du ${draftDetected.formattedDate} à ${draftDetected.formattedTime} a été réinjecté.`,
      });
      setDraftDetected(null);
    }
  }, [draftDetected, onRestore]);

  // Ignorer et effacer le travail récupéré
  const discardDraft = useCallback(() => {
    localStorage.removeItem(storageKey);
    setDraftDetected(null);
    toast.info('Brouillon effacé', {
      description: 'Le travail précédent a été supprimé.',
    });
  }, [storageKey]);

  // Nettoyer après enregistrement réussi
  const clearDraft = useCallback(() => {
    localStorage.removeItem(storageKey);
    setDraftDetected(null);
    setLastSaved(null);
  }, [storageKey]);

  return {
    hasDraft: !!draftDetected,
    draftInfo: draftDetected,
    lastSaved,
    restoreDraft,
    discardDraft,
    clearDraft,
  };
}

/**
 * Composant bannière de notification Crash-Recovery
 * S'affiche en tête de formulaire en cas de session interrompue par coupure de courant
 */
export function CrashRecoveryPrompt({ draftInfo, onRestore, onDiscard }) {
  if (!draftInfo) return null;

  return (
    <div className="mb-4 p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-xl shadow-xs animate-in fade-in slide-in-from-top-2">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 shrink-0 mt-0.5">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h5 className="text-sm font-semibold text-amber-900 flex items-center gap-1.5">
              <span>Session interrompue détectée</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-200 text-amber-800">
                Coupure / Crash
              </span>
            </h5>
            <p className="text-xs text-amber-800 mt-0.5">
              Un travail non enregistré du <strong>{draftInfo.formattedDate} à {draftInfo.formattedTime}</strong> a été récupéré en mémoire locale.
              Souhaitez-vous restaurer votre travail ?
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onDiscard}
            className="h-8 text-xs text-amber-800 hover:bg-amber-100 hover:text-amber-900 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 text-amber-600" />
            Ignorer
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onRestore}
            className="h-8 text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurer mon travail
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Petit indicateur discret d'auto-sauvegarde
 */
export function AutoSaveStatus({ lastSaved }) {
  if (!lastSaved) return null;

  return (
    <div className="flex items-center gap-1 text-[11px] text-gray-400 select-none">
      <CheckCircle2 className="h-3 w-3 text-teal-600" />
      <span>Auto-sauvegardé à {lastSaved}</span>
    </div>
  );
}
