import React, { useState, useEffect } from "react";
import { X, User, Mail, Phone, MapPin, Building, FileText, UserPlus } from "lucide-react";
import { ContactDto } from "../types/Contact";

interface EditContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (contact: ContactDto) => void;
  contact: ContactDto | null;
}

const EditContactModal: React.FC<EditContactModalProps> = ({ isOpen, onClose, onSave, contact }) => {
  const [form, setForm] = useState<ContactDto>({
    id: 0,
    nomComplet: "",
    email: "",
    telephone: "",
    adresse: "",
    codePostal: "",
    municipalite: "",
    type: ""
  });
  const [autreType, setAutreType] = useState<string>("");

  useEffect(() => {
    if (contact) {
      setForm(contact);
      // Si le type n'est pas dans la liste prédéfinie, le mettre dans autreType
      if (contact.type && !["Notaire", "Courtier", "Représentant", "Particulier", "Autre"].includes(contact.type)) {
        setAutreType(contact.type);
        setForm(prev => ({ ...prev, type: "Autre" }));
      }
    }
  }, [contact]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Si "Autre" est sélectionné, utiliser autreType
    const finalForm = { ...form };
    if (form.type === "Autre" && autreType.trim()) {
      finalForm.type = autreType.trim();
    }
    
    onSave(finalForm);
    onClose();
  };

  const isFieldRequired = (field: string): boolean => {
    return ["nomComplet", "email", "telephone"].includes(field);
  };

  const fields: {
    name: keyof ContactDto;
    label: string;
    type?: "select" | "flexible-select" | "text";
    options?: string[];
    icon: JSX.Element;
  }[] = [
    { name: "nomComplet", label: "Nom complet", icon: <User size={18} /> },
    { name: "email", label: "Email", icon: <Mail size={18} /> },
    { name: "telephone", label: "Téléphone", icon: <Phone size={18} /> },
    { name: "adresse", label: "Adresse", icon: <MapPin size={18} /> },
    { name: "codePostal", label: "Code postal", icon: <MapPin size={18} /> },
    { name: "municipalite", label: "Municipalité", icon: <Building size={18} /> },
    { 
      name: "type", 
      label: "Type", 
      type: "flexible-select", 
      options: ["Notaire", "Courtier", "Représentant", "Particulier", "Autre"],
      icon: <FileText size={18} />
    }
  ];

  if (!contact) return null;

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose} />
          
          {/* Modal */}
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full mx-4 relative">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <UserPlus className="w-5 h-5 text-blue-900" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Modifier Contact</h2>
                    <p className="text-sm text-gray-500">Modifier les informations du contact</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={20} className="text-gray-500" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {fields.map((field) => (
                    <div key={field.name} className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                        {field.icon}
                        {field.label}
                        {isFieldRequired(field.name) && <span className="text-red-500">*</span>}
                      </label>
                      
                      {field.type === "select" ? (
                        <select
                          name={field.name}
                          value={form[field.name]}
                          onChange={handleChange}
                          required={isFieldRequired(field.name)}
                          className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-700 
                            focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                        >
                          <option value="">Sélectionner un type</option>
                          {field.options?.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : field.type === "flexible-select" ? (
                        <div className="space-y-2">
                          <select
                            name={field.name}
                            value={form[field.name]}
                            onChange={handleChange}
                            required={isFieldRequired(field.name)}
                            className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-700 
                              focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                          >
                            <option value="">-- Choisir un type --</option>
                            {field.options?.map((option) => (
                              <option key={option} value={option}>{option}</option>
                            ))}
                          </select>
                          
                          {/* Champ "Autre type" qui s'affiche si "Autre" est sélectionné */}
                          {form[field.name] === "Autre" && (
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                Précisez le type
                                <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                value={autreType}
                                onChange={(e) => setAutreType(e.target.value)}
                                required={form[field.name] === "Autre"}
                                placeholder="Entrez le type personnalisé..."
                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-700 
                                  focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                              />
                            </div>
                          )}
                        </div>
                      ) : (
                        <input
                          type={field.name === "email" ? "email" : "text"}
                          name={field.name}
                          value={form[field.name]}
                          onChange={handleChange}
                          required={isFieldRequired(field.name)}
                          placeholder={`Entrez ${field.label.toLowerCase()}`}
                          className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-700 
                            focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-blue-900 to-blue-700 text-white rounded-lg hover:shadow-md transition-all"
                  >
                    Modifier le contact
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EditContactModal;
