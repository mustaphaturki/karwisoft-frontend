import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { RolePermission } from "../types/RolePermission"; // ✅ Import du type

interface Props {
  initialData?: RolePermission;
  onSave: (role: RolePermission) => void;
  onClose: () => void;
}

const RoleFormModal: React.FC<Props> = ({ initialData, onSave, onClose }) => {
  const [nom, setNom] = useState("");
  const [modules, setModules] = useState({
    workspace: false,
    clients: false,
    materiel: false,
    admin: false,
    compta: false,
  });

  useEffect(() => {
    if (initialData) {
      setNom(initialData.nom);
      setModules(initialData.modules);
    }
  }, [initialData]);

  const handleCheckboxChange = (key: keyof typeof modules) => {
    setModules((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const roleToSave: RolePermission = {
      id: initialData?.id ?? Date.now(),
      nom,
      modules,
    };
    onSave(roleToSave);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-xl w-full max-w-md shadow-lg p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold text-blue-900 mb-4">
          {initialData ? "Modifier un rôle" : "Ajouter un rôle"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom du rôle
            </label>
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Modules accessibles :
            </label>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {Object.keys(modules).map((key) => (
                <label key={key} className="flex items-center gap-2 capitalize">
                  <input
                    type="checkbox"
                    checked={modules[key as keyof typeof modules]}
                    onChange={() =>
                      handleCheckboxChange(key as keyof typeof modules)
                    }
                    className="accent-blue-900"
                  />
                  {key}
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200 text-sm"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-900 text-white rounded hover:bg-blue-800 text-sm font-medium"
            >
              {initialData ? "Enregistrer" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoleFormModal;
