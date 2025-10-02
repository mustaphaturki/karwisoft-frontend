import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Vehicule } from "../../types/Vehicule";
import { CheckCircle } from "lucide-react";

interface Props {
  vehicule: Vehicule;
  onClose: () => void;
  onSave: (vehicule: Vehicule, files?: File[]) => void;
}

const EditVehiculeModal: React.FC<Props> = ({ vehicule, onClose, onSave }) => {
  const [form, setForm] = useState<Vehicule>({ ...vehicule });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setForm({ ...vehicule });
  }, [vehicule]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!form.immatriculation) newErrors.immatriculation = "L'immatriculation est requise";
    if (!form.marque) newErrors.marque = "La marque est requise";
    if (!form.modele) newErrors.modele = "Le modèle est requis";
    if (!form.annee) newErrors.annee = "L'année est requise";
    if (!form.date_assurance) newErrors.date_assurance = "La date d'assurance est requise";
    if (!form.date_fin_immatriculation) newErrors.date_fin_immatriculation = "La date de fin d'immatriculation est requise";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setIsSubmitting(true);
      try {
        const assuranceDate = new Date(form.date_assurance);
        assuranceDate.setMonth(assuranceDate.getMonth() - 1);
        const notificationDate = assuranceDate.toISOString().split('T')[0];

        await onSave(
          { ...form, notification_assurance: notificationDate },
          selectedFiles.length > 0 ? selectedFiles : undefined
        );
        onClose();
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">
            Modifier le véhicule {vehicule.immatriculation}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[ 
              { label: "Immatriculation *", name: "immatriculation", type: "text" },
              { label: "Marque *", name: "marque", type: "text" },
              { label: "Modèle *", name: "modele", type: "text" },
              { label: "Année *", name: "annee", type: "text" },
              { label: "Kilométrage", name: "kilometrage", type: "number" },
              { label: "Date assurance *", name: "date_assurance", type: "date" },
              { label: "Fin immatriculation *", name: "date_fin_immatriculation", type: "date" },
            ].map(({ label, name, type }) => (
              <div key={name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {label}
                </label>
                <input
                  type={type}
                  name={name}
                  value={form[name as keyof typeof form] as string}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                    errors[name] ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-500"
                  }`}
                />
                {errors[name] && (
                  <p className="mt-1 text-sm text-red-600">{errors[name]}</p>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Documents existants ({vehicule.documents.length})
            </label>
            <ul className="flex flex-wrap mt-3 gap-2">
              {vehicule.documents.map((doc, idx) => (
                <li
                  key={idx}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {doc}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ajouter des nouveaux fichiers
            </label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Remarque
            </label>
            <input
              type="text"
              name="remarque"
              value={form.remarque}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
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
              className="px-5 py-2 rounded-md bg-blue-900 text-white hover:bg-blue-800 font-semibold shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                "Enregistrement..."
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

export default EditVehiculeModal;