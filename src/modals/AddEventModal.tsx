import React, { useEffect, useRef, useState } from "react";
import {
  XIcon,
} from "lucide-react";
import { Evenement } from "../types/Evenement";

interface AddEventModalProps {
  onClose: () => void;
  onSave: (event: Omit<Evenement, "id" | "documentPath">) => void;
  initialData?: Evenement;
  onDelete?: (eventId: number) => void;
}

const AddEventModal: React.FC<AddEventModalProps> = ({ onClose, onSave, initialData, onDelete }) => {
  const [title, setTitle] = useState(initialData?.title || "");
  const [label, setLabel] = useState(initialData?.category || "Personnel");
  const [startDate, setStartDate] = useState(initialData?.dateDebut || "");
  const [endDate, setEndDate] = useState(initialData?.dateFin || "");
  const [participants, setParticipants] = useState(initialData?.participants || "");
  const [localisation, setLocalisation] = useState(initialData?.localisation || "");
  const [description, setDescription] = useState(initialData?.commentaire || "");
  const [errors, setErrors] = useState<string[]>([]);
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  const validateForm = () => {
    const missingFields: string[] = [];
    if (!title.trim()) missingFields.push("Titre");
    if (!startDate) missingFields.push("Date début");
    if (!endDate) missingFields.push("Date fin");
    if (!description.trim()) missingFields.push("Description");
    return missingFields;
  };

  const handleSubmit = () => {
    const missing = validateForm();
    if (missing.length) {
      setErrors(missing);
      return;
    }

    onSave({
      title,
      category: label,
      dateDebut: new Date(startDate).toISOString(),
      dateFin: new Date(endDate).toISOString(),
      commentaire: description,
      localisation,
      participants,
    });

    onClose();
  };

  const confirmDelete = () => {
    if (initialData && onDelete) {
      onDelete(initialData.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center px-4 z-50">
      <div className="bg-white w-full max-w-2xl rounded-lg shadow-xl flex flex-col overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h3 className="text-xl font-semibold text-gray-800">
            {initialData ? "Modifier l'évènement" : "Créer un évènement"}
          </h3>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-5 overflow-y-auto max-h-[70vh]">
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm flex items-start">
              <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="font-medium">Champs obligatoires manquants</p>
                <p>{errors.join(", ")}</p>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Titre *</label>
            <input
              ref={firstInputRef}
              type="text"
              placeholder="Titre de l'évènement"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Catégorie</label>
            <select 
              value={label} 
              onChange={(e) => setLabel(e.target.value)} 
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            >
              <option value="Urgent">Urgent</option>
              <option value="Réunion">Réunion</option>
              <option value="Personnel">Personnel</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Date de début *</label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Date de fin *</label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Participants</label>
            <input
              type="text"
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Localisation</label>
            <input
              type="text"
              value={localisation}
              onChange={(e) => setLocalisation(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition h-32 resize-none"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between">
          <div>
            {initialData && onDelete && (
              <button 
                onClick={confirmDelete} 
                className="px-4 py-2 text-sm rounded-md bg-red-600 text-white hover:bg-red-700 transition"
              >
                Supprimer
              </button>
            )}
          </div>
          <div className="space-x-3">
            <button 
              onClick={onClose} 
              className="px-4 py-2 text-sm rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-100 transition"
            >
              Annuler
            </button>
            <button 
              onClick={handleSubmit} 
              className="px-4 py-2 text-sm rounded-md bg-blue-900 text-white hover:bg-blue-800 transition"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddEventModal;
