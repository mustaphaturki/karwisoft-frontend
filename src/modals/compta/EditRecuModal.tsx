import React, { useState } from "react";
import { PaperClipIcon } from "@heroicons/react/24/outline";
import { Recu } from "../../types/Recu";
import ModalWrapper from "../../components/common/ModalWrapper";

interface EditRecuModalProps {
  isOpen: boolean;
  onClose: () => void;
  recu: Recu;
  onSave: (id: number, formData: FormData) => void;
}

const EditRecuModal: React.FC<EditRecuModalProps> = ({
  isOpen,
  onClose,
  recu,
  onSave,
}) => {
  const [form, setForm] = useState<Omit<Recu, "id">>({
    client: recu.client,
    datePaiement: recu.datePaiement,
    montant: recu.montant,
    document: recu.document,
    filePath: recu.filePath,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "montant" ? parseFloat(value) : value,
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
    formData.append("client", form.client);
    formData.append("datePaiement", form.datePaiement);
    formData.append("montant", form.montant.toString());
    if (selectedFile) {
      formData.append("file", selectedFile);
    }
    onSave(recu.id, formData);
    onClose();
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="✏️ Modifier le reçu">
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
            <label className="text-sm font-medium text-gray-700 mb-1 block">Date de paiement *</label>
            <input
              name="datePaiement"
              type="date"
              value={form.datePaiement}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Montant *</label>
            <input
              name="montant"
              type="number"
              value={form.montant}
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
                htmlFor="edit-recu-file"
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-sm font-medium text-blue-900 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-200"
              >
                <PaperClipIcon className="w-4 h-4 mr-2" />
                {selectedFile ? selectedFile.name : "Choisir un fichier"}
              </label>
              <input
                id="edit-recu-file"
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

export default EditRecuModal;
