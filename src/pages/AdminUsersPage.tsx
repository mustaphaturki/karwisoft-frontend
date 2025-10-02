import React, { useEffect, useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import UserFormModal from "../modals/UserFormModal";
import { Utilisateur } from "../types/Utilisateur";
import api from "../services/axios";

const AdminUsersPage: React.FC = () => {
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Utilisateur[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<Utilisateur | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const itemsPerPage = 5;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/v1/users");
      const mappedUsers: Utilisateur[] = res.data.map((u: any) => ({
        id: u.id,
        nom: u.lastName,
        prenom: u.firstName,
        email: u.email,
        role: u.role,
      }));
      setUtilisateurs(mappedUsers);
    } catch (error) {
      console.error("Erreur lors du chargement des utilisateurs:", error);
      setError("Impossible de charger les utilisateurs");
    }
  };

  const roleColors: Record<string, string> = {
    Géomètre: "bg-blue-100 text-blue-800",
    Technicien: "bg-gray-100 text-gray-800",
    Admin: "bg-purple-100 text-purple-800",
  };
  const getRoleStyle = (role: string) =>
    roleColors[role] || "bg-yellow-100 text-yellow-800";

  const filteredUsers = utilisateurs.filter((u) =>
    `${u.lastName} ${u.firstName} ${u.email}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedUsers.map((u) => u.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((uid) => uid !== id));
    }
  };

  const handleSave = () => {
    fetchUsers();
    setEditingUser(null);
    setShowModal(false);
  };

  const deleteUsers = async (ids: number[]) => {
    try {
      // Suppression un par un (adaptez selon votre API)
      await Promise.all(ids.map(id => api.delete(`/v1/users/${id}`)));
      return true;
    } catch (error) {
      console.error("Error deleting users:", error);
      throw error;
    }
  };

  const handleDelete = async (ids: number[]) => {
    setIsDeleting(true);
    setError(null);
    
    try {
      // Sauvegarder les utilisateurs à supprimer pour undo
      const usersToDelete = utilisateurs.filter(u => ids.includes(u.id));
      setLastDeleted(usersToDelete);

      // Suppression visuelle immédiate
      setUtilisateurs(prev => prev.filter(u => !ids.includes(u.id)));
      setSelectedIds([]);
      setBulkAction(null);

      // Effectuer la suppression réelle
      await deleteUsers(ids);
      console.log("Suppression réussie");
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      setError("Échec de la suppression. Veuillez réessayer.");
      
      // Restaurer les utilisateurs en cas d'erreur
      setUtilisateurs(prev => [...prev, ...(lastDeleted || [])]);
      setLastDeleted(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setUtilisateurs(prev => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  return (
    <div className="pt-4 px-6 w-full h-full bg-white rounded-xl shadow-sm">
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-800 rounded-lg">
          {error}
        </div>
      )}

      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} utilisateur(s) supprimé(s)</span>
          <button
            onClick={undoDelete}
            className="flex items-center text-blue-900 hover:text-blue-800 text-sm"
          >
            <ArrowPathIcon className="w-4 h-4 mr-1" />
            Annuler
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-col md:flex-row justify-between gap-4 items-start">
        <div className="flex flex-wrap items-center gap-4 w-full">
          {selectedIds.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    setBulkAction(bulkAction === "delete" ? null : "delete")
                  }
                  className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 text-sm"
                  disabled={isDeleting}
                >
                  <TrashIcon className="w-4 h-4" /> 
                  {isDeleting ? "Suppression..." : `Supprimer (${selectedIds.length})`}
                </button>
                <button
                  onClick={() => {
                    const userToEdit = utilisateurs.find(
                      (u) => u.id === selectedIds[0]
                    );
                    if (userToEdit && selectedIds.length === 1) {
                      setEditingUser(userToEdit);
                      setShowModal(true);
                    }
                  }}
                  disabled={selectedIds.length !== 1 || isDeleting}
                  className="flex items-center gap-1 px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-md hover:bg-yellow-100 text-sm"
                >
                  <PencilSquareIcon className="w-4 h-4" /> Modifier
                </button>
              </div>
              {bulkAction === "delete" && (
                <div className="bg-white shadow rounded p-2 flex gap-2 mt-2">
                  <button
                    onClick={() => handleDelete(selectedIds)}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium"
                    disabled={isDeleting}
                  >
                    {isDeleting ? "En cours..." : "Confirmer"}
                  </button>
                  <button
                    onClick={() => setBulkAction(null)}
                    className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200 text-sm font-medium"
                    disabled={isDeleting}
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>
          )}

          <input
            type="text"
            placeholder="🔍 Rechercher par nom ou email..."
            className="px-4 py-2 border border-gray-300 rounded-lg flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-blue-300"
            onChange={(e) => setSearchQuery(e.target.value)}
            value={searchQuery}
          />

          <button
            onClick={() => {
              setEditingUser(null);
              setShowModal(true);
            }}
            className="ml-auto flex items-center bg-blue-900 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-md"
            disabled={isDeleting}
          >
            <PlusIcon className="w-5 h-5 mr-2" /> Ajouter un utilisateur
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={
                    selectedIds.length > 0 &&
                    selectedIds.length === paginatedUsers.length
                  }
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                  disabled={isDeleting}
                />
              </th>
              <th className="px-4 py-3 text-left">Nom</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Rôle</th>
            </tr>
          </thead>
          <tbody>
            {paginatedUsers.map((u) => (
              <tr
                key={u.id}
                className={`border-b hover:bg-gray-50 ${
                  selectedIds.includes(u.id) ? "bg-blue-50" : ""
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(u.id)}
                    onChange={(e) => handleSelectOne(u.id, e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                    disabled={isDeleting}
                  />
                </td>
                <td className="px-4 py-3 font-medium">{u.lastName} {u.firstName}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${getRoleStyle(
                      u.role
                    )}`}
                  >
                    {u.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(
              currentPage * itemsPerPage,
              filteredUsers.length
            )} sur {filteredUsers.length} utilisateurs
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1 || isDeleting}
              className={`px-3 py-1 rounded border ${
                currentPage === 1
                  ? "bg-gray-100 text-gray-400"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Précédent
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                disabled={isDeleting}
                className={`px-3 py-1 rounded border ${
                  currentPage === page
                    ? "bg-blue-900 text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages || isDeleting}
              className={`px-3 py-1 rounded border ${
                currentPage === totalPages
                  ? "bg-gray-100 text-gray-400"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {showModal && (
        <UserFormModal
          initialData={editingUser || undefined}
          onClose={() => {
            setShowModal(false);
            setEditingUser(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default AdminUsersPage;