import React, { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Materiel } from "../../types/Materiel";
import { CheckCircle } from "lucide-react";

interface Props {
  onClose: () => void;
  onSave: (materiel: Omit<Materiel, "id" | "documents">, files: File[]) => void;
}

const AddMaterielModal: React.FC<Props> = ({ onClose, onSave }) => {
  const [form, setForm] = useState<Omit<Materiel, "id" | "documents">>({
    nom: "",
    categorie: "", // ✅ maintenant une simple string
    prix: 0,
    etat: "Disponible",
    consommables: "",
    remarque: "",
  });

  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "prix" ? Number(value) : value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!form.nom.trim()) newErrors.nom = "Le nom est requis";
    if (!form.categorie) newErrors.categorie = "La catégorie est requise";
    if (form.prix < 0) newErrors.prix = "Le prix doit être positif";
    if (!form.etat) newErrors.etat = "L'état est requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(form, files);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Ajouter un matériel</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nom */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
              <input
                type="text"
                name="nom"
                value={form.nom}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.nom ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {errors.nom && <p className="mt-1 text-sm text-red-600">{errors.nom}</p>}
            </div>

            {/* Catégorie */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
              <select
                name="categorie"
                value={form.categorie}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.categorie ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              >
                <option value="">Sélectionnez…</option>
                <option value="Topographie">Topographie</option>
                <option value="Géodésie">Géodésie</option>
                <option value="Gps">Gps</option>
                <option value="Nivellement">Nivellement</option>
                <option value="Informatique">Informatique</option>
                <option value="Scan3D">Scan3D</option>
                <option value="Accessoires">Accessoires</option>
              </select>
              {errors.categorie && <p className="mt-1 text-sm text-red-600">{errors.categorie}</p>}
            </div>

            {/* Prix */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prix ($) *</label>
              <input
                type="number"
                name="prix"
                min="0"
                step="0.01"
                value={form.prix}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.prix ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {errors.prix && <p className="mt-1 text-sm text-red-600">{errors.prix}</p>}
            </div>

            {/* État */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">État *</label>
              <select
                name="etat"
                value={form.etat}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.etat ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              >
                <option value="Disponible">Disponible</option>
                <option value="Actif">Actif</option>
                <option value="En maintenance">En maintenance</option>
                <option value="Hors service">Hors service</option>
              </select>
              {errors.etat && <p className="mt-1 text-sm text-red-600">{errors.etat}</p>}
            </div>
          </div>

          {/* Consommables */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Consommables</label>
            <input
              type="text"
              name="consommables"
              value={form.consommables}
              onChange={handleChange}
              placeholder="Batterie, câble, etc."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Remarque */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Remarque</label>
            <textarea
              name="remarque"
              value={form.remarque}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Fichiers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Documents (PDF, images…)</label>
            <input
              type="file"
              multiple
              accept="*/*"
              onChange={handleFileChange}
              className="w-full"
            />
            {files.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">{files.length} fichier(s) sélectionné(s)</p>
            )}
          </div>

          {/* Boutons */}
          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-blue-900 text-white hover:bg-blue-800 font-semibold shadow-md flex items-center gap-2"
            >
              <CheckCircle size={18} />
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMaterielModal;
