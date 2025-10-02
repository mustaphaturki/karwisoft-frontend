import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { CheckCircle } from "lucide-react";
import { AffectationMateriel } from "../types/AffectationMateriel";
import { AffectationMaterielDTO} from "../types/AffectationMaterielDTO";
import { Employe } from "../types/Employe";
import { Materiel } from "../types/Materiel";

interface Props {
  affectation: AffectationMateriel;
  employes: Employe[];
  materiels: Materiel[];
  onClose: () => void;
  onSave: (dto: AffectationMaterielDTO) => void;
}

const EditAffectationModal: React.FC<Props> = ({
  affectation,
  employes,
  materiels,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<AffectationMaterielDTO>({
    materielId: affectation.materiel.id,
    employeId: affectation.employe.id,
    dateDebut: affectation.dateDebut,
    dateFin: affectation.dateFin || undefined,
    commentaire: affectation.commentaire || "",
    statut: affectation.statut
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const toDateInputValue = (isoString?: string) =>
  isoString ? new Date(isoString).toISOString().split("T")[0] : "";

  useEffect(() => {
    setForm({
  materielId: affectation.materiel.id,
  employeId: affectation.employe.id,
  dateDebut: toDateInputValue(affectation.dateDebut),
  dateFin: toDateInputValue(affectation.dateFin),
  commentaire: affectation.commentaire || "",
  statut: affectation.statut
    });
  }, [affectation]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!form.employeId) newErrors.employeId = "L'employé est requis";
    if (!form.materielId) newErrors.materielId = "Le matériel est requis";
    if (!form.dateDebut) newErrors.dateDebut = "La date de début est requise";
    if (form.dateFin && new Date(form.dateFin) < new Date(form.dateDebut)) {
      newErrors.dateFin = "La date de fin doit être après la date de début";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave({
        ...form,
        dateDebut: new Date(form.dateDebut).toISOString(),
        dateFin: form.dateFin ? new Date(form.dateFin).toISOString() : undefined,
        commentaire: form.commentaire || ""
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Modifier l'affectation</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {/* Employé */}
            <div>
              <label className="block text-sm font-medium mb-1">Employé *</label>
              <select
                name="employeId"
                value={form.employeId}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.employeId ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              >
                {employes.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nom} {e.prenom}
                  </option>
                ))}
              </select>
              {errors.employeId && <p className="text-sm text-red-600">{errors.employeId}</p>}
            </div>

            {/* Matériel */}
            <div>
              <label className="block text-sm font-medium mb-1">Matériel *</label>
              <select
                name="materielId"
                value={form.materielId}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.materielId ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              >
                {materiels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nom} ({m.categorie})
                  </option>
                ))}
              </select>
              {errors.materielId && <p className="text-sm text-red-600">{errors.materielId}</p>}
            </div>

            {/* Statut */}
            <div>
              <label className="block text-sm font-medium mb-1">Statut *</label>
              <select
                name="statut"
                value={form.statut}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="PLANIFIER">Planifiée</option>
                <option value="EN_COURS">En cours</option>
                <option value="TERMINE">Terminée</option>
              </select>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Date de début *</label>
                <input
                  type="date"
                  name="dateDebut"
                  value={form.dateDebut}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.dateDebut ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.dateDebut && <p className="text-sm text-red-600">{errors.dateDebut}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Date de fin (optionnel)</label>
                <input
                  type="date"
                  name="dateFin"
                  value={form.dateFin || ''}
                  onChange={handleChange}
                  min={form.dateDebut}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.dateFin ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.dateFin && <p className="text-sm text-red-600">{errors.dateFin}</p>}
              </div>
            </div>

            {/* Commentaire */}
            <div>
              <label className="block text-sm font-medium mb-1">Commentaire (optionnel)</label>
              <textarea
                name="commentaire"
                value={form.commentaire}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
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

export default EditAffectationModal;