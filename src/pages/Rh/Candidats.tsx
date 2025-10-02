import React, { useEffect, useState } from "react";
import {
  UserIcon,
  BriefcaseIcon,
  StarIcon,
  PlusIcon,
  TrashIcon,
  PencilSquareIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";
import { Candidat } from "../../types/Candidat";
import AddCandidatModal from "../../modals/Rh/AddCandidatModal";
import EditCandidatModal from "../../modals/Rh/EditCandidatModal";
import {
  getCandidats,
  addCandidat,
  updateCandidat,
  deleteCandidat,
} from "../../services/candidatService";

const CandidatsPage: React.FC = () => {
  const [candidats, setCandidats] = useState<Candidat[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentCandidat, setCurrentCandidat] = useState<Candidat | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Candidat[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [collapsedRows, setCollapsedRows] = useState<Record<number, boolean>>({});
  const itemsPerPage = 5;

  useEffect(() => {
    fetchCandidats();
  }, []);

  const fetchCandidats = async () => {
    const res = await getCandidats();
    setCandidats(res.data);
  };

  const toggleRowCollapse = (id: number) => {
    setCollapsedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddCandidat = async (formData: FormData) => {
    const res = await addCandidat(formData);
    setCandidats((prev) => [...prev, res.data]);
  };

  const handleEditCandidat = async (formData: FormData) => {
    const id = currentCandidat?.id;
    if (!id) return;
    const res = await updateCandidat(id, formData);
    setCandidats((prev) =>
      prev.map((c) => (c.id === id ? res.data : c))
    );
  };

  const handleDelete = async (ids: number[]) => {
    setLastDeleted(candidats.filter((c) => ids.includes(c.id)));
    for (const id of ids) {
      await deleteCandidat(id);
    }
    setCandidats((prev) => prev.filter((c) => !ids.includes(c.id)));
    setSelectedIds([]);
    setBulkAction(null);
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setCandidats((prev) => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds(e.target.checked ? paginatedCandidats.map((c) => c.id) : []);
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  const filteredCandidats = candidats.filter((candidat) => {
    const matchesSearch =
      `${candidat.nom} ${candidat.prenom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidat.offreEmploi.poste.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatut = filterStatut === "all" || candidat.statut === filterStatut;
    return matchesSearch && matchesStatut;
  });

  const totalPages = Math.ceil(filteredCandidats.length / itemsPerPage);
  const paginatedCandidats = filteredCandidats.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} candidat(s) supprimé(s)</span>
          <button 
            onClick={undoDelete}
            className="flex items-center text-blue-900 hover:text-blue-800"
          >
            <ArrowPathIcon className="w-4 h-4 mr-1" />
            Annuler
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-col md:flex-row justify-between gap-4 items-start">
        <div className="flex flex-col w-full gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {selectedIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => setBulkAction(prev => prev === "delete" ? null : "delete")}
                    className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 text-sm"
                  >
                    <TrashIcon className="w-4 h-4 mr-1" />
                    <span>Supprimer ({selectedIds.length})</span>
                  </button>
                  {bulkAction === "delete" && (
                    <div className="absolute z-10 mt-1 bg-white shadow-lg rounded-md p-2 flex gap-2">
                      <button
                        onClick={() => handleDelete(selectedIds)}
                        className="bg-red-600 hover:bg-red-700 px-2 py-1 text-sm text-white rounded"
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
                      const candidatToEdit = candidats.find(c => c.id === selectedIds[0]);
                      if (candidatToEdit) {
                        setCurrentCandidat(candidatToEdit);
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
              placeholder="🔍 Rechercher par nom ou offre..."
              className="px-4 py-2 border border-gray-300 rounded-lg flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-blue-300"
              onChange={(e) => setSearchTerm(e.target.value)}
              value={searchTerm}
            />

            <div className="ml-auto">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center bg-blue-900 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-md"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Ajouter un candidat
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="text-gray-600">Filtrer :</span>
            {["all", "En cours", "En attente", "Accepté", "Rejeté"].map((statut) => (
              <button
                key={statut}
                onClick={() => setFilterStatut(statut)}
                className={`px-3 py-1 rounded-full ${
                  filterStatut === statut
                    ? {
                        all: "bg-blue-100 text-blue-800",
                        "En cours": "bg-yellow-100 text-yellow-800",
                        "En attente": "bg-purple-100 text-purple-800",
                        Accepté: "bg-green-100 text-green-800",
                        Rejeté: "bg-red-100 text-red-800",
                      }[statut]
                    : "hover:bg-gray-100"
                }`}
              >
                {statut === "all" ? "Tous" : statut}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedCandidats.length}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-3 text-left">Candidat</th>
              <th className="px-4 py-3 text-left">Offre</th>
              <th className="px-4 py-3 text-left">Note</th>
              <th className="px-4 py-3 text-left">Commentaires</th>
              <th className="px-4 py-3 text-left">Statut</th>
              <th className="px-4 py-3 text-left w-10"></th>
            </tr>
          </thead>
          <tbody>
  {paginatedCandidats.map((c) => (
    <tr
      key={c.id}
      className={`border-b hover:bg-gray-50 transition-all duration-200 ${
        selectedIds.includes(c.id) ? "bg-blue-50" : ""
      }`}
    >
      <td className="px-4 py-3">
        <input
          type="checkbox"
          checked={selectedIds.includes(c.id)}
          onChange={(e) => handleSelectOne(c.id, e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
        />
      </td>
      <td className="px-4 py-3 font-medium text-gray-800">
        <div className="flex items-center gap-2">
          <UserIcon className="h-5 w-5 text-blue-500" />
          {c.nom} {c.prenom}
        </div>
      </td>
      <td className="px-4 py-3 font-medium text-gray-800">
        <div className="flex items-center gap-2">
          <BriefcaseIcon className="h-5 w-5 text-green-500" />
          {c.offreEmploi?.poste}
        </div>
      </td>
      <td className="px-4 py-3 font-medium text-gray-800">
        <div className="flex items-center gap-2">
          <StarIcon className={`h-5 w-5 ${c.note ? "text-yellow-500" : "text-gray-300"}`} />
          {c.note ?? "-"}
        </div>
      </td>
      <td className="px-4 py-3 text-gray-700">
        <div className={`max-w-xs ${collapsedRows[c.id] ? "line-clamp-2" : ""}`}>
          {c.commentaires || "Aucun commentaire"}
        </div>
      </td>
      <td className="px-4 py-3">
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            c.statut === "Accepté"
              ? "bg-green-100 text-green-800"
              : c.statut === "Rejeté"
              ? "bg-red-100 text-red-800"
              : c.statut === "En cours"
              ? "bg-yellow-100 text-yellow-800"
              : "bg-purple-100 text-purple-800"
          }`}
        >
          {c.statut}
        </span>
      </td>
      <td className="px-4 py-3">
        <button
          onClick={() => toggleRowCollapse(c.id)}
          className="text-gray-500 hover:text-gray-700"
        >
          {collapsedRows[c.id] ? (
            <ChevronDownIcon className="w-4 h-4" />
          ) : (
            <ChevronUpIcon className="w-4 h-4" />
          )}
        </button>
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
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredCandidats.length)} sur {filteredCandidats.length} candidats
          </div>
          <div className="flex gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded border ${currentPage === 1 ? "bg-gray-100 text-gray-400" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              Précédent
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 rounded border ${currentPage === page ? "bg-blue-900 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
              >
                {page}
              </button>
            ))}
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded border ${currentPage === totalPages ? "bg-gray-100 text-gray-400" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddCandidatModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddCandidat}
      />

      {currentCandidat && (
        <EditCandidatModal
          isOpen={isEditModalOpen}
          candidat={currentCandidat}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEditCandidat}
        />
      )}
    </div>
  );
};

export default CandidatsPage;
