import React, { useEffect, useState } from "react";
import { PaperClipIcon, DocumentArrowDownIcon } from "@heroicons/react/24/outline";
import { Contrat } from "../../types/Contrat";
import { Employe } from "../../types/Employe"; // ✅
import { getEmployes } from "../../services/employeService"; // ✅

interface EditContratModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedContrat: Contrat) => void;
  contrat: Contrat;
}

const EditContratModal: React.FC<EditContratModalProps> = ({
  isOpen,
  onClose,
  onSave,
  contrat
}) => {
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [editedContrat, setEditedContrat] = useState<Contrat>(contrat);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (isOpen) {
      getEmployes().then(res => {
        setEmployes(res.data);
      });
      setEditedContrat(contrat); // Important pour réinitialiser
    }
  }, [isOpen, contrat]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditedContrat(prev => ({
      ...prev,
      [name]: name === "salaire" ? Number(value) : value,
    }));
  };

  const handleEmployeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const employeId = Number(e.target.value);
    const employe = employes.find(emp => emp.id === employeId);
    if (employe) {
      setEditedContrat(prev => ({
        ...prev,
        employe: employe
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

 const handleSubmit = () => {
  let updatedContrat = { ...editedContrat };

  if (selectedFile) {
    updatedContrat.document = selectedFile.name;
  }

  onSave(updatedContrat);
  setSelectedFile(null);
  onClose();
};

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Modifier le contrat</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Select Employe */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employé *</label>
              <select
                value={editedContrat.employe?.id || ""}
                onChange={handleEmployeChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sélectionner un employé</option>
                {employes.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.prenom} {emp.nom}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Poste *</label>
              <input
                type="text"
                name="poste"
                value={editedContrat.poste}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de début *</label>
              <input
                type="date"
                name="dateDebut"
                value={editedContrat.dateDebut}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
              <input
                type="date"
                name="dateFin"
                value={editedContrat.dateFin}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select
                name="type"
                value={editedContrat.type}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="CDI">CDI</option>
                <option value="CDD">CDD</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Salaire *</label>
              <input
                type="number"
                name="salaire"
                value={editedContrat.salaire}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Document */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Document</label>
              <div className="flex items-center gap-3">
                {editedContrat.document && (
                  <button
                    type="button"
                    className="flex items-center text-blue-900 hover:text-blue-800"
                  >
                    <DocumentArrowDownIcon className="w-5 h-5 mr-1" />
                    {editedContrat.document}
                  </button>
                )}
                <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-md border border-gray-300 text-sm flex items-center">
                  <PaperClipIcon className="w-4 h-4 mr-1" />
                  <span>Changer</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
              disabled={!editedContrat.poste || !editedContrat.dateDebut || !editedContrat.type || !editedContrat.salaire || !editedContrat.employe?.id}
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditContratModal;
