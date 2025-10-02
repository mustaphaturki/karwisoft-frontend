import React, { useState } from "react";
import ModalWrapper from "../components/common/ModalWrapper";
import { Client } from "../types/Client";

interface AddClientModalProps {
  onClose: () => void;
  onSave: (client: Omit<Client, "id" | "dateCreation">) => void;
}

const AddClientModal: React.FC<AddClientModalProps> = ({ onClose, onSave }) => {
  const [form, setForm] = useState<Omit<Client, "id" | "dateCreation">>({
    civilite: "M.",
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    adresse: "",
    ville: "",
    codePostal: "",
    pays: "Canada",
    typeClient: "Particulier",
    nomEntreprise: "",
    fonction: "",
    numeroIdentification: "",
    commentaire: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <ModalWrapper isOpen={true} onClose={onClose} title="Ajouter un nouveau client" icon="➕">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { label: "Civilité", name: "civilite", type: "select", options: ["M.", "Mme", "Mlle", "Autre"] },
            { label: "Nom*", name: "nom", required: true },
            { label: "Prénom*", name: "prenom", required: true },
            { label: "Email", name: "email", type: "email" },
            { label: "Téléphone", name: "telephone", type: "tel" },
            { label: "Adresse", name: "adresse" },
            { label: "Ville", name: "ville" },
            { label: "Code postal", name: "codePostal" },
            { label: "Pays", name: "pays", type: "select", options: ["Canada", "France", "Belgique", "Suisse", "Autre"] },
            { label: "Type client", name: "typeClient", type: "select", options: ["Particulier", "Professionnel", "Municipalité", "Notaire", "Entreprise"] },
          ].map(({ label, name, type = "text", options, required = false }) => (
            <div key={name} className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                {label}
              </label>
              {type === "select" ? (
                <select
                  name={name}
                  value={(form as any)[name]}
                  onChange={handleChange}
                  required={required}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  {options!.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  name={name}
                  type={type}
                  value={(form as any)[name]}
                  onChange={handleChange}
                  required={required}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              )}
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {["nomEntreprise", "fonction", "numeroIdentification", "commentaire"].map((field) => (
            <div key={field} className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                {field === "nomEntreprise" ? "Nom de l'entreprise" : 
                 field === "numeroIdentification" ? "Numéro d'identification" :
                 field.charAt(0).toUpperCase() + field.slice(1)}
              </label>
              {field === "commentaire" ? (
                <textarea
                  name={field}
                  value={(form as any)[field] || ""}
                  onChange={handleChange}
                  rows={3}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <input
                  name={field}
                  value={(form as any)[field] || ""}
                  onChange={handleChange}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Ajouter le client
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default AddClientModal;
