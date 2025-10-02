import React, { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Deplacement } from "../types/Deplacement";

interface Props {
  onClose: () => void;
  onSave: (deplacement: Omit<Deplacement, "id">) => void;
}

const AddDeplacementModal: React.FC<Props> = ({ onClose, onSave }) => {
  const [form, setForm] = useState<Omit<Deplacement, "id">>({
    vehicule_id: 0,
    employe_id: 0,
    employe_nom: "",
    date_debut: "",
    date_fin: "",
    km_parcourus: 0,
    lieu_depart: "",
    lieu_arrivee: "",
    commentaire: "",
    montant_calculé: 0,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name.endsWith('_id') || name === 'km_parcourus' || name === 'montant_calculé' 
        ? Number(value)
        : value
    }));
  };

  const handleSubmit = () => {
    if (form.lieu_depart && form.lieu_arrivee) {
      onSave(form);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Nouveau Déplacement</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: "Lieu Départ *", name: "lieu_depart" },
            { label: "Lieu Arrivée *", name: "lieu_arrivee" },
            { label: "Date Début", name: "date_debut", type: "date" },
            { label: "Date Fin", name: "date_fin", type: "date" },
            { label: "ID Véhicule", name: "vehicule_id", type: "number" },
            { label: "ID Employé", name: "employe_id", type: "number" },
            { label: "Nom Employé", name: "employe_nom" },
            { label: "Km Parcourus", name: "km_parcourus", type: "number" },
            { label: "Montant", name: "montant_calculé", type: "number" },
          ].map(({ label, name, type }) => (
            <div key={name} className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">{label}</label>
              <input
                type={type || "text"}
                name={name}
                value={form[name as keyof typeof form] || ""}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          ))}
          <div className="col-span-full space-y-1">
            <label className="block text-sm font-medium text-gray-700">Commentaire</label>
            <input
              name="commentaire"
              value={form.commentaire}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-lg bg-blue-900 text-white hover:bg-blue-800 font-medium shadow-sm"
          >
            Créer le déplacement
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddDeplacementModal;