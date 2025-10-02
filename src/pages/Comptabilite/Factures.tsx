import React, { useEffect, useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  PaperClipIcon,
  ArrowPathIcon
} from "@heroicons/react/24/outline";
import { Facture } from "../../types/Facture";
import AddFactureModal from "../../modals/compta/AddFactureModal";
import EditFactureModal from "../../modals/compta/EditFactureModal";
import Pagination from "../../components/common/Pagination";
import {
  getFactures,
  addFacture,
  updateFacture,
  deleteFacture
} from "../../services/factureService";

const FacturesPage: React.FC = () => {
  const [factures, setFactures] = useState<Facture[]>([]);
  const [nameSearch, setNameSearch] = useState("");
  const [dateEmissionSearch, setDateEmissionSearch] = useState("");
  const [dateEcheanceSearch, setDateEcheanceSearch] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingFacture, setEditingFacture] = useState<Facture | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Facture[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    loadFactures();
  }, []);

  const loadFactures = async () => {
    try {
      const res = await getFactures();
      setFactures(res.data);
    } catch (error) {
      console.error("Erreur lors du chargement des factures:", error);
    }
  };

  const handleAddFacture = async (file: File, client: string, dateEmission: string, dateEcheance: string) => {
    try {
      const res = await addFacture(file, client, dateEmission, dateEcheance);
      setFactures(prev => [...prev, res.data]);
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
    }
  };

  const handleEditFacture = async (updated: Facture, file?: File | null) => {
    try {
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("client", updated.client);
        formData.append("dateEmission", updated.dateEmission);
        formData.append("dateEcheance", updated.dateEcheance);

        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/factures/${updated.id}`, {
          method: "PUT",
          body: formData,
        });

        if (!res.ok) throw new Error("Échec de l'envoi du fichier");
        const newFacture = await res.json();

        setFactures(prev => prev.map(f => f.id === updated.id ? newFacture : f));
      } else {
        const res = await updateFacture(updated.id, updated);
        setFactures(prev => prev.map(f => f.id === updated.id ? res.data : f));
      }
    } catch (error) {
      console.error("Erreur lors de la modification:", error);
    }
  };

  const handleDelete = async (ids: number[]) => {
    try {
      setLastDeleted(factures.filter(f => ids.includes(f.id)));
      await Promise.all(ids.map(id => deleteFacture(id)));
      setFactures(prev => prev.filter(f => !ids.includes(f.id)));
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    }
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setFactures(prev => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>, paginated: Facture[]) => {
    setSelectedIds(e.target.checked ? paginated.map(f => f.id) : []);
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    setSelectedIds(prev => checked ? [...prev, id] : prev.filter(i => i !== id));
  };

  const filteredFactures = factures.filter(f => {
    const matchesName = f.client.toLowerCase().includes(nameSearch.toLowerCase());
    const emissionDate = new Date(f.dateEmission);
    const echeanceDate = new Date(f.dateEcheance);
    const searchEmission = dateEmissionSearch ? new Date(dateEmissionSearch) : null;
    const searchEcheance = dateEcheanceSearch ? new Date(dateEcheanceSearch) : null;
    return matchesName && (!searchEmission || emissionDate >= searchEmission) && (!searchEcheance || echeanceDate <= searchEcheance);
  });

  const paginatedFactures = filteredFactures.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);


  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} facture(s) supprimée(s)</span>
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
                      <button onClick={() => handleDelete(selectedIds)} className="px-2 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700">Confirmer</button>
                      <button onClick={() => setBulkAction(null)} className="px-2 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200">Annuler</button>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    if (selectedIds.length === 1) {
                      const factureToEdit = factures.find(f => f.id === selectedIds[0]);
                      if (factureToEdit) {
                        setEditingFacture(factureToEdit);
                        setIsEditModalOpen(true);
                      }
                    }
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-md hover:bg-yellow-100 text-sm"
                  disabled={selectedIds.length !== 1}
                >
                  <PencilSquareIcon className="w-4 h-4 mr-1" /> Modifier ({selectedIds.length})
                </button>
              </div>
            )}

            <input type="text" placeholder="🔍 Rechercher par client..." className="px-4 py-2 border border-gray-300 rounded-lg flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-blue-300" onChange={(e) => setNameSearch(e.target.value)} value={nameSearch} />

            <div className="ml-auto">
              <button onClick={() => setIsAddModalOpen(true)} className="flex items-center bg-blue-900 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-md">
                <PlusIcon className="w-5 h-5 mr-2" /> Ajouter une facture
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date d'émission</label>
              <input type="date" className="px-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-300" onChange={(e) => setDateEmissionSearch(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date d'échéance</label>
              <input type="date" className="px-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-300" onChange={(e) => setDateEcheanceSearch(e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10">
                <input type="checkbox" checked={selectedIds.length > 0 && selectedIds.length === paginatedFactures.length} onChange={(e) => handleSelectAll(e, paginatedFactures)} className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500" />
              </th>
              <th className="px-4 py-3 text-left">Client</th>
              <th className="px-4 py-3 text-left">Date d'émission</th>
              <th className="px-4 py-3 text-left">Date d'échéance</th>
              <th className="px-4 py-3 text-left">Document</th>
            </tr>
          </thead>
          <tbody>
            {paginatedFactures.map((f) => (
              <tr key={f.id} className={`border-b hover:bg-gray-50 transition-all duration-200 ${selectedIds.includes(f.id) ? "bg-blue-100" : ""}`}>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selectedIds.includes(f.id)} onChange={(e) => handleSelectOne(f.id, e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500" />
                </td>
                <td className="px-4 py-3 font-medium">{f.client}</td>
                <td className="px-4 py-3">{f.dateEmission}</td>
                <td className="px-4 py-3">{f.dateEcheance}</td>
                <td className="px-4 py-3">
                  {f.filePath ? (
                    <a
                      href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(f.filePath.split('/').pop() || '')}`}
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

      <Pagination totalItems={filteredFactures.length} itemsPerPage={itemsPerPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />

      <AddFactureModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddFacture} 
      />
      
        {isEditModalOpen && editingFacture && (
        <EditFactureModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          facture={editingFacture}
          onSave={handleEditFacture} // 
        />
      )}
    </div>
  );
};

export default FacturesPage;
