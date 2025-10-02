import React, { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Materiel } from "../types/Materiel";
import { Logiciel } from "../types/Logiciel";
import { Vehicule } from "../types/Vehicule";
import { Fournisseur } from "../types/Fournisseur";
import { FournisseurDTO } from "../types/FournisseurDTO";

interface Props {
  fournisseur: Fournisseur;
  onClose: () => void;
  onSave: (id: number, updated: FournisseurDTO) => void;
  materielsDisponibles: Materiel[];
  logicielsDisponibles: Logiciel[];
  vehiculesDisponibles: Vehicule[];
}

const EditFournisseurModal: React.FC<Props> = ({
  fournisseur,
  onClose,
  onSave,
  materielsDisponibles,
  logicielsDisponibles,
  vehiculesDisponibles,
}) => {
  const [form, setForm] = useState({ ...fournisseur });

  const [selectedMateriels, setSelectedMateriels] = useState<number[]>(
    fournisseur.materiels.map((m) => m.id)
  );
  const [selectedLogiciels, setSelectedLogiciels] = useState<number[]>(
    fournisseur.logiciels.map((l) => l.id)
  );
  const [selectedVehicules, setSelectedVehicules] = useState<number[]>(
    fournisseur.vehicules.map((v) => v.id)
  );

  const [fournitMateriel, setFournitMateriel] = useState(selectedMateriels.length > 0);
  const [fournitLogiciel, setFournitLogiciel] = useState(selectedLogiciels.length > 0);
  const [fournitVehicule, setFournitVehicule] = useState(selectedVehicules.length > 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = () => {
    if (form.nomFournisseur && form.emailRepresentant && form.nomRepresentant) {
      const updated: FournisseurDTO = {
        nomFournisseur: form.nomFournisseur,
        nomRepresentant: form.nomRepresentant,
        prenomRepresentant: form.prenomRepresentant,
        emailRepresentant: form.emailRepresentant,
        telephoneRepresentant: form.telephoneRepresentant,
        siteweb: form.siteweb,
        materielIds: fournitMateriel ? selectedMateriels : [],
        logicielIds: fournitLogiciel ? selectedLogiciels : [],
        vehiculeIds: fournitVehicule ? selectedVehicules : [],
      };
      onSave(fournisseur.id, updated); // ✅ bien passer l'ID séparément
      onClose();
    }
  };

  const renderSelect = (
    label: string,
    items: { id: number; nom: string }[],
    selected: number[],
    setSelected: (ids: number[]) => void
  ) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <select
        multiple
        className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
        value={selected.map(String)}
        onChange={(e) =>
          setSelected(Array.from(e.target.selectedOptions).map((opt) => parseInt(opt.value)))
        }
      >
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.nom}
          </option>
        ))}
      </select>
      <p className="text-xs text-gray-500 mt-1">Maintenez Ctrl (Cmd sur Mac) pour sélection multiple</p>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Modifier le fournisseur</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: "Nom du fournisseur *", name: "nomFournisseur" },
              { label: "Email représentant *", name: "emailRepresentant", type: "email" },
              { label: "Prénom représentant", name: "prenomRepresentant" },
              { label: "Nom représentant *", name: "nomRepresentant" },
              { label: "Téléphone", name: "telephoneRepresentant" },
              { label: "Site web", name: "siteweb" },
            ].map(({ label, name, type }) => (
              <div key={name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input
                  type={type || "text"}
                  name={name}
                  value={form[name as keyof Fournisseur] as string}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>

          {/* Catégories à cocher */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Catégories fournies</label>
            <div className="flex gap-4 flex-wrap">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={fournitMateriel} onChange={(e) => setFournitMateriel(e.target.checked)} />
                Matériel
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={fournitLogiciel} onChange={(e) => setFournitLogiciel(e.target.checked)} />
                Logiciels
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={fournitVehicule} onChange={(e) => setFournitVehicule(e.target.checked)} />
                Véhicules
              </label>
            </div>
          </div>

          {/* Sélections */}
          <div className="space-y-4">
            {fournitMateriel &&
              renderSelect("Matériels", materielsDisponibles, selectedMateriels, setSelectedMateriels)}
            {fournitLogiciel &&
              renderSelect("Logiciels", logicielsDisponibles, selectedLogiciels, setSelectedLogiciels)}
            {fournitVehicule &&
              renderSelect(
                "Véhicules",
                vehiculesDisponibles.map((v) => ({ id: v.id, nom: `${v.marque} ${v.modele}` })),
                selectedVehicules,
                setSelectedVehicules
              )}
          </div>
        </div>

        {/* Footer */}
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

export default EditFournisseurModal;
