import React, { useState, useMemo, useEffect } from "react";
import Topbar from "../../components/Topbar";
import { AffectationMateriel } from "../../types/AffectationMateriel";
import { AffectationMaterielDTO } from "../../types/AffectationMaterielDTO";
import {
  HardHat,
  Truck,
  Laptop,
  Calendar,
  Clock,
  Plus,
  Search,

  CheckCircle,
  Pencil,
  Trash,
} from "lucide-react";
import Pagination from "../../components/common/Pagination";
import AddAffectationModal from "../../modals/AddAffectationModal";
import EditAffectationModal from "../../modals/EditAffectationModal";
import {
  getAffectations,
  createAffectation,
  updateAffectation,
  deleteAffectation,
} from "../../services/affectationService";
import { getEmployes } from "../../services/employeService";
import { getMateriels } from "../../services/materielService";
import { Employe } from "../../types/Employe";
import { Materiel } from "../../types/Materiel";

type SortableKey = keyof Omit<AffectationMateriel, "commentaire" | "materiel" | "employe">;

const AffectationsMaterielPage: React.FC = () => {
  const [affectations, setAffectations] = useState<AffectationMateriel[]>([]);
  const [employes, setEmployes] = useState<Employe[]>([]);
  const [materiels, setMateriels] = useState<Materiel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig] = useState<{key: SortableKey | null, direction: 'asc' | 'desc'}>({ key: null, direction: 'asc' });
  const [notif, setNotif] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAffectation, setEditingAffectation] = useState<AffectationMateriel | null>(null);
  const itemsPerPage = 9;

