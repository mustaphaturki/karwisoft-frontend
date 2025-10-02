import React, { useState } from "react";
import { PaperClipIcon } from "@heroicons/react/24/outline";
import ModalWrapper from "../../components/common/ModalWrapper";

interface AddDevisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (file: File, client: string, dateEmission: string, montant: number) => Promise<void>;
}

const AddDevisModal: React.FC<AddDevisModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [client, setClient] = useState("");
  const [dateEmission, setDateEmission] = useState("");
  const [montant, setMontant] = useState<number>(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedFile) return;

    try {
      setIsSubmitting(true);
      await onAdd(selectedFile, client, dateEmission, montant);
      onClose();
      setClient("");
      setDateEmission("");
      setMontant(0);
      setSelectedFile(null);
    } catch (error) {
      console.error("Erreur lors de l'ajout du devis:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="➕ Ajouter un devis">
      <form className="space-y-6 px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Client *</label>
            <input
              name="client"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Date d'émission *</label>
            <input
              name="dateEmission"
              type="date"
              value={dateEmission}
              onChange={(e) => setDateEmission(e.target.value)}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Montant *</label>
            <input
              name="montant"
              type="number"
              value={montant}
              onChange={(e) => setMontant(parseFloat(e.target.value))}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-1 block">Document PDF *</label>
            <div className="relative w-fit">
              <label
                htmlFor="devis-file"
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-sm font-medium text-blue-900 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-200"
              >
                <PaperClipIcon className="w-4 h-4 mr-2" />
                {selectedFile ? selectedFile.name : "Choisir un fichier"}
              </label>
              <input
                id="devis-file"
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setSelectedFile(e.target.files[0]);
                  }
                }}
                className="hidden"
                required
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 border-t pt-4 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            disabled={isSubmitting}
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 shadow"
            disabled={!client || !dateEmission || montant <= 0 || !selectedFile || isSubmitting}
          >
            {isSubmitting ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default AddDevisModal;
