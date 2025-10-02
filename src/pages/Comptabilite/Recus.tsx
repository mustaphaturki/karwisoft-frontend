import React, { useEffect, useState } from "react";
import { PlusIcon, TrashIcon, PencilSquareIcon, PaperClipIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { Recu } from "../../types/Recu";
import AddRecuModal from "../../modals/compta/AddRecuModal";
import EditRecuModal from "../../modals/compta/EditRecuModal";
import Pagination from "../../components/common/Pagination";
import { getRecus, addRecu, updateRecu, deleteRecu } from "../../services/recuService";


const RecusPage: React.FC = () => {
  const [recus, setRecus] = useState<Recu[]>([]);
  const [searchClient, setSearchClient] = useState("");
  const [searchDate, setSearchDate] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Recu[] | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRecu, setEditingRecu] = useState<Recu | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchRecus();
  }, []);

  const fetchRecus = async () => {
    try {
      const res = await getRecus();
      setRecus(res.data);
    } catch (error) {
      console.error("Erreur lors du chargement des reçus:", error);
    }
  };

  const handleAddRecu = async (file: File, client: string, datePaiement: string, montant: number) => {
    try {
      const res = await addRecu(file, client, datePaiement, montant);
      setRecus(prev => [...prev, res.data]);
    } catch (error) {
      console.error("Erreur lors de l'ajout du reçu:", error);
    }
  };

  const handleEditRecu = async (id: number, formData: FormData) => {
  try {
    const res = await updateRecu(id, formData);
    setRecus(prev =>
      prev.map(r => (r.id === id ? res.data : r))
    );
  } catch (error) {
    console.error("Erreur lors de la modification du reçu:", error);
  }
};

  const handleDelete = async (ids: number[]) => {
    try {
      setLastDeleted(recus.filter(r => ids.includes(r.id)));
      await Promise.all(ids.map(id => deleteRecu(id)));
      setRecus(prev => prev.filter(r => !ids.includes(r.id)));
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur lors de la suppression du reçu:", error);
    }
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setRecus(prev => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>, paginated: Recu[]) => {
    setSelectedIds(e.target.checked ? paginated.map(r => r.id) : []);
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    setSelectedIds(prev => checked ? [...prev, id] : prev.filter(i => i !== id));
  };

  const filtered = recus.filter(r => {
    const matchClient = r.client.toLowerCase().includes(searchClient.toLowerCase());
    const matchDate = !searchDate || r.datePaiement === searchDate;
    return matchClient && matchDate;
  });

  const paginatedRecus = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} reçu(s) supprimé(s)</span>
          <button onClick={undoDelete} className="flex items-center text-blue-900 hover:text-blue-800">
            <ArrowPathIcon className="w-4 h-4 mr-1" /> Annuler
          </button>
        </div>
      )}

      <div className="mb-6">
        <div className="flex flex-col gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-4">
            {selectedIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => setBulkAction(prev => prev === "delete" ? null : "delete")}
                    className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 text-sm"
                  >
                    <TrashIcon className="w-4 h-4 mr-1" /> Supprimer ({selectedIds.length})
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
                      const r = recus.find(r => r.id === selectedIds[0]);
                      if (r) {
                        setEditingRecu(r);
                        setIsEditModalOpen(true);
                      }
                    }
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-md hover:bg-yellow-100 text-sm"
                  disabled={selectedIds.length !== 1}
                >
                  <PencilSquareIcon className="w-4 h-4 mr-1" /> Modifier
                </button>
              </div>
            )}

            <input
              type="text"
              placeholder="🔍 Rechercher client..."
              value={searchClient}
              onChange={(e) => setSearchClient(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg min-w-[200px] focus:ring-2 focus:ring-blue-300"
            />

            <input
              type="date"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-300"
            />

            <div className="ml-auto">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center bg-blue-900 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 text-sm font-medium shadow-md"
              >
                <PlusIcon className="w-5 h-5 mr-2" /> Ajouter un reçu
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedRecus.length}
                  onChange={(e) => handleSelectAll(e, paginatedRecus)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-3 text-left">Client</th>
              <th className="px-4 py-3 text-left">Date de paiement</th>
              <th className="px-4 py-3 text-left">Montant ($)</th>
              <th className="px-4 py-3 text-left">Document</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRecus.map((r) => (
              <tr key={r.id} className={`border-b hover:bg-gray-50 transition-all duration-200 ${selectedIds.includes(r.id) ? "bg-blue-100" : ""}`}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(r.id)}
                    onChange={(e) => handleSelectOne(r.id, e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3 font-medium">{r.client}</td>
                <td className="px-4 py-3">{r.datePaiement}</td>
                <td className="px-4 py-3">{r.montant}</td>
                <td className="px-4 py-3">
                  {r.filePath ? (
                    <a
                      href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(r.filePath)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-blue-500 hover:text-blue-700"
                    >
                      <PaperClipIcon className="w-4 h-4 mr-1" /> PDF
                    </a>
                  ) : (
                    <span className="text-gray-400 italic">Aucun fichier</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        totalItems={filtered.length}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />

      <AddRecuModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddRecu}
      />

      {isEditModalOpen && editingRecu && (
       <EditRecuModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          recu={editingRecu}
          onSave={handleEditRecu}
        />
      )}
    </div>
  );
};

export default RecusPage;
