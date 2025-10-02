import React, { useState, useEffect, useMemo } from "react";
import {
  Car,
  FileText,
  Calendar,
  Gauge,
  AlertCircle,
  Pencil,
  Trash,
  Plus,
  Search,

  CheckCircle,
} from "lucide-react";
import { Vehicule } from "../../types/Vehicule";
import Pagination from "../../components/common/Pagination";
import AddVehiculeModal from "../../modals/materiel/AddVehiculeModal";
import EditVehiculeModal from "../../modals/materiel/EditVehiculeModal";
import { getVehicules, addVehicule, updateVehicule, deleteVehicule } from "../../services/vehiculeService";

type SortableKey = keyof Omit<Vehicule, 'documents' | 'notification_assurance' | 'remarque'>;

const VehiculesPage: React.FC = () => {
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig] = useState<{ key: SortableKey | null, direction: 'asc' | 'desc' }>({
    key: null,
    direction: 'asc'
  });
  const [notif, setNotif] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingVehicule, setEditingVehicule] = useState<Vehicule | null>(null);
  const itemsPerPage = 9;

  const fetchVehicules = async () => {
    try {
      const res = await getVehicules();
      setVehicules(res.data);
    } catch (error) {
      console.error(error);
      showNotification('Erreur lors du chargement des véhicules', 'error');
    }
  };

  useEffect(() => {
    fetchVehicules();
  }, []);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  const handleAdd = async (newVehicule: Omit<Vehicule, "id" | "documents">, files: File[]) => {
    try {
      await addVehicule(newVehicule, files);
      showNotification(`Véhicule ${newVehicule.immatriculation} ajouté`, 'success');
      fetchVehicules();
    } catch (error) {
      console.error(error);
      showNotification('Erreur lors de l\'ajout', 'error');
    }
  };

  const handleEdit = async (updated: Vehicule, files?: File[]) => {
    try {
      await updateVehicule(updated.id, updated, files || []);
      showNotification(`Véhicule ${updated.immatriculation} modifié`, 'success');
      fetchVehicules();
    } catch (error) {
      console.error(error);
      showNotification('Erreur lors de la modification', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    const toDelete = vehicules.find(v => v.id === id);
    if (toDelete && confirm(`Supprimer le véhicule ${toDelete.immatriculation} ?`)) {
      try {
        await deleteVehicule(id);
        showNotification(`Véhicule ${toDelete.immatriculation} supprimé`, 'success');
        fetchVehicules();
      } catch (error) {
        console.error(error);
        showNotification('Erreur lors de la suppression', 'error');
      }
    }
  };

  const filteredVehicules = useMemo(() => {
    return vehicules.filter(vehicule =>
      vehicule.immatriculation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicule.marque.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicule.modele.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [vehicules, searchTerm]);

  const sortedVehicules = useMemo(() => {
    if (!sortConfig.key) return filteredVehicules;
    return [...filteredVehicules].sort((a, b) => {
      const aValue = a[sortConfig.key!];
      const bValue = b[sortConfig.key!];
      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [filteredVehicules, sortConfig]);

  const paginatedVehicules = useMemo(() => {
    return sortedVehicules.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [sortedVehicules, currentPage]);



  return (
    <div className="w-full p-4 md:p-6">
      {/* Notification */}
      {notif && (
        <div className={`fixed top-5 right-5 px-4 py-2 rounded-xl shadow flex items-center gap-2 z-50 
          ${notif.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <CheckCircle size={20} />
          {notif.message}
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h3 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">
          Gestion des Véhicules
        </h3>
        <p className="text-gray-600">
          Liste complète du parc automobile de l'entreprise
        </p>
      </div>

      {/* Search and Add Button */}
      <div className="mb-8 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
        <div className="flex items-center bg-white border rounded-xl px-4 py-3 shadow-sm w-full max-w-2xl">
          <Search className="text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher par immatriculation, marque ou modèle..."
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
          <span>Ajouter un véhicule</span>
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginatedVehicules.length > 0 ? (
          paginatedVehicules.map(vehicule => (
            <div
              key={vehicule.id}
              className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 flex flex-col"
            >
              {/* Card Header */}
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Car size={18} className="text-blue-500" />
                    <span>{vehicule.marque} {vehicule.modele}</span>
                    {new Date(vehicule.date_fin_immatriculation) < new Date() && (
                      <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full flex items-center gap-1">
                        <AlertCircle size={14} /> Immat. expirée
                      </span>
                    )}
                  </h2>
                  <div className="text-sm text-gray-500 mt-1">
                    {vehicule.immatriculation} • {vehicule.annee}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditingVehicule(vehicule)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-blue-600 transition-colors"
                    aria-label="Modifier"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(vehicule.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-red-600 transition-colors"
                    aria-label="Supprimer"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-blue-50/50 p-2 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">Kilométrage</div>
                  <div className="font-medium flex items-center gap-1">
                    <Gauge size={14} className="text-blue-600" />
                    <span>{vehicule.kilometrage.toLocaleString()} km</span>
                  </div>
                </div>
                <div className="bg-green-50/50 p-2 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">Assurance</div>
                  <div className="font-medium flex items-center gap-1">
                    <Calendar size={14} className="text-green-600" />
                    <span className={new Date(vehicule.notification_assurance) < new Date() ? "text-yellow-600" : ""}>
                      {new Date(vehicule.date_assurance).toLocaleDateString('fr-FR')}
                    </span>
                    {new Date(vehicule.notification_assurance) < new Date() && (
                      <AlertCircle size={14} className="text-yellow-500" />
                    )}
                  </div>
                </div>
                <div className="bg-purple-50/50 p-2 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">Documents ({vehicule.documents.length})</div>
                  <div className="flex flex-col gap-1">
                    {vehicule.documents.map((doc, index) => (
                      <a
                        key={index}
                        href={`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/${doc}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-purple-700 flex items-center gap-1 text-sm"
                      >
                        <FileText size={14} />
                        <span className="truncate">{doc}</span>
                      </a>
                    ))}
                  </div>
                </div>
                <div className="bg-orange-50/50 p-2 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">Fin d'immatriculation</div>
                  <div className="font-medium flex items-center gap-1">
                    <Calendar size={14} className="text-orange-600" />
                    <span className={new Date(vehicule.date_fin_immatriculation) < new Date() ? "text-red-600" : ""}>
                      {new Date(vehicule.date_fin_immatriculation).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Comment */}
              {vehicule.remarque && (
                <div className="mt-auto pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-400 mb-1">Remarque</div>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {vehicule.remarque}
                  </p>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <div className="text-gray-400 mb-2">Aucun véhicule trouvé</div>
            <button
              onClick={() => { setSearchTerm(''); setCurrentPage(1) }}
              className="text-blue-600 hover:underline"
            >
              Réinitialiser la recherche
            </button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredVehicules.length > itemsPerPage && (
        <div className="mt-8">
          <Pagination
            totalItems={filteredVehicules.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </div>
      )}

      {/* Modals */}
      {isAddModalOpen && (
        <AddVehiculeModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAdd}
        />
      )}
      {editingVehicule && (
        <EditVehiculeModal
          vehicule={editingVehicule}
          onClose={() => setEditingVehicule(null)}
          onSave={handleEdit}
        />
      )}
    </div>
  );
};

export default VehiculesPage;