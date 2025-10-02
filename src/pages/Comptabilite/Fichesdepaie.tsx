// src/pages/comptabilite/FichesPaiePage.tsx
import React, { useEffect, useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  PaperClipIcon,
  ArrowPathIcon
} from "@heroicons/react/24/outline";
import { FichePaie } from "../../types/FichePaie";
import AddFichePaieModal from "../../modals/compta/AddFichePaieModal";
import EditFichePaieModal from "../../modals/compta/EditFichePaieModal";
import Pagination from "../../components/common/Pagination";
import { getFichePaie, addFichePaie, updateFichePaie, deleteFichePaie } from "../../services/fichdepaieService";

const FichesPaiePage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editing, setEditing] = useState<FichePaie | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<FichePaie[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [fiches, setFiches] = useState<FichePaie[]>([]);

  useEffect(() => {
    fetchFiches();
  }, []);

  const fetchFiches = async () => {
    try {
      const res = await getFichePaie();
      setFiches(res.data);
    } catch (error) {
      console.error("Erreur lors du chargement des fiches:", error);
    }
  };

  const handleAdd = async (file: File, employe: string, dateDebut: string, dateFin: string) => {
    try {
      const res = await addFichePaie(file, employe, dateDebut, dateFin);
      setFiches(prev => [...prev, res.data]);
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
    }
  };

  const handleEdit = async (id: number, formData: FormData) => {
  try {
    const res = await updateFichePaie(id, formData);
    setFiches(prev => prev.map(f => f.id === id ? res.data : f));
  } catch (error) {
    console.error("Erreur lors de la modification:", error);
  }
};

  const handleDelete = async (ids: number[]) => {
    try {
      setLastDeleted(fiches.filter(f => ids.includes(f.id)));
      await Promise.all(ids.map(id => deleteFichePaie(id)));
      setFiches(fiches.filter(f => !ids.includes(f.id)));
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    }
  };

  const undoDelete = () => lastDeleted && setFiches(prev => [...prev, ...lastDeleted]);

  const filtered = fiches.filter(f => {
    const nameMatch = f.employe.toLowerCase().includes(search.toLowerCase());
    const from = dateDebut ? new Date(dateDebut) : null;
    const to = dateFin ? new Date(dateFin) : null;
    const debut = new Date(f.dateDebut);
    const fin = new Date(f.dateFin);
    return nameMatch && (!from || debut >= from) && (!to || fin <= to);
  });

  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} fiche(s) supprimée(s)</span>
          <button onClick={undoDelete} className="flex items-center text-blue-900 hover:text-blue-800">
            <ArrowPathIcon className="w-4 h-4 mr-1" /> Annuler
          </button>
        </div>
      )}

      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-4">
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <button onClick={() => setBulkAction("delete")}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 text-sm">
                <TrashIcon className="w-4 h-4 mr-1" /> Supprimer ({selectedIds.length})
              </button>
              {bulkAction === "delete" && (
                <div className="flex gap-2">
                  <button onClick={() => handleDelete(selectedIds)} className="btn-primary">Confirmer</button>
                  <button onClick={() => setBulkAction(null)} className="btn-cancel">Annuler</button>
                </div>
              )}
              <button onClick={() => {
                if (selectedIds.length === 1) {
                  const item = fiches.find(f => f.id === selectedIds[0]);
                  if (item) {
                    setEditing(item);
                    setIsEditModalOpen(true);
                  }
                }
              }} disabled={selectedIds.length !== 1}
                      className="flex items-center gap-1 px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-md hover:bg-yellow-100 text-sm">
                <PencilSquareIcon className="w-4 h-4 mr-1" /> Modifier ({selectedIds.length})
              </button>
            </div>
          )}

          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                 placeholder="Rechercher employé..."
                 className="px-4 py-2 border border-gray-300 rounded-lg min-w-[200px] focus:ring-2 focus:ring-blue-300" />

          <input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)}
                 className="px-4 py-2 border border-gray-300 rounded-lg" />
          <input type="date" value={dateFin} onChange={e => setDateFin(e.target.value)}
                 className="px-4 py-2 border border-gray-300 rounded-lg" />

          <button onClick={() => setIsAddModalOpen(true)}
                  className="ml-auto px-5 py-2.5 bg-blue-900 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-md flex items-center">
            <PlusIcon className="w-5 h-5 mr-2" /> Ajouter fiche
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10">
                <input type="checkbox"
                       checked={selectedIds.length > 0 && selectedIds.length === paginated.length}
                       onChange={(e) => setSelectedIds(e.target.checked ? paginated.map(f => f.id) : [])}
                       className="h-4 w-4 rounded border-gray-300 text-blue-900" />
              </th>
              <th className="px-4 py-3 text-left">Employé</th>
              <th className="px-4 py-3 text-left">Date début</th>
              <th className="px-4 py-3 text-left">Date fin</th>
              <th className="px-4 py-3 text-left">Document</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map(f => (
              <tr key={f.id} className={`border-b hover:bg-gray-50 ${selectedIds.includes(f.id) ? "bg-blue-100" : ""}`}>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selectedIds.includes(f.id)}
                         onChange={(e) => setSelectedIds(prev => e.target.checked ? [...prev, f.id] : prev.filter(id => id !== f.id))}
                         className="h-4 w-4 rounded border-gray-300 text-blue-900" />
                </td>
                <td className="px-4 py-3 font-medium">{f.employe}</td>
                <td className="px-4 py-3">{f.dateDebut}</td>
                <td className="px-4 py-3">{f.dateFin}</td>
               <td className="px-4 py-3">
                  {f.filePath ? (
                    <a
                      href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(f.filePath.split('/').pop() || '')}?t=${new Date().getTime()}`}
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
      <AddFichePaieModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={(file, employe, dateDebut, dateFin) => handleAdd(file, employe, dateDebut, dateFin)}
      />
      {isEditModalOpen && editing && (
        <EditFichePaieModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          fiche={editing}
          onSave={handleEdit}
        />
      )}
    </div>
  );
};

export default FichesPaiePage;
