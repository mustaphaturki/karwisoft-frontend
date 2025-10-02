import React, { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Maintenance } from "../types/Maintenance";
import { CheckCircle } from "lucide-react";
import { Materiel } from "../types/Materiel";

interface Props {
  materielId?: number;
  materiels: Materiel[];
  onClose: () => void;
  onSave: (maintenance: Omit<Maintenance, "id">, files: File[]) => void;
}

const AddMaintenanceModal: React.FC<Props> = ({ materielId, materiels, onClose, onSave }) => {
  const [form, setForm] = useState<Omit<Maintenance, "id">>({
    materiel_id: materielId ?? 0,
    date_intervention: new Date().toISOString().split('T')[0],
    cout_intervention: 0,
    type_intervention: "",
    statut: "En cours",
    commentaire: "",
    realisee_par: "",
    duree: 1,
    fichiers: []
  });

  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!form.type_intervention) newErrors.type_intervention = "Le type d'intervention est requis";
    if (!form.date_intervention) newErrors.date_intervention = "La date est requise";
    if (form.cout_intervention < 0) newErrors.cout_intervention = "Le coût doit être positif";
    if (!form.realisee_par) newErrors.realisee_par = "L'intervenant est requis";
    if (!form.materiel_id || form.materiel_id === 0) newErrors.materiel_id = "Le matériel est requis";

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
          <h2 className="text-2xl font-bold text-gray-800">Ajouter une intervention</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!materielId && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Matériel concerné *</label>
                <select
                  name="materiel_id"
                  value={form.materiel_id ?? ""}
                  onChange={(e) => setForm({ ...form, materiel_id: Number(e.target.value) })}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.materiel_id ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                  }`}
                >
                  <option value="">-- Choisir --</option>
                  {materiels.map((m) => (
                    <option key={m.id} value={m.id}>{m.nom}</option>
                  ))}
                </select>
                {errors.materiel_id && <p className="mt-1 text-sm text-red-600">{errors.materiel_id}</p>}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type d'intervention *</label>
              <input
                type="text"
                name="type_intervention"
                value={form.type_intervention}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.type_intervention ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {errors.type_intervention && <p className="mt-1 text-sm text-red-600">{errors.type_intervention}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <input
                type="date"
                name="date_intervention"
                value={form.date_intervention}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.date_intervention ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {errors.date_intervention && <p className="mt-1 text-sm text-red-600">{errors.date_intervention}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Coût (€) *</label>
              <input
                type="number"
                name="cout_intervention"
                min="0"
                step="0.01"
                value={form.cout_intervention}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.cout_intervention ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {errors.cout_intervention && <p className="mt-1 text-sm text-red-600">{errors.cout_intervention}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Statut *</label>
              <select
                name="statut"
                value={form.statut}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="En cours">En cours</option>
                <option value="Terminée">Terminée</option>
                <option value="Urgente">Urgente</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Intervenant *</label>
              <input
                type="text"
                name="realisee_par"
                value={form.realisee_par}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.realisee_par ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {errors.realisee_par && <p className="mt-1 text-sm text-red-600">{errors.realisee_par}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Durée (heures)</label>
              <input
                type="number"
                name="duree"
                min="0.1"
                step="0.1"
                value={form.duree}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Commentaire</label>
            <textarea
              name="commentaire"
              value={form.commentaire}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fichiers joints</label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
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

export default AddMaintenanceModal;
