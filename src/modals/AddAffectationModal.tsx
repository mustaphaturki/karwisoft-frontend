import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { CheckCircle } from "lucide-react";
import { AffectationMaterielDTO } from "../types/AffectationMaterielDTO";
import { Employe } from "../types/Employe";
import { Materiel } from "../types/Materiel";

interface Props {
  employes: Employe[];
  materiels: Materiel[];
  onClose: () => void;
  onSave: (dto: AffectationMaterielDTO) => void;
}

const AddAffectationModal: React.FC<Props> = ({ employes, materiels, onClose, onSave }) => {
  const [form, setForm] = useState<AffectationMaterielDTO>({
    materielId: materiels[0]?.id || 0,
    employeId: employes[0]?.id || 0,
    dateDebut: new Date().toISOString().split('T')[0],
    dateFin: undefined,
    commentaire: "",
    statut: "PLANIFIER"
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (employes.length > 0 && !form.employeId) {
      setForm(prev => ({ ...prev, employeId: employes[0].id }));
    }
    if (materiels.length > 0 && !form.materielId) {
      setForm(prev => ({ ...prev, materielId: materiels[0].id }));
    }
  }, [employes, materiels]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = (): boolean => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      await onSave({
        ...form,
        dateDebut: new Date(form.dateDebut).toISOString(),
        dateFin: form.dateFin ? new Date(form.dateFin).toISOString() : undefined,
        commentaire: form.commentaire || ""
      });
      onClose();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
      setErrors(prev => ({
        ...prev,
        form: "Une erreur est survenue lors de l'enregistrement"
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Nouvelle affectation</h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600"
            disabled={isSubmitting}
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errors.form && (
            <div className="p-3 bg-red-50 text-red-600 rounded-md text-sm">
              {errors.form}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {/* Employé */}
            <div>
              <label className="block text-sm font-medium mb-1">Employé *</label>
              <select
                name="employeId"
                value={form.employeId}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.employeId ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              >
                {employes.map(employe => (
                  <option key={employe.id} value={employe.id}>
                    {employe.nom} {employe.prenom}
                  </option>
                ))}
              </select>
              {errors.employeId && (
                <p className="mt-1 text-sm text-red-600">{errors.employeId}</p>
              )}
            </div>

            {/* Matériel */}
            <div>
              <label className="block text-sm font-medium mb-1">Matériel *</label>
              <select
                name="materielId"
                value={form.materielId}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  errors.materielId ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                }`}
              >
                {materiels.map(materiel => (
                  <option key={materiel.id} value={materiel.id}>
                    {materiel.nom} ({materiel.categorie})
                  </option>
                ))}
              </select>
              {errors.materielId && (
                <p className="mt-1 text-sm text-red-600">{errors.materielId}</p>
              )}
            </div>

            {/* Statut */}
            <div>
              <label className="block text-sm font-medium mb-1">Statut *</label>
              <select
                name="statut"
                value={form.statut}
                onChange={handleChange}
                disabled={isSubmitting}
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
                  disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.dateDebut ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.dateDebut && (
                  <p className="mt-1 text-sm text-red-600">{errors.dateDebut}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Date de fin (optionnel)</label>
                <input
                  type="date"
                  name="dateFin"
                  value={form.dateFin || ''}
                  onChange={handleChange}
                  min={form.dateDebut}
                  disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.dateFin ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors.dateFin && (
                  <p className="mt-1 text-sm text-red-600">{errors.dateFin}</p>
                )}
              </div>
            </div>

            {/* Commentaire */}
            <div>
              <label className="block text-sm font-medium mb-1">Commentaire (optionnel)</label>
              <textarea
                name="commentaire"
                value={form.commentaire}
                onChange={handleChange}
                disabled={isSubmitting}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ajoutez des détails sur cette affectation..."
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-md bg-blue-900 text-white hover:bg-blue-800 font-semibold shadow-md flex items-center gap-2 disabled:opacity-70"
            >
              {isSubmitting ? (
                <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <CheckCircle size={18} />
                  Enregistrer
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAffectationModal;