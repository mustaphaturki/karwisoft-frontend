import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  FileText,
  Calendar,
  Eye,
  ExternalLink
} from "lucide-react";
import { ContactDto } from "../types/Contact";
import { SoumissionContactDto } from "../types/SoumissionContact";
import { getContactById, getInterventionsByContact } from "../services/contactService";
import Topbar from "../components/Topbar";

const ContactDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contact, setContact] = useState<ContactDto | null>(null);
  const [interventions, setInterventions] = useState<SoumissionContactDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingInterventions, setIsLoadingInterventions] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContactData = async () => {
      if (!id) return;

      try {
        setIsLoading(true);
        const contactId = parseInt(id);
        
        // Récupérer les informations du contact
        const contactResponse = await getContactById(contactId);
        setContact(contactResponse.data);

        // Récupérer les interventions du contact
        setIsLoadingInterventions(true);
        try {
          console.log(`🔍 Chargement des interventions pour le contact ID: ${contactId}`);
          const interventionsResponse = await getInterventionsByContact(contactId);
          console.log("✅ Réponse interventions:", interventionsResponse);
          console.log("✅ Data interventions:", interventionsResponse.data);
          console.log("✅ Nombre d'interventions:", interventionsResponse.data?.length || 0);
          setInterventions(interventionsResponse.data || []);
        } catch (interventionError: any) {
          console.error("❌ Erreur lors du chargement des interventions:", interventionError);
          console.error("❌ Détails de l'erreur:", {
            status: interventionError.response?.status,
            statusText: interventionError.response?.statusText,
            data: interventionError.response?.data,
            url: interventionError.config?.url
          });
          setInterventions([]);
        }
        setIsLoadingInterventions(false);

      } catch (err) {
        console.error("Erreur lors du chargement du contact:", err);
        setError("Impossible de charger les informations du contact");
      } finally {
        setIsLoading(false);
      }
    };

    fetchContactData();
  }, [id]);

  const getEtatColor = (etat: string) => {
    switch (etat) {
      case 'EN_ATTENTE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'EN_COURS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'TERMINE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'ANNULE':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'PARTICULIER':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ENTREPRISE':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'ORGANISME':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Partenaire':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col bg-[#f2f2ee]">
        <div className="h-16 w-full flex-shrink-0">
          <Topbar />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des informations du contact...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="h-screen w-screen flex flex-col bg-[#f2f2ee]">
        <div className="h-16 w-full flex-shrink-0">
          <Topbar />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <p className="text-red-600 text-lg">{error || "Contact non trouvé"}</p>
            <button
              onClick={() => navigate('/contacts')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retour aux contacts
            </button>
          </div>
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

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate('/contacts')}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ArrowLeft size={24} className="text-gray-600" />
            </button>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white text-xl font-bold">
                  {contact.nomComplet.split(' ').map(name => name[0]).join('').slice(0, 2)}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {contact.nomComplet}
                </h1>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Informations du contact */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <User className="text-blue-600" size={20} />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Informations personnelles
                  </h2>
                </div>

                <div className="space-y-4">
                  {/* Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type
                    </label>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getTypeColor(contact.type)}`}>
                      {contact.type === 'PARTICULIER' && '👤 Particulier'}
                      {contact.type === 'ENTREPRISE' && '🏢 Entreprise'}
                      {contact.type === 'ORGANISME' && '🏛️ Organisme'}
                      {contact.type === 'Partenaire' && '🤝 Partenaire'}
                    </span>
                  </div>

                  {/* Email */}
                  {contact.email && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <div className="flex items-center gap-2 text-gray-900">
                        <Mail size={16} className="text-blue-600" />
                        <a href={`mailto:${contact.email}`} className="hover:text-blue-600 transition-colors">
                          {contact.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Téléphone */}
                  {contact.telephone && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Téléphone
                      </label>
                      <div className="flex items-center gap-2 text-gray-900">
                        <Phone size={16} className="text-green-600" />
                        <a href={`tel:${contact.telephone}`} className="hover:text-green-600 transition-colors">
                          {contact.telephone}
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Adresse */}
                  {contact.adresse && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Adresse
                      </label>
                      <div className="flex items-start gap-2 text-gray-900">
                        <MapPin size={16} className="text-red-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p>{contact.adresse}</p>
                          {contact.municipalite && contact.codePostal && (
                            <p className="text-sm text-gray-600">
                              {contact.municipalite}, {contact.codePostal}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Interventions */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <FileText className="text-purple-600" size={20} />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Interventions
                    </h2>
                  </div>
                  <span className="text-sm text-gray-500">
                    {interventions.length} intervention{interventions.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {isLoadingInterventions ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement des interventions...</p>
                  </div>
                ) : interventions.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-gray-400 text-6xl mb-4">📋</div>
                    <p className="text-gray-600 text-lg">Aucune intervention trouvée</p>
                    <p className="text-gray-500 text-sm mt-2">
                      Ce contact n'a pas encore d'interventions associées.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {interventions.map((intervention) => (
                      <div
                        key={intervention.soumissionId}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 hover:border-purple-300"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-gray-900">
                                Soumission #{intervention.soumissionId}
                              </h3>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getEtatColor(intervention.soumissionEtat)}`}>
                                {intervention.soumissionEtat}
                              </span>
                              {/* Indicateur du rôle */}
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
                                intervention.isDemandeur 
                                  ? 'bg-blue-100 text-blue-800 border-blue-200' 
                                  : 'bg-green-100 text-green-800 border-green-200'
                              }`}>
                                {intervention.isDemandeur ? '👤 Demandeur' : '🔧 Intervenant'}
                              </span>
                            </div>

                            {intervention.soumissionCommentaire && (
                              <p className="text-gray-700 mb-2 line-clamp-2">
                                {intervention.soumissionCommentaire}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                              {intervention.soumissionAdresse && (
                                <div className="flex items-center gap-1">
                                  <MapPin size={14} className="text-red-500" />
                                  <span className="truncate max-w-xs">{intervention.soumissionAdresse}</span>
                                </div>
                              )}
                              
                              {/* Permissions */}
                              <div className="flex items-center gap-2">
                                {intervention.aContacter && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full border border-blue-200">
                                    📞 À contacter
                                  </span>
                                )}
                                {intervention.aFacturer && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full border border-green-200">
                                    💰 À facturer
                                  </span>
                                )}
                                {intervention.autoriseLivrable && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-full border border-purple-200">
                                    📋 Autorisé livrable
                                  </span>
                                )}
                              </div>

                              {/* Date d'association */}
                              <div className="flex items-center gap-1">
                                <Calendar size={14} className="text-gray-500" />
                                <span>Associé le {new Date(intervention.dateAssociation).toLocaleDateString('fr-FR')}</span>
                              </div>
                            </div>

                            {/* Commentaire sur l'intervention */}
                            {intervention.commentaire && (
                              <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-700">
                                  <strong>Note:</strong> {intervention.commentaire}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => navigate(`/workspace/soumissions/${intervention.soumissionId}`)}
                              className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                              title="Voir les détails"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => window.open(`/workspace/soumissions/${intervention.soumissionId}`, '_blank')}
                              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                              title="Ouvrir dans un nouvel onglet"
                            >
                              <ExternalLink size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactDetailsPage;
