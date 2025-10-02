import React, { useState, useEffect } from 'react';
import { Conge, EtatConge } from '../../types/Conge';
import { CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';

interface EditCongeModalProps {
  isOpen: boolean;
  onClose: () => void;
  conge: Conge | null;
  onSave: (updatedConge: Conge) => void;
}

const EditCongeModal: React.FC<EditCongeModalProps> = ({
  isOpen,
  onClose,
  conge,
  onSave
}) => {
  const [editedConge, setEditedConge] = useState<Conge | null>(null);

  useEffect(() => {
    if (conge) {
      setEditedConge({ ...conge });
    }
  }, [conge]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    if (!editedConge) return;
    
    const { name, value } = e.target;
    setEditedConge(prev => ({
      ...prev!,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editedConge) {
      onSave(editedConge);
      onClose();
    }
  };

  if (!isOpen || !conge || !editedConge) return null;

  const getEtatIcon = (etat: EtatConge) => {
    switch (etat) {
      case 'ACCEPTE':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'REFUSE':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Modifier le congé</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de début *</label>
              <input
                type="date"
                name="dateDebut"
                value={editedConge.dateDebut}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin *</label>
              <input
                type="date"
                name="dateFin"
                value={editedConge.dateFin}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de congé *</label>
            <select
              name="type"
              value={editedConge.type}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="Congé annuel">Congé annuel</option>
              <option value="Congé maladie">Congé maladie</option>
              <option value="Congé parental">Congé parental</option>
              <option value="Congé sans solde">Congé sans solde</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">État</label>
            <div className="flex items-center gap-2">
              <select
                name="etat"
                value={editedConge.etat}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="DEMANDE">Demandé</option>
                <option value="ACCEPTE">Accepté</option>
                <option value="REFUSE">Refusé</option>
              </select>
              {getEtatIcon(editedConge.etat)}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Commentaire</label>
            <textarea
              name="commentaire"
              value={editedConge.commentaire || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCongeModal;