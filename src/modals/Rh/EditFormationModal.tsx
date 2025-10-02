import React, { useState } from "react";
import { PaperClipIcon, DocumentTextIcon } from "@heroicons/react/24/outline";
import { Formation } from "../../types/Formation";

interface EditFormationModalProps {
  isOpen: boolean;
  onClose: () => void;
  formation: Formation;
  onSave: (
    id: number,
    titre: string,
    formateur: string,
    dateFormation: string,
    existingFiles: string[],  // ✅ Corrigé ici
    files: File[]             // ✅ Nouveaux fichiers
  ) => void;
}

const EditFormationModal: React.FC<EditFormationModalProps> = ({
  isOpen,
  onClose,
  formation,
  onSave,
}) => {
  const [editedFormation, setEditedFormation] = useState<Formation>(formation);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditedFormation((prev) => ({ ...prev, [name]: value }));
  };

 const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = e.target.files;
  if (files) {
    setSelectedFiles((prev) => [...prev, ...Array.from(files)]);
  }
};

  const removeExistingDocument = (index: number) => {
    setEditedFormation((prev) => {
      const newDocs = [...prev.documents];
      newDocs.splice(index, 1); // Supprimer le fichier existant
      return { ...prev, documents: newDocs };
    });
  };

  const removeNewFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index)); // Supprimer fichier ajouté
  };

  const handleSubmit = () => {
    onSave(
      editedFormation.id,
      editedFormation.titre,
      editedFormation.formateur,
      editedFormation.dateFormation,
      editedFormation.documents, // 📄 fichiers existants restants
      selectedFiles               // 📁 nouveaux fichiers
    );
    setSelectedFiles([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Modifier la formation</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>

          <div className="space-y-4 mb-6">
            {/* Titre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
              <input
                type="text"
                name="titre"
                value={editedFormation.titre}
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
                value={editedFormation.formateur}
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
                value={editedFormation.dateFormation}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Documents existants */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Documents</label>

              {/* Documents déjà enregistrés */}
              <div className="flex flex-wrap gap-2 mb-2">
                {editedFormation.documents.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                    <span className="flex items-center">
                      <DocumentTextIcon className="w-3 h-3 mr-1 text-blue-500" />
                      {doc}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExistingDocument(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Nouveaux fichiers ajoutés */}
              <div className="flex flex-wrap gap-2 mb-2">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between text-xs bg-gray-100 p-2 rounded">
                    <span className="flex items-center">
                      <PaperClipIcon className="w-3 h-3 mr-1 text-gray-600" />
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeNewFile(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Ajout fichiers */}
              <div className="flex items-center gap-3">
                <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-1 rounded-md border border-gray-300 text-sm flex items-center">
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

              <p className="text-xs text-gray-500 mt-1">
                Formats acceptés: PDF, Word, ZIP (max. 10MB par fichier)
              </p>
            </div>
          </div>

          {/* Boutons actions */}
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">Annuler</button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
            >
              Enregistrer les modifications
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditFormationModal;