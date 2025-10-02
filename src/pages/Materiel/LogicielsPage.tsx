import React, { useState, useMemo, useEffect } from "react";
import {
  Calendar,
  ShieldCheck,
  Phone,
  Info,
  Paperclip,
  FileText,
  Search,
  Plus,
  Pencil,
  Trash,
  CheckCircle,
} from "lucide-react";
import { Logiciel } from "../../types/Logiciel";
import AddLogicielModal from "../../modals/materiel/AddLogicielModal";
import EditLogicielModal from "../../modals/materiel/EditLogicielModal";
import {
  getLogiciels,
  addLogiciel,
  updateLogiciel,
  deleteLogiciel,
} from "../../services/logicielService";

const FILE_BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/files/`;

const LogicielsPage: React.FC = () => {
  const [logiciels, setLogiciels] = useState<Logiciel[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLogiciel, setEditingLogiciel] = useState<Logiciel | null>(null);
  const [notif, setNotif] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const fetchData = async () => {
    try {
      const res = await getLogiciels();
      setLogiciels(res.data);
    } catch (error) {
      showNotification("Erreur lors du chargement des logiciels", "error");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showNotification = (message: string, type: "success" | "error") => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  const handleAdd = async (newLogiciel: Omit<Logiciel, "id" | "fichiers">, files: File[]) => {
    try {
      await addLogiciel(newLogiciel, files);
      await fetchData();
      showNotification(`Logiciel ${newLogiciel.nom} ajouté`, "success");
    } catch (error) {
      showNotification("Erreur lors de l'ajout", "error");
    }
  };

        const handleEdit = async (
        updatedLogiciel: Logiciel,
        newFiles: File[],
        removedFiles: string[]
      ) => {
        try {
          await updateLogiciel(updatedLogiciel.id, updatedLogiciel, newFiles, removedFiles);
          await fetchData();
          showNotification(`Logiciel ${updatedLogiciel.nom} modifié`, "success");
        } catch (error) {
          showNotification("Erreur lors de la modification", "error");
        }
      };

  const handleDelete = async (id: number) => {
    const toDelete = logiciels.find((l) => l.id === id);
    if (toDelete && confirm(`Supprimer le logiciel "${toDelete.nom}" définitivement ?`)) {
      try {
        await deleteLogiciel(id);
        await fetchData();
        showNotification(`Logiciel ${toDelete.nom} supprimé`, "success");
      } catch (error) {
        showNotification("Erreur lors de la suppression", "error");
      }
    }
  };

  const filteredLogiciels = useMemo(() => {
    return logiciels.filter((l) =>
      l.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.informations.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, logiciels]);

  return (
    <div className="w-full p-4 md:p-6">
      {notif && (
        <div className={`fixed top-5 right-5 px-4 py-2 rounded-xl shadow flex items-center gap-2 z-50 
          ${notif.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          <CheckCircle size={20} />
          {notif.message}
        </div>
      )}

      <div className="mb-8">
        <h3 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">
          Logiciels
        </h3>
        <p className="text-gray-600">
          Inventaire des licences et logiciels utilisés
        </p>
      </div>

      <div className="mb-8 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
        <div className="flex items-center bg-white border rounded-xl px-4 py-3 shadow-sm w-full max-w-2xl">
          <Search className="text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher un logiciel ou une information..."
            className="ml-3 w-full text-sm md:text-base outline-none text-gray-700 placeholder-gray-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-3 rounded-xl shadow-md transition-colors whitespace-nowrap w-full md:w-auto justify-center"
        >
          <Plus size={18} />
          <span>Ajouter un logiciel</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredLogiciels.length > 0 ? (
          filteredLogiciels.map((logiciel) => (
            <div
              key={logiciel.id}
              className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 flex flex-col"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <FileText size={18} className="text-blue-600" />
                    {logiciel.nom}
                  </h2>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditingLogiciel(logiciel)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-blue-600 transition-colors"
                    aria-label="Modifier"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(logiciel.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-red-600 transition-colors"
                    aria-label="Supprimer"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 text-sm mb-4">
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar size={16} className="text-blue-500" />
                  Achat : {logiciel.date_achat.split('-').reverse().join('/')}
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <ShieldCheck size={16} className="text-green-600" />
                  Garantie : {logiciel.garantie}
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Phone size={16} className="text-yellow-600" />
                  Support : {logiciel.support}
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Info size={16} className="text-purple-600" />
                  <span className="truncate">{logiciel.informations}</span>
                </div>
              </div>

              {logiciel.fichiers.length > 0 && (
                <div className="pt-3 border-t border-gray-100 mt-auto">
                  <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                    <Paperclip size={14} />
                    Fichiers joints
                  </div>
                  <ul className="text-sm text-blue-700 flex flex-col gap-1 mt-1">
                    {logiciel.fichiers.map((file, i) => (
                      <li key={i} className="truncate">
                        <a
                          href={`${FILE_BASE_URL}${file}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline flex items-center gap-1"
                        >
                          <FileText size={14} /> {file}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <div className="text-gray-400 mb-2">Aucun logiciel trouvé</div>
            <button
              onClick={() => setSearchTerm("")}
              className="text-blue-600 hover:underline"
            >
              Réinitialiser la recherche
            </button>
          </div>
        )}
      </div>

      {isAddModalOpen && (
        <AddLogicielModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAdd}
        />
      )}

      {editingLogiciel && (
        <EditLogicielModal
          logiciel={editingLogiciel}
          onClose={() => setEditingLogiciel(null)}
          onSave={handleEdit} // 👈 la nouvelle version avec 3 arguments
        />
      )}

    </div>
  );
};

export default LogicielsPage;
