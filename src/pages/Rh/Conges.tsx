import React, { useEffect, useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  PaperClipIcon,
  ArrowPathIcon,
  Bars3Icon,
  XMarkIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

import AddCongeModal from "../../modals/Rh/AddCongeModal";
import EditCongeModal from "../../modals/Rh/EditCongeModal";
import {
  getAllConges,
  demanderConge,
  supprimerConge,
  approuverConge,
  refuserConge,
} from "../../services/congeService";
import { Conge, EtatConge, NewCongeFormData } from "../../types/Conge";
import { Employe } from "../../types/Employe";
import { getEmployes } from "../../services/employeService"; 



const CongePage: React.FC = () => {
  const [conges, setConges] = useState<Conge[]>([]);
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterEtat, setFilterEtat] = useState<EtatConge | "all">("all");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState<"delete" | "approve" | "reject" | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingConge, setEditingConge] = useState<Conge | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [lastDeleted, setLastDeleted] = useState<Conge[] | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);



  useEffect(() => {
  const fetchEmployes = async () => {
    const res = await getEmployes(); // à adapter selon ton service
    setEmployes(res.data);
  };
  fetchEmployes();
}, []); 


  useEffect(() => {
    const fetchConges = async () => {
      try {
        const response = await getAllConges();
        setConges(response.data);
      } catch (error) {
        console.error("Erreur de chargement :", error);
      }
    };
    fetchConges();
  }, []);

 const handleAddConge = async (newConge: NewCongeFormData) => {
  try {
    const formData = new FormData();
    formData.append("employeId", newConge.employeId.toString());
    formData.append("dateDebut", newConge.dateDebut);
    formData.append("dateFin", newConge.dateFin);
    formData.append("type", newConge.type);
    if (newConge.commentaire) {
      formData.append("commentaire", newConge.commentaire);
    }
    if (newConge.document) {
      formData.append("document", newConge.document);
    }

    const response = await demanderConge(formData); // ici on passe bien un FormData
    setConges(prev => [...prev, response.data]);
    setIsAddModalOpen(false);
  } catch (error) {
    console.error("Erreur d'ajout :", error);
  }
};


  const handleEditConge = (updatedConge: Conge) => {
    setConges(prev => prev.map(c => c.id === updatedConge.id ? updatedConge : c));
    setIsEditModalOpen(false);
  };

  const handleDelete = async (ids: number[]) => {
    try {
      await Promise.all(ids.map((id) => supprimerConge(id)));
      setLastDeleted(conges.filter(c => ids.includes(c.id)));
      setConges(prev => prev.filter(c => !ids.includes(c.id)));
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur suppression :", error);
    }
  };

  const handleApprove = async (ids: number[]) => {
    try {
      await Promise.all(ids.map((id) => approuverConge(id)));
      setConges(prev => 
        prev.map(c => 
          ids.includes(c.id) ? { ...c, etat: 'ACCEPTE' } : c
        )
      );
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur approbation :", error);
    }
  };

  const handleReject = async (ids: number[]) => {
    try {
      await Promise.all(ids.map((id) => refuserConge(id)));
      setConges(prev => 
        prev.map(c => 
          ids.includes(c.id) ? { ...c, etat: 'REFUSE' } : c
        )
      );
      setSelectedIds([]);
      setBulkAction(null);
    } catch (error) {
      console.error("Erreur rejet :", error);
    }
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setConges(prev => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredConges.map(c => c.id));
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

  const filteredConges = conges.filter((c) => {
  if (!c.employe) return false; // évite les erreurs si l'employé est null

  const fullName = `${c.employe.prenom} ${c.employe.nom}`.toLowerCase();
  const matchesSearch = fullName.includes(searchQuery.toLowerCase());
  const matchesType = filterType === "all" || c.type === filterType;
  const matchesEtat = filterEtat === "all" || c.etat === filterEtat;
  return matchesSearch && matchesType && matchesEtat;
});

  const totalPages = Math.ceil(filteredConges.length / itemsPerPage);
  const paginatedConges = filteredConges.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const congeTypes = ["Congé annuel", "Congé maladie", "Congé parental", "Congé sans solde"];
  const etatOptions: {value: EtatConge | "all", label: string, icon: React.ReactNode}[] = [
    { value: "all", label: "Tous les états", icon: null },
    { value: "DEMANDE", label: "Demandé", icon: <ClockIcon className="w-4 h-4 text-yellow-500" /> },
    { value: "ACCEPTE", label: "Accepté", icon: <CheckCircleIcon className="w-4 h-4 text-green-500" /> },
    { value: "REFUSE", label: "Refusé", icon: <XCircleIcon className="w-4 h-4 text-red-500" /> },
  ];

  return (
    <div className="p-4 md:p-6 bg-white">
      {/* Notification d'annulation */}
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between text-sm">
          <span>{lastDeleted.length} congé(s) supprimé(s)</span>
          <button 
            onClick={undoDelete}
            className="flex items-center text-blue-900 hover:text-blue-800 text-sm"
          >
            <ArrowPathIcon className="w-4 h-4 mr-1" />
            Annuler
          </button>
        </div>
      )}

      {/* En-tête mobile */}
      <div className="md:hidden flex justify-between items-center mb-4 gap-2">
        <button
          onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
          className="p-2 rounded-lg bg-gray-100"
        >
          {mobileFiltersOpen ? (
            <XMarkIcon className="w-5 h-5 text-gray-700" />
          ) : (
            <Bars3Icon className="w-5 h-5 text-gray-700" />
          )}
        </button>
        
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Rechercher..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            onChange={(e) => setSearchQuery(e.target.value)}
            value={searchQuery}
          />
        </div>
        
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center bg-blue-900 text-white p-2 rounded-lg hover:bg-blue-700 transition text-sm"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Filtres mobile */}
      {mobileFiltersOpen && (
        <div className="md:hidden mb-4 bg-gray-50 p-3 rounded-lg">
          <div className="flex flex-wrap gap-2 mb-3">
            <button 
              onClick={() => setFilterType("all")}
              className={`px-3 py-1 rounded-full text-xs ${filterType === "all" ? "bg-blue-100 text-blue-800" : "bg-white"}`}
            >
              Tous
            </button>
            {congeTypes.map(type => (
              <button 
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-full text-xs ${filterType === type ? "bg-blue-100 text-blue-800" : "bg-white"}`}
              >
                {type.split(' ')[1]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {etatOptions.map(option => (
              <button 
                key={option.value}
                onClick={() => setFilterEtat(option.value as EtatConge | "all")}
                className={`px-3 py-1 rounded-full text-xs flex items-center gap-1 ${filterEtat === option.value ? "bg-blue-100 text-blue-800" : "bg-white"}`}
              >
                {option.icon}
                {option.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* En-tête desktop */}
      <div className="hidden md:flex flex-col md:flex-row justify-between gap-4 items-start mb-6">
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
                        className="bg-red-600 px-2 py-1 text-sm text-white hover:bg-red-700 rounded"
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

                <div className="relative">
                  <button
                    onClick={() => setBulkAction(prev => prev === "approve" ? null : "approve")}
                    className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-600 rounded-md hover:bg-green-100 text-sm"
                  >
                    <CheckCircleIcon className="w-4 h-4 mr-1" />
                    <span>Approuver ({selectedIds.length})</span>
                  </button>
                  {bulkAction === "approve" && (
                    <div className="absolute z-10 mt-1 bg-white shadow-lg rounded-md p-2 flex gap-2">
                      <button
                        onClick={() => handleApprove(selectedIds)}
                        className="bg-green-600 px-2 py-1 text-sm text-white hover:bg-green-700 rounded"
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

                <div className="relative">
                  <button
                    onClick={() => setBulkAction(prev => prev === "reject" ? null : "reject")}
                    className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 text-sm"
                  >
                    <XCircleIcon className="w-4 h-4 mr-1" />
                    <span>Refuser ({selectedIds.length})</span>
                  </button>
                  {bulkAction === "reject" && (
                    <div className="absolute z-10 mt-1 bg-white shadow-lg rounded-md p-2 flex gap-2">
                      <button
                        onClick={() => handleReject(selectedIds)}
                        className="bg-red-600 px-2 py-1 text-sm text-white hover:bg-red-700 rounded"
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
                      const congeToEdit = conges.find(c => c.id === selectedIds[0]);
                      if (congeToEdit) {
                        setEditingConge(congeToEdit);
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
               Demandé un congé
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 text-sm">
            <span className="text-gray-600">Filtrer :</span>
            <button 
              onClick={() => setFilterType("all")}
              className={`px-3 py-1 rounded-full ${filterType === "all" ? "bg-blue-100 text-blue-800" : "hover:bg-gray-100"}`}
            >
              Tous types
            </button>
            {congeTypes.map(type => (
              <button 
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-full ${filterType === type ? "bg-blue-100 text-blue-800" : "hover:bg-gray-100"}`}
              >
                {type.split(' ')[1]}
              </button>
            ))}

            <span className="ml-2 text-gray-600">|</span>

            {etatOptions.map(option => (
              <button 
                key={option.value}
                onClick={() => setFilterEtat(option.value as EtatConge | "all")}
                className={`px-3 py-1 rounded-full flex items-center gap-1 ${filterEtat === option.value ? "bg-blue-100 text-blue-800" : "hover:bg-gray-100"}`}
              >
                {option.icon}
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tableau des congés */}
      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-2 md:px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedConges.length}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-2 md:px-4 py-3 text-left">Employé</th>
              <th className="px-2 md:px-4 py-3 text-left hidden sm:table-cell">Début</th>
              <th className="px-2 md:px-4 py-3 text-left hidden sm:table-cell">Fin</th>
              <th className="px-2 md:px-4 py-3 text-left">Type</th>
              <th className="px-2 md:px-4 py-3 text-left">État</th>
              <th className="px-2 md:px-4 py-3 text-left hidden md:table-cell">Commentaire</th>
              <th className="px-2 md:px-4 py-3 text-left">Doc</th>
            </tr>
          </thead>
          <tbody>
            {paginatedConges.map((c) => (
              <tr
                key={c.id}
                className={`border-b hover:bg-gray-50 transition-all duration-200 ${
                  selectedIds.includes(c.id) ? "bg-blue-100" : ""
                }`}
              >
                <td className="px-2 md:px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(c.id)}
                    onChange={(e) => handleSelectOne(c.id, e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                  />
                </td>
                <td className="px-2 md:px-4 py-3 font-medium">
                  <span className={selectedIds.includes(c.id) ? "text-blue-800" : ""}>
                    {c.employe.prenom} {c.employe.nom}
                  </span>
                </td>
                <td className="px-2 md:px-4 py-3 hidden sm:table-cell">
                  {new Date(c.dateDebut).toLocaleDateString()}
                </td>
                <td className="px-2 md:px-4 py-3 hidden sm:table-cell">
                  {new Date(c.dateFin).toLocaleDateString()}
                </td>
                <td className="px-2 md:px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    c.type === "Congé annuel" ? "bg-green-100 text-green-800" :
                    c.type === "Congé maladie" ? "bg-red-100 text-red-800" :
                    c.type === "Congé parental" ? "bg-purple-100 text-purple-800" :
                    "bg-yellow-100 text-yellow-800"
                  }`}>
                    {c.type.split(' ')[1]}
                  </span>
                </td>
                <td className="px-2 md:px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${
                    c.etat === "DEMANDE" ? "bg-yellow-100 text-yellow-800" :
                    c.etat === "ACCEPTE" ? "bg-green-100 text-green-800" :
                    "bg-red-100 text-red-800"
                  }`}>
                    {c.etat === "DEMANDE" ? <ClockIcon className="w-3 h-3" /> :
                     c.etat === "ACCEPTE" ? <CheckCircleIcon className="w-3 h-3" /> :
                     <XCircleIcon className="w-3 h-3" />}
                    {c.etat}
                  </span>
                </td>
                <td className="px-2 md:px-4 py-3 hidden md:table-cell" title={c.commentaire}>
                  <div className="truncate">
                    {c.commentaire}
                  </div>
                </td>
                <td className="px-2 md:px-4 py-3">
                  {c.document && (
                    <a 
                      href="#" 
                      className="flex items-center text-blue-500 hover:text-blue-700"
                      onClick={(e) => e.preventDefault()}
                    >
                      <PaperClipIcon className="w-4 h-4" />
                      <span className="hidden sm:inline ml-1">PDF</span>
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="text-sm text-gray-600">
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredConges.length)} sur {filteredConges.length} congés
          </div>
          <div className="flex gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded border ${currentPage === 1 ? "bg-gray-100 text-gray-400" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              Précédent
            </button>
            
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-1 rounded border ${currentPage === pageNum ? "bg-blue-900 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
                >
                  {pageNum}
                </button>
              );
            })}
            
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

      <AddCongeModal
  isOpen={isAddModalOpen}
  onClose={() => setIsAddModalOpen(false)}
  onAdd={handleAddConge}
  employes={employes} // ✅ ajoute cette ligne
/>

      <EditCongeModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleEditConge}
        conge={editingConge}
      />
    </div>
  );
};

export default CongePage;