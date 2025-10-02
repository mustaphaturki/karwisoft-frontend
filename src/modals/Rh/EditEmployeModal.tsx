import React, { useState } from "react";
import { PaperClipIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Employe } from "../../types/Employe";

interface EditEmployeModalProps {
  isOpen: boolean;
  onClose: () => void;
  Employe: Employe | null;
 onSave: (id: number, formData: FormData) => void
}

const EditEmployeModal: React.FC<EditEmployeModalProps> = ({ isOpen, onClose, Employe, onSave }) => {
  const [editingEmploye, setEditingEmploye] = useState<Employe | null>(Employe);
  const [newDocuments, setNewDocuments] = useState<File[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && editingEmploye) {
      const files = Array.from(e.target.files);
      setNewDocuments(prev => [...prev, ...files]);
    }
  };

  const removeDocument = (index: number, isNew: boolean) => {
    if (!editingEmploye) return;
    
    if (isNew) {
      setNewDocuments(prev => {
        const newDocs = [...prev];
        newDocs.splice(index, 1);
        return newDocs;
      });
    } else {
      setEditingEmploye({
        ...editingEmploye,
        documents: editingEmploye.documents.filter((_, i) => i !== index)
      });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editingEmploye) return;
    
    const { name, value } = e.target;
    setEditingEmploye({
      ...editingEmploye,
      [name]: name === "salaireActuel" ? Number(value) : value
    });
  };

  const handleSubmit = () => {
  if (editingEmploye) {
    const formData = new FormData();
    formData.append('prenom', editingEmploye.prenom);
    formData.append('nom', editingEmploye.nom);
    formData.append('dateNaissance', editingEmploye.dateNaissance);
    formData.append('adressePerso', editingEmploye.adressePerso);
    formData.append('cellulairePerso', editingEmploye.cellulairePerso);
    formData.append('urgence', editingEmploye.urgence);
    formData.append('posteActuel', editingEmploye.posteActuel);
    formData.append('salaireActuel', editingEmploye.salaireActuel.toString());
    formData.append('adressePro', editingEmploye.adressePro);
    formData.append('cellulairePro', editingEmploye.cellulairePro);
    formData.append('badgeId', editingEmploye.badgeId);
   

    newDocuments.forEach((file) => {
  formData.append('files', file); // ✅ le nom exact attendu par Spring Boot
  });
    // envoyer !
    onSave(editingEmploye.id, formData);
  }
};

  if (!isOpen || !editingEmploye) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">Modifier l'employé {editingEmploye.prenom} {editingEmploye.nom}</h3>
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
                    value={editingEmploye.prenom}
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
                    value={editingEmploye.nom}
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
                    value={editingEmploye.dateNaissance}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse personnelle</label>
                  <input
                    type="text"
                    name="adressePerso"
                    value={editingEmploye.adressePerso}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cellulaire personnel</label>
                  <input
                    type="text"
                    name="cellulairePerso"
                    value={editingEmploye.cellulairePerso}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact d'urgence</label>
                  <input
                    type="text"
                    name="urgence"
                    value={editingEmploye.urgence}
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
                    value={editingEmploye.posteActuel}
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
                    value={editingEmploye.salaireActuel}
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
                    value={editingEmploye.adressePro}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cellulaire professionnel</label>
                  <input
                    type="text"
                    name="cellulairePro"
                    value={editingEmploye.cellulairePro}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Badge ID</label>
                  <input
                    type="text"
                    name="badgeId"
                    value={editingEmploye.badgeId}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Documents</label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-md border border-gray-300 text-sm flex items-center">
                      <PaperClipIcon className="w-4 h-4 mr-1" />
                      <span>Ajouter des fichiers</span>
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
                    {editingEmploye.documents.map((doc, index) => (
                      <div key={`existing-${index}`} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                        <span className="flex items-center truncate max-w-[200px]">
                          <PaperClipIcon className="w-3 h-3 mr-1 flex-shrink-0" />
                          {doc}
                        </span>
                        <button 
                          type="button"
                          onClick={() => removeDocument(index, false)}
                          className="text-red-500 hover:text-red-700 ml-2"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {newDocuments.map((file, index) => (
                      <div key={`new-${index}`} className="flex items-center justify-between text-xs bg-blue-50 p-2 rounded">
                        <span className="flex items-center truncate max-w-[200px]">
                          <PaperClipIcon className="w-3 h-3 mr-1 flex-shrink-0" />
                          {file.name} (nouveau)
                        </span>
                        <button 
                          type="button"
                          onClick={() => removeDocument(index, true)}
                          className="text-red-500 hover:text-red-700 ml-2"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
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
              disabled={!editingEmploye.prenom || !editingEmploye.nom || !editingEmploye.posteActuel || !editingEmploye.salaireActuel}
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditEmployeModal;