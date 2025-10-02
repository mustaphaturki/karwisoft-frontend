import React, { useState } from 'react';
import { Folder, FileText } from 'lucide-react';

interface AddItemModalProps {
  type: 'file' | 'folder';
  onClose: () => void;
  onSave: (name: string) => void;
}

const AddItemModal: React.FC<AddItemModalProps> = ({ type, onClose, onSave }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center gap-3 mb-4">
          {type === 'folder' ? (
            <Folder className="text-yellow-500" size={24} />
          ) : (
            <FileText className="text-blue-500" size={24} />
          )}
          <h3 className="text-xl font-bold text-gray-800">
            Nouveau {type === 'folder' ? 'dossier' : 'fichier'}
          </h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom du {type === 'folder' ? 'dossier' : 'fichier'}
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              placeholder={`Entrez le nom du ${type === 'folder' ? 'dossier' : 'fichier'}`}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              onClick={onClose}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-md"
              disabled={!name.trim()}
            >
              Créer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItemModal;