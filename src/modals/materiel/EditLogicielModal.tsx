// ✅ EditLogicielModal.tsx (React)
import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Logiciel } from "../../types/Logiciel";
import { CheckCircle } from "lucide-react";

interface Props {
  logiciel: Logiciel;
  onClose: () => void;
  onSave: (updated: Logiciel, newFiles: File[], removedFiles: string[]) => void;
}

const EditLogicielModal: React.FC<Props> = ({ logiciel, onClose, onSave }) => {
  const [form, setForm] = useState<Logiciel>({ ...logiciel });
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [removedFiles, setRemovedFiles] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setForm({ ...logiciel });
  }, [logiciel]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setNewFiles([...newFiles, ...Array.from(e.target.files)]);
    }
  };

  const removeExistingFile = (filename: string) => {
    setRemovedFiles([...removedFiles, filename]);
    setForm({
      ...form,
      fichiers: form.fichiers.filter((f) => f !== filename),
    });
  };

  const removeNewFile = (index: number) => {
    const updated = [...newFiles];
    updated.splice(index, 1);
    setNewFiles(updated);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!form.nom) newErrors.nom = "Le nom est requis";
    if (!form.date_achat) newErrors.date_achat = "La date d'achat est requise";
    if (!form.garantie) newErrors.garantie = "La garantie est requise";
    if (!form.support) newErrors.support = "Le support est requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(form, newFiles, removedFiles);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Modifier {logiciel.nom}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-4">
            {/* NOM */}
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

            {/* DATE & GARANTIE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date d'achat *</label>
                <input
                  type="date"
                  name="date_achat"
                  value={form.date_achat ? new Date(form.date_achat).toISOString().slice(0, 10) : ""}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.date_achat ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.date_achat && <p className="mt-1 text-sm text-red-600">{errors.date_achat}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Garantie *</label>
                <input
                  type="text"
                  name="garantie"
                  value={form.garantie}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.garantie ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.garantie && <p className="mt-1 text-sm text-red-600">{errors.garantie}</p>}
              </div>
            </div>

            {/* SUPPORT */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Support *</label>
              <select
                name="support"
                value={form.support}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.support ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              >
                <option value="">Sélectionnez un type de support</option>
                <option value="Inclus">Inclus</option>
                <option value="Non inclus">Non inclus</option>
                <option value="Communauté">Communauté</option>
                <option value="Payant">Payant</option>
              </select>
              {errors.support && <p className="mt-1 text-sm text-red-600">{errors.support}</p>}
            </div>

            {/* INFORMATIONS */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Informations</label>
              <textarea
                name="informations"
                value={form.informations}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* FICHIERS EXISTANTS */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fichiers existants</label>
              {form.fichiers.length > 0 ? (
                <ul className="text-sm text-gray-700 mt-2 space-y-1">
                  {form.fichiers.map((file, idx) => (
                    <li key={idx} className="flex justify-between items-center">
                      {file}
                      <button
                        type="button"
                        onClick={() => removeExistingFile(file)}
                        className="text-red-600 hover:underline text-xs"
                      >
                        Supprimer
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">Aucun fichier existant</p>
              )}
            </div>

            {/* NOUVEAUX FICHIERS */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ajouter de nouveaux fichiers</label>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              {newFiles.length > 0 && (
                <ul className="mt-2 text-sm text-gray-700 space-y-1">
                  {newFiles.map((file, idx) => (
                    <li key={idx} className="flex justify-between items-center">
                      {file.name}
                      <button
                        type="button"
                        onClick={() => removeNewFile(idx)}
                        className="text-red-600 hover:underline text-xs"
                      >
                        Supprimer
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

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

export default EditLogicielModal;