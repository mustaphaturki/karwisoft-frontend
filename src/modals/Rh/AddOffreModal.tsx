import React, { useState } from "react";
import { DocumentTextIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { OffreEmploi } from "../../types/OffreEmploi";

interface AddOffreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (
    offre: {
      poste: string;
      lieu: string;
      description: string;
      datePublication: string;
      statut: OffreEmploi["statut"];
    },
    file: File | null
  ) => void;
}

const AddOffreModal: React.FC<AddOffreModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [form, setForm] = useState({
    poste: "",
    lieu: "",
    description: "",
    datePublication: new Date().toISOString().split("T")[0],
    statut: "Publiée" as OffreEmploi["statut"],
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };
const handleSubmit = async () => {
  try {
    console.log("Form submitted:", form);
    console.log("Selected file:", selectedFile);

    await onAdd(form, selectedFile); // on attend la promesse

    // Réinitialisation seulement si succès
    setForm({
      poste: "",
      lieu: "",
      description: "",
      datePublication: new Date().toISOString().split("T")[0],
      statut: "Publiée",
    });
    setSelectedFile(null);
    onClose();
  } catch (error) {
    console.error("Erreur lors de l'ajout de l'offre :", error);
    alert("Échec de l'ajout de l'offre. Vérifie la console.");
  }
};

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">Ajouter une offre d'emploi</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 mb-6">
            <input
              type="text"
              name="poste"
              value={form.poste}
              onChange={handleChange}
              placeholder="Poste"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
            <input
              type="text"
              name="lieu"
              value={form.lieu}
              onChange={handleChange}
              placeholder="Lieu"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Description"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              rows={4}
              required
            />
            <select
              name="statut"
              value={form.statut}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            >
              <option value="Publiée">Publiée</option>
              <option value="Brouillon">Brouillon</option>
              <option value="Archivée">Archivée</option>
            </select>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            {selectedFile && (
              <div className="text-sm text-gray-600 mt-1 flex items-center">
                <DocumentTextIcon className="w-4 h-4 mr-1" />
                {selectedFile.name}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 border rounded-md">Annuler</button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-900 text-white rounded-md"
              disabled={!form.poste || !form.lieu || !form.description}
            >
              Ajouter l'offre
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddOffreModal;
