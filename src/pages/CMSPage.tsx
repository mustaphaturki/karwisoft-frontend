import React, { useState } from "react";
import {
  NewspaperIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

interface ModuleCMS {
  id: number;
  nom: string;
  description: string;
  actif: boolean;
  type: "liste" | "valeur";
  valeur?: string | number;
  elements?: string[];
}

const CMSPage: React.FC = () => {
  const [modules, setModules] = useState<ModuleCMS[]>([
    {
      id: 1,
      nom: "Types d'arpentages",
      description: "Ajoutez, modifiez ou supprimez les types d'interventions.",
      actif: true,
      type: "liste",
      elements: ["Topographique", "Cadastral", "Hydrographique"],
    },
    {
      id: 2,
      nom: "Prix / Km",
      description: "Gérez la grille tarifaire par distance pour vos services.",
      actif: true,
      type: "valeur",
      valeur: 2.5,
    },
    {
      id: 3,
      nom: "Email principal",
      description: "Modifiez l'adresse email principale de contact affichée sur le site.",
      actif: true,
      type: "valeur",
      valeur: "contact@exemple.com",
    },
  ]);

  const [selectedModule, setSelectedModule] = useState<ModuleCMS | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const handleEditModule = (module: ModuleCMS) => {
    setSelectedModule(module);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!selectedModule) return;

    const updatedModules = modules.map((mod) => {
      if (mod.id === selectedModule.id) {
        if (mod.type === "liste") {
          const newElements = [...(mod.elements || [])];
          if (editIndex !== null && inputValue) {
            newElements[editIndex] = inputValue;
          } else if (inputValue) {
            newElements.push(inputValue);
          }
          return { ...mod, elements: newElements };
        } else {
          return { ...mod, valeur: inputValue };
        }
      }
      return mod;
    });

    setModules(updatedModules);
    setShowModal(false);
    setInputValue("");
    setEditIndex(null);
  };

  const handleDeleteItem = (index: number) => {
    if (!selectedModule) return;
    
    const updatedElements = selectedModule.elements?.filter((_, i) => i !== index) || [];
    const updatedModules = modules.map((mod) =>
      mod.id === selectedModule.id ? { ...mod, elements: updatedElements } : mod
    );
    
    setModules(updatedModules);
    setShowModal(false);
    setTimeout(() => setShowModal(true), 100); // Rafraîchir la modal
  };

  const validateInput = () => {
    if (!selectedModule) return false;
    
    if (selectedModule.type === "valeur") {
      if (selectedModule.nom === "Email principal") {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(inputValue);
      }
      if (selectedModule.nom === "Prix / Km") {
        return !isNaN(Number(inputValue)) && Number(inputValue) > 0;
      }
    }
    return inputValue.trim() !== "";
  };

  return (
    <div className="pt-2 px-6 w-full h-full bg-white rounded-xl shadow-sm">
      <h2 className="text-2xl font-bold text-blue-900 mb-6 flex items-center gap-2">
        <NewspaperIcon className="w-6 h-6" />
        Gestion du contenu (CMS)
      </h2>

      <div className="flex justify-end mb-4">
        <button
          onClick={() => alert("Ajout d’un module personnalisé à implémenter")}
          className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg hover:bg-blue-800 text-sm font-medium transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Ajouter un module
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => (
          <div
            key={mod.id}
            className="border rounded-xl p-4 shadow-sm bg-white hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold text-blue-900">{mod.nom}</h3>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  mod.actif ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                }`}
              >
                {mod.actif ? "Actif" : "Inactif"}
              </span>
            </div>
            
            <p className="text-sm text-gray-600 mb-3">{mod.description}</p>
            
            <div className="mt-2">
              {mod.type === "liste" ? (
                <div className="space-y-1">
                  {mod.elements?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <span className="text-sm">{item}</span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => {
                            setInputValue(item);
                            setEditIndex(index);
                            handleEditModule(mod);
                          }}
                          className="text-blue-600 hover:text-blue-500"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(index)}
                          className="text-red-600 hover:text-red-500"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-lg font-medium text-gray-700">
                    {mod.valeur}
                    {mod.nom === "Prix / Km" && " $"}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => handleEditModule(mod)}
                className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-yellow-400 text-white hover:bg-yellow-300"
              >
                <PencilIcon className="w-4 h-4" />
                Modifier
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && selectedModule && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">{selectedModule.nom}</h3>
            
            {selectedModule.type === "liste" ? (
              <div>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ajouter un élément"
                  className="w-full p-2 border rounded-lg mb-3"
                />
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {selectedModule.elements?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <input
                type={selectedModule.nom === "Email principal" ? "email" : "number"}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full p-2 border rounded-lg"
                placeholder={
                  selectedModule.nom === "Email principal" 
                    ? "Entrez l'email" 
                    : "Entrez le prix par km"
                }
              />
            )}

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  setInputValue("");
                  setEditIndex(null);
                }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={!validateInput()}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                  validateInput() 
                    ? "bg-blue-900 text-white hover:bg-blue-800" 
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                <CheckCircleIcon className="w-5 h-5" />
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CMSPage;