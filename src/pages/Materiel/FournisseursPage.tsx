import React, { useState, useMemo, useEffect } from "react";
import {
  Mail,
  Phone,
  Building2,
  UserCircle,
  Pencil,
  Trash,
  Search,
  Plus,
  CheckCircle,
} from "lucide-react";
import { Fournisseur } from "../../types/Fournisseur";
import AddFournisseurModal from "../../modals/AddFournisseurModal";
import EditFournisseurModal from "../../modals/EditFournisseurModal";
import Pagination from "../../components/common/Pagination";
import {
  getFournisseurs,
  createFournisseur,
  updateFournisseur,
  deleteFournisseur,
} from "../../services/fournisseurService";
import { getMateriels } from "../../services/materielService";
import { getLogiciels } from "../../services/logicielService";
import { getVehicules } from "../../services/vehiculeService";
import { Materiel } from "../../types/Materiel";
import { Vehicule } from "../../types/Vehicule";
import { Logiciel } from "../../types/Logiciel";

interface FournisseurDTO {
  nomFournisseur: string;
  nomRepresentant: string;
  prenomRepresentant: string;
  emailRepresentant: string;
  telephoneRepresentant: string;
  siteweb: string;
  materielIds: number[];
  logicielIds: number[];
  vehiculeIds: number[];
}

