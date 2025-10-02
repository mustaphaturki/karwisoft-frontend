import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Plus,
  Trash,
  User,
  Mail,
  MapPin,
  Building,
  Phone,
  Filter,
  X,
  FileText,
  MessageSquare,
  Calendar,
  Edit,
  Briefcase,
  Award,
} from "lucide-react";
import Pagination from "../components/common/Pagination";
import { Client } from "../types/Client";
import AddClientModal from "../modals/AddClientModal";
import EditClientModal from "../modals/EditClientModal";
import { 
  getClients, 
  addClient as apiAddClient, 
  updateClient as apiUpdateClient, 
  deleteClient as apiDeleteClient 
} from "../services/clientService";

const ClientsPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [notif, setNotif] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    typeClient: '',
    ville: '',
    pays: '',
    date: ''
  });

  const itemsPerPage = 8;

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setIsLoading(true);
        const response = await getClients();
        setClients(response.data);
      } catch (error) {
        console.error("Erreur lors du chargement des clients:", error);
        showNotification("Erreur lors du chargement des clients", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchClients();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filters]);

  const showNotification = (message: string, type: "success" | "error") => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  const handleAdd = async (newClient: Omit<Client, "id" | "dateCreation">) => {
    try {
      const clientToAdd: Omit<Client, "id"> = {
        ...newClient,
        dateCreation: new Date().toISOString().split('T')[0],
      };
      const response = await apiAddClient(clientToAdd);
      
      setClients(prev => [...prev, response.data]);
      showNotification("Client ajouté avec succès", "success");
      setIsAddModalOpen(false);
    } catch (error) {
      console.error("Erreur lors de l'ajout du client:", error);
      showNotification("Erreur lors de l'ajout du client", "error");
    }
  };

  const handleEdit = async (updated: Client) => {
    try {
      const response = await apiUpdateClient(updated.id, updated);
      setClients(prev => prev.map(c => c.id === updated.id ? response.data : c));
      showNotification("Client modifié avec succès", "success");
      setEditingClient(null);
    } catch (error) {
      console.error("Erreur lors de la modification du client:", error);
      showNotification("Erreur lors de la modification du client", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce client ?")) {
      try {
        await apiDeleteClient(id);
        setClients(prev => prev.filter(c => c.id !== id));
        showNotification("Client supprimé avec succès", "success");
      } catch (error) {
        console.error("Erreur lors de la suppression du client:", error);
        showNotification("Erreur lors de la suppression du client", "error");
      }
    }
  };

  const resetFilters = () => {
    setFilters({
      typeClient: '',
      ville: '',
      pays: '',
      date: ''
    });
  };

  const filterOptions = useMemo(() => {
    const types = [...new Set(clients.map(c => c.typeClient).filter(Boolean))];
    const villes = [...new Set(clients.map(c => c.ville).filter(Boolean))];
    const pays = [...new Set(clients.map(c => c.pays).filter(Boolean))];
    return { types, villes, pays };
  }, [clients]);

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      const matchesSearch = 
        c.nom.toLowerCase().includes(search.toLowerCase()) ||
        c.prenom.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()) ||
        c.telephone.includes(search) ||
        (c.nomEntreprise && c.nomEntreprise.toLowerCase().includes(search.toLowerCase())) ||
        (c.ville && c.ville.toLowerCase().includes(search.toLowerCase())) ||
        (c.pays && c.pays.toLowerCase().includes(search.toLowerCase()));

      const matchesType = filters.typeClient === '' || c.typeClient === filters.typeClient;
      const matchesVille = filters.ville === '' || 
        (c.ville && c.ville.toLowerCase().includes(filters.ville.toLowerCase()));
      const matchesPays = filters.pays === '' || 
        (c.pays && c.pays.toLowerCase().includes(filters.pays.toLowerCase()));
      const matchesDate = filters.date === '' || c.dateCreation.startsWith(filters.date);
      
      return matchesSearch && matchesType && matchesVille && matchesPays && matchesDate;
    });
  }, [clients, search, filters]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage]);

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  // Statistiques globales
  const stats = {
    totalClients: clients.length,
    particuliers: clients.filter(c => c.typeClient === "Particulier").length,
    entreprises: clients.filter(c => c.typeClient === "Entreprise").length,
    municipalites: clients.filter(c => c.typeClient === "Municipalité").length,
    notaires: clients.filter(c => c.typeClient === "Notaire").length,
    avecEntreprise: clients.filter(c => c.nomEntreprise).length,
    avecCommentaire: clients.filter(c => c.commentaire).length
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 shadow-md rounded-lg">
      {/* Header */}
      <div className="mb-8 relative">
        <div className="absolute -left-6 top-0 w-24 h-24 bg-blue-100/80 rounded-full blur-3xl -z-10" />
        <h2 className="text-3xl font-bold text-blue-900 mb-1">
          Tous les clients
        </h2>
        <p className="text-gray-500 text-lg">
          Gérez votre base de clients avec simplicité
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total</p>
              <p className="text-2xl font-bold">{stats.totalClients}</p>
            </div>
            <User size={24} className="opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Particuliers</p>
              <p className="text-2xl font-bold">{stats.particuliers}</p>
            </div>
            <User size={24} className="opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-4 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Entreprises</p>
              <p className="text-2xl font-bold">{stats.entreprises}</p>
            </div>
            <Building size={24} className="opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Municipalités</p>
              <p className="text-2xl font-bold">{stats.municipalites}</p>
            </div>
            <Briefcase size={24} className="opacity-80" />
          </div>
        </div>
      </div>

      {/* Barre de recherche et actions */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-xs w-full max-w-xl transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
          <Search className="text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher un client..."
            className="ml-3 w-full text-base outline-none text-gray-700 placeholder-gray-400 bg-transparent"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-white text-blue-900 border border-blue-200 px-4 py-3 rounded-xl shadow-sm hover:bg-blue-50 transition-all duration-200 w-full md:w-auto justify-center"
          >
            <Filter size={18} />
            <span className="font-medium text-sm">Filtres</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-900 to-blue-700 text-white px-6 py-3 rounded-xl shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-200 w-full md:w-auto justify-center"
          >
            <Plus size={20} className="stroke-[2.5]" />
            <span className="font-semibold text-sm">
              Nouveau client
            </span>
          </button>
        </div>
      </div>

      {/* Filtres */}
      {showFilters && (
        <div className="mb-8 p-5 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2">
              <Filter size={18} />
              Filtres avancés
            </h3>
            {hasActiveFilters && (
              <button 
                onClick={resetFilters}
                className="text-sm text-blue-900 hover:text-blue-800 flex items-center gap-1"
              >
                <X size={16} />
                Réinitialiser
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={filters.typeClient}
                onChange={(e) => setFilters(prev => ({...prev, typeClient: e.target.value}))}
                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-700 
                  focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Tous les types</option>
                {filterOptions.types.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
              <input
                type="text"
                placeholder="Toutes les villes"
                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-700 
                  focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={filters.ville}
                onChange={(e) => setFilters(prev => ({...prev, ville: e.target.value}))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pays</label>
              <input
                type="text"
                placeholder="Tous les pays"
                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-700 
                  focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={filters.pays}
                onChange={(e) => setFilters(prev => ({...prev, pays: e.target.value}))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de création</label>
              <input
                type="date"
                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-700 
                  focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={filters.date}
                onChange={(e) => setFilters(prev => ({...prev, date: e.target.value}))}
              />
            </div>
          </div>
        </div>
      )}

      {/* Filtres actifs */}
      {hasActiveFilters && (
        <div className="mb-4 flex items-center gap-2 text-sm text-blue-900">
          <span>Filtres actifs :</span>
          {filters.typeClient && (
            <span className="bg-blue-100 px-2 py-1 rounded-full flex items-center gap-1">
              Type: {filters.typeClient}
              <button onClick={() => setFilters(prev => ({...prev, typeClient: ''}))}>
                <X size={14} />
              </button>
            </span>
          )}
          {filters.ville && (
            <span className="bg-blue-100 px-2 py-1 rounded-full flex items-center gap-1">
              Ville: {filters.ville}
              <button onClick={() => setFilters(prev => ({...prev, ville: ''}))}>
                <X size={14} />
              </button>
            </span>
          )}
          {filters.pays && (
            <span className="bg-blue-100 px-2 py-1 rounded-full flex items-center gap-1">
              Pays: {filters.pays}
              <button onClick={() => setFilters(prev => ({...prev, pays: ''}))}>
                <X size={14} />
              </button>
            </span>
          )}
          {filters.date && (
            <span className="bg-blue-100 px-2 py-1 rounded-full flex items-center gap-1">
              Date: {filters.date}
              <button onClick={() => setFilters(prev => ({...prev, date: ''}))}>
                <X size={14} />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Grille des clients */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 flex-1">
        {paginated.length > 0 ? paginated.map((c) => (
          <div key={c.id} className="group bg-white border border-gray-200 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-blue-100 transition-all duration-300 flex flex-col relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-full h-1 ${
              c.typeClient === "Particulier" 
                ? "bg-gradient-to-r from-blue-500 to-blue-300"
                : c.typeClient === "Entreprise"
                ? "bg-gradient-to-r from-green-500 to-green-300"
                : c.typeClient === "Municipalité"
                ? "bg-gradient-to-r from-indigo-500 to-indigo-300"
                : "bg-gradient-to-r from-amber-500 to-amber-300"
            }`} />
            
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    c.typeClient === "Particulier" ? "bg-blue-100" :
                    c.typeClient === "Entreprise" ? "bg-green-100" :
                    c.typeClient === "Municipalité" ? "bg-indigo-100" :
                    "bg-amber-100"
                  }`}>
                    {c.typeClient === "Particulier" ? (
                      <User size={20} className="text-blue-600" />
                    ) : c.typeClient === "Entreprise" ? (
                      <Building size={20} className="text-green-600" />
                    ) : c.typeClient === "Municipalité" ? (
                      <Briefcase size={20} className="text-indigo-600" />
                    ) : (
                      <Award size={20} className="text-amber-600" />
                    )}
                  </div>
                  <div>
                    {c.civilite} {c.nom} {c.prenom}
                    <span className={`block text-sm font-medium mt-0.5 ${
                      c.typeClient === "Particulier" ? "text-blue-900" :
                      c.typeClient === "Entreprise" ? "text-green-900" :
                      c.typeClient === "Municipalité" ? "text-indigo-900" :
                      "text-amber-900"
                    }`}>
                      {c.typeClient}
                    </span>
                  </div>
                </h3>
              </div>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => setEditingClient(c)} 
                  className="p-2 hover:bg-gray-50 rounded-lg text-gray-500 hover:text-blue-900 transition-colors"
                  title="Modifier"
                >
                  <Edit size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(c.id)} 
                  className="p-2 hover:bg-gray-50 rounded-lg text-gray-500 hover:text-rose-600 transition-colors"
                  title="Supprimer"
                >
                  <Trash size={18} />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-sm text-gray-600">
              {/* Contact */}
              <div className="bg-gray-50 rounded-lg p-3">
                <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Mail size={16} className="text-gray-400" />
                  Contact
                </h4>
                <div className="space-y-2">
                  {c.email && (
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="shrink-0 text-gray-400" />
                      <span className="text-gray-700">{c.email}</span>
                    </div>
                  )}
                  {c.telephone && (
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="shrink-0 text-gray-400" />
                      <span className="text-gray-700">{c.telephone}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Adresse */}
              <div className="bg-gray-50 rounded-lg p-3">
                <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <MapPin size={16} className="text-gray-400" />
                  Adresse
                </h4>
                <div className="space-y-1">
                  <p className="text-gray-700">{c.adresse}</p>
                  <div className="text-xs text-gray-500 flex flex-wrap gap-2">
                    {c.codePostal && <span>{c.codePostal}</span>}
                    {c.ville && <span>• {c.ville}</span>}
                    {c.pays && <span>• {c.pays}</span>}
                  </div>
                </div>
              </div>

              {/* Infos professionnelles */}
              {(c.nomEntreprise || c.fonction || c.numeroIdentification) && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Briefcase size={16} className="text-gray-400" />
                    Informations professionnelles
                  </h4>
                  <div className="space-y-2">
                    {c.nomEntreprise && (
                      <div className="flex items-center gap-2">
                        <Building size={14} className="shrink-0 text-gray-400" />
                        <span className="text-gray-700">{c.nomEntreprise}</span>
                      </div>
                    )}
                    {c.fonction && (
                      <div className="flex items-center gap-2">
                        <Award size={14} className="shrink-0 text-gray-400" />
                        <span className="text-gray-700">{c.fonction}</span>
                      </div>
                    )}
                    {c.numeroIdentification && (
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="shrink-0 text-gray-400" />
                        <span className="text-gray-700">ID : {c.numeroIdentification}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Commentaire */}
              {c.commentaire && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <MessageSquare size={16} className="text-gray-400" />
                    Commentaire
                  </h4>
                  <p className="text-gray-700 text-sm">{c.commentaire}</p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400 flex items-center gap-2">
              <Calendar size={14} />
              Créé le {new Date(c.dateCreation).toLocaleDateString()}
            </div>
          </div>
        )) : (
          <div className="col-span-full text-center py-12">
            <div className="inline-flex flex-col items-center max-w-md mx-auto">
              <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-5">
                <User size={40} className="text-blue-900" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun client trouvé</h3>
              <p className="text-gray-500 mb-4">Aucun client ne correspond à vos critères de recherche</p>
              <button
                onClick={() => {
                  setSearch('');
                  resetFilters();
                }}
                className="text-blue-900 hover:text-blue-800 font-medium"
              >
                Réinitialiser les filtres
              </button>
            </div>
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
        <AddClientModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAdd}
        />
      )}

      {editingClient && (
        <EditClientModal
          client={editingClient}
          onClose={() => setEditingClient(null)}
          onSave={handleEdit}
        />
      )}

      {/* Notification */}
      {notif && (
        <div className={`fixed top-20 right-4 p-4 rounded-lg shadow-lg z-50 ${
          notif.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {notif.message}
        </div>
      )}
    </div>
  );
};

export default ClientsPage; 