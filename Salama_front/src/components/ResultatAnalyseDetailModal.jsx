import { useState } from 'react';
import { FileText, Edit, Download, User, Stethoscope, Calendar } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Badge } from './ui/Badge.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { exportAnalyseToWord } from '../lib/exportAnalyseWord.js';
import { toast } from 'sonner';

export default function ResultatAnalyseDetailModal({
  isOpen,
  onClose,
  analyse = null,
  onEdit = null,
}) {
  const { settings } = useSettings();

  const handleExportWord = () => {
    if (!analyse) return;
    try {
      exportAnalyseToWord(analyse, settings);
      toast.success(`Résultats d'analyse de ${analyse.nom} ${analyse.prenom} exportés en Word`);
    } catch (err) {
      console.error('Erreur export Word:', err);
      toast.error("Erreur lors de l'exportation du document Word");
    }
  };

  const handleEdit = () => {
    onClose();
    if (onEdit) {
      onEdit(analyse);
    }
  };

  if (!analyse) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
        <DialogHeader className="pb-4 border-b border-gray-100">
          <DialogTitle className="flex items-center gap-2.5 text-xl font-bold text-gray-900">
            <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
              <FileText className="h-5 w-5" />
            </div>
            Détail des résultats d'analyse - {analyse.nom} {analyse.prenom}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Section Informations Patient */}
          <div className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
              <User className="h-4 w-4 text-teal-600" />
              Informations Patient
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-semibold text-gray-600">Nom complet</p>
                <p className="text-sm font-medium text-gray-900 mt-1">
                  {analyse.nom} {analyse.prenom}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-600">Sexe / Âge</p>
                <p className="text-sm font-medium text-gray-900 mt-1">
                  {analyse.sexe || 'F'} / {analyse.age ? `${analyse.age} ans` : '-'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-600">Date de prélèvement</p>
                <p className="text-sm font-medium text-gray-900 mt-1 flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-teal-600" />
                  {formatDate(analyse.date_analyse)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-600">Téléphone</p>
                <p className="text-sm font-medium text-gray-900 mt-1">{analyse.telephone || '-'}</p>
              </div>

              <div className="sm:col-span-1 md:col-span-2">
                <p className="text-xs font-semibold text-gray-600">Adresse</p>
                <p className="text-sm font-medium text-gray-900 mt-1">{analyse.adresse || '-'}</p>
              </div>
            </div>
          </div>

          {/* Section Prescription & Discipline */}
          <div className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-teal-600" />
              Prescription & Discipline
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-semibold text-gray-600">Médecin Prescripteur</p>
                <p className="text-sm font-medium text-gray-900 mt-1">{analyse.medecin_prescripteur || '-'}</p>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-600">Renseignement clinique</p>
                <p className="text-sm font-medium text-gray-900 mt-1">{analyse.renseignement_clinique || '-'}</p>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-600">Discipline / Titre d'analyse</p>
                <p className="text-sm font-medium text-gray-900 mt-1 uppercase">
                  {analyse.type_analyse || '-'}
                </p>
              </div>
            </div>
          </div>

          {/* Section Examens & Résultats */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
              <FileText className="h-4 w-4 text-teal-600" />
              Examens & Résultats
            </h3>

            {analyse.examens && analyse.examens.length > 0 ? (
              <div className="space-y-4">
                {analyse.examens.map((examen, index) => (
                  <div key={examen.id || index} className="border border-teal-200 rounded-xl p-5 bg-white shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge className="bg-teal-700 text-white text-xs font-bold px-2.5 py-1">
                        Examen {index + 1}
                      </Badge>
                      <h4 className="text-sm font-bold text-gray-900 uppercase">
                        {examen.nom_examen}
                      </h4>
                    </div>

                    {examen.resultat ? (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <pre className="text-xs font-mono whitespace-pre-wrap text-gray-700 leading-relaxed">
                          {examen.resultat}
                        </pre>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 italic">Aucun résultat renseigné</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-xl p-6 text-center">
                <p className="text-sm text-gray-500 italic">Aucun examen enregistré</p>
              </div>
            )}
          </div>

          {/* Section Conclusion & Signataire */}
          <div className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-600">Technicien / Signataire</p>
              <p className="text-sm font-medium text-gray-900 mt-1">{analyse.technicien || '-'}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-600">Antibiogramme / Conclusion</p>
              <p className="text-sm font-medium text-gray-900 mt-1">{analyse.conclusion || '-'}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={handleEdit}
              className="flex items-center gap-2"
            >
              <Edit className="h-4 w-4" />
              Modifier
            </Button>
            <Button
              type="button"
              onClick={handleExportWord}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Download className="h-4 w-4" />
              Exporter Word
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
