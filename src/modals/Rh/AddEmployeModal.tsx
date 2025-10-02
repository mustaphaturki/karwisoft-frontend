import React, { useState } from "react";
import { PaperClipIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { NewEmploye } from "../../types/Employe";

interface AddEmployeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEmploye: (employe: NewEmploye) => void;
}

const AddEmployeModal: React.FC<AddEmployeModalProps> = ({ isOpen, onClose, onAddEmploye }) => {
  const [newEmploye, setNewEmploye] = useState<NewEmploye>({
    prenom: "",
    nom: "",
    dateNaissance: "",
    adressePerso: "",
    cellulairePerso: "",
    urgence: "",
    posteActuel: "",
    salaireActuel: 0,
    adressePro: "",
    cellulairePro: "",
    badgeId: "",
    documents: []
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setNewEmploye(prev => ({ ...prev, documents: [...prev.documents, ...files] }));
    }
  };

  const removeDocument = (index: number) => {
    setNewEmploye(prev => {
      const newDocs = [...prev.documents];
      newDocs.splice(index, 1);
      return { ...prev, documents: newDocs };
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewEmploye(prev => ({
      ...prev,
      [name]: name === "salaireActuel" ? Number(value) : value
    }));
  };

  const handleSubmit = () => {
    onAddEmploye(newEmploye);
    setNewEmploye({
      prenom: "",
      nom: "",
      dateNaissance: "",
      adressePerso: "",
      cellulairePerso: "",
      urgence: "",
      posteActuel: "",
      salaireActuel: 0,
      adressePro: "",
      cellulairePro: "",
      badgeId: "",
      documents: []
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">Ajouter un employé</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-3 border-b pb-2">Informations personnelles</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
                  <input
                    type="text"
                    name="prenom"
                    value={newEmploye.prenom}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                  <input
                    type="text"
                    name="nom"
                    value={newEmploye.nom}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date de naissance</label>
                  <input
                    type="date"
                    name="dateNaissance"
                    value={newEmploye.dateNaissance}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse personnelle</label>
                  <input
                    type="text"
                    name="adressePerso"
                    value={newEmploye.adressePerso}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cellulaire personnel</label>
                  <input
                    type="text"
                    name="cellulairePerso"
                    value={newEmploye.cellulairePerso}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact d'urgence</label>
                  <input
                    type="text"
                    name="urgence"
                    value={newEmploye.urgence}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-3 border-b pb-2">Informations professionnelles</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Poste *</label>
                  <input
                    type="text"
                    name="posteActuel"
                    value={newEmploye.posteActuel}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Salaire *</label>
                  <input
                    type="number"
                    name="salaireActuel"
                    value={newEmploye.salaireActuel}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse professionnelle</label>
                  <input
                    type="text"
                    name="adressePro"
                    value={newEmploye.adressePro}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cellulaire professionnel</label>
                  <input
                    type="text"
                    name="cellulairePro"
                    value={newEmploye.cellulairePro}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Badge ID</label>
                  <input
                    type="text"
                    name="badgeId"
                    value={newEmploye.badgeId}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Documents</label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-md border border-gray-300 text-sm flex items-center">
                      <PaperClipIcon className="w-4 h-4 mr-1" />
                      <span>Choisir des fichiers</span>
                      <input
                        type="file"
                        multiple
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.jpg,.png"
                      />
                    </label>
                  </div>
                  <div className="mt-2 space-y-2">
                    {newEmploye.documents.map((file, index) => (
                      <div key={index} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                        <span className="flex items-center truncate max-w-[200px]">
                          <PaperClipIcon className="w-3 h-3 mr-1 flex-shrink-0" />
                          {file.name}
                        </span>
                        <button 
                          type="button"
                          onClick={() => removeDocument(index)}
                          className="text-red-500 hover:text-red-700 ml-2"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Formats acceptés: PDF, Word, JPG, PNG (max. 5MB par fichier)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
              disabled={!newEmploye.prenom || !newEmploye.nom || !newEmploye.posteActuel || !newEmploye.salaireActuel}
            >
              Ajouter l'employé
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddEmployeModal;