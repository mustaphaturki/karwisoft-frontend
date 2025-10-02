import React, { useState } from "react";
import ModalWrapper from "../components/common/ModalWrapper";
import { Client } from "../types/Client";

interface EditClientModalProps {
  onClose: () => void;
  client: Client;
  onSave: (updated: Client) => void;
}

const EditClientModal: React.FC<EditClientModalProps> = ({ onClose, client, onSave }) => {
  const [form, setForm] = useState<Client>(client);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  const isFieldRequired = (field: string): boolean => {
    return ["nom", "prenom"].includes(field);
  };

  const fields: {
    name: keyof Client | string;
    label: string;
    type?: "select" | "text" | "textarea";
    options?: string[];
  }[] = [
    { name: "civilite", label: "Civilité", type: "select", options: ["M.", "Mme", "Mlle", "Autre"] },
    { name: "nom", label: "Nom" },
    { name: "prenom", label: "Prénom" },
    { name: "email", label: "Email" },
    { name: "telephone", label: "Téléphone" },
    { name: "adresse", label: "Adresse" },
    { name: "ville", label: "Ville" },
    { name: "codePostal", label: "Code postal" },
    { name: "pays", label: "Pays", type: "select", options: ["Canada", "France", "Belgique", "Suisse", "Autre"] },
    { name: "typeClient", label: "Type de client", type: "select", options: ["Particulier", "Professionnel", "Municipalité", "Notaire", "Entreprise"] },
    { name: "nomEntreprise", label: "Nom de l’entreprise" },
    { name: "fonction", label: "Fonction" },
    { name: "numeroIdentification", label: "Numéro d'identification" },
    { name: "commentaire", label: "Commentaire", type: "textarea" }
  ];

  return (
    <ModalWrapper isOpen={true} onClose={onClose} title="Modifier le client" icon="✏️">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fields.map(({ name, label, type = "text", options }) => (
            <div key={name} className="space-y-1 col-span-1">
              <label className="block text-sm font-medium text-gray-700">
                {label}
                {isFieldRequired(name) && " *"}
              </label>

              {type === "select" && options ? (
                <select
                  name={name}
                  value={(form as any)[name] || ""}
                  onChange={handleChange}
                  required={isFieldRequired(name)}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Sélectionner...</option>
                  {options.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : type === "textarea" ? (
                <textarea
                  name={name}
                  value={(form as any)[name] || ""}
                  onChange={handleChange}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <input
                  type="text"
                  name={name}
                  value={(form as any)[name] || ""}
                  onChange={handleChange}
                  required={isFieldRequired(name)}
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
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700"
          >
            Enregistrer les modifications
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default EditClientModal;
