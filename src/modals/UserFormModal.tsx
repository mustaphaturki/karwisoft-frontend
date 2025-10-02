import React, { useState, useEffect } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { Utilisateur } from "../types/Utilisateur";
import api from "../services/axios";
import { displayToRole, roleToDisplay } from "../utils/roleMapper";

interface UserFormModalProps {
  initialData?: Utilisateur;
  onSave: (user: Utilisateur) => void;
  onClose: () => void;
}

const UserFormModal: React.FC<UserFormModalProps> = ({
  initialData,
  onSave,
  onClose,
}) => {
  const [nom, setNom] = useState(initialData?.lastName || "");
  const [prenom, setPrenom] = useState(initialData?.firstName || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [motDePasse, setMotDePasse] = useState("");
  const [role, setRole] = useState(initialData ? roleToDisplay(initialData.role) : "Géomètre");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setNom(initialData.lastName);
      setPrenom(initialData.firstName);
      setEmail(initialData.email);
      setRole(roleToDisplay(initialData.role));
    }
  }, [initialData]);

      const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      const backendRole = displayToRole(role);

      const utilisateur: Utilisateur = {
        id: initialData?.id || Date.now(),
        firstName: prenom,
        lastName: nom,
        email,
        role: backendRole,
      };

      try {
        if (initialData) {
          // 🔁 Modification (PUT)
          await api.put(`/v1/users/${initialData.id}`, {
            id: initialData.id,
            firstName: prenom,
            lastName: nom,
            email,
            role: backendRole,
          });
        } else {
          // ➕ Création (POST register avec mot de passe)
          await api.post("/v1/auth/register", {
            firstName: prenom,
            lastName: nom,
            email,
            password: motDePasse,
            role: backendRole,
          });
        }

        onSave(utilisateur);
        onClose();
      } catch (error: any) {
        if (error.response?.status === 409) {
          setErrorMessage(error.response.data);
        } else {
          console.error("Erreur lors de l'enregistrement :", error);
          setErrorMessage("Une erreur est survenue.");
        }
      }
    };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-xl font-semibold mb-6 text-gray-800">
          {initialData ? "Modifier un utilisateur" : "Ajouter un utilisateur"}
        </h2>

        {errorMessage && (
            <div className="mb-4 text-red-600 text-sm font-medium bg-red-100 p-2 rounded">
              {errorMessage}
            </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                <input
                  type="text"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
            </div>


          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
             onChange={(e) => {
              setEmail(e.target.value);
              setErrorMessage(null); // 👈 Réinitialise l'erreur
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Créer un mot de passe"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-700"
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Géomètre">Géomètre</option>
              <option value="Technicien">Technicien</option>
              <option value="Secretaire">Secretaire</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800"
            >
              {initialData ? "Modifier" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;
