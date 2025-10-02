import React, { useEffect, useState } from "react";
import { PaperClipIcon } from "@heroicons/react/24/outline";
import { NewCongeFormData } from "../../types/Conge";
import { Employe } from "../../types/Employe";

interface AddCongeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newConge: NewCongeFormData) => void;
  employes: Employe[];
}

const AddCongeModal: React.FC<AddCongeModalProps> = ({ isOpen, onClose, onAdd, employes }) => {
  const [formData, setFormData] = useState<Omit<NewCongeFormData, "employeId" | "document">>({
    dateDebut: "",
    dateFin: "",
    type: "",
    commentaire: "",
  });
  const [employeId, setEmployeId] = useState<number | undefined>(undefined);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (employes.length > 0 && employeId === undefined) {
      setEmployeId(employes[0].id);
    }
  }, [employes, employeId]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (employeId === undefined) return;
    const newConge: NewCongeFormData = {
      ...formData,
      employeId,
      document: selectedFile || undefined,
    };
    onAdd(newConge);
    onClose();
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      dateDebut: "",
      dateFin: "",
      type: "",
      commentaire: "",
    });
    setEmployeId(employes[0]?.id);
    setSelectedFile(null);
  };

  if (!isOpen) return null;

  const joursRestants = employes.find((e) => e.id === employeId)?.joursCongeRestants ?? "N/A";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">Demander un congé</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>

          <div className="grid grid-cols-1 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employé *</label>
              <select
                name="employe"
                value={employeId ?? ""}
                onChange={(e) => setEmployeId(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {employes.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.prenom} {emp.nom}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-600 mt-1">
                Jours de congé restants :{" "}
                <span className="font-semibold text-blue-900">{joursRestants}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de début *</label>
                <input
                  type="date"
                  name="dateDebut"
                  value={formData.dateDebut}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin *</label>
                <input
                  type="date"
                  name="dateFin"
                  value={formData.dateFin}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type de congé *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Sélectionnez un type</option>
                <option value="Congé annuel">Congé annuel</option>
                <option value="Congé maladie">Congé maladie</option>
                <option value="Congé parental">Congé parental</option>
                <option value="Congé sans solde">Congé sans solde</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Commentaire</label>
              <textarea
                name="commentaire"
                value={formData.commentaire}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Document (PDF)</label>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {selectedFile && (
                <div className="mt-2 flex items-center text-sm text-gray-600">
                  <PaperClipIcon className="w-4 h-4 mr-1" />
                  {selectedFile.name}
                </div>
              )}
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
              disabled={
                !employeId || !formData.dateDebut || !formData.dateFin || !formData.type
              }
            >
              Demander le congé
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddCongeModal;
