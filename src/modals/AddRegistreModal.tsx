// src/modals/AddRegistreModal.tsx
import React, { useState } from "react";
import ModalWrapper from "../components/common/ModalWrapper";
import { Registre } from "../types/Registre";

interface AddRegistreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (registre: Omit<Registre, "id">) => void;
}

const AddRegistreModal: React.FC<AddRegistreModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState<Omit<Registre, "id">>({
    minute: "",
    dossier: "",
    numero_plan: "",
    date: "",
    type_operation: "",
    proprietaire: "",
    lots: "",
    remarque: "",
    adresse: "",
    note_speciale: "",
    fichiers: [],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    onAdd(formData);
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Ajouter un registre">
      <form className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            { label: "Minute", name: "minute" },
            { label: "Dossier", name: "dossier" },
            { label: "Numéro de plan", name: "numero_plan" },
            { label: "Date", name: "date", type: "date" },
            { label: "Type d'opération", name: "type_operation" },
            { label: "Propriétaire", name: "proprietaire" },
            { label: "Lots", name: "lots" },
            { label: "Adresse", name: "adresse" },
          ].map(({ label, name, type = "text" }) => (
            <div key={name} className="flex flex-col">
              <label className="text-sm font-semibold text-gray-700 mb-1">{label}</label>
              <input
                type={type}
                name={name}
                value={(formData as any)[name]}
                onChange={handleChange}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-600 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                placeholder={label}
              />
            </div>
          ))}
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1">Remarque</label>
          <textarea
            name="remarque"
            value={formData.remarque}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-600 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            placeholder="Remarque"
            rows={3}
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1">Note spéciale</label>
          <textarea
            name="note_speciale"
            value={formData.note_speciale}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-600 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            placeholder="Note spéciale"
            rows={3}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-900 text-white hover:bg-blue-800 rounded-lg"
          >
            Ajouter
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default AddRegistreModal;
