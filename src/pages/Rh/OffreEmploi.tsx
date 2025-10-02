import React, { useEffect, useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  ArrowPathIcon,
  BriefcaseIcon,
  MapPinIcon,
  DocumentTextIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from "@heroicons/react/24/outline";
import { OffreEmploi } from "../../types/OffreEmploi";
import AddOffreModal from "../../modals/Rh/AddOffreModal";
import EditOffreModal from "../../modals/Rh/EditOffreModal";
import Pagination from "../../components/common/Pagination";
import {
  getOffres,
  addOffre,
  updateOffre,
  deleteOffre,
} from "../../services/OffreEmploiService";

const OffresEmploiPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingOffre, setEditingOffre] = useState<OffreEmploi | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<OffreEmploi[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [collapsedRows, setCollapsedRows] = useState<Record<number, boolean>>({});
  const [offres, setOffres] = useState<OffreEmploi[]>([]);
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchData = async () => {
      const res = await getOffres();
      setOffres(res.data);
    };
    fetchData();
  }, []);

  const toggleRowCollapse = (id: number) => {
    setCollapsedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleAddOffre = async (
    newOffre: {
      poste: string;
      lieu: string;
      description: string;
      datePublication: string;
      statut: OffreEmploi["statut"];
    },
    file: File | null
  ) => {
    const res = await addOffre(
      newOffre.poste,
      newOffre.lieu,
      newOffre.description,
      newOffre.datePublication,
      newOffre.statut,
      file
    );

    setOffres((prev) => [...prev, res.data]);
  };

  const handleEditOffre = async (formData: FormData) => {
    const id = editingOffre?.id;
    if (!id) return;

    const res = await updateOffre(id, formData);
    setOffres((prev) =>
      prev.map((o) => (o.id === res.data.id ? res.data : o))
    );
    setIsEditModalOpen(false);
    setEditingOffre(null);
  };

  const handleDelete = async (ids: number[]) => {
    setLastDeleted(offres.filter((o) => ids.includes(o.id)));
    for (const id of ids) {
      await deleteOffre(id);
    }
    setOffres((prev) => prev.filter((o) => !ids.includes(o.id)));
    setSelectedIds([]);
    setBulkAction(null);
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setOffres((prev) => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds(e.target.checked ? paginatedOffres.map((o) => o.id) : []);
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));
  };

  const filteredOffres = offres.filter((o) => {
    const matchesSearch =
      o.poste.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.lieu.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatut = filterStatut === "all" || o.statut === filterStatut;
    return matchesSearch && matchesStatut;
  });

  const paginatedOffres = filteredOffres.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} offre(s) supprimée(s)</span>
          <button onClick={undoDelete} className="flex items-center text-blue-900 hover:text-blue-800">
            <ArrowPathIcon className="w-4 h-4 mr-1" /> Annuler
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
                      const offreToEdit = offres.find((o) => o.id === selectedIds[0]);
                      setEditingOffre(offreToEdit || null);
                      setIsEditModalOpen(true);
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
              placeholder="🔍 Rechercher par poste ou lieu..."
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
                Ajouter une offre
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="text-gray-600">Filtrer :</span>
            {['all', 'Publiée', 'Brouillon', 'Archivée'].map((statut) => (
              <button
                key={statut}
                onClick={() => setFilterStatut(statut)}
                className={`px-3 py-1 rounded-full ${filterStatut === statut ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}
              >
                {statut === 'all' ? 'Toutes' : statut}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Nouveau design du tableau */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100 mb-4">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedOffres.length}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-3 text-left">Poste</th>
              <th className="px-4 py-3 text-left">Lieu</th>
              <th className="px-4 py-3 text-left">Description</th>
              <th className="px-4 py-3 text-left">Document</th>
              <th className="px-4 py-3 text-left">Statut</th>
              <th className="px-4 py-3 text-left w-10">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOffres.map((o) => (
              <tr
                key={o.id}
                className={`border-b hover:bg-gray-50 transition-all duration-200 ${
                  selectedIds.includes(o.id) ? "bg-blue-50" : ""
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(o.id)}
                    onChange={(e) => handleSelectOne(o.id, e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3 font-medium">
                  <div className="flex items-center">
                    <BriefcaseIcon className="flex-shrink-0 h-5 w-5 text-blue-500 mr-2" />
                    <span className={selectedIds.includes(o.id) ? "text-blue-800" : ""}>
                      {o.poste}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center">
                    <MapPinIcon className="flex-shrink-0 h-5 w-5 text-green-500 mr-2" />
                    <span className={selectedIds.includes(o.id) ? "text-blue-800" : ""}>
                      {o.lieu}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 max-w-xs">
                  <div className={`${collapsedRows[o.id] ? 'line-clamp-2' : ''} ${selectedIds.includes(o.id) ? "text-blue-800" : ""}`}>
                    {o.description}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {o.filePath ? (
                 <a 
                  href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(o.filePath)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center ${
                    selectedIds.includes(o.id) 
                      ? "text-blue-700" 
                      : "text-blue-500 hover:text-blue-700"
                  }`}
                >
                  <DocumentTextIcon className="w-4 h-4 mr-1" />
                  {o.filePath.split('.').pop()?.toUpperCase()}
                </a>
                  ) : (
                    <span className="text-gray-500">Aucun</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    o.statut === "Publiée" ? "bg-green-100 text-green-800" :
                    o.statut === "Brouillon" ? "bg-yellow-100 text-yellow-800" :
                    "bg-gray-100 text-gray-800"
                  }`}>
                    {o.statut}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button 
                    onClick={() => toggleRowCollapse(o.id)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    {collapsedRows[o.id] ? (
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

      <Pagination
        totalItems={filteredOffres.length}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />

      <AddOffreModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddOffre}
      />

      {editingOffre && (
        <EditOffreModal
          isOpen={isEditModalOpen}
          offre={editingOffre}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEditOffre}
        />
      )}
    </div>
  );
};

export default OffresEmploiPage;