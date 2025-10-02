// src/components/EditEvaluationModal.tsx
import React, { useEffect, useState } from "react";
import { PaperClipIcon, DocumentArrowDownIcon } from "@heroicons/react/24/outline";
import { Evaluation } from "../../types/Evaluation";
import { Employe } from "../../types/Employe";
import { getEmployes } from "../../services/employeService"; // 🔥

interface EditEvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (evalToUpdate: Evaluation, file: File | null) => void;
  evaluation: Evaluation;
}

const EditEvaluationModal: React.FC<EditEvaluationModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  evaluation 
}) => {
  const [editedEvaluation, setEditedEvaluation] = useState<Evaluation>(evaluation);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [employes, setEmployes] = useState<Employe[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetchEmployes();
      setEditedEvaluation(evaluation); // 🔥 reset form data on modal open
    }
  }, [isOpen, evaluation]);

  const fetchEmployes = async () => {
    try {
      const res = await getEmployes();
      setEmployes(res.data);
    } catch (err) {
      console.error("Erreur chargement employés:", err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === "employe") {
      const selected = employes.find(emp => emp.id.toString() === value);
      if (selected) {
        setEditedEvaluation(prev => ({ ...prev, employe: selected }));
      }
    } else {
      setEditedEvaluation(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    const updatedEvaluation = {
      ...editedEvaluation,
      document: selectedFile ? selectedFile.name : editedEvaluation.document
    };
    onSave(updatedEvaluation, selectedFile);
    setSelectedFile(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Modifier l'évaluation</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Employé */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Employé *</label>
              <select
                name="employe"
                value={editedEvaluation.employe?.id || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">-- Choisir un employé --</option>
                {employes.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.prenom} {emp.nom}
                  </option>
                ))}
              </select>
            </div>

            {/* Objectif */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Objectif *</label>
              <textarea
                name="objectif"
                value={editedEvaluation.objectif}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md h-32 focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Points d'amélioration */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Points d'amélioration</label>
              <textarea
                name="pointsAmelioration"
                value={editedEvaluation.pointsAmelioration}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md h-32 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <input
                type="date"
                name="date"
                value={editedEvaluation.date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select
                name="type"
                value={editedEvaluation.type}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="Annuelle">Annuelle</option>
                <option value="Semestrielle">Semestrielle</option>
                <option value="Trimestrielle">Trimestrielle</option>
                <option value="Exceptionnelle">Exceptionnelle</option>
              </select>
            </div>

            {/* Document */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Document</label>
              <div className="flex items-center gap-3">
                {editedEvaluation.document && (
                  <button className="flex items-center text-blue-900 hover:text-blue-800" type="button">
                    <DocumentArrowDownIcon className="w-4 h-4 mr-1" />
                    {editedEvaluation.document}
                  </button>
                )}
                <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-1 rounded-md border border-gray-300 text-sm flex items-center">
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
            <button onClick={onClose} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
            >
              Enregistrer les modifications
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditEvaluationModal;
