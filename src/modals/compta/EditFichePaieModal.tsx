import React, { useState } from "react";
import { PaperClipIcon } from "@heroicons/react/24/outline";
import { FichePaie } from "../../types/FichePaie";
import ModalWrapper from "../../components/common/ModalWrapper";

interface EditFichePaieModalProps {
  isOpen: boolean;
  onClose: () => void;
  fiche: FichePaie;
  onSave: (id: number, formData: FormData) => void;
}

const EditFichePaieModal: React.FC<EditFichePaieModalProps> = ({
  isOpen,
  onClose,
  fiche,
  onSave,
}) => {
  const [form, setForm] = useState<Omit<FichePaie, "id">>({
    employe: fiche.employe,
    dateDebut: fiche.dateDebut,
    dateFin: fiche.dateFin,
    document: fiche.document,
    filePath: fiche.filePath,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setForm((prev) => ({
        ...prev,
        document: e.target.files![0].name,
      }));
    }
  };

  const handleSubmit = () => {
    const formData = new FormData();
    formData.append("employe", form.employe);
    formData.append("dateDebut", form.dateDebut);
    formData.append("dateFin", form.dateFin);
    if (selectedFile) {
      formData.append("file", selectedFile);
    }
    onSave(fiche.id, formData);
    onClose();
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="✏️ Modifier la fiche de paie">
      <form className="space-y-6 px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Employé *</label>
            <input
              name="employe"
              value={form.employe}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Date début *</label>
            <input
              type="date"
              name="dateDebut"
              value={form.dateDebut}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Date fin *</label>
            <input
              type="date"
              name="dateFin"
              value={form.dateFin}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-1 block">Document PDF</label>
            {form.document && (
              <a
                href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(form.filePath)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-blue-600 text-sm hover:underline mb-2"
              >
                <PaperClipIcon className="w-4 h-4 mr-1" />
                {form.document}
              </a>
            )}
            <div className="relative w-fit">
              <label
                htmlFor="edit-fiche-file"
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-sm font-medium text-blue-900 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-200"
              >
                <PaperClipIcon className="w-4 h-4 mr-2" />
                {selectedFile ? selectedFile.name : "Choisir un fichier"}
              </label>
              <input
                id="edit-fiche-file"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 border-t pt-4 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 shadow"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default EditFichePaieModal;