const FournisseursPage: React.FC = () => {
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>([]);
  const [materiels, setMateriels] = useState<Materiel[]>([]);
  const [logiciels, setLogiciels] = useState<Logiciel[]>([]);
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [search, setSearch] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState<Fournisseur | null>(null);
  const [notif, setNotif] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  useEffect(() => {
    getFournisseurs()
      .then(setFournisseurs)
      .catch(() => showNotification("Erreur lors du chargement des fournisseurs", "error"));

    getMateriels().then((res) => setMateriels(res.data));
    getLogiciels().then((res) => setLogiciels(res.data));
    getVehicules().then((res) => setVehicules(res.data));
  }, []);

  const handleAdd = async (dto: FournisseurDTO) => {
    try {
      const saved = await createFournisseur(dto);
      setFournisseurs((prev) => [...prev, saved]);
      showNotification(`Fournisseur ${saved.nomFournisseur} ajouté`, "success");
    } catch {
      showNotification("Erreur lors de l'ajout du fournisseur", "error");
    }
  };
const handleEdit = async (id: number, dto: FournisseurDTO) => {
  try {
    const saved = await updateFournisseur(id, dto);
    setFournisseurs((prev) => prev.map((f) => (f.id === saved.id ? saved : f)));
    showNotification(`Fournisseur ${saved.nomFournisseur} modifié`, "success");
  } catch {
    showNotification("Erreur lors de la modification", "error");
  }
};

  const handleDelete = async (id: number) => {
    const toDelete = fournisseurs.find((f) => f.id === id);
    if (!toDelete) return;
    if (confirm(`Supprimer le fournisseur "${toDelete.nomFournisseur}" définitivement ?`)) {
      try {
        await deleteFournisseur(id);
        setFournisseurs((prev) => prev.filter((f) => f.id !== id));
        showNotification(`Fournisseur ${toDelete.nomFournisseur} supprimé`, "success");
      } catch {
        showNotification("Erreur lors de la suppression", "error");
      }
    }
  };

  const showNotification = (message: string, type: "success" | "error") => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return fournisseurs.filter((f) => {
      const allFournitures = [
        ...f.materiels.map((m) => m.nom),
        ...f.logiciels.map((l) => l.nom),
        ...f.vehicules.map((v) => `${v.marque} ${v.modele}`),
      ];
      return (
        f.nomFournisseur.toLowerCase().includes(term) ||
        `${f.prenomRepresentant} ${f.nomRepresentant}`.toLowerCase().includes(term) ||
        f.emailRepresentant.toLowerCase().includes(term) ||
        allFournitures.some((item) => item.toLowerCase().includes(term))
      );
    });
  }, [search, fournisseurs]);

  const paginatedFournisseurs = useMemo(() => {
    return filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filtered, currentPage]);

  return (
    <div className="w-full p-4 md:p-6">
      {/* Notification */}
      {notif && (
        <div className={`fixed top-5 right-5 px-4 py-2 rounded-xl shadow flex items-center gap-2 z-50 ${
          notif.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}>
          <CheckCircle size={20} />
          {notif.message}
        </div>
      )}

      {/* Barre de recherche + bouton */}
      <div className="mb-6">
        <h3 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">Gestion des Fournisseurs</h3>
        <p className="text-gray-600">{filtered.length} fournisseur(s) trouvé(s)</p>
      </div>

      <div className="mb-8 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
        <div className="flex items-center bg-white border rounded-xl px-4 py-3 shadow-sm w-full max-w-2xl">
          <Search className="text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher par nom, représentant ou fourniture..."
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
          className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-3 rounded-xl shadow-md transition-colors w-full md:w-auto justify-center"
        >
          <Plus size={18} /> <span>Nouveau fournisseur</span>
        </button>
      </div>

      {/* Modals */}
      {isAddModalOpen && (
        <AddFournisseurModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAdd}
          materielsDisponibles={materiels}
          logicielsDisponibles={logiciels}
          vehiculesDisponibles={vehicules}
        />
      )}
     {editingFournisseur && (
      <EditFournisseurModal
        fournisseur={editingFournisseur}
        onClose={() => setEditingFournisseur(null)}
        onSave={handleEdit} // (id, dto)
        materielsDisponibles={materiels}
        logicielsDisponibles={logiciels}
        vehiculesDisponibles={vehicules}
      />
    )}

      {/* Liste */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginatedFournisseurs.length > 0 ? (
          paginatedFournisseurs.map((fournisseur) => (
            <div
              key={`${fournisseur.id}-${fournisseur.emailRepresentant}`}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Building2 size={20} className="text-blue-600" />
                    <span>{fournisseur.nomFournisseur}</span>
                  </h2>
                  <div className="text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <UserCircle size={14} />
                      {fournisseur.prenomRepresentant} {fournisseur.nomRepresentant}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditingFournisseur(fournisseur)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-blue-600"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(fournisseur.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-700 hover:text-red-600"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail size={14} className="text-gray-400" />
                  <a href={`mailto:${fournisseur.emailRepresentant}`} className="hover:underline">
                    {fournisseur.emailRepresentant}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={14} className="text-gray-400" />
                  <a
                    href={`tel:${fournisseur.telephoneRepresentant.replace(/\D/g, "")}`}
                    className="hover:underline"
                  >
                    {fournisseur.telephoneRepresentant}
                  </a>
                </div>
              </div>

              {(fournisseur.materiels.length > 0 || fournisseur.logiciels.length > 0 || fournisseur.vehicules.length > 0) && (
                <div className="mt-auto">
                  <h4 className="text-sm font-medium text-gray-700 mb-1">Fournitures</h4>
                  <div className="bg-gray-50 p-3 rounded-lg space-y-2">
                    {fournisseur.materiels.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Matériels :</p>
                        <ul className="flex flex-wrap gap-2">
                          {fournisseur.materiels.map((m, i) => (
                            <li key={i} className="bg-white px-2.5 py-1 rounded-full text-xs text-gray-700 border">
                              {m.nom}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {fournisseur.logiciels.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Logiciels :</p>
                        <ul className="flex flex-wrap gap-2">
                          {fournisseur.logiciels.map((l, i) => (
                            <li key={i} className="bg-white px-2.5 py-1 rounded-full text-xs text-gray-700 border">
                              {l.nom}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {fournisseur.vehicules.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Véhicules :</p>
                        <ul className="flex flex-wrap gap-2">
                          {fournisseur.vehicules.map((v, i) => (
                            <li key={i} className="bg-white px-2.5 py-1 rounded-full text-xs text-gray-700 border">
                              {v.marque} {v.modele}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <div className="text-gray-400 mb-2">Aucun fournisseur trouvé</div>
            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                className="text-blue-600 hover:underline"
              >
                Réinitialiser la recherche
              </button>
            )}
          </div>
        )}
      </div>

      {filtered.length > 0 && (
        <div className="mt-8">
          <Pagination
            totalItems={filtered.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default FournisseursPage;
