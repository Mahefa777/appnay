import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Label } from './ui/Label.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

const makeExamen = (nom = '', resultat = '') => ({
  _uid: Math.random().toString(36).slice(2),
  nom_examen: nom,
  resultat: resultat,
});

const MODELE_FROTTIS = `Sécrétion vaginale
Couleur : blanchâtre
Aspect : caillebottée
Abondance : nombreux

Examen cytologique
Trichomonas : absents
Leucocytes : rares
Hématies : absentes
Cellules épithéliales : quelques

Examen microscopique après coloration de gram
Flore de doderleïn : absentes
Clue cells : absents
Diplocoques intra et extra leucocytaires : absents
Levures et filaments mycéliens : nombreux
Absence des germes visibles

Après culture
Candida albicans (+++)

Antibiogramme
Néant.`;

export default function ResultatAnalyseModal({
  isOpen,
  onClose,
  onSuccess,
  analyse = null,
}) {
  const [formData, setFormData] = useState({
    medecin_prescripteur: '',
    renseignement_clinique: '',
    type_analyse: 'MICROBIOLOGIE',
    technicien: 'TITRE OU POSTE',
    conclusion: '',
    examens: [],
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});

    if (analyse) {
      setFormData({
        medecin_prescripteur: analyse.medecin_prescripteur || '',
        renseignement_clinique: analyse.renseignement_clinique || '',
        type_analyse: analyse.type_analyse || 'MICROBIOLOGIE',
        technicien: analyse.technicien || 'TITRE OU POSTE',
        conclusion: analyse.conclusion || '',
        examens: analyse.examens && analyse.examens.length > 0
          ? analyse.examens.map(e => ({
              _uid: e.id ? String(e.id) : Math.random().toString(36).slice(2),
              id: e.id,
              nom_examen: e.nom_examen || '',
              resultat: e.resultat || '',
            }))
          : [makeExamen('FROTTIS VULVAIRE', MODELE_FROTTIS)],
      });
    } else {
      setFormData({
        medecin_prescripteur: '',
        renseignement_clinique: '',
        type_analyse: 'MICROBIOLOGIE',
        technicien: 'TITRE OU POSTE',
        conclusion: '',
        examens: [makeExamen('FROTTIS VULVAIRE', MODELE_FROTTIS)],
      });
    }
  }, [isOpen, analyse]);

  const handleExamenChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      examens: prev.examens.map((e, i) =>
        i === index ? { ...e, [field]: value } : e
      ),
    }));
  };

  const appliquerModele = (index, modele) => {
    handleExamenChange(index, 'resultat', modele);
    toast.info('Modèle de résultats inséré avec succès');
  };

  const addExamen = (nom = '', resultat = '') => {
    setFormData(prev => ({
      ...prev,
      examens: [...prev.examens, makeExamen(nom, resultat)],
    }));
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 50);
  };

  const removeExamen = (index) => {
    setFormData(prev => ({
      ...prev,
      examens: prev.examens.filter((_, i) => i !== index),
    }));
  };

  const validate = () => {
    const errs = {};
    
    formData.examens.forEach((e, i) => {
      if (!e.nom_examen.trim()) {
        errs[`examen_${i}_nom`] = 'Le nom de l\'examen est obligatoire';
      }
    });
    
    if (formData.examens.length === 0) {
      errs.examens = 'Au moins un examen est requis';
    }
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        medecin_prescripteur: formData.medecin_prescripteur.trim() || null,
        renseignement_clinique: formData.renseignement_clinique.trim() || null,
        type_analyse: formData.type_analyse.trim() || 'MICROBIOLOGIE',
        technicien: formData.technicien.trim() || 'TITRE OU POSTE',
        conclusion: formData.conclusion.trim() || null,
        examens: formData.examens.filter(e => e.nom_examen.trim()).map(e => ({
          id: e.id,
          nom_examen: e.nom_examen.trim(),
          resultat: e.resultat ? e.resultat.trim() : null,
        })),
      };

      const response = await apiService.updateAnalyseRegistre(analyse.id, payload);

      if (response.success) {
        toast.success('Résultats d\'analyse mis à jour avec succès');
        onSuccess();
      } else {
        toast.error(response.message || 'Erreur lors de la sauvegarde');
        setErrors({ general: response.message || 'Erreur lors de la sauvegarde' });
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Erreur de connexion au serveur');
      setErrors({ general: 'Erreur de connexion au serveur' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => { if (!loading) onClose(); };
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-6 md:p-8">
        <DialogHeader className="pb-3 border-b border-gray-100">
          <DialogTitle className="flex items-center gap-2.5 text-xl font-bold text-gray-900">
            <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
              <FileText className="h-5 w-5" />
            </div>
            Résultats d'analyse - {analyse?.nom} {analyse?.prenom}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Section Prescription & Discipline */}
          <div className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
              2. Prescription &amp; Discipline
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="medecin_prescripteur" className="text-xs font-semibold text-gray-700">
                  Médecin Prescripteur
                </Label>
                <input
                  id="medecin_prescripteur"
                  placeholder="Ex: Dr RAKOTOZAFY Morin"
                  value={formData.medecin_prescripteur}
                  onChange={e => setFormData(prev => ({ ...prev, medecin_prescripteur: e.target.value }))}
                  disabled={loading}
                  className="mt-1.5 w-full text-xs rounded-lg border border-gray-300 bg-gray-50/50 p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                />
              </div>

              <div>
                <Label htmlFor="renseignement_clinique" className="text-xs font-semibold text-gray-700">
                  Renseignement clinique
                </Label>
                <input
                  id="renseignement_clinique"
                  placeholder="Ex: Leucorrhée, Bilan de santé..."
                  value={formData.renseignement_clinique}
                  onChange={e => setFormData(prev => ({ ...prev, renseignement_clinique: e.target.value }))}
                  disabled={loading}
                  className="mt-1.5 w-full text-xs rounded-lg border border-gray-300 bg-gray-50/50 p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
                />
              </div>

              <div>
                <Label htmlFor="type_analyse" className="text-xs font-semibold text-gray-700">
                  Discipline / Titre d'analyse
                </Label>
                <input
                  id="type_analyse"
                  placeholder="Ex: MICROBIOLOGIE, HEMATOLOGIE..."
                  value={formData.type_analyse}
                  onChange={e => setFormData(prev => ({ ...prev, type_analyse: e.target.value }))}
                  disabled={loading}
                  className="mt-1.5 w-full text-xs rounded-lg border border-gray-300 bg-gray-50/50 p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 uppercase font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section Examens & Résultats */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                  <FileText className="h-4 w-4 text-teal-600" />
                  Examens &amp; Résultats
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Saisissez les résultats des examens qui apparaîtront sur le document Word.
                </p>
              </div>
            </div>

            {formData.examens.map((examen, index) => (
              <div key={examen._uid ?? examen.id ?? index} className="border border-teal-200 rounded-xl p-5 space-y-4 bg-white shadow-sm">
                <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-teal-700 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                      Examen {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => appliquerModele(index, MODELE_FROTTIS)}
                      className="text-xs text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-300 px-3 py-1 rounded-md flex items-center gap-1.5 transition-colors hover:bg-teal-100"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                      Insérer modèle Frottis Vulvaire
                    </button>
                  </div>

                  {formData.examens.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeExamen(index)}
                      disabled={loading}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 text-xs flex items-center gap-1 h-8"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Supprimer cet examen
                    </Button>
                  )}
                </div>

                <div>
                  <Label htmlFor={`examen_${index}_nom`} className="text-xs font-semibold text-gray-700">
                    Nom de l'examen <span className="text-red-500">*</span>
                  </Label>
                  <input
                    id={`examen_${index}_nom`}
                    placeholder="Ex: FROTTIS VULVAIRE, ECBU, NFS..."
                    value={examen.nom_examen}
                    onChange={e => handleExamenChange(index, 'nom_examen', e.target.value)}
                    disabled={loading}
                    className={`mt-1.5 w-full font-bold text-gray-900 rounded-lg border ${errors[`examen_${index}_nom`] ? 'border-red-500' : 'border-gray-300'} bg-gray-50/50 p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400`}
                  />
                  {errors[`examen_${index}_nom`] && (
                    <p className="text-red-500 text-xs mt-1">{errors[`examen_${index}_nom`]}</p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <Label htmlFor={`examen_${index}_res`} className="text-xs font-semibold text-gray-700">
                      Résultats Détaillés &amp; Constatations
                    </Label>
                    <span className="text-[11px] text-gray-400">Structure : Titre de section ou Clé : Valeur</span>
                  </div>
                  <textarea
                    id={`examen_${index}_res`}
                    rows={7}
                    placeholder="Exemple :&#10;Sécrétion vaginale&#10;Couleur : blanchâtre&#10;Aspect : caillebottée&#10;Abondance : nombreux&#10;&#10;Examen cytologique&#10;Trichomonas : absents&#10;Leucocytes : rares"
                    value={examen.resultat || ''}
                    onChange={e => handleExamenChange(index, 'resultat', e.target.value)}
                    disabled={loading}
                    className="w-full text-xs font-mono rounded-lg border border-gray-300 bg-gray-50/50 p-3.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 leading-relaxed"
                  />
                </div>
              </div>
            ))}

            {errors.examens && (
              <p className="text-red-500 text-sm">{errors.examens}</p>
            )}

            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addExamen('', '')}
                disabled={loading}
                className="flex items-center gap-1.5 w-full justify-center border-dashed border-2 border-teal-300 text-teal-700 hover:bg-teal-50 py-2.5 rounded-xl font-medium"
              >
                <Plus className="h-4 w-4" />
                Ajouter un autre examen
              </Button>
            </div>
            <div ref={bottomRef} />
          </div>

          {/* Section Conclusion & Signataire */}
          <div className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="technicien" className="text-xs font-semibold text-gray-700">
                Titre du Signataire / Technicien
              </Label>
              <input
                id="technicien"
                placeholder="Ex: TITRE OU POSTE"
                value={formData.technicien}
                onChange={e => setFormData(prev => ({ ...prev, technicien: e.target.value }))}
                disabled={loading}
                className="mt-1.5 w-full text-xs rounded-lg border border-gray-300 bg-gray-50/50 p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
              />
            </div>

            <div>
              <Label htmlFor="conclusion" className="text-xs font-semibold text-gray-700">
                Antibiogramme / Conclusion générale
              </Label>
              <input
                id="conclusion"
                placeholder="Ex: Néant ou sensibilité aux antibiotiques..."
                value={formData.conclusion}
                onChange={e => setFormData(prev => ({ ...prev, conclusion: e.target.value }))}
                disabled={loading}
                className="mt-1.5 w-full text-xs rounded-lg border border-gray-300 bg-gray-50/50 p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400"
              />
            </div>
          </div>

          {/* Erreur générale */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Boutons d'actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading} className="px-5">
              Annuler
            </Button>
            <Button type="submit" loading={loading} className="bg-teal-600 hover:bg-teal-700 text-white px-7 font-medium shadow-sm">
              Enregistrer les résultats
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
