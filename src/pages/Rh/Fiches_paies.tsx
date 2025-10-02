import React, { useState } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  PaperClipIcon,
  ArrowPathIcon
} from "@heroicons/react/24/outline";

interface FichePaie {
  id: number;
  employe: string;
  dateDebut: string;
  dateFin: string;
  document: string;
}

const FichePaiePage: React.FC = () => {
  const [nameSearch, setNameSearch] = useState("");
  const [dateDebutSearch, setDateDebutSearch] = useState("");
  const [dateFinSearch, setDateFinSearch] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingFiche, setEditingFiche] = useState<FichePaie | null>(null);
  const [newFiche, setNewFiche] = useState<Omit<FichePaie, 'id'>>({
    employe: "",
    dateDebut: "",
    dateFin: "",
    document: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [lastDeleted, setLastDeleted] = useState<FichePaie[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [fiches, setFiches] = useState<FichePaie[]>([
    {
      id: 1,
      employe: "Ali Ben Salah",
      dateDebut: "2023-06-01",
      dateFin: "2023-06-30",
      document: "fiche_paie_ali_juin.pdf",
    },
    {
      id: 2,
      employe: "Noura Trabelsi",
      dateDebut: "2023-07-01",
      dateFin: "2023-07-31",
      document: "fiche_paie_noura_juillet.pdf",
    },
    {
      id: 3,
      employe: "Mohamed Jlassi",
      dateDebut: "2023-08-01",
      dateFin: "2023-08-31",
      document: "fiche_paie_mohamed_aout.pdf",
    },
    {
      id: 4,
      employe: "Ali Ben Salah",
      dateDebut: "2023-09-01",
      dateFin: "2023-09-30",
      document: "fiche_paie_ali_septembre.pdf",
    },
    {
      id: 5,
      employe: "Sophie Martin",
      dateDebut: "2023-10-01",
      dateFin: "2023-10-31",
      document: "fiche_paie_sophie_octobre.pdf",
    },
    {
      id: 6,
      employe: "Jean Dupont",
      dateDebut: "2023-11-01",
      dateFin: "2023-11-30",
      document: "fiche_paie_jean_novembre.pdf",
    },
  ]);

  const handleAddFiche = () => {
    const newId = Math.max(...fiches.map(f => f.id), 0) + 1;
    const documentName = selectedFile ? selectedFile.name : newFiche.document;
    
    setFiches([...fiches, { 
      ...newFiche, 
      id: newId,
      document: documentName
    }]);
    
    setNewFiche({
      employe: "",
      dateDebut: "",
      dateFin: "",
      document: "",
    });
    setSelectedFile(null);
    setIsAddModalOpen(false);
  };

  const handleEditFiche = () => {
    if (!editingFiche) return;
    
    setFiches(prev => prev.map(f => 
      f.id === editingFiche.id ? editingFiche : f
    ));
    setIsEditModalOpen(false);
    setEditingFiche(null);
  };

  const handleDelete = (ids: number[]) => {
    setLastDeleted(fiches.filter(f => ids.includes(f.id)));
    setFiches(prev => prev.filter(f => !ids.includes(f.id)));
    setSelectedIds([]);
    setBulkAction(null);
  };

  const undoDelete = () => {
    if (lastDeleted) {
      setFiches(prev => [...prev, ...lastDeleted]);
      setLastDeleted(null);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedFiches.map(f => f.id));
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewFiche(prev => ({ ...prev, [name]: value }));
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (editingFiche) {
      setEditingFiche({ ...editingFiche, [name]: value });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // Filtrer les fiches selon les critères de recherche
  const filteredFiches = fiches.filter(f => {
    const matchesName = nameSearch === "" || 
                       f.employe.toLowerCase().includes(nameSearch.toLowerCase());
    
    // Convertir les dates en objets Date pour comparaison
    const ficheDebut = new Date(f.dateDebut);
    const ficheFin = new Date(f.dateFin);
    const searchDebut = dateDebutSearch ? new Date(dateDebutSearch) : null;
    const searchFin = dateFinSearch ? new Date(dateFinSearch) : null;

    let matchesDate = true;
    
    // Filtre par date de début si spécifiée
    if (searchDebut) {
      matchesDate = matchesDate && ficheDebut >= searchDebut;
    }
    
    // Filtre par date de fin si spécifiée
    if (searchFin) {
      matchesDate = matchesDate && ficheFin <= searchFin;
    }
    
    return matchesName && matchesDate;
  });

  // Pagination
  const totalPages = Math.ceil(filteredFiches.length / itemsPerPage);
  const paginatedFiches = filteredFiches.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 bg-white">
      {/* Notification d'annulation */}
      {lastDeleted && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <span>{lastDeleted.length} fiche(s) supprimée(s)</span>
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
      <div className="mb-6">
        <div className="flex flex-col gap-4 mb-4">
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
                        className="px-2 py-1 text-sm bg-red-600 text-white  rounded hover:bg-red-700"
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
                      const ficheToEdit = fiches.find(f => f.id === selectedIds[0]);
                      if (ficheToEdit) {
                        setEditingFiche(ficheToEdit);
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
              placeholder="🔍 Rechercher par employé..."
              className="px-4 py-2 border border-gray-300 rounded-lg flex-1 min-w-[200px] focus:outline-none focus:ring-2 focus:ring-blue-300"
              onChange={(e) => setNameSearch(e.target.value)}
              value={nameSearch}
            />

            <div className="ml-auto">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center bg-blue-900 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-md"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Ajouter une fiche
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
              <input
                type="date"
                className="px-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-300"
                onChange={(e) => setDateDebutSearch(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
              <input
                type="date"
                className="px-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-300"
                onChange={(e) => setDateFinSearch(e.target.value)}
              />
            </div>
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
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedFiches.length}
                  onChange={handleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-3 text-left">Employé</th>
              <th className="px-4 py-3 text-left">Date de début</th>
              <th className="px-4 py-3 text-left">Date de fin</th>
              <th className="px-4 py-3 text-left">Document</th>
            </tr>
          </thead>
          <tbody>
            {paginatedFiches.map((f) => (
              <tr
                key={f.id}
                className={`border-b hover:bg-gray-50 transition-all duration-200 ${
                  selectedIds.includes(f.id) ? "bg-blue-100" : ""
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(f.id)}
                    onChange={(e) => handleSelectOne(f.id, e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3 font-medium">
                  <span className={selectedIds.includes(f.id) ? "text-blue-800" : ""}>
                    {f.employe}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={selectedIds.includes(f.id) ? "text-blue-800" : ""}>
                    {f.dateDebut}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={selectedIds.includes(f.id) ? "text-blue-800" : ""}>
                    {f.dateFin}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {f.document && (
                    <a 
                      href="#" 
                      className={`flex items-center ${
                        selectedIds.includes(f.id) 
                          ? "text-blue-700" 
                          : "text-blue-500 hover:text-blue-700"
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        console.log(`Download ${f.document}`);
                      }}
                    >
                      <PaperClipIcon className="w-4 h-4 mr-1" />
                      PDF
                    </a>
                  )}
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
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredFiches.length)} sur {filteredFiches.length} fiches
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

      {/* Modal d'ajout */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Ajouter une fiche de paie</h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employé *</label>
                  <input
                    type="text"
                    name="employe"
                    value={newFiche.employe}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de début *</label>
                    <input
                      type="date"
                      name="dateDebut"
                      value={newFiche.dateDebut}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin *</label>
                    <input
                      type="date"
                      name="dateFin"
                      value={newFiche.dateFin}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Document (PDF) *</label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {selectedFile && (
                    <div className="mt-2 flex items-center text-sm text-gray-600">
                      <PaperClipIcon className="w-4 h-4 mr-1" />
                      {selectedFile.name}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddFiche}
                  className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
                  disabled={!newFiche.employe || !newFiche.dateDebut || !newFiche.dateFin || !selectedFile}
                >
                  Ajouter la fiche
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'édition */}
      {isEditModalOpen && editingFiche && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Modifier la fiche de paie</h3>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employé *</label>
                  <input
                    type="text"
                    name="employe"
                    value={editingFiche.employe}
                    onChange={handleEditInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de début *</label>
                    <input
                      type="date"
                      name="dateDebut"
                      value={editingFiche.dateDebut}
                      onChange={handleEditInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin *</label>
                    <input
                      type="date"
                      name="dateFin"
                      value={editingFiche.dateFin}
                      onChange={handleEditInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Document</label>
                  <div className="flex items-center gap-2 mb-2">
                    {editingFiche.document && (
                      <a 
                        href="#" 
                        className="flex items-center text-blue-500 hover:text-blue-700"
                        onClick={(e) => {
                          e.preventDefault();
                          console.log(`Download ${editingFiche.document}`);
                        }}
                      >
                        <PaperClipIcon className="w-4 h-4 mr-1" />
                        {editingFiche.document}
                      </a>
                    )}
                  </div>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleEditFiche}
                  className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-700"
                >
                  Enregistrer 
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FichePaiePage;