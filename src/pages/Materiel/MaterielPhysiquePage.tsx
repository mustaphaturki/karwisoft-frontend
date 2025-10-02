import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Search,
  CheckCircle,
  Wrench,
  Battery,
  Info,
  DollarSign,
  Plus,
  Trash,
} from "lucide-react";
import {
  getMateriels,
  addMateriel,
  updateMateriel,
  deleteMateriel,
} from "../../services/materielService";
import Pagination from "../../components/common/Pagination";
import AddMaterielModal from "../../modals/materiel/AddMaterielModal";
import EditMaterielModal from "../../modals/materiel/EditMaterielModal";
import { Materiel } from "../../types/Materiel";
import { DocumentArrowDownIcon } from "@heroicons/react/24/outline";

const itemsPerPage = 9;
const FILE_BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/`; // ↩️ adapte si besoin

const MaterielPhysiquePage: React.FC = () => {
  /* ---------- State ---------- */
  const [materiels, setMateriels] = useState<Materiel[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [notif, setNotif] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMateriel, setEditingMateriel] = useState<Materiel | null>(null);

  /* ---------- Fetch ---------- */
  useEffect(() => {
    getMateriels()
      .then((res) => setMateriels(res.data))
      .catch(() =>
        showNotification("Erreur de chargement des matériels", "error")
      );
  }, []);

  const showNotification = (message: string, type: "success" | "error") => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  /* ---------- CRUD ---------- */
  const handleAdd = (data: Omit<Materiel, "id" | "documents">, files: File[]) =>
    addMateriel(data, files)
      .then((res) => {
        setMateriels((prev) => [...prev, res.data]);
        showNotification(`Matériel ${res.data.nom} ajouté`, "success");
      })
      .catch(() => showNotification("Échec de l’ajout", "error"));

  const handleEdit = (
    updated: Omit<Materiel, "documents">,
    files: File[],
    removedFiles: string[]
  ) =>
    updateMateriel(updated.id, updated, files, removedFiles)
      .then((res) => {
        setMateriels((prev) =>
          prev.map((m) => (m.id === res.data.id ? res.data : m))
        );
        showNotification(`Matériel ${res.data.nom} modifié`, "success");
      })
      .catch(() => showNotification("Échec de la modification", "error"));

  const handleDelete = (id: number) => {
    const cible = materiels.find((m) => m.id === id);
    if (cible && confirm(`Supprimer « ${cible.nom} » définitivement ?`)) {
      deleteMateriel(id)
        .then(() => {
          setMateriels((prev) => prev.filter((m) => m.id !== id));
          showNotification(`Matériel ${cible.nom} supprimé`, "success");
        })
        .catch(() => showNotification("Échec de la suppression", "error"));
    }
  };

  /* ---------- Filtrage & Pagination ---------- */
  const filtered = useMemo(() => {
    const lower = searchTerm.toLowerCase();
    return materiels.filter(
      (m) =>
        m.nom.toLowerCase().includes(lower) ||
        m.categorie.toLowerCase().includes(lower) ||
        m.etat.toLowerCase().includes(lower) ||
        m.consommables.toLowerCase().includes(lower) ||
        m.remarque.toLowerCase().includes(lower)
    );
  }, [materiels, searchTerm]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage]);

  /* ---------- Render ---------- */
  return (
    <div className="w-full p-4 md:p-6">
      {/* Notification */}
      {notif && (
        <div
          className={`fixed top-5 right-5 px-4 py-2 rounded-xl shadow flex items-center gap-2 z-50 ${
            notif.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          <CheckCircle size={20} /> {notif.message}
        </div>
      )}

      {/* Header */}
      <header className="mb-8">
        <h3 className="text-2xl md:text-3xl font-bold text-blue-900 mb-1">
          Matériel Physique
        </h3>
        <p className="text-gray-600">Liste des équipements techniques de terrain</p>
      </header>

      {/* Search & Add */}
      <div className="mb-8 flex flex-col md:flex-row gap-4 justify-between">
        <div className="flex items-center bg-white border rounded-xl px-4 py-3 shadow-sm w-full max-w-2xl">
          <Search size={20} className="text-gray-400" />
          <input
            className="ml-3 w-full text-sm outline-none"
            placeholder="Rechercher…"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-3 rounded-xl shadow"
        >
          <Plus size={18} /> Ajouter un matériel
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginated.length ? (
          paginated.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-xl p-4 border shadow-sm flex flex-col hover:shadow-md transition"
            >
              {/* Header carte */}
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Box size={18} className="text-blue-500" />
                    {m.nom}
                  </h2>
                  <p className="text-sm text-gray-500">Catégorie : {m.categorie}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditingMateriel(m)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-blue-600"
                  >
                    <Wrench size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-red-600"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-green-50/50 p-2 rounded-lg">
                  <span className="text-xs text-gray-500">Prix</span>
                  <div className="font-medium text-green-700 flex items-center gap-1">
                    <DollarSign size={14} /> {m.prix.toFixed(2)} $
                  </div>
                </div>

                <div className="bg-blue-50/50 p-2 rounded-lg">
                  <span className="text-xs text-gray-500">État</span>
                  <span
                    className={`text-sm px-2 py-1 rounded-full inline-block ${
                      m.etat === "Disponible"
                        ? "bg-green-100 text-green-800"
                        : m.etat === "Actif"
                        ? "bg-blue-100 text-blue-800"
                        : m.etat === "En maintenance"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {m.etat}
                  </span>
                </div>

                <div className="bg-purple-50/50 p-2 rounded-lg">
                  <span className="text-xs text-gray-500">Consommables</span>
                  <div className="text-purple-700 flex items-center gap-1">
                    <Battery size={14} />
                    {m.consommables || <span className="italic">Aucun</span>}
                  </div>
                </div>

                {/* Documents */}
                <div className="bg-gray-50/50 p-2 rounded-lg">
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <DocumentArrowDownIcon className="w-4 h-4" />
                    Documents
                  </span>
                  {m.documents?.length ? (
                    <ul className="mt-1 space-y-1">
                      {m.documents.map((doc) => (
                        <li key={doc}>
                          <a
                            href={`${FILE_BASE_URL}${doc}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-700 underline truncate block max-w-full"
                            title={doc.split("_").slice(1).join("_")}
                          >
                            {doc.split("_").slice(1).join("_")}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Aucun</span>
                  )}
                </div>
              </div>

              {/* Remarque */}
              {m.remarque && (
                <div className="border-t pt-3 mt-auto">
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Info size={14} /> Remarque
                  </span>
                  <p className="text-sm text-gray-600 line-clamp-2">{m.remarque}</p>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10 text-gray-400">
            Aucun matériel trouvé
          </div>
        )}
      </div>

      {/* Pagination */}
      {filtered.length > itemsPerPage && (
        <div className="mt-8">
          <Pagination
            totalItems={filtered.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </div>
      )}

      {/* Modals */}
      {isAddModalOpen && (
        <AddMaterielModal onClose={() => setIsAddModalOpen(false)} onSave={handleAdd} />
      )}
      {editingMateriel && (
        <EditMaterielModal
          materiel={editingMateriel}
          onClose={() => setEditingMateriel(null)}
          onSave={handleEdit}
        />
      )}
    </div>
  );
};

export default MaterielPhysiquePage;
