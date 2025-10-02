import React, { useState, useMemo } from "react";
import {
  MapPin,
  Calendar,
  Car,
  Pencil,
  Trash,
  Search,
  CheckCircle,
  User,
  Plus,
} from "lucide-react";
import { Deplacement } from "../../types/Deplacement";
import Pagination from "../../components/common/Pagination";
import AddDeplacementModal from "../../modals/AddDeplacementModal";
import EditDeplacementModal from "../../modals/workspace/EditDeplacementModal";

const initialDeplacements: Deplacement[] = Array.from({ length: 18 }, (_, i) => ({
  id: 109 + i,
  vehicule_id: 209 + i,
  employe_id: 1,
  employe_nom: i % 2 === 0 ? "Jean Dupont" : "Marie Lambert",
  date_debut: new Date(2024, 4, 10 + i).toISOString().split('T')[0],
  date_fin: new Date(2024, 5, 10 + i).toISOString().split('T')[0],
  km_parcourus: 145 + i * 5,
  lieu_depart: i % 3 === 0 ? "Montréal" : i % 3 === 1 ? "Laval" : "Longueuil",
  lieu_arrivee: i % 2 === 0 ? "Québec" : "Gatineau",
  commentaire: i % 4 === 0 ? `Mission client - ${i % 3 === 0 ? "Urgent" : "Standard"}` : "",
  montant_calculé: 36.25 + i * 1.25,
}));

const DeplacementsPage: React.FC = () => {
  const [deplacements, setDeplacements] = useState<Deplacement[]>(initialDeplacements);
  const [search, setSearch] = useState("");
  const [notif, setNotif] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [editingDeplacement, setEditingDeplacement] = useState<Deplacement | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const itemsPerPage = 9;

  const handleDelete = (id: number) => {
    const toDelete = deplacements.find((d) => d.id === id);
    if (
      toDelete &&
      confirm(`Supprimer le déplacement ${toDelete.lieu_depart} → ${toDelete.lieu_arrivee} ?`)
    ) {
      setDeplacements((prev) => prev.filter((d) => d.id !== id));
      showNotification("Déplacement supprimé avec succès", "success");
    }
  };

  const showNotification = (message: string, type: "success" | "error") => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  const filtered = useMemo(() => {
    const searchTerm = search.toLowerCase();
    return deplacements.filter(
      (d) =>
        d.lieu_depart.toLowerCase().includes(searchTerm) ||
        d.lieu_arrivee.toLowerCase().includes(searchTerm) ||
        d.employe_nom?.toLowerCase().includes(searchTerm) ||
        d.commentaire?.toLowerCase().includes(searchTerm)
    );
  }, [search, deplacements]);

  const paginated = useMemo(() => {
    return filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filtered, currentPage]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-CA");
  };

  const handleAdd = (newDeplacement: Omit<Deplacement, "id">) => {
    const nextId = Math.max(...deplacements.map((d) => d.id), 0) + 1;
    setDeplacements([...deplacements, { ...newDeplacement, id: nextId }]);
    showNotification("Déplacement ajouté avec succès", "success");
  };

  const handleEdit = (updated: Deplacement) => {
    setDeplacements((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    showNotification("Déplacement modifié avec succès", "success");
  };

  return (
    <div className="w-full p-4 md:p-6">
      {notif && (
        <div
          className={`fixed top-5 right-5 px-4 py-2 rounded-xl shadow flex items-center gap-2 z-50 ${
            notif.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          <CheckCircle size={20} />
          {notif.message}
        </div>
      )}

      <div className="mb-8">
        <h3 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">
          Gestion des Déplacements
        </h3>
        <p className="text-gray-600">Suivi des missions et frais de transport</p>
      </div>

      {/* Search + Add button aligned */}
      <div className="mb-8 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
        <div className="flex items-center bg-white border rounded-xl px-4 py-3 shadow-sm w-full max-w-2xl">
          <Search className="text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher par lieu, employé ou notes..."
            className="ml-3 w-full text-sm md:text-base outline-none text-gray-700 placeholder-gray-400"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-3 rounded-xl shadow-md transition-colors whitespace-nowrap w-full md:w-auto justify-center"
        >
          <Plus size={18} />
          <span>Nouveau déplacement</span>
        </button>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginated.map((deplacement) => (
          <div
            key={deplacement.id}
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 flex flex-col"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <User size={14} />
                  <span>{deplacement.employe_nom}</span>
                </div>
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <MapPin size={18} className="text-blue-500" />
                  <span className="truncate">
                    {deplacement.lieu_depart} → {deplacement.lieu_arrivee}
                  </span>
                </h2>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setEditingDeplacement(deplacement)}
                  className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => handleDelete(deplacement.id)}
                  className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-red-600 transition-colors"
                >
                  <Trash size={16} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <Calendar size={14} className="text-gray-400" />
              <span>{formatDate(deplacement.date_debut)}</span>
              <span className="text-gray-300">•</span>
              <span>{formatDate(deplacement.date_fin)}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-blue-50/50 p-2 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Véhicule</div>
                <div className="font-medium flex items-center gap-1">
                  <Car size={14} className="text-blue-600" />
                  <span>#{deplacement.vehicule_id}</span>
                </div>
              </div>
              <div className="bg-green-50/50 p-2 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Distance</div>
                <div className="font-medium text-green-700">
                  {deplacement.km_parcourus} km
                </div>
              </div>
              <div className="bg-purple-50/50 p-2 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Coût</div>
                <div className="font-medium text-purple-700">
                  {deplacement.montant_calculé?.toFixed(2)} $
                </div>
              </div>
              <div className="bg-gray-50 p-2 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">Réf.</div>
                <div className="font-medium">#{deplacement.id}</div>
              </div>
            </div>

            {deplacement.commentaire && (
              <div className="mt-auto pt-3 border-t border-gray-100">
                <div className="text-xs text-gray-400 mb-1">Notes</div>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {deplacement.commentaire}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="mt-8">
        <Pagination
          totalItems={filtered.length}
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>

      {/* Modals */}
      {isAddModalOpen && (
        <AddDeplacementModal onClose={() => setIsAddModalOpen(false)} onSave={handleAdd} />
      )}
      {editingDeplacement && (
        <EditDeplacementModal
          deplacement={editingDeplacement}
          onClose={() => setEditingDeplacement(null)}
          onSave={handleEdit}
        />
      )}
    </div>
  );
};

export default DeplacementsPage;
