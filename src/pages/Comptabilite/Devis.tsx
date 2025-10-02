import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  TrashIcon,
  PencilSquareIcon,
  PaperClipIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { Devis } from "../../types/Devis";
import AddDevisModal from "../../modals/compta/AddDevisModal";
import EditDevisModal from "../../modals//compta/EditDevisModal";
import Pagination from "../../components/common/Pagination";
import { getDevis, addDevis, updateDevis, deleteDevis } from "../../services/devisService";

const DevisPage: React.FC = () => {
  const [devisList, setDevisList] = useState<Devis[]>([]);
  const [searchClient, setSearchClient] = useState("");
  const [searchDate, setSearchDate] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDevis, setEditingDevis] = useState<Devis | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Devis[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchDevis();
  }, []);

  const fetchDevis = async () => {
    try {
      const res = await getDevis();
      setDevisList(res.data);
    } catch (error) {
      console.error("Erreur lors du chargement des devis:", error);
    }
  };

  const handleAddDevis = async (file: File, client: string, dateEmission: string, montant: number) => {
    try {
      const res = await addDevis(file, client, dateEmission, montant);
      setDevisList(prev => [...prev, res.data]);
    } catch (error) {
      console.error("Erreur lors de l'ajout du devis:", error);
    }
  };

  const handleEditDevis = async (updated: Devis, file?: File | null) => {
  try {
    const formData = new FormData();
    formData.append("client", updated.client);
    formData.append("dateEmission", updated.dateEmission);
    formData.append("montant", updated.montant.toString());
    if (file) {
      formData.append("file", file);
    }

    const res = await updateDevis(updated.id, formData);

    setDevisList(prev =>
      prev.map(d => (d.id === updated.id ? res.data : d))
    );
  } catch (error) {
    console.error("Erreur lors de la modification du devis:", error);
  }
};

  const handleDelete = async (ids: number[]) => {
    try {
      setLastDeleted(devisList.filter(d => ids.includes(d.id)));
      await Promise.all(ids.map(id => deleteDevis(id)));
      setDevisList(prev => prev.filter(d => !ids.includes(d.id)));
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur lors de la suppression du devis:", error);
    }
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setDevisList(prev => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>, paginated: Devis[]) => {
    setSelectedIds(e.target.checked ? paginated.map(d => d.id) : []);
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    setSelectedIds(prev => checked ? [...prev, id] : prev.filter(item => item !== id));
  };

  const formatDate = (dateStr: string) => dateStr.slice(0, 10);

  const filteredDevis = devisList.filter(d =>
    d.client.toLowerCase().includes(searchClient.toLowerCase()) &&
    (!searchDate || formatDate(d.dateEmission) === searchDate)
  );

  useEffect(() => {
    if ((currentPage - 1) * itemsPerPage >= filteredDevis.length && currentPage > 1) {
      setCurrentPage(1);
    }
  }, [filteredDevis, currentPage, itemsPerPage]);

  const paginatedDevis = filteredDevis.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} devis supprimé(s)</span>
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
                  <button onClick={() => setBulkAction(prev => prev === "delete" ? null : "delete")} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 text-sm">
                    <TrashIcon className="w-4 h-4 mr-1" /> <span>Supprimer ({selectedIds.length})</span>
                  </button>
                  {bulkAction === "delete" && (
                    <div className="absolute z-10 mt-1 bg-white shadow-lg rounded-md p-2 flex gap-2">
                      <button onClick={() => handleDelete(selectedIds)} className="px-2 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700">Confirmer</button>
                      <button onClick={() => setBulkAction(null)} className="px-2 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200">Annuler</button>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    if (selectedIds.length === 1) {
                      const devisToEdit = devisList.find(d => d.id === selectedIds[0]);
                      if (devisToEdit) {
                        setEditingDevis(devisToEdit);
                        setIsEditModalOpen(true);
                      }
                    }
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-md hover:bg-yellow-100 text-sm"
                  disabled={selectedIds.length !== 1}
                >
                  <PencilSquareIcon className="w-4 h-4 mr-1" /> <span>Modifier ({selectedIds.length})</span>
                </button>
              </div>
            )}

            <input
              type="text"
              placeholder="🔍 Rechercher par client..."
              className="px-4 py-2 border border-gray-300 rounded-lg flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-blue-300"
              onChange={(e) => setSearchClient(e.target.value)}
              value={searchClient}
            />

            <div className="ml-auto">
              <button onClick={() => setIsAddModalOpen(true)} className="flex items-center bg-blue-900 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-md">
                <PlusIcon className="w-5 h-5 mr-2" /> Ajouter un devis
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date d'émission</label>
              <input
                type="date"
                className="px-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-300"
                onChange={(e) => setSearchDate(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10">
                <input type="checkbox" checked={selectedIds.length > 0 && selectedIds.length === paginatedDevis.length} onChange={(e) => handleSelectAll(e, paginatedDevis)} className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500" />
              </th>
              <th className="px-4 py-3 text-left">Client</th>
              <th className="px-4 py-3 text-left">Date d'émission</th>
              <th className="px-4 py-3 text-left">Montant ($)</th>
              <th className="px-4 py-3 text-left">Document</th>
            </tr>
          </thead>
          <tbody>
            {paginatedDevis.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">Aucun devis trouvé.</td>
              </tr>
            ) : (
              paginatedDevis.map((d) => (
                <tr key={d.id} className={`border-b hover:bg-gray-50 transition-all duration-200 ${selectedIds.includes(d.id) ? "bg-blue-100" : ""}`}>
                  <td className="px-4 py-3">
                    <input type="checkbox" checked={selectedIds.includes(d.id)} onChange={(e) => handleSelectOne(d.id, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500" />
                  </td>
                  <td className="px-4 py-3 font-medium">{d.client}</td>
                  <td className="px-4 py-3">{d.dateEmission}</td>
                  <td className="px-4 py-3">{d.montant}</td>
                  <td className="px-4 py-3">
                    {d.filePath ? (
                      <a
                        href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(d.filePath)}`}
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
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination totalItems={filteredDevis.length} itemsPerPage={itemsPerPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
 
     <AddDevisModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={(file, client, dateEmission, montant) => handleAddDevis(file, client, dateEmission, montant)}
      />
      
        {isEditModalOpen && editingDevis && (
         <EditDevisModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          devis={editingDevis}
          onSave={handleEditDevis}
/>
      )}
    </div>
  );
};

export default DevisPage;
