import React, { useState, useEffect } from "react";

interface EditFolderModalProps {
  onClose: () => void;
  onSave: (newName: string) => void;
  initialName: string;
}

const EditFolderModal: React.FC<EditFolderModalProps> = ({ onClose, onSave, initialName }) => {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-md">
        <h3 className="text-lg font-semibold mb-4">Renommer le dossier</h3>
        <input
          type="text"
          placeholder="Nom du dossier"
          className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">
            Annuler
          </button>
          <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditFolderModal;
