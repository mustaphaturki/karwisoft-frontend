import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Trash,
  User,
  Mail,
  MapPin,
  Phone,
  Filter,
  X,
  Edit,
  Eye,
} from "lucide-react";
import Pagination from "../components/common/Pagination";
import { ContactDto } from "../types/Contact";
import AddContactModal from "../modals/AddContactModal";
import EditContactModal from "../modals/EditContactModal";
import Topbar from "../components/Topbar";
import ContactsSidebar from "../components/contacts/ContactsSidebar";
import { 
  getAllContacts, 
  createContact, 
  updateContact, 
  deleteContact 
} from "../services/contactService";

const ContactsPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string>("tous");
  const [contacts, setContacts] = useState<ContactDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [notif, setNotif] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactDto | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    type: '',
    municipalite: '',
    codePostal: ''
  });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const itemsPerPage = 8;

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setIsLoading(true);
        const response = await getAllContacts();
        setContacts(response.data);
      } catch (error) {
        console.error("Erreur lors du chargement des contacts:", error);
        showNotification("Erreur lors du chargement des contacts", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchContacts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filters]);

  const showNotification = (message: string, type: "success" | "error") => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  const handleAdd = async (newContact: Omit<ContactDto, "id">) => {
    try {
      const response = await createContact(newContact);
      setContacts(prev => [...prev, response.data]);
      showNotification("Contact ajouté avec succès", "success");
      setIsAddModalOpen(false);
    } catch (error) {
      console.error("Erreur lors de l'ajout du contact:", error);
      showNotification("Erreur lors de l'ajout du contact", "error");
    }
  };

  const handleEdit = async (updated: ContactDto) => {
    try {
      const response = await updateContact(updated.id, updated);
      setContacts(prev => prev.map(c => c.id === updated.id ? response.data : c));
      showNotification("Contact modifié avec succès", "success");
      setEditingContact(null);
    } catch (error) {
      console.error("Erreur lors de la modification du contact:", error);
      showNotification("Erreur lors de la modification du contact", "error");
    }
  };

  const handleDelete = async (contactId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce contact ?")) return;
    
    try {
      await deleteContact(contactId);
      setContacts(prev => prev.filter(c => c.id !== contactId));
      showNotification("Contact supprimé avec succès", "success");
    } catch (error) {
      console.error("Erreur lors de la suppression du contact:", error);
      showNotification("Erreur lors de la suppression du contact", "error");
    }
  };

  const resetFilters = () => {
    setFilters({
      type: '',
      municipalite: '',
      codePostal: ''
    });
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  const filtered = useMemo(() => {
    let filteredContacts = contacts;

    // Filtrage par section (seulement si pas de recherche active)
    if (search.trim() === '' && !hasActiveFilters) {
      switch (activeSection) {
        case "a-facturer":
          // Logique pour contacts à facturer (à implémenter selon votre logique métier)
          filteredContacts = contacts.filter(c => c.type === "Notaire" || c.type === "Courtier");
          break;
        case "urgences":
          // Logique pour urgences (à implémenter selon votre logique métier)
          filteredContacts = contacts.filter(c => c.type === "Représentant");
          break;
        case "a-appeler":
          // Logique pour contacts à appeler (à implémenter selon votre logique métier)
          filteredContacts = contacts.filter(c => c.type === "Particulier");
          break;
        default:
          // "tous" - pas de filtrage
          break;
      }
    }

    // Filtrage par recherche et filtres
    return filteredContacts.filter((c) => {
      const matchesSearch = 
        (c.nomComplet?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (c.email?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (c.telephone || '').includes(search) ||
        (c.adresse?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (c.municipalite?.toLowerCase() || '').includes(search.toLowerCase());

      const matchesType = filters.type === '' || c.type === filters.type;
      const matchesMunicipalite = filters.municipalite === '' || 
        (c.municipalite?.toLowerCase() || '').includes(filters.municipalite.toLowerCase());
      const matchesCodePostal = filters.codePostal === '' || 
        (c.codePostal || '').includes(filters.codePostal);
      
      return matchesSearch && matchesType && matchesMunicipalite && matchesCodePostal;
    });
  }, [contacts, search, filters, activeSection, hasActiveFilters]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage]);

  const handleCategoryChange = (name: string) => {
    setActiveSection(name);
    if (isMobile) setSidebarOpen(false);
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case "tous": return "Tous les contacts";
      case "a-facturer": return "Contacts à facturer";
      case "urgences": return "Urgences à traiter";
      case "a-appeler": return "Contacts à appeler";
      default: return "Tous les contacts";
    }
  };

  const getSectionDescription = () => {
    switch (activeSection) {
      case "tous": return "Vue d'ensemble de tous vos contacts";
      case "a-facturer": return "Contacts nécessitant une facturation";
      case "urgences": return "Contacts avec des demandes urgentes";
      case "a-appeler": return "Contacts nécessitant un appel";
      default: return "Vue d'ensemble de tous vos contacts";
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 min-h-screen bg-gray-100 w-full mx-auto">
        <Topbar />
        <div className="mt-20 w-full" />
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-900"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#f2f2ee]">
      {/* Topbar */}
      <div className="h-16 w-full flex-shrink-0">
        <Topbar />
      </div>

      {/* Content Area */}
      <div className="flex flex-1 overflow-hidden mt-6 px-5 pb-5">
        {/* Sidebar */}
        <ContactsSidebar
          isMobile={isMobile}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeSection={activeSection}
          onSectionChange={handleCategoryChange}
          onAddContact={() => setIsAddModalOpen(true)}
        />

        {/* Main Content */}
        <main
          className={`flex-1 min-w-0 overflow-y-auto ${
            isMobile ? "ml-0 mt-4" : "ml-5"
          }`}
          style={{ maxHeight: "calc(100vh - 4rem)" }}
        >
          <div className="bg-white p-5 shadow-md rounded-lg">
            {/* Header */}
            <div className="mb-8 relative">
              <div className="absolute -left-6 top-0 w-24 h-24 bg-blue-100/80 rounded-full blur-3xl -z-10" />
              <h2 className="text-3xl font-bold text-blue-900 mb-1">
                {getSectionTitle()}
              </h2>
              <p className="text-gray-500 text-lg">
                {getSectionDescription()}
              </p>
            </div>

            {/* Barre de recherche et actions */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
              <div className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-xs w-full max-w-xl transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
                <Search className="text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Rechercher un contact..."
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={filters.type}
                      onChange={(e) => setFilters(prev => ({...prev, type: e.target.value}))}
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-700 
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="">Tous les types</option>
                      <option value="Notaire">Notaire</option>
                      <option value="Courtier">Courtier</option>
                      <option value="Représentant">Représentant</option>
                      <option value="Particulier">Particulier</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Municipalité</label>
                    <input
                      type="text"
                      placeholder="Toutes les municipalités"
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-700 
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      value={filters.municipalite}
                      onChange={(e) => setFilters(prev => ({...prev, municipalite: e.target.value}))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Code postal</label>
                    <input
                      type="text"
                      placeholder="Tous les codes postaux"
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 text-gray-700 
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      value={filters.codePostal}
                      onChange={(e) => setFilters(prev => ({...prev, codePostal: e.target.value}))}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tableau des contacts */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Contact</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Contact</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Localisation</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((contact) => (
                    <tr key={contact.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-900" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{contact.nomComplet}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          contact.type === "Notaire" ? "bg-green-100 text-green-800" :
                          contact.type === "Courtier" ? "bg-blue-100 text-blue-800" :
                          contact.type === "Représentant" ? "bg-yellow-100 text-yellow-800" :
                          contact.type === "Particulier" ? "bg-purple-100 text-purple-800" :
                          "bg-gray-100 text-gray-800"
                        }`}>
                          {contact.type}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail size={16} />
                            {contact.email}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone size={16} />
                            {contact.telephone}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin size={16} />
                            {contact.adresse}
                          </div>
                          <div className="text-sm text-gray-500">
                            {contact.codePostal} {contact.municipalite}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => navigate(`/contacts/${contact.id}`)}
                            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Voir détails"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => setEditingContact(contact)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(contact.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filtered.length > itemsPerPage && (
              <div className="mt-6">
                <Pagination
                  currentPage={currentPage}
                  totalItems={filtered.length}
                  itemsPerPage={itemsPerPage}
                  setCurrentPage={setCurrentPage}
                />
              </div>
            )}

            {/* Message si aucun contact */}
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun contact trouvé</h3>
                <p className="text-gray-500">
                  {search || hasActiveFilters 
                    ? "Essayez de modifier vos critères de recherche"
                    : "Commencez par ajouter votre premier contact"
                  }
                </p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <AddContactModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAdd}
      />

      <EditContactModal
        isOpen={!!editingContact}
        onClose={() => setEditingContact(null)}
        onSave={handleEdit}
        contact={editingContact}
      />

      {/* Notifications */}
      {notif && (
        <div className={`fixed top-20 right-5 z-50 p-4 rounded-lg shadow-lg ${
          notif.type === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"
        }`}>
          {notif.message}
        </div>
      )}
    </div>
  );
};

export default ContactsPage;
