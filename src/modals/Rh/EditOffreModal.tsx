import React, { useEffect, useState } from "react";
import { DocumentTextIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { OffreEmploi } from "../../types/OffreEmploi";

interface EditOffreModalProps {
  isOpen: boolean;
  offre: OffreEmploi;
  onClose: () => void;
  onSave: (formData: FormData) => void;
}

const EditOffreModal: React.FC<EditOffreModalProps> = ({ isOpen, offre, onClose, onSave }) => {
  const [form, setForm] = useState<OffreEmploi>(offre);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    setForm(offre);
  }, [offre]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  const handleSubmit = () => {
    const formData = new FormData();
    formData.append("poste", form.poste);
    formData.append("lieu", form.lieu);
    formData.append("description", form.description);
    formData.append("datePublication", form.datePublication);
    formData.append("statut", form.statut);
    if (selectedFile) {
      formData.append("file", selectedFile);
    }

    onSave(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">Modifier l'offre</h3>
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
              className="w-full px-3 py-2 border rounded-md"
              required
            />
            <input
              type="text"
              name="lieu"
              value={form.lieu}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-md"
              required
            />
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-md"
              rows={4}
              required
            />
            <select
              name="statut"
              value={form.statut}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-md"
              required
            >
              <option value="Publiée">Publiée</option>
              <option value="Brouillon">Brouillon</option>
              <option value="Archivée">Archivée</option>
            </select>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fichier existant :</label>
              {form.filePath ? (
                <a
                  href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(form.filePath)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline flex items-center text-sm"
                >
                  <DocumentTextIcon className="w-4 h-4 mr-1" />
                  {form.document}
                </a>
              ) : (
                <span className="text-sm text-gray-400 italic">Aucun fichier</span>
              )}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="w-full mt-2 px-3 py-2 border rounded-md"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 border rounded-md">Annuler</button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-900 text-white rounded-md"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditOffreModal;
