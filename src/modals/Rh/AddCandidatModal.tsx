import React, { useState, useEffect } from "react";
import { XMarkIcon, PaperClipIcon } from "@heroicons/react/24/outline";
import { OffreEmploi } from "../../types/OffreEmploi";  // 👈 pour typer les offres
import { getOffres } from "../../services/OffreEmploiService";  // 👈 pour charger les offres

interface CandidatForm {
  nom: string;
  prenom: string;
  offreEmploiId: number;
  note: number | null;
  commentaires: string;
  dateCandidature: string;
  statut: "En cours" | "En attente" | "Accepté" | "Rejeté";
}

interface AddCandidatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (formData: FormData) => void;
}

const AddCandidatModal: React.FC<AddCandidatModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [form, setForm] = useState<CandidatForm>({
    nom: "",
    prenom: "",
    offreEmploiId: 0,
    note: null,
    commentaires: "",
    dateCandidature: new Date().toISOString().split('T')[0],
    statut: "En cours"
  });

  const [offres, setOffres] = useState<OffreEmploi[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchOffres();
    }
  }, [isOpen]);

  const fetchOffres = async () => {
    const res = await getOffres();
    setOffres(res.data);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === "note" ? (value === "" ? null : Number(value)) :
              name === "offreEmploiId" ? Number(value) :
              value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  const handleSubmit = () => {
    const formData = new FormData();
    formData.append('nom', form.nom);
    formData.append('prenom', form.prenom);
    formData.append('offreEmploiId', form.offreEmploiId.toString());
    if (form.note !== null) formData.append('note', form.note.toString());
    formData.append('commentaires', form.commentaires);
    formData.append('dateCandidature', form.dateCandidature);
    formData.append('statut', form.statut);
    if (selectedFile) formData.append('file', selectedFile);

    onAdd(formData);
    onClose();
    setForm({
      nom: "",
      prenom: "",
      offreEmploiId: 0,
      note: null,
      commentaires: "",
      dateCandidature: new Date().toISOString().split('T')[0],
      statut: "En cours"
    });
    setSelectedFile(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Ajouter un candidat</h3>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 mb-6">
            {/* Nom / Prénom */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                <input
                  type="text"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              {/* Prénom */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
                <input
                  type="text"
                  name="prenom"
                  value={form.prenom}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            {/* Offre Emploi - Sélection par Titre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Offre d'emploi *</label>
              <select
                name="offreEmploiId"
                value={form.offreEmploiId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value={0}>Sélectionner une offre...</option>
                {offres.map(offre => (
                  <option key={offre.id} value={offre.id}>
                    {offre.poste} - {offre.lieu}
                  </option>
                ))}
              </select>
            </div>

            {/* Note + Statut */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Note */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
                <input
                  type="number"
                  name="note"
                  min="0"
                  max="5"
                  value={form.note ?? ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {/* Statut */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Statut *</label>
                <select
                  name="statut"
                  value={form.statut}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="En cours">En cours</option>
                  <option value="En attente">En attente</option>
                  <option value="Accepté">Accepté</option>
                  <option value="Rejeté">Rejeté</option>
                </select>
              </div>
            </div>

            {/* Commentaires */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Commentaires</label>
              <textarea
                name="commentaires"
                value={form.commentaires}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            {/* Fichier */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fichier</label>
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {selectedFile && (
                <div className="mt-1 flex items-center text-sm text-gray-600">
                  <PaperClipIcon className="w-4 h-4 mr-1" />
                  {selectedFile.name}
                </div>
              )}
            </div>
          </div>

          {/* Boutons */}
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
              disabled={!form.nom || !form.prenom || form.offreEmploiId === 0}
            >
              Ajouter le candidat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddCandidatModal;
