import React, { useState } from "react";
import { demanderConge } from "../services/congeService";
import { Conge } from "../types/Conge";
import { PaperClipIcon } from "@heroicons/react/24/outline";

interface Props {
  onClose: () => void;
  onSuccess: (conge: Conge) => void;
  employeId: number;
}

const DemandeCongeModal: React.FC<Props> = ({ onClose, onSuccess, employeId }) => {
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [type, setType] = useState("Annuel");
  const [commentaire, setCommentaire] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const nomEmploye = "Mohamed Wechtati";
  const joursRestants = 14;

  const today = new Date().toISOString().split("T")[0];

  const calculateDays = () => {
    if (dateDebut && dateFin) {
      const start = new Date(dateDebut);
      const end = new Date(dateFin);
      const diffTime = Math.max(0, end.getTime() - start.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
    return 0;
  };

  const selectedDays = calculateDays();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (new Date(dateDebut) > new Date(dateFin)) {
      setError("La date de début ne peut pas être après la date de fin.");
      return;
    }

    if (type === "Annuel" && selectedDays > joursRestants) {
      setError(`Vous n'avez que ${joursRestants} jours restants.`);
      return;
    }

    const formData = new FormData();
    formData.append("dateDebut", dateDebut);
    formData.append("dateFin", dateFin);
    formData.append("type", type);
    formData.append("commentaire", commentaire);
    formData.append("employeId", employeId.toString());
    if (selectedFile) formData.append("file", selectedFile);

    setIsSubmitting(true);
    try {
      const res = await demanderConge(formData);
      onSuccess(res.data);
      onClose();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la demande de congé. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex justify-center items-center p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl"
      >
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Demande de congé</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employé</label>
              <div className="p-2 bg-gray-50 rounded-lg border border-gray-200">
                {nomEmploye}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jours restants</label>
              <div className="p-2 bg-gray-50 rounded-lg border border-gray-200">
                {joursRestants} jours
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de début *</label>
              <input
                type="date"
                value={dateDebut}
                min={today}
                onChange={(e) => setDateDebut(e.target.value)}
                required
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin *</label>
              <input
                type="date"
                value={dateFin}
                min={dateDebut || today}
                onChange={(e) => setDateFin(e.target.value)}
                required
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de congé *</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg"
            >
              <option value="Annuel">Annuel</option>
              <option value="Maladie">Maladie</option>
              <option value="Sans solde">Sans solde</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Commentaire</label>
            <textarea
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              rows={3}
              className="w-full p-2 border border-gray-300 rounded-lg"
              placeholder="Facultatif"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Justificatif (PDF)</label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
              }}
              className="w-full"
            />
            {selectedFile && (
              <div className="mt-2 text-sm text-gray-600 flex items-center">
                <PaperClipIcon className="h-4 w-4 mr-1" />
                {selectedFile.name}
              </div>
            )}
          </div>

          {selectedDays > 0 && (
            <div className="text-sm text-gray-600">
              Durée: <span className="font-medium">{selectedDays} jour(s)</span>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            disabled={isSubmitting}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            disabled={isSubmitting || !dateDebut || !dateFin}
          >
            {isSubmitting ? "Envoi..." : "Envoyer la demande"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DemandeCongeModal;
