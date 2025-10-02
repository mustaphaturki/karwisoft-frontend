import React, { useState } from "react";
import { PaperClipIcon } from "@heroicons/react/24/outline";
import ModalWrapper from "../../components/common/ModalWrapper";

interface AddFactureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (file: File, client: string, dateEmission: string, dateEcheance: string) => void;
}

const AddFactureModal: React.FC<AddFactureModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [form, setForm] = useState({
    client: "",
    dateEmission: "",
    dateEcheance: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    
    setIsSubmitting(true);
    try {
      await onAdd(
        selectedFile,
        form.client,
        form.dateEmission,
        form.dateEcheance
      );
      onClose();
      setForm({ client: "", dateEmission: "", dateEcheance: "" });
      setSelectedFile(null);
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="➕ Ajouter une facture">
      <form className="space-y-6 px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Client *</label>
            <input
              name="client"
              value={form.client}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Date d'émission *</label>
            <input
              name="dateEmission"
              type="date"
              value={form.dateEmission}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Date d'échéance *</label>
            <input
              name="dateEcheance"
              type="date"
              value={form.dateEcheance}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-1 block">Document PDF *</label>
            <div className="relative w-fit">
              <label
                htmlFor="facture-file"
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-sm font-medium text-blue-900 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-200"
              >
                <PaperClipIcon className="w-4 h-4 mr-2" />
                {selectedFile ? selectedFile.name : "Choisir un fichier"}
              </label>
              <input
                id="facture-file"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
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
            disabled={
              !form.client || 
              !form.dateEmission || 
              !form.dateEcheance || 
              !selectedFile ||
              isSubmitting
            }
          >
            {isSubmitting ? "Envoi en cours..." : "Enregistrer"}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default AddFactureModal;
