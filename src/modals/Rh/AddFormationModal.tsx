import React, { useState } from "react";
import { PaperClipIcon } from "@heroicons/react/24/outline";
import { Formation } from "../../types/Formation";

interface AddFormationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddFormation: (titre: string, formateur: string, dateFormation: string, files: File[]) => void;
}

const AddFormationModal: React.FC<AddFormationModalProps> = ({
  isOpen,
  onClose,
  onAddFormation,
}) => {
  const [newFormation, setNewFormation] = useState<Omit<Formation, "id">>({
    titre: "",
    formateur: "",
    documents: [],
    dateFormation: "",
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewFormation((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const removeDocument = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    onAddFormation(newFormation.titre, newFormation.formateur, newFormation.dateFormation, selectedFiles);
    setNewFormation({ titre: "", formateur: "", documents: [], dateFormation: "" });
    setSelectedFiles([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Ajouter une formation</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>

          <div className="space-y-4 mb-6">
            {/* Titre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
              <input
                type="text"
                name="titre"
                value={newFormation.titre}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Formateur */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Formateur *</label>
              <input
                type="text"
                name="formateur"
                value={newFormation.formateur}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <input
                type="date"
                name="dateFormation"
                value={newFormation.dateFormation}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Documents */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Documents</label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-md border border-gray-300 text-sm flex items-center">
                  <PaperClipIcon className="w-4 h-4 mr-1" />
                  <span>Ajouter des fichiers</span>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.zip"
                  />
                </label>
              </div>

              <div className="mt-2 space-y-1">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                    <span className="flex items-center">
                      <PaperClipIcon className="w-3 h-3 mr-1" />
                      {file.name}
                    </span>
                    <button type="button" onClick={() => removeDocument(index)} className="text-red-500 hover:text-red-700">✕</button>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">Formats acceptés: PDF, Word, ZIP (max. 10MB par fichier)</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">Annuler</button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
              disabled={!newFormation.titre || !newFormation.formateur || !newFormation.dateFormation}
            >
              Ajouter la formation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddFormationModal;
