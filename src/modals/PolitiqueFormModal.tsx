
import React, { useState, useEffect } from "react";
import api from "../services/axios";
import { Politique } from "../types/Politique";

interface PolitiqueFormModalProps {
  initialData?: Politique;
  onSave: (politique: Politique) => void;
  onClose: () => void;
}

const PolitiqueFormModal: React.FC<PolitiqueFormModalProps> = ({
  initialData,
  onSave,
  onClose,
}) => {
  const [titre, setTitre] = useState(initialData?.titre || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setTitre(initialData.titre);
      setDescription(initialData.description);
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("titre", titre);
    formData.append("description", description);
    if (file) formData.append("file", file);
    try {
      let response;
      if (initialData) {
        // Update existing politique
        response = await api.put(`/v1/politiques/${initialData.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      } else {
        // Create new politique
        response = await api.post("/v1/politiques/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }
      onSave(response.data);
      onClose();
    } catch (error) {
      setErrorMessage("Erreur lors de l'enregistrement de la politique.");
      console.error(error);
    }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-xl font-semibold mb-6 text-gray-800">
          {initialData ? "Modifier une politique" : "Ajouter une politique"}
        </h2>

        {errorMessage && (
          <div className="mb-4 text-red-600 text-sm font-medium bg-red-100 p-2 rounded">
            {errorMessage}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titre</label>
            <input
              type="text"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              rows={4}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document</label>
            {initialData?.filePath && (
              <div className="mb-2 text-xs text-gray-500">
                Fichier actuel: <a href={`/api/v1/politiques/docs/${initialData.filePath}`} target="_blank" rel="noopener noreferrer" className="underline text-blue-700">{initialData.document || initialData.filePath}</a>
              </div>
            )}
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={e => setFile(e.target.files?.[0] || null)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800"
            >
              {initialData ? "Modifier" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PolitiqueFormModal;
