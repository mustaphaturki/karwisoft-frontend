import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Materiel } from "../../types/Materiel";
import { CheckCircle, Trash2 } from "lucide-react";

interface Props {
  materiel: Materiel;
  onClose: () => void;
  onSave: (
    updated: Omit<Materiel, "documents">,
    files: File[],
    removedFiles: string[]
  ) => void;
}

const FILE_BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/`;

const EditMaterielModal: React.FC<Props> = ({ materiel, onClose, onSave }) => {
  /* ---------- State ---------- */
  const [form, setForm] = useState<Omit<Materiel, "documents">>({
    id: materiel.id,
    nom: materiel.nom,
    prix: materiel.prix,
    etat: materiel.etat,
    consommables: materiel.consommables,
    remarque: materiel.remarque,
    categorie: materiel.categorie,
  });
  const [files, setFiles] = useState<File[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  /* ---------- Sync when modal opens ---------- */
  useEffect(() => {
    setForm({
      id: materiel.id,
      nom: materiel.nom,
      prix: materiel.prix,
      etat: materiel.etat,
      consommables: materiel.consommables,
      remarque: materiel.remarque,
      categorie: materiel.categorie,
    });
    setFiles([]);
    setRemoved([]);
    setErrors({});
  }, [materiel]);

  /* ---------- Handlers ---------- */
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "prix" ? Number(value) : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFiles(Array.from(e.target.files));
  };

  const toggleRemove = (filename: string) =>
    setRemoved((prev) =>
      prev.includes(filename)
        ? prev.filter((f) => f !== filename)
        : [...prev, filename]
    );

  const validate = () => {
    const err: Record<string, string> = {};
    if (!form.nom.trim()) err.nom = "Le nom est requis";
    if (!form.categorie) err.categorie = "La catégorie est requise";
    if (form.prix < 0) err.prix = "Le prix doit être positif";
    if (!form.etat) err.etat = "L'état est requis";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(form, files, removed);
      onClose();
    }
  };

  /* ---------- Render ---------- */
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl mx-auto my-8 overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">
            Modifier {materiel.nom}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            aria-label="Fermer"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Form - Contenu scrollable sur petits écrans */}
        <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
            {/* Documents existants */}
            {materiel.documents && materiel.documents.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Documents existants
                </label>
                <ul className="space-y-2">
                  {materiel.documents.map((doc) => (
                    <li
                      key={doc}
                      className="flex items-center justify-between bg-gray-50 rounded-md px-3 py-2"
                    >
                      <a
                        href={`${FILE_BASE_URL}${doc}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline truncate text-sm"
                        title={doc}
                      >
                        {doc.split("_").slice(1).join("_")}
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleRemove(doc)}
                        className={`ml-2 p-1 rounded-md text-sm ${
                          removed.includes(doc)
                            ? "bg-red-100 text-red-600 hover:bg-red-200"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        } transition-colors`}
                        aria-label={
                          removed.includes(doc)
                            ? "Annuler la suppression"
                            : "Supprimer le document"
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
                {removed.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    {removed.length} document(s) marqué(s) pour suppression
                  </p>
                )}
              </div>
            )}

            {/* Champs : nom / catégorie / prix / état */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nom */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom *
                </label>
                <input
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.nom
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.nom && (
                  <p className="mt-1 text-sm text-red-600">{errors.nom}</p>
                )}
              </div>

              {/* Catégorie */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Catégorie *
                </label>
                <select
                  name="categorie"
                  value={form.categorie}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.categorie
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-blue-500"
                  }`}
                >
                  <option value="">Sélectionnez…</option>
                  {[
                    "Topographie",
                    "Géodésie",
                    "GPS",
                    "Nivellement",
                    "Informatique",
                    "Scan3D",
                    "Accessoires",
                  ].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.categorie && (
                  <p className="mt-1 text-sm text-red-600">{errors.categorie}</p>
                )}
              </div>

              {/* Prix */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prix ($) *
                </label>
                <input
                  type="number"
                  name="prix"
                  min="0"
                  step="0.01"
                  value={form.prix}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.prix
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.prix && (
                  <p className="mt-1 text-sm text-red-600">{errors.prix}</p>
                )}
              </div>

              {/* État */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  État *
                </label>
                <select
                  name="etat"
                  value={form.etat}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.etat
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-blue-500"
                  }`}
                >
                  <option value="Disponible">Disponible</option>
                  <option value="Actif">Actif</option>
                  <option value="En maintenance">En maintenance</option>
                  <option value="Hors service">Hors service</option>
                </select>
                {errors.etat && (
                  <p className="mt-1 text-sm text-red-600">{errors.etat}</p>
                )}
              </div>
            </div>

            {/* Consommables */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Consommables
              </label>
              <input
                name="consommables"
                value={form.consommables}
                onChange={handleChange}
                placeholder="Batterie, câble, etc."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Remarque */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Remarque
              </label>
              <textarea
                name="remarque"
                value={form.remarque}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Ajout de nouveaux fichiers */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ajouter des documents (PDF, images…)
              </label>
              <input
                type="file"
                multiple
                accept="*/*"
                onChange={handleFileChange}
                className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {files.length > 0 && (
                <p className="text-sm text-gray-600 mt-1">
                  {files.length} fichier(s) sélectionné(s)
                </p>
              )}
            </div>

            {/* Boutons - Sticky en bas sur mobile */}
            <div className="pt-4 pb-2 sm:pb-0 flex flex-col sm:flex-row justify-end gap-3 sticky bottom-0 bg-white py-2 border-t sm:border-t-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors w-full sm:w-auto"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-blue-900 text-white hover:bg-blue-800 font-semibold shadow-md flex items-center justify-center gap-2 transition-colors w-full sm:w-auto"
              >
                <CheckCircle size={18} />
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditMaterielModal;