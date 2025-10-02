import React, { useEffect, useState } from "react";
import {
  DocumentArrowDownIcon,
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  ArrowPathIcon
} from "@heroicons/react/24/outline";
import { Contrat } from "../../types/Contrat";
import AddContratModal from "../../modals/Rh/AddContratModal";
import EditContratModal from "../../modals/Rh/EditContratModal";
import { getContrats, addContrat, updateContrat, deleteContrat } from "../../services/contratService";

const ContractPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingContrat, setEditingContrat] = useState<Contrat | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Contrat[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [contrats, setContrats] = useState<Contrat[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const today = new Date();

  useEffect(() => {
    fetchContrats();
  }, []);

  const fetchContrats = async () => {
    try {
      const res = await getContrats();
      setContrats(res.data);
    } catch (error) {
      console.error("Erreur lors du chargement des contrats", error);
    }
  };

  const getStatus = (dateFin?: string) => {
    if (!dateFin) return "Actif";
    const endDate = new Date(dateFin);
    return endDate > today ? "Actif" : "Expiré";
  };

  const handleAddContrat = async (newContrat: Omit<Contrat, 'id'>, file: File) => {
    try {
      await addContrat(newContrat, file);
      fetchContrats();
      setIsAddModalOpen(false);
    } catch (error) {
      console.error("Erreur lors de l'ajout du contrat", error);
    }
  };

  const handleEditContrat = async (updatedContrat: Contrat, file?: File) => {
    try {
      await updateContrat(updatedContrat, file);
      fetchContrats();
      setIsEditModalOpen(false);
      setEditingContrat(null);
    } catch (error) {
      console.error("Erreur lors de la modification du contrat", error);
    }
  };

  const handleDelete = async (ids: number[]) => {
    try {
      setLastDeleted(contrats.filter(c => ids.includes(c.id)));
      await Promise.all(ids.map(id => deleteContrat(id)));
      fetchContrats();
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur lors de la suppression des contrats", error);
    }
  };

  const undoDelete = async () => {
    if (lastDeleted) {
      try {
        // 🟢 Important : recréer sans id, sans fichier car on ne l'a pas
        await Promise.all(
          lastDeleted.map(contrat =>
            addContrat(
              {
                poste: contrat.poste,
                dateDebut: contrat.dateDebut,
                dateFin: contrat.dateFin,
                type: contrat.type,
                salaire: contrat.salaire,
                document: contrat.document, // Tu peux mettre un document vide si l'API l'exige
                employe: contrat.employe
              },
              new File([], "") // File vide, car impossible de recréer l'upload sans fichier original
            )
          )
        );
        fetchContrats();
        setLastDeleted(null);
      } catch (error) {
        console.error("Erreur lors de l'annulation de la suppression", error);
      }
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedContrats.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  const filteredContrats = contrats.filter((c) => {
    const matchesSearch = `${c.employe.prenom} ${c.employe.nom}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || c.type === filterType;
    const matchesStatus = filterStatus === "all" || 
                         (filterStatus === "actif" && getStatus(c.dateFin) === "Actif") ||
                         (filterStatus === "expire" && getStatus(c.dateFin) === "Expiré");
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalPages = Math.ceil(filteredContrats.length / itemsPerPage);
  const paginatedContrats = filteredContrats.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 bg-white">
      {/* Notification d'annulation */}
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} contrat(s) supprimé(s)</span>
          <button 
            onClick={undoDelete}
            className="flex items-center text-blue-900 hover:text-blue-800"
          >
            <ArrowPathIcon className="w-4 h-4 mr-1" />
            Annuler
          </button>
        </div>
      )}

      {/* Header avec actions groupées */}
      <div className="mb-6 flex flex-col md:flex-row justify-between gap-4 items-start">
        <div className="flex flex-col w-full gap-4">
          {/* Barre d'actions */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Actions groupées */}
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
                      const contratToEdit = contrats.find(c => c.id === selectedIds[0]);
                      if (contratToEdit) {
                        setEditingContrat(contratToEdit);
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
              placeholder="🔍 Rechercher un employé..."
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
                Ajouter un contrat
              </button>
            </div>
          </div>

          {/* Filtres fonctionnels */}
          <div className="flex items-center gap-3 text-sm">
            <span className="text-gray-600">Filtrer :</span>
            <button 
              onClick={() => setFilterStatus("all")}
              className={`px-3 py-1 rounded-full ${filterStatus === "all" ? "bg-blue-100 text-blue-800" : "hover:bg-gray-100"}`}
            >
              Tous
            </button>
            <button 
              onClick={() => setFilterStatus("actif")}
              className={`px-3 py-1 rounded-full ${filterStatus === "actif" ? "bg-green-100 text-green-800" : "hover:bg-gray-100"}`}
            >
              Actifs
            </button>
            <button 
              onClick={() => setFilterStatus("expire")}
              className={`px-3 py-1 rounded-full ${filterStatus === "expire" ? "bg-red-100 text-red-800" : "hover:bg-gray-100"}`}
            >
              Expirés
            </button>
            <button 
              onClick={() => setFilterType("CDI")}
              className={`px-3 py-1 rounded-full ${filterType === "CDI" ? "bg-purple-100 text-purple-800" : "hover:bg-gray-100"}`}
            >
              CDI
            </button>
            <button 
              onClick={() => setFilterType("CDD")}
              className={`px-3 py-1 rounded-full ${filterType === "CDD" ? "bg-yellow-100 text-yellow-800" : "hover:bg-gray-100"}`}
            >
              CDD
            </button>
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
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedContrats.length}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-3 text-left">Employé</th>
              <th className="px-4 py-3 text-left">Poste</th>
              <th className="px-4 py-3 text-left">Début</th>
              <th className="px-4 py-3 text-left">Fin</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Salaire</th>
              <th className="px-4 py-3 text-left">Statut</th>
              <th className="px-4 py-3 text-left">Document</th>
            </tr>
          </thead>
          <tbody>
            {paginatedContrats.map((c) => (
              <tr
                key={c.id}
                className={`border-b hover:bg-gray-50 transition-all duration-200 ${
                  selectedIds.includes(c.id) ? "bg-blue-100" : ""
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
                <td className="px-4 py-3 font-medium">
                  <span className={selectedIds.includes(c.id) ? "text-blue-800" : ""}>
                    {c.employe.prenom} {c.employe.nom}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={selectedIds.includes(c.id) ? "text-blue-800" : ""}>
                    {c.poste}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={selectedIds.includes(c.id) ? "text-blue-800" : ""}>
                    {c.dateDebut}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={selectedIds.includes(c.id) ? "text-blue-800" : ""}>
                    {c.dateFin}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    c.type === "CDI" ? "bg-purple-100 text-purple-800" : "bg-yellow-100 text-yellow-800"
                  }`}>
                    {c.type}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={selectedIds.includes(c.id) ? "text-blue-800" : ""}>
                    {c.salaire.toLocaleString()} $
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                      getStatus(c.dateFin) === "Actif"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {getStatus(c.dateFin)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <a
                   href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${c.document}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-blue-900 hover:text-blue-800 transition"
                  >
                    <DocumentArrowDownIcon className="w-5 h-5 mr-1" />
                    PDF
                </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination fonctionnelle */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredContrats.length)} sur {filteredContrats.length} contrats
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
      <AddContratModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddContrat}
      />
      {editingContrat && (
        <EditContratModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEditContrat}
          contrat={editingContrat}
        />
      )}
    </div>
  );
};

export default ContractPage;