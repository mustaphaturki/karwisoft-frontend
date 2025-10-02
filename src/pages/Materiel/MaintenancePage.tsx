import React, { useState, useMemo, useEffect } from "react";
import {
  getMaterielsWithMaintenances,
  MaterielAvecMaintenance,
} from "../../services/maintenanceService";
import {
  addMaintenance,
  updateMaintenance,
  deleteMaintenance,
} from "../../services/maintenanceService";
import { Maintenance } from "../../types/Maintenance";
import {
  Wrench,
  Hammer,
  MessageCircle,
  Clock,
  User,
  FileText,
  Plus,
  Trash2,
  Pencil,
  Search,
} from "lucide-react";
import AddMaintenanceModal from "../../modals/AddMaintenanceModal";
import EditMaintenanceModal from "../../modals/EditMaintenanceModal";
import Pagination from "../../components/common/Pagination";

const MaintenancePage: React.FC = () => {
  const [materiels, setMateriels] = useState<MaterielAvecMaintenance[]>([]);
  const [editingMaintenance, setEditingMaintenance] = useState<Maintenance | null>(null);
  const [addingMaterielId, setAddingMaterielId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 5;

  const shortenFileName = (filePath: string, maxLength = 25): string => {
  const fileName = filePath.split('/').pop() || filePath;
  return fileName.length > maxLength
    ? fileName.slice(0, maxLength - 3) + '...'
    : fileName;
};

  const parseDate = (dateStr?: string): string => {
  if (!dateStr) return "N/A";
  const isoWithTime = `${dateStr}T00:00:00`;
  const date = new Date(isoWithTime);
  return isNaN(date.getTime()) ? "Date invalide" : date.toLocaleDateString("fr-FR");
};

  useEffect(() => {
    const fetchMateriels = async () => {
      try {
        const res = await getMaterielsWithMaintenances();
        setMateriels(res.data);
      } finally {
        setLoading(false);
      }
    };
    fetchMateriels();
  }, []);

  const refreshMateriels = async () => {
    const res = await getMaterielsWithMaintenances();
    setMateriels(res.data);
  };

  const filteredMateriels = useMemo(() => {
    return materiels.filter((m) =>
      m.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.etat.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.remarque.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [materiels, searchTerm]);

  useEffect(() => {
    const totalPages = Math.ceil(filteredMateriels.length / itemsPerPage);
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [filteredMateriels, currentPage, itemsPerPage]);

  const paginatedMateriels = useMemo(() => {
    return filteredMateriels.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
  }, [filteredMateriels, currentPage, itemsPerPage]);

  const handleFileOpen = (filename: string) => {
    window.open(`${import.meta.env.VITE_API_URL}/files/${filename}`, "_blank");
  };

  const handleAddMaintenance = async (
    materielId: number,
    newMaintenance: Omit<Maintenance, "id">,
    files: File[] = []
  ) => {
    await addMaintenance({ ...newMaintenance, materiel_id: materielId }, files);
    await refreshMateriels();
  };

  const handleEditMaintenance = async (
    updated: Maintenance,
    files: File[] = [],
    removedFiles: string[] = []
  ) => {
    await updateMaintenance(
      updated.id,
      {
        date_intervention: updated.date_intervention,
        cout_intervention: updated.cout_intervention,
        type_intervention: updated.type_intervention,
        statut: updated.statut,
        commentaire: updated.commentaire,
        realisee_par: updated.realisee_par,
        duree: updated.duree,
      },
      files,
      removedFiles
    );
    await refreshMateriels();
  };

 const handleDeleteMaintenance = async (maintenanceId: number) => {
  const confirmDelete = window.confirm("Voulez-vous vraiment supprimer cette intervention ?");
  if (!confirmDelete) return;

  try {
    await deleteMaintenance(maintenanceId);
    await refreshMateriels();
  } catch (error) {
    console.error("Erreur lors de la suppression :", error);
    alert("Une erreur est survenue lors de la suppression.");
  }
};

  if (loading) {
    return <div className="text-center py-10 text-gray-600">Chargement des matériels...</div>;
  }

  return (
    <div className="w-full p-4 md:p-6 max-w-7xl mx-auto">
      {/* En-tête + recherche */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">
              Gestion du Matériel
            </h3>
            <p className="text-gray-500 mt-1">Suivi technique et maintenance préventive</p>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
              <p className="text-sm text-blue-800 font-medium">
                Total: {filteredMateriels.length} matériels •{" "}
                {filteredMateriels.reduce((acc, m) => acc + m.maintenances.length, 0)} interventions
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center bg-white border rounded-xl px-4 py-3 shadow-sm">
          <Search className="text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher par nom, état ou remarque..."
            className="ml-3 w-full text-sm md:text-base outline-none text-gray-700 placeholder-gray-400"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {/* Cartes matériels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginatedMateriels.map((materiel) => (
          <div key={materiel.id} className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="p-4 border-b">
              <div className="flex justify-between items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-50 p-2 rounded-lg flex-shrink-0">
                      <Hammer className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold text-gray-900 break-words whitespace-normal">
                        {materiel.nom}
                      </h2>
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 text-xs font-medium rounded-full flex-shrink-0 ${
                    materiel.etat === "Disponible"
                      ? "bg-green-100/50 text-green-700 border border-green-200"
                      : materiel.etat === "Actif"
                      ? "bg-blue-100/50 text-blue-700 border border-blue-200"
                      : materiel.etat === "En maintenance"
                      ? "bg-amber-100/50 text-amber-700 border border-amber-200"
                      : "bg-red-100/50 text-red-700 border border-red-200"
                  }`}
                >
                  {materiel.etat}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-2 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Valeur</p>
                  <p className="font-medium text-gray-900">{materiel.prix.toFixed(2)} €</p>
                </div>
                <div className="bg-gray-50 p-2 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Dernière intervention</p>
                  <p className="font-medium text-gray-900">
                    {materiel.maintenances.length > 0
                      ? parseDate(materiel.maintenances[0].date_intervention)
                      : "N/A"}
                  </p>
                </div>
              </div>

              {materiel.remarque && (
                <div className="mt-3 bg-amber-50 border border-amber-100 rounded-lg p-2">
                  <p className="text-xs text-amber-700">{materiel.remarque}</p>
                </div>
              )}
            </div>

            <div className="p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  Interventions
                </h3>
                <button
                  onClick={() => setAddingMaterielId(materiel.id)}
                  className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50"
                >
                  <Plus className="w-4 h-4" /> Ajouter
                </button>
              </div>

              {materiel.maintenances
                .slice()
                .sort((a, b) => new Date(b.date_intervention).getTime() - new Date(a.date_intervention).getTime())
                .map((maintenance) => (
                  <div key={maintenance.id} className="border border-gray-200 rounded-lg p-3 bg-white mb-3">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-1">
                          {maintenance.type_intervention}
                        </h4>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded ${
                              maintenance.statut === "Terminée"
                                ? "bg-green-50 text-green-700 border border-green-100"
                                : maintenance.statut === "En cours"
                                ? "bg-blue-50 text-blue-700 border border-blue-100"
                                : "bg-red-50 text-red-700 border border-red-100"
                            }`}
                          >
                            {maintenance.statut}
                          </span>
                          <span className="text-xs text-gray-500">
                            {parseDate(maintenance.date_intervention)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-blue-600">
                          {maintenance.cout_intervention} €
                        </span>
                        <button
                          onClick={() => setEditingMaintenance(maintenance)}
                          className="text-gray-400 hover:text-blue-600 p-1"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                            onClick={() => handleDeleteMaintenance(maintenance.id)}
                            className="text-gray-400 hover:text-red-600 p-1"
                            title="Supprimer"
                          >
                            <Trash2 size={16} />
                          </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-600 mt-1">
                      <User className="w-3.5 h-3.5" />
                      {maintenance.realisee_par || "Non spécifié"}
                      <span className="mx-1">•</span>
                      <Clock className="w-3.5 h-3.5" />
                      {maintenance.duree ? `${maintenance.duree}h` : "-"}
                    </div>

                    {maintenance.commentaire && (
                      <div className="mt-2 text-xs text-gray-600 flex gap-1">
                        <MessageCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                        {maintenance.commentaire}
                      </div>
                    )}

                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <span className="text-xs font-medium text-gray-700">Documents</span>
                      {maintenance.fichiers.length > 0 ? (
                        maintenance.fichiers.map((file, index) => (
                          <div key={index} className="flex justify-between items-center text-xs py-1">
                            <button
                              onClick={() => handleFileOpen(file)}
                              className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                            >
                              <FileText className="w-4 h-4" />
                             {shortenFileName(file)}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-gray-400 italic">Aucun document attaché</p>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {filteredMateriels.length > itemsPerPage && (
        <div className="mt-8">
          <Pagination
            totalItems={filteredMateriels.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </div>
      )}

      {addingMaterielId !== null && (
        <AddMaintenanceModal
          materielId={addingMaterielId}
          materiels={materiels}
          onClose={() => setAddingMaterielId(null)}
          onSave={(form, files) => {
            handleAddMaintenance(addingMaterielId, form, files);
            setAddingMaterielId(null);
          }}
        />
      )}

      {editingMaintenance && (
        <EditMaintenanceModal
          maintenance={editingMaintenance}
          onClose={() => setEditingMaintenance(null)}
          onSave={(updated, files, removed) => {
            handleEditMaintenance(updated, files, removed);
            setEditingMaintenance(null);
          }}
        />
      )}
    </div>
  );
};

export default MaintenancePage;
