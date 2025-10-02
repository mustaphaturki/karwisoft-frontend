import React, { useEffect, useState } from "react";
import { PaperClipIcon } from "@heroicons/react/24/outline";
import { Contrat } from "../../types/Contrat";
import { Employe } from "../../types/Employe";
import { getEmployes } from "../../services/employeService";

interface AddContratModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newContrat: Omit<Contrat, 'id'>, file: File) => void; // ✅ Ajouter file
}

const AddContratModal: React.FC<AddContratModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [newContrat, setNewContrat] = useState<Omit<Contrat, 'id'>>({
    poste: "",
    dateDebut: "",
    dateFin: "",
    type: "CDI",
    salaire: 0,
    document: "",
    employe: {} as Employe,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (isOpen) {
      getEmployes().then(res => setEmployes(res.data));
    }
  }, [isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewContrat(prev => ({
      ...prev,
      [name]: name === "salaire" ? Number(value) : value,
    }));
  };

  const handleEmployeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const employeId = Number(e.target.value);
    const employe = employes.find(emp => emp.id === employeId);
    if (employe) {
      setNewContrat(prev => ({
        ...prev,
        employe: employe,
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (selectedFile) {
      onAdd(newContrat, selectedFile);
      onClose();
      setSelectedFile(null);
    } else {
      alert("Merci de choisir un fichier !");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-800">Ajouter un contrat</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>

          {/* Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Employe Select */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employé *</label>
              <select
                value={newContrat.employe?.id || ""}
                onChange={handleEmployeChange}
                required
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">Sélectionner un employé</option>
                {employes.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.prenom} {emp.nom}
                  </option>
                ))}
              </select>
            </div>

            {/* Poste */}
            <div>
              <label className="block text-sm font-medium mb-1">Poste *</label>
              <input
                type="text"
                name="poste"
                value={newContrat.poste}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>

            {/* Date Debut */}
            <div>
              <label className="block text-sm font-medium mb-1">Date de début *</label>
              <input
                type="date"
                name="dateDebut"
                value={newContrat.dateDebut}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>

            {/* Date Fin */}
            <div>
              <label className="block text-sm font-medium mb-1">Date de fin</label>
              <input
                type="date"
                name="dateFin"
                value={newContrat.dateFin}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium mb-1">Type *</label>
              <select
                name="type"
                value={newContrat.type}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="CDI">CDI</option>
                <option value="CDD">CDD</option>
              </select>
            </div>

            {/* Salaire */}
            <div>
              <label className="block text-sm font-medium mb-1">Salaire *</label>
              <input
                type="number"
                name="salaire"
                value={newContrat.salaire}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>

            {/* File Upload */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Document *</label>
              <div className="flex gap-3">
                <label className="flex items-center cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-2 border rounded-md text-sm">
                  <PaperClipIcon className="w-4 h-4 mr-1" />
                  <span>Choisir un fichier</span>
                  <input type="file" className="hidden" onChange={handleFileChange} />
                </label>
                {selectedFile && <span className="text-sm">{selectedFile.name}</span>}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
              disabled={!newContrat.poste || !newContrat.dateDebut || !newContrat.type || !newContrat.salaire || !newContrat.employe?.id}
            >
              Ajouter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddContratModal;