useEffect(() => {
  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      // These return AxiosResponse objects
      const [affectationsResponse, employesResponse, materielsResponse] = await Promise.all([
        getAffectations(),
        getEmployes(),
        getMateriels()
      ]);
      
      // Extract .data from each response
      setAffectations(affectationsResponse);
      setEmployes(employesResponse.data);
      setMateriels(materielsResponse.data);
      
    } catch (err) {
      setError("Erreur lors du chargement des données");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  fetchData();
}, []);

  const getMaterielIcon = (categorie: string) => {
  switch (categorie) {
    case "géodésie": return <HardHat className="w-5 h-5 text-blue-600" />;
    case "véhicule": return <Truck className="w-5 h-5 text-green-600" />;
    case "informatique": return <Laptop className="w-5 h-5 text-purple-600" />;
    default: return <HardHat className="w-5 h-5 text-gray-600" />;
  }
};

  const formatDate = (dateString?: string) => {
    if (!dateString) return "En cours";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit", month: "short", year: "numeric"
    });
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

      const handleAdd = async (newAffectation: AffectationMaterielDTO) => {
      try {
        const created = await createAffectation({
          ...newAffectation,
          dateDebut: new Date(newAffectation.dateDebut).toISOString(),
          dateFin: newAffectation.dateFin ? new Date(newAffectation.dateFin).toISOString() : undefined
        });
        setAffectations(prev => [...prev, created]);
        showNotification(`Affectation ajoutée`, 'success');
      } catch (err) {
        showNotification("Erreur lors de l'ajout de l'affectation", 'error');
        console.error(err);
      }
    };


  const handleEdit = async (updated: AffectationMaterielDTO) => {
    if (!editingAffectation) return;
    
    try {
      const updatedAffectation = await updateAffectation(editingAffectation.id, {
        ...updated,
        dateDebut: new Date(updated.dateDebut).toISOString(),
        dateFin: updated.dateFin ? new Date(updated.dateFin).toISOString() : undefined
      });
      setAffectations(prev => prev.map(a => a.id === editingAffectation.id ? updatedAffectation : a));
      showNotification(`Affectation mise à jour`, 'success');
      setEditingAffectation(null);
    } catch (err) {
      showNotification("Erreur lors de la mise à jour de l'affectation", 'error');
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    const toDelete = affectations.find(a => a.id === id);
    if (toDelete && confirm(`Supprimer cette affectation ?`)) {
      try {
        await deleteAffectation(id);
        setAffectations(prev => prev.filter(a => a.id !== id));
        showNotification(`Affectation supprimée`, 'success');
      } catch (err) {
        showNotification("Erreur lors de la suppression de l'affectation", 'error');
        console.error(err);
      }
    }
  };

  const filteredAffectations = useMemo(() =>
    affectations.filter(aff => {
      const employeNom = `${aff.employe.nom} ${aff.employe.prenom}`.toLowerCase();
      const materielNom = aff.materiel.nom.toLowerCase();
      return (
        employeNom.includes(searchTerm.toLowerCase()) ||
        materielNom.includes(searchTerm.toLowerCase()) ||
        aff.commentaire?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        aff.statut.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }), [affectations, searchTerm]
  );

  const sortedAffectations = useMemo(() => {
    if (!sortConfig.key) return filteredAffectations;
    return [...filteredAffectations].sort((a, b) => {
      if (sortConfig.key === 'dateDebut' || sortConfig.key === 'dateFin') {
        const aDate = a[sortConfig.key] ? new Date(a[sortConfig.key]!).getTime() : 0;
        const bDate = b[sortConfig.key] ? new Date(b[sortConfig.key]!).getTime() : 0;
        return sortConfig.direction === 'asc' ? aDate - bDate : bDate - aDate;
      }
      const aVal = a[sortConfig.key!], bVal = b[sortConfig.key!];
      return aVal < bVal ? (sortConfig.direction === 'asc' ? -1 : 1) :
             aVal > bVal ? (sortConfig.direction === 'asc' ? 1 : -1) : 0;
    });
  }, [filteredAffectations, sortConfig]);

  const paginatedAffectations = useMemo(() =>
    sortedAffectations.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage),
    [sortedAffectations, currentPage]
  );



  const getStatusColor = (statut: string) => {
    switch (statut) {
      case "PLANIFIER": return "bg-blue-100 text-blue-800";
      case "EN_COURS": return "bg-green-100 text-green-800";
      case "TERMINE": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-white">
        <Topbar />
        <main className="flex-1 pt-6 px-4 md:pt-8 md:px-6 lg:px-8 pb-8">
          <div className="max-w-7xl mx-auto text-center py-10">
            <div className="text-gray-500">Chargement en cours...</div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen bg-white">
        <Topbar />
        <main className="flex-1 pt-6 px-4 md:pt-8 md:px-6 lg:px-8 pb-8">
          <div className="max-w-7xl mx-auto text-center py-10">
            <div className="text-red-500">{error}</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Topbar />

      <main className="flex-1 pt-6 px-4 md:pt-8 md:px-6 lg:px-8 pb-8">
        <div className="max-w-7xl mx-auto">

          {notif && (
            <div className={`fixed top-5 right-5 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50
              ${notif.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              <CheckCircle size={18} className="shrink-0" />
              <span className="text-sm font-medium">{notif.message}</span>
            </div>
          )}

          <div className="mb-6">
            <h3 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">
              Affectations de Matériel
            </h3>
            <p className="text-gray-600">Gestion des attributions matériel/employé</p>
          </div>

          {/* 🔍 Search and Add */}
          <div className="mb-6 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
            <div className="flex items-center bg-white border rounded-xl px-4 py-3 shadow-sm w-full max-w-2xl">
              <Search className="text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Rechercher par employé, matériel, statut ou commentaire..."
                className="ml-3 w-full text-sm md:text-base outline-none text-gray-700 placeholder-gray-400"
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-3 rounded-xl shadow-md transition-colors whitespace-nowrap w-full md:w-auto justify-center"
            >
              <Plus size={18} />
              <span>Nouvelle affectation</span>
            </button>
          </div>

          {/* 🗂️ Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedAffectations.length > 0 ? (
              paginatedAffectations.map(affectation => {
                return (
                  <div key={affectation.id} className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-200 flex flex-col">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {getMaterielIcon(affectation.materiel.categorie)}
                          <h2 className="font-medium text-gray-900">{affectation.materiel.nom}</h2>
                        </div>
                        <div className="text-sm text-gray-600">
                          Affecté à {affectation.employe.nom} {affectation.employe.prenom}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => setEditingAffectation(affectation)} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-blue-600">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(affectation.id)} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-red-600">
                          <Trash size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="mb-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(affectation.statut)}`}>
                        {affectation.statut.replace("_", " ").toLowerCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="text-sm">
                        <div className="text-gray-500 mb-0.5">Date début</div>
                        <div className="font-medium flex items-center gap-1">
                          <Calendar size={14} className="text-blue-500" />
                          {formatDate(affectation.dateDebut)}
                        </div>
                      </div>
                      <div className="text-sm">
                        <div className="text-gray-500 mb-0.5">Date fin</div>
                        <div className="font-medium flex items-center gap-1">
                          <Clock size={14} className="text-gray-500" />
                          {formatDate(affectation.dateFin)}
                        </div>
                      </div>
                    </div>

                    {affectation.commentaire && (
                      <div className="mt-auto pt-3 border-t border-gray-100">
                        <div className="text-xs text-gray-500 mb-1">Commentaire</div>
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {affectation.commentaire}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-10">
                <div className="text-gray-400 mb-2">Aucune affectation trouvée</div>
                <button onClick={() => { setSearchTerm(''); setCurrentPage(1); }} className="text-blue-600 hover:underline text-sm">
                  Réinitialiser la recherche
                </button>
              </div>
            )}
          </div>

          {filteredAffectations.length > itemsPerPage && (
            <div className="mt-6">
              <Pagination
                totalItems={filteredAffectations.length}
                itemsPerPage={itemsPerPage}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
              />
            </div>
          )}
        </div>
      </main>

      {isAddModalOpen && (
        <AddAffectationModal
          employes={employes}
          materiels={materiels}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAdd}
        />
      )}
      {editingAffectation && (
        <EditAffectationModal
          affectation={editingAffectation}
          employes={employes}
          materiels={materiels}
          onClose={() => setEditingAffectation(null)}
          onSave={handleEdit}
        />
      )}
    </div>
  );
};

export default AffectationsMaterielPage;