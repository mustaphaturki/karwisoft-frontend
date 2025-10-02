import React, { useState, useEffect } from "react";
import {
  DocumentArrowDownIcon,
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from "@heroicons/react/24/outline";
import { Evaluation } from "../../types/Evaluation";
import AddEvaluationModal from "../../modals/Rh/AddEvaluationModal";
import EditEvaluationModal from "../../modals/Rh/EditEvaluationModal";
import { getEvaluations, addEvaluation, updateEvaluation, deleteEvaluation } from "../../services/evaluationService"; // 🟢

const EvaluationPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingEvaluation, setEditingEvaluation] = useState<Evaluation | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Evaluation[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [collapsedRows, setCollapsedRows] = useState<Record<number, boolean>>({});
  const itemsPerPage = 5;
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const res = await getEvaluations();
      setEvaluations(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des évaluations:", err);
    }
  };

  const toggleRowCollapse = (id: number) => {
    setCollapsedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleAddEvaluation = async (newEval: Omit<Evaluation, 'id'>, file: File | null) => {
    try {
      const res = await addEvaluation(newEval, file);
      setEvaluations(prev => [...prev, res.data]);
      setIsAddModalOpen(false);
    } catch (err) {
      console.error("Erreur ajout évaluation:", err);
    }
  };

  const handleEditEvaluation = async (updatedEval: Evaluation, file: File | null) => {
    try {
      const res = await updateEvaluation(updatedEval, file);
      setEvaluations(prev => prev.map(e => (e.id === updatedEval.id ? res.data : e)));
      setIsEditModalOpen(false);
      setEditingEvaluation(null);
    } catch (err) {
      console.error("Erreur modification évaluation:", err);
    }
  };

  const handleDelete = async (ids: number[]) => {
    try {
      setLastDeleted(evaluations.filter(e => ids.includes(e.id)));
      for (const id of ids) {
        await deleteEvaluation(id);
      }
      setEvaluations(prev => prev.filter(e => !ids.includes(e.id)));
      setSelectedIds([]);
      setBulkAction(null);
    } catch (err) {
      console.error("Erreur suppression évaluations:", err);
    }
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setEvaluations(prev => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedEvaluations.map(e => e.id));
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

  const filteredEvaluations = evaluations.filter((e) => {
    const matchesSearch =
      (`${e.employe.prenom} ${e.employe.nom}`.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === "all" || e.type === filterType;
    return matchesSearch && matchesType;
  });

  const totalPages = Math.ceil(filteredEvaluations.length / itemsPerPage);
  const paginatedEvaluations = filteredEvaluations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} évaluation(s) supprimée(s)</span>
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
                      const evalToEdit = evaluations.find(e => e.id === selectedIds[0]);
                      if (evalToEdit) {
                        setEditingEvaluation(evalToEdit);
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
                Ajouter une évaluation
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 text-sm">
            <span className="text-gray-600">Filtrer :</span>
            {["all", "Annuelle", "Semestrielle", "Trimestrielle", "Exceptionnelle"].map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-full ${
                  filterType === type ? "bg-blue-100 text-blue-800" : "hover:bg-gray-100"
                }`}
              >
                {type === "all" ? "Tous" : type}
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
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedEvaluations.length}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-3 text-left">Employé</th>
              <th className="px-4 py-3 text-left">Objectif</th>
              <th className="px-4 py-3 text-left">Points d'amélioration</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Document</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedEvaluations.map((e) => (
              <tr
                key={e.id}
                className={`border-b hover:bg-gray-50 transition-all duration-200 ${
                  selectedIds.includes(e.id) ? "bg-blue-100" : ""
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(e.id)}
                    onChange={(ev) => handleSelectOne(e.id, ev.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3 font-medium">
                  <span className={selectedIds.includes(e.id) ? "text-blue-800" : ""}>
                    {e.employe.prenom} {e.employe.nom}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className={`${collapsedRows[e.id] ? 'line-clamp-2' : ''} ${selectedIds.includes(e.id) ? "text-blue-800" : ""}`}>
                    {e.objectif}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className={`${collapsedRows[e.id] ? 'line-clamp-2' : ''} whitespace-pre-line ${selectedIds.includes(e.id) ? "text-blue-800" : ""}`}>
                    {e.pointsAmelioration}
                  </div>
                </td>
                <td className="px-4 py-3">{e.date}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-full text-xs bg-blue-50 text-blue-500">
                    {e.type}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {e.document && (
                    <a
                      href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${e.document}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-blue-900 hover:text-blue-800"
                    >
                      <DocumentArrowDownIcon className="w-4 h-4 mr-1" />
                      {e.document}
                    </a>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleRowCollapse(e.id)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    {collapsedRows[e.id] ? (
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
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredEvaluations.length)} sur {filteredEvaluations.length} évaluations
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded border bg-white text-gray-600 hover:bg-gray-50"
            >
              Précédent
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 rounded border ${
                  currentPage === page ? "bg-blue-900 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded border bg-white text-gray-600 hover:bg-gray-50"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddEvaluationModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddEvaluation}
      />

      {editingEvaluation && (
        <EditEvaluationModal 
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEditEvaluation}
          evaluation={editingEvaluation}
        />
      )}
    </div>
  );
};

export default EvaluationPage;
