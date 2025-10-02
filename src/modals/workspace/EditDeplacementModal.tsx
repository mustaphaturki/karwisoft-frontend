import React, { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Deplacement } from "../../types/Deplacement";

interface Props {
  deplacement: Deplacement;
  onClose: () => void;
  onSave: (updated: Deplacement) => void;
}

const EditDeplacementModal: React.FC<Props> = ({ deplacement, onClose, onSave }) => {
  const [form, setForm] = useState<Deplacement>({ ...deplacement });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name.includes('_id') || name.includes('km') || name.includes('montant') 
        ? Number(value)
        : value
    }));
  };

  const handleSubmit = () => {
    if (form.lieu_depart && form.lieu_arrivee && form.date_debut && form.date_fin) {
      onSave(form);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Modifier Déplacement</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: "Lieu Départ *", name: "lieu_depart" },
            { label: "Lieu Arrivée *", name: "lieu_arrivee" },
            { label: "Date Début *", name: "date_debut", type: "date" },
            { label: "Date Fin *", name: "date_fin", type: "date" },
            { label: "ID Véhicule *", name: "vehicule_id", type: "number" },
            { label: "ID Employé", name: "employe_id", type: "number" },
            { label: "Nom Employé", name: "employe_nom" },
            { label: "Km Parcourus", name: "km_parcourus", type: "number" },
            { label: "Montant", name: "montant_calculé", type: "number" },
            { label: "Commentaire", name: "commentaire" },
          ].map(({ label, name, type }) => (
            <div key={name} className="col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                type={type || "text"}
                name={name}
                value={form[name as keyof typeof form] as string | number}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-md bg-blue-900 text-white hover:bg-blue-800 font-semibold shadow-md"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditDeplacementModal;