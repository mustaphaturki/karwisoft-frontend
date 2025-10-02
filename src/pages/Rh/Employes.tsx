import React, { useEffect, useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  PaperClipIcon,
  DocumentArrowDownIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { Employe, NewEmploye } from "../../types/Employe";
import AddEmployeModal from "../../modals/Rh/AddEmployeModal";
import EditEmployeModal from "../../modals/Rh/EditEmployeModal";
import EmployeHistoryModal from "../../modals/Rh/EmployeHistoryModal";
import { getEmployes, addEmploye, updateEmploye, deleteEmploye } from "../../services/employeService";

const Employes: React.FC = () => {
  const [viewMode, setViewMode] = useState<"perso" | "pro">("perso");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedEmploye, setSelectedEmploye] = useState<Employe | null>(null);
  const [editingEmploye, setEditingEmploye] = useState<Employe | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<Employe[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [employes, setEmployes] = useState<Employe[]>([]);

  useEffect(() => {
    fetchEmployes();
  }, []);

 
        const fetchEmployes = async () => {
  try {
    const res: any = await getEmployes();
    
    // Debugging logs
    console.log("🔎 Raw response data:", res.data);
    console.log("🔎 Type of res.data:", typeof res.data);

    // Parse the response if it's a string
    const responseData = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
    
    // Set employes based on the parsed data
    setEmployes(responseData.content ?? responseData ?? []);
    
  } catch (error: any) {
    console.error("Erreur lors du chargement des employés :", error);
    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
      console.error("Headers:", error.response.headers);
    } else if (error.request) {
      console.error("Request:", error.request);
    } else {
      console.error("Error Message:", error.message);
    }
  }
};

  const filteredEmployes = employes.filter(emp =>
    `${emp.prenom} ${emp.nom}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredEmployes.length / itemsPerPage);
  const paginatedEmployes = filteredEmployes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedEmployes.map(e => e.id));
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

  const handleDelete = async (ids: number[]) => {
    try {
      setLastDeleted(employes.filter(e => ids.includes(e.id)));
      for (const id of ids) {
        await deleteEmploye(id);
      }
      setEmployes(prev => prev.filter(e => !ids.includes(e.id)));
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
    }
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setEmployes(prev => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleAddEmploye = async (employe: NewEmploye) => {
    try {
      const res = await addEmploye(employe);
      setEmployes(prev => [...prev, res.data]);
      setIsAddModalOpen(false);
    } catch (error) {
      console.error("Erreur lors de l'ajout :", error);
    }
  };

 const handleEditEmploye = async (id: number, formData: FormData) => {
  try {
    const res = await updateEmploye(id, formData); // 🚀 PAS de problème ici
    setEmployes(prev => prev.map(e => e.id === id ? res.data : e));
    setIsEditModalOpen(false);
    setEditingEmploye(null);
  } catch (error) {
    console.error("Erreur lors de la mise à jour :", error);
  }
};

  return (
    <div className="p-6 bg-white">
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} employé(s) supprimé(s)</span>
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
                      const EmployeToEdit = employes.find(e => e.id === selectedIds[0]);
                      if (EmployeToEdit) {
                        setEditingEmploye(EmployeToEdit);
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

            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              <button
                className={`px-3 py-1 rounded-md text-sm ${
                  viewMode === "perso" ? "bg-white shadow text-blue-900" : "text-gray-600"
                }`}
                onClick={() => setViewMode("perso")}
              >
                Infos personnelles
              </button>
              <button
                className={`px-3 py-1 rounded-md text-sm ${
                  viewMode === "pro" ? "bg-white shadow text-blue-900" : "text-gray-600"
                }`}
                onClick={() => setViewMode("pro")}
              >
                Infos professionnelles
              </button>
            </div>

            <input
              type="text"
              placeholder="🔍 Rechercher par nom ou prénom..."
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
                Ajouter un employé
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
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedEmployes.length}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-3 text-left">Prénom</th>
              <th className="px-4 py-3 text-left">Nom</th>
              {viewMode === "perso" ? (
                <>
                  <th className="px-4 py-3 text-left">Date de naissance</th>
                  <th className="px-4 py-3 text-left">Adresse perso</th>
                  <th className="px-4 py-3 text-left">Cellulaire perso</th>
                  <th className="px-4 py-3 text-left">Urgence</th>
                </>
              ) : (
                <>
                  <th className="px-4 py-3 text-left">Poste</th>
                  <th className="px-4 py-3 text-left">Salaire</th>
                  <th className="px-4 py-3 text-left">Adresse pro</th>
                  <th className="px-4 py-3 text-left">Cellulaire pro</th>
                  <th className="px-4 py-3 text-left">Badge ID</th>
                </>
              )}
              <th className="px-4 py-3 text-left">Documents</th>
              <th className="px-4 py-3 text-left">Historique</th>
            </tr>
          </thead>
          <tbody>
            {paginatedEmployes.map((emp) => (
              <tr
                key={emp.id}
                className={`border-b hover:bg-gray-50 transition-all duration-200 ${
                  selectedIds.includes(emp.id) ? "bg-blue-100" : ""
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(emp.id)}
                    onChange={(e) => handleSelectOne(emp.id, e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3 font-medium">
                  <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                    {emp.prenom}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                    {emp.nom}
                  </span>
                </td>
                {viewMode === "perso" ? (
                  <>
                    <td className="px-4 py-3">
                      <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                        {emp.dateNaissance}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className={`line-clamp-1 ${selectedIds.includes(emp.id) ? "text-blue-800" : ""}`}>
                        {emp.adressePerso}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                        {emp.cellulairePerso}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                        {emp.urgence}
                      </span>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3">
                      <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                        {emp.posteActuel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                        {emp.salaireActuel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className={`line-clamp-1 ${selectedIds.includes(emp.id) ? "text-blue-800" : ""}`}>
                        {emp.adressePro}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                        {emp.cellulairePro}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={selectedIds.includes(emp.id) ? "text-blue-800" : ""}>
                        {emp.badgeId}
                      </span>
                    </td>
                  </>
                )}
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {emp.documents.map((doc, index) => (
                     <a
                        key={index}
                        href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${encodeURIComponent(doc)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-blue-500 hover:text-blue-700 text-xs"
                      >
                        <PaperClipIcon className="w-3 h-3 mr-1" />
                        <span className="truncate max-w-[100px]">{doc}</span>
                  </a>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => {
                      setSelectedEmploye(emp);
                      setIsHistoryModalOpen(true);
                    }}
                    className={`flex items-center text-blue-500 hover:text-blue-700 text-sm ${
                      selectedIds.includes(emp.id) ? "text-blue-700" : ""
                    }`}
                  >
                    <DocumentArrowDownIcon className="w-4 h-4 mr-1" />
                    Voir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredEmployes.length)} sur {filteredEmployes.length} employés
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

      <AddEmployeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddEmploye={handleAddEmploye}
      />
      
      {isEditModalOpen && (
       <EditEmployeModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          Employe={editingEmploye}
          onSave={(id, formData) => handleEditEmploye(id, formData)}
        />
      )}

      <EmployeHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        Employe={selectedEmploye}
      />
    </div>
  );
};

export default Employes;