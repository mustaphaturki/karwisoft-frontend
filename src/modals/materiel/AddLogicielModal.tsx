  import React, { useState } from "react";
  import { XMarkIcon } from "@heroicons/react/24/outline";
  import { Logiciel } from "../../types/Logiciel";
  import { CheckCircle } from "lucide-react";

  interface Props {
    onClose: () => void;
    onSave: (logiciel: Omit<Logiciel, "id" | "fichiers">, files: File[]) => void;
  }

  const AddLogicielModal: React.FC<Props> = ({ onClose, onSave }) => {
    const [form, setForm] = useState<Omit<Logiciel, "id" | "fichiers">>({
      nom: "",
      date_achat: "",
      garantie: "",
      support: "",
      informations: "",
    });

    const [files, setFiles] = useState<File[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});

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
        setFiles([...files, ...Array.from(e.target.files)]);
      }
    };

    const removeFile = (index: number) => {
      const updated = [...files];
      updated.splice(index, 1);
      setFiles(updated);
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
        onSave(form, files);
        onClose();
      }
    };

    return (
      <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
          <div className="flex justify-between items-center px-6 py-4 border-b">
            <h2 className="text-2xl font-bold text-gray-800">Ajouter un logiciel</h2>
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
                    value={form.date_achat}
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

              {/* FICHIERS */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fichiers joints</label>
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {files.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-gray-700">
                    {files.map((file, idx) => (
                      <li key={idx} className="flex justify-between items-center">
                        {file.name}
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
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

            {/* ACTIONS */}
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

  export default AddLogicielModal;
