import React, { useEffect, useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  ArrowPathIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import AddFormationModal from "../../modals/Rh/AddFormationModal";
import EditFormationModal from "../../modals/Rh/EditFormationModal";
import { Formation } from "../../types/Formation";
import {
  getFormations,
  addFormation,
  updateFormation,
  deleteFormation,
} from "../../services/formationService";

const FormationsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingFormation, setEditingFormation] = useState<Formation | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Formation[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [formations, setFormations] = useState<Formation[]>([]);

  // Charger les données au montage
  useEffect(() => {
    fetchFormations();
  }, []);

  const fetchFormations = async () => {
    try {
      const res = await getFormations();
      setFormations(res.data);
    } catch (error) {
      console.error("Erreur lors du chargement des formations :", error);
    }
  };

  const handleAddFormation = async (
    titre: string,
    formateur: string,
    dateFormation: string,
    files: File[]
  ) => {
    try {
      const res = await addFormation(titre, formateur, dateFormation, files);
      setFormations((prev) => [...prev, res.data]);
      setIsAddModalOpen(false);
    } catch (error) {
      console.error("Erreur lors de l'ajout :", error);
    }
  };
    const handleEditFormation = async (
      id: number,
      titre: string,
      formateur: string,
      dateFormation: string,
      existingFiles: string[], // ✅ ajouter ici
      files: File[]
    ) => {
      try {
        const res = await updateFormation(id, titre, formateur, dateFormation, existingFiles, files);
        setFormations((prev) => prev.map((f) => (f.id === id ? res.data : f)));
        setIsEditModalOpen(false);
        setEditingFormation(null);
      } catch (error) {
        console.error("Erreur lors de la modification :", error);
      }
    };

  const handleDelete = async (ids: number[]) => {
    try {
      setLastDeleted(formations.filter((f) => ids.includes(f.id)));
      for (const id of ids) {
        await deleteFormation(id);
      }
      setFormations((prev) => prev.filter((f) => !ids.includes(f.id)));
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
    }
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setFormations((prev) => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedFormations.map((f) => f.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const filteredFormations = formations.filter(
    (f) =>
      f.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.formateur.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredFormations.length / itemsPerPage);
  const paginatedFormations = filteredFormations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} formation(s) supprimée(s)</span>
          <button
            onClick={undoDelete}
            className="flex items-center text-blue-900 hover:text-blue-800"
          >
            <ArrowPathIcon className="w-4 h-4 mr-1" />
            Annuler
          </button>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row justify-between gap-4 items-start">
        <div className="flex flex-col w-full gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {selectedIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => setBulkAction((prev) => (prev === "delete" ? null : "delete"))}
                    className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 text-sm"
                  >
                    <TrashIcon className="w-4 h-4 mr-1" />
                    <span>Supprimer ({selectedIds.length})</span>
                  </button>
                  {bulkAction === "delete" && (
                    <div className="absolute z-10 mt-1 bg-white shadow-lg rounded-md p-2 flex gap-2">
                      <button
                        onClick={() => handleDelete(selectedIds)}
                        className="px-2 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Confirmer
                      </button>
                      <button
                        onClick={() => setBulkAction(null)}
                        className="px-2 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200"
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    if (selectedIds.length === 1) {
                      const formationToEdit = formations.find(
                        (f) => f.id === selectedIds[0]
                      );
                      if (formationToEdit) {
                        setEditingFormation(formationToEdit);
                        setIsEditModalOpen(true);
                      }
                    }
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-md hover:bg-yellow-100 text-sm"
                  disabled={selectedIds.length !== 1}
                >
                  <PencilSquareIcon className="w-4 h-4 mr-1" />
                  <span>Modifier ({selectedIds.length})</span>
                </button>
              </div>
            )}

            <input
              type="text"
              placeholder="🔍 Rechercher une formation..."
              className="px-4 py-2 border border-gray-300 rounded-lg flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-blue-300"
              onChange={(e) => setSearchQuery(e.target.value)}
              value={searchQuery}
            />

            <div className="ml-auto">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center bg-blue-900 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-md"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Ajouter une formation
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-200">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-6 py-4 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedFormations.length}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-6 py-4 text-left">Titre</th>
              <th className="px-6 py-4 text-left">Formateur</th>
              <th className="px-6 py-4 text-left">Documents</th>
              <th className="px-6 py-4 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {paginatedFormations.map((f) => (
              <tr
                key={f.id}
                className={`border-b hover:bg-gray-50 transition-all duration-200 ${
                  selectedIds.includes(f.id) ? "bg-blue-100" : ""
                }`}
              >
                <td className="px-6 py-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(f.id)}
                    onChange={(e) => handleSelectOne(f.id, e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                  />
                </td>
                <td className="px-6 py-4 font-medium">
                  <span className={selectedIds.includes(f.id) ? "text-blue-800" : ""}>
                    {f.titre}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={selectedIds.includes(f.id) ? "text-blue-800" : ""}>
                    {f.formateur}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    {f.documents.map((doc, index) => (
                      <a
                        key={index}
                        href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(doc)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center text-xs px-2 py-1 rounded ${
                          selectedIds.includes(f.id)
                            ? "bg-blue-200 text-blue-800"
                            : "bg-blue-50 text-blue-500 hover:text-blue-700"
                        }`}
                      >
                        <DocumentTextIcon className="w-3 h-3 mr-1" />
                        {doc}
                      </a>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={selectedIds.includes(f.id) ? "text-blue-800" : ""}>
                    {new Date(f.dateFormation).toLocaleDateString("fr-FR")}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à{" "}
            {Math.min(currentPage * itemsPerPage, filteredFormations.length)} sur{" "}
            {filteredFormations.length} formations
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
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
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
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

      {/* Modals */}
      <AddFormationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddFormation={handleAddFormation}
      />
      {editingFormation && (
       <EditFormationModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          formation={editingFormation}
          onSave={handleEditFormation} // <-- maintenant la signature match
        />
      )}
    </div>
  );
};

export default FormationsPage;
