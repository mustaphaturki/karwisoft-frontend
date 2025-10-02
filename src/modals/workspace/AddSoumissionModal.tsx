import React, { useState, useEffect, useRef } from "react";
import { ContactDto } from "../../types/Contact";
import { SoumissionDto, SoumissionCreateDto } from "../../types/Soumission";
import { SoumissionContactDto } from "../../types/SoumissionContact";
import { TravailDto } from "../../types/Travail";
import ModalWrapper from "../../components/common/ModalWrapper";
import AdresseAutocomplete from "../../components/common/AdresseAutocomplete";
import AddContactModal from "../AddContactModal";
import ReadOnlyMap from "../../components/workspace/ReadOnlyMap";
import { Upload, RefreshCw, Plus, X, Users } from 'lucide-react';
import { createSoumissionWithCreateDto, getSoumissionById } from "../../services/soumissionService";
import { uploadFilesToSoumission } from "../../services/fileService";
import { getAllContacts, createContact } from "../../services/contactService";

// Interface pour les contacts avec rôles
interface ContactWithRoles {
  id?: number;
  nomComplet: string;
  email: string;
  telephone: string;
  adresse: string;
  codePostal: string;
  municipalite: string;
  type: string;
  // Rôles pour cette soumission
  aFacturer: boolean;
  aContacter: boolean;
  autoriseLivrable: boolean;
  // Rôle principal (demandeur ou intervenant)
  rolePrincipal: 'demandeur' | 'intervenant';
  commentaire?: string; // Ajout du commentaire
}

// Fonction utilitaire pour déterminer si un ContactWithRoles est un demandeur
const isContactDemandeur = (contact: ContactWithRoles): boolean => {
  return contact.rolePrincipal === 'demandeur';
};

interface AddSoumissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (soumission: SoumissionDto) => void;
  initialAdresse?: string;
  initialLat?: number;
  initialLng?: number;
  showMap?: boolean;
  onToggle?: () => void;
  isMapShown?: boolean;
  currentPosition?: { lat: number; lng: number };
  currentAddress?: string;
  currentGeometry?: any;
}

// Interface pour les lots et cadastres
interface LotCadastre {
  lot: string;
  cadastre: string;
}

const AddSoumissionModal: React.FC<AddSoumissionModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  initialAdresse = "",
  initialLat = 0,
  initialLng = 0,
  currentPosition,
  currentAddress,
  currentGeometry,
}) => {
  // État principal avec géométrie garantie non-null
  const [formData, setFormData] = useState({
    etat: "EN_ATTENTE",
    remarque: "",
    express: false,
    adresse: initialAdresse || "",
    commentaire: "",
    geometrieGeoJson: null as any,
    lots: [] as string[],
    cadastres: [] as string[],
    fichiers: [] as string[],
    instructionsAcces: "",
    travaux: [] as TravailDto[],
    contacts: [] as SoumissionContactDto[]
  });

  const [activeTab, setActiveTab] = useState("demandeur");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // States pour les travaux
  const [travaux, setTravaux] = useState<TravailDto[]>([{
    id: 0, // L'ID sera généré par le backend
    typeTravail: "",
    dateSouhaitee: new Date().toISOString().split('T')[0],
    dateProposee: new Date().toISOString().split('T')[0],
    dateLimite: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    express: false,
    remarque: "",
    soumissionId: 0
  }]);

  // States pour les lots et cadastres
  const [lotsCadastres, setLotsCadastres] = useState<LotCadastre[]>([{
    lot: "",
    cadastre: "cadastre_quebec"
  }]);

  // States pour les contacts
  const [contacts, setContacts] = useState<ContactWithRoles[]>([]);
  const [existingContacts, setExistingContacts] = useState<ContactDto[]>([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState(false);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // States pour l'upload de fichiers
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States pour les types "Autre"
  const [contactAutreTypes, setContactAutreTypes] = useState<Record<number, string>>({});
  const [travailAutreTypes, setTravailAutreTypes] = useState<Record<number, string>>({});

  // Charger les contacts existants
  useEffect(() => {
    const fetchContacts = async () => {
      if (isOpen) {
        setIsLoadingContacts(true);
        try {
          const response = await getAllContacts();
          setExistingContacts(response.data);
        } catch (error) {
          console.error('Erreur lors du chargement des contacts:', error);
        } finally {
          setIsLoadingContacts(false);
        }
      }
    };

    fetchContacts();
  }, [isOpen]);

  // Fonction pour gérer l'ajout d'un nouveau contact
  const handleAddNewContact = async (contactData: Omit<ContactDto, 'id'>) => {
    try {
      const response = await createContact(contactData);
      const newContact = response.data;
      // Ajouter le nouveau contact à la liste existante
      setExistingContacts(prev => [...prev, newContact]);
      // Fermer le modal
      setShowAddContactModal(false);
    } catch (error) {
      console.error('Erreur lors de la création du contact:', error);
    }
  };

  // Filtrer les contacts selon le terme de recherche
  const filteredContacts = existingContacts.filter(contact =>
    !contacts.some(c => c.id === contact.id && isContactDemandeur(c)) &&
    contact.nomComplet.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const hasDemandeur = contacts.some(c => isContactDemandeur(c));

  // Mise à jour de la géométrie
  useEffect(() => {
    let newGeometry: any = null;

    if (currentGeometry && currentGeometry.coordinates) {
      newGeometry = currentGeometry;
    } else if (currentPosition && currentPosition.lat && currentPosition.lng) {
      newGeometry = {
        type: "Point",
        coordinates: [currentPosition.lng, currentPosition.lat]
      };
    } else if (initialLat && initialLng) {
      // Utiliser les coordonnées initiales si disponibles
      newGeometry = {
        type: "Point",
        coordinates: [initialLng, initialLat]
      };
    }

    setFormData(prev => ({
      ...prev,
      geometrieGeoJson: newGeometry
    }));

    if (currentAddress) {
      setFormData(prev => ({
        ...prev,
        adresse: currentAddress
      }));
    } else if (initialAdresse) {
      // Utiliser l'adresse initiale si disponible
      setFormData(prev => ({
        ...prev,
        adresse: initialAdresse
      }));
    }
  }, [currentPosition, currentAddress, currentGeometry, initialLat, initialLng, initialAdresse]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Validation des contacts
    const demandeurs = contacts.filter(c => isContactDemandeur(c));
    if (demandeurs.length === 0) {
      newErrors.contacts = "Un demandeur doit être renseigné.";
    } else if (demandeurs.length > 1) {
      newErrors.contacts = "Un seul demandeur est autorisé.";
    }
    
    // Validation des travaux
    const validTravaux = travaux.filter(travail => 
      travail.typeTravail && travail.typeTravail.trim() !== ""
    );
    if (validTravaux.length === 0) {
      newErrors.travaux = "Au moins un travail doit être renseigné.";
    }
    
    // Validation de l'adresse
    if (!formData.adresse || formData.adresse.trim() === "") {
      newErrors.adresse = "L'adresse est requise.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    const validationResult = validateForm();
    if (!validationResult) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Préparer les travaux
      const travauxToSubmit = travaux.filter(travail =>
        travail.typeTravail && travail.typeTravail.trim() !== ""
      ).map((travail, index) => {
        let finalTypeTravail = travail.typeTravail;
        if (travail.typeTravail === "Autre" && travailAutreTypes[index]) {
          finalTypeTravail = travailAutreTypes[index];
        }
        
        return {
          typeTravail: finalTypeTravail,
          dateSouhaitee: travail.dateSouhaitee,
          dateProposee: travail.dateProposee,
          dateLimite: travail.dateLimite,
          express: travail.express,
          remarque: travail.remarque
        };
      });

      // Préparer les contacts
      const contactsToSubmit = contacts.filter(contact => 
        contact.nomComplet && contact.nomComplet.trim() !== "" &&
        contact.email && contact.email.trim() !== ""
      ).map(contact => ({
        contact: {
          id: contact.id || 0,
          nomComplet: contact.nomComplet,
          email: contact.email,
          telephone: contact.telephone,
          adresse: contact.adresse,
          codePostal: contact.codePostal,
          municipalite: contact.municipalite,
          type: contact.type
        },
        isDemandeur: isContactDemandeur(contact),
        aContacter: contact.aContacter,
        aFacturer: contact.aFacturer,
        autoriseLivrable: contact.autoriseLivrable,
        commentaire: contact.commentaire || ""
      }));

      // Préparation des données de soumission
      const submitData: SoumissionCreateDto = {
        etat: "EN_ATTENTE",
        remarque: formData.remarque,
        express: formData.express,
        adresse: formData.adresse,
        commentaire: formData.commentaire,
        geometrieGeoJson: formData.geometrieGeoJson,
        instructionsAcces: formData.instructionsAcces,
        lots: lotsCadastres.map(lc => lc.lot).filter(Boolean),
        cadastres: lotsCadastres.map(lc => lc.cadastre).filter(Boolean),
        fichiers: [], // Les fichiers seront uploadés séparément via createSoumissionWithFiles
        travaux: travauxToSubmit,
        contacts: contactsToSubmit
      };

      console.log("🔍 DEBUG - Données de soumission:", submitData);
      console.log("🗺️ DEBUG - Géométrie envoyée:", submitData.geometrieGeoJson);
      console.log("🗺️ DEBUG - Type de géométrie:", submitData.geometrieGeoJson?.type);
      console.log("🗺️ DEBUG - Coordonnées:", submitData.geometrieGeoJson?.coordinates);

      // Créer la soumission (toujours sans fichiers d'abord)
      let newSoumission: SoumissionDto = await createSoumissionWithCreateDto(submitData);
      console.log("✅ Soumission créée avec succès:", newSoumission.id);
      
      // Upload des fichiers séparément si présents
      if (uploadedFiles.length > 0 && newSoumission.id) {
        console.log("📤 Upload des fichiers séparément...");
        try {
          const uploadResult = await uploadFilesToSoumission(newSoumission.id, uploadedFiles);
          console.log("✅ Fichiers uploadés avec succès:", uploadResult);
        } catch (uploadError) {
          console.error("🚨 Erreur lors de l'upload des fichiers:", uploadError);
          // Ne pas faire échouer la création de soumission à cause des fichiers
          console.log("⚠️ Soumission créée mais upload de fichiers échoué");
        }
      }

      console.log("✅ Soumission créée avec ID:", newSoumission.id);

      // Vérifier que l'ID existe
      if (!newSoumission.id) {
        throw new Error("La soumission créée n'a pas d'ID valide");
      }

      // Récupérer la soumission complète depuis le backend
      try {
        const soumissionComplete = await getSoumissionById(newSoumission.id);
        console.log("🔍 DEBUG - Soumission complète récupérée:", soumissionComplete);
        
        // Appeler onAdd pour mettre à jour l'état parent
        onAdd(soumissionComplete);
        onClose();
      } catch (retrievalError) {
        console.error("🔍 DEBUG - Erreur lors de la récupération de la soumission:", retrievalError);
        
        // Si on ne peut pas récupérer la soumission complète, utiliser celle qu'on a
        console.log("🔍 DEBUG - Utilisation de la soumission temporaire");
        onAdd(newSoumission);
        onClose();
      }
    } catch (error: any) {
      console.error("🔍 DEBUG - Erreur lors de la création de la soumission:", error);
      
      let errorMessage = "Erreur lors de la création de la soumission.";
      if (error.response?.data) {
        if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        }
      }
      
      setErrors({ submit: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddressSelect = (address: string, lat: number, lng: number) => {
    console.log('handleAddressSelect appelé:', { address, lat, lng });
    
    // Vérifier que les coordonnées sont valides
    if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
      setFormData(prev => ({
        ...prev,
        adresse: address,
        geometrieGeoJson: {
          type: "Point",
          coordinates: [lng, lat]
        }
      }));
      console.log('🗺️ Géométrie Point créée:', { type: "Point", coordinates: [lng, lat] });
    } else {
      console.error('🗺️ Coordonnées invalides:', { lat, lng });
    }
  };

  // Fonctions pour les travaux
  const addTravail = () => {
    const newTravail: TravailDto = {
      id: 0, // L'ID sera généré par le backend
      typeTravail: "",
      dateSouhaitee: new Date().toISOString().split('T')[0],
      dateProposee: new Date().toISOString().split('T')[0],
      dateLimite: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      express: false,
      remarque: "",
      soumissionId: 0
    };
    setTravaux(prev => [...prev, newTravail]);
  };

  const updateTravail = (index: number, field: keyof TravailDto, value: string | number | boolean) => {
    setTravaux(prev => prev.map((travail, i) => 
      i === index ? { ...travail, [field]: value } : travail
    ));
  };

  const removeTravail = (index: number) => {
    setTravaux(prev => prev.filter((_, i) => i !== index));
  };

  // Fonctions pour les lots et cadastres
  const addLotCadastre = () => {
    setLotsCadastres(prev => [...prev, { lot: "", cadastre: "cadastre_quebec" }]);
  };

  const updateLotCadastre = (index: number, field: 'lot' | 'cadastre', value: string) => {
    setLotsCadastres(prev => prev.map((lc, i) => 
      i === index ? { ...lc, [field]: value } : lc
    ));
  };

  const removeLotCadastre = (index: number) => {
    setLotsCadastres(prev => prev.filter((_, i) => i !== index));
  };

  // Fonctions pour les contacts
  const addContact = (role: 'demandeur' | 'intervenant') => {
    const newContact: ContactWithRoles = {
      nomComplet: "",
      email: "",
      telephone: "",
      adresse: "",
      codePostal: "",
      municipalite: "",
      type: role === 'demandeur' ? "Propriétaire" : "Architecte",
      aFacturer: false,
      aContacter: false,
      autoriseLivrable: false,
      rolePrincipal: role
    };
    setContacts(prev => [...prev, newContact]);
  };

  const updateContact = (index: number, field: keyof ContactWithRoles, value: any) => {
    setContacts(prev => prev.map((contact, i) => 
      i === index ? { ...contact, [field]: value } : contact
    ));
  };

  const removeContact = (index: number) => {
    setContacts(prev => prev.filter((_, i) => i !== index));
  };

  // Fonctions pour les fichiers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Rendu des onglets
  const renderDemandeurTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-800 rounded-full flex items-center justify-center">
          <Users className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Demandeur</h3>
          <p className="text-sm text-gray-600">Sélectionnez le contact principal de cette soumission</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-blue-900">
              {hasDemandeur 
                ? "✅ Demandeur sélectionné" 
                : "🔍 Rechercher un demandeur"
              }
            </span>
          </div>
          {!hasDemandeur && (
            <button
              type="button"
              onClick={() => setShowAddContactModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4" />
              Nouveau contact
            </button>
          )}
        </div>

        {isLoadingContacts ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
            </div>
            <p className="text-blue-700 font-medium">Chargement des contacts...</p>
            <p className="text-sm text-blue-600">Veuillez patienter</p>
          </div>
        ) : existingContacts.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-blue-200 rounded-xl bg-white">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <p className="text-blue-900 font-semibold mb-2">Aucun contact disponible</p>
            <p className="text-sm text-blue-700">Commencez par créer votre premier contact</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Sélection d'un nouveau demandeur - seulement si aucun demandeur n'existe */}
            {!hasDemandeur && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <label className="text-sm font-semibold text-gray-700">Rechercher parmi vos contacts</label>
                </div>
                
                {/* Composant de recherche amélioré */}
                <div className="relative">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Tapez le nom, email ou téléphone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-4 py-3 pl-12 border-2 border-blue-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 text-base transition-all duration-200 bg-white"
                    />
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Liste des résultats de recherche améliorée */}
                  {searchTerm.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-blue-200 rounded-xl shadow-2xl max-h-80 overflow-y-auto z-20">
                      {filteredContacts.length > 0 ? (
                        filteredContacts.map((contact) => (
                          <div
                            key={contact.id}
                            className="px-4 py-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-all duration-200 group"
                            onClick={() => {
                              // Ajouter le contact sélectionné avec permissions à false par défaut
                              const newContact: ContactWithRoles = {
                                ...contact,
                                aFacturer: false,
                                aContacter: false,
                                autoriseLivrable: false,
                                rolePrincipal: 'demandeur'
                              };
                              setContacts(prev => [...prev, newContact]);
                              setSearchTerm("");
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                {contact.nomComplet.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1">
                                <div className="font-semibold text-gray-900 text-base group-hover:text-blue-700 transition-colors">
                                  {contact.nomComplet}
                                </div>
                                <div className="text-sm text-gray-600 group-hover:text-blue-600 transition-colors">
                                  {contact.email}
                                </div>
                                {contact.telephone && (
                                  <div className="text-xs text-gray-500 group-hover:text-blue-500 transition-colors">
                                    📞 {contact.telephone}
                                  </div>
                                )}
                              </div>
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="px-6 py-12 text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33" />
                            </svg>
                          </div>
                          <p className="text-gray-600 font-medium mb-1">Aucun contact trouvé</p>
                          <p className="text-sm text-gray-500">Essayez un autre terme de recherche</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                {/* Aide utilisateur améliorée */}
                <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Commencez à taper pour rechercher parmi vos contacts existants</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Affichage du demandeur sélectionné amélioré */}
      {contacts.filter(c => c.rolePrincipal === 'demandeur').length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <h4 className="text-lg font-semibold text-gray-900">Demandeur sélectionné</h4>
          </div>
          
          <div className="space-y-4">
            {contacts.filter(c => isContactDemandeur(c)).map((contact, index) => (
              <div key={index} className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                      {contact.nomComplet.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h5 className="text-xl font-bold text-gray-900 mb-1">{contact.nomComplet}</h5>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {contact.email}
                        </span>
                        {contact.telephone && (
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            {contact.telephone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => removeContact(contacts.findIndex(c => c === contact))}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200 group"
                    title="Retirer ce demandeur"
                  >
                    <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {/* Rôles du demandeur améliorés */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Rôles pour cette soumission
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                      <input
                        type="checkbox"
                        checked={contact.aFacturer}
                        onChange={(e) => updateContact(contacts.findIndex(c => c === contact), 'aFacturer', e.target.checked)}
                        className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded transition-all duration-200"
                      />
                      <label className="ml-3 block text-sm font-medium text-gray-900">💰 À facturer</label>
                    </div>
                    <div className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                      <input
                        type="checkbox"
                        checked={contact.aContacter}
                        onChange={(e) => updateContact(contacts.findIndex(c => c === contact), 'aContacter', e.target.checked)}
                        className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded transition-all duration-200"
                      />
                      <label className="ml-3 block text-sm font-medium text-gray-900">📞 À contacter</label>
                    </div>
                    <div className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                      <input
                        type="checkbox"
                        checked={contact.autoriseLivrable}
                        onChange={(e) => updateContact(contacts.findIndex(c => c === contact), 'autoriseLivrable', e.target.checked)}
                        className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded transition-all duration-200"
                      />
                      <label className="ml-3 block text-sm font-medium text-gray-900">📋 Autorisé à recevoir le livrable</label>
                    </div>
                  </div>
                </div>

                {/* Commentaire pour le demandeur amélioré */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                    Commentaire spécifique
                  </label>
                  <textarea
                    value={contact.commentaire || ""}
                    onChange={(e) => updateContact(contacts.findIndex(c => c === contact), 'commentaire', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500 resize-none transition-all duration-200"
                    rows={3}
                    placeholder="Ajoutez des notes ou instructions spécifiques pour ce demandeur..."
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Onglet Travaux
  const renderTravauxTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-green-800 rounded-full flex items-center justify-center">
          <RefreshCw className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Travaux</h3>
          <p className="text-sm text-gray-600">Définissez les travaux à effectuer</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Type de travail</label>
            <select 
              value={travaux[0]?.typeTravail || ""} 
              onChange={(e) => updateTravail(0, 'typeTravail', e.target.value)}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
            >
              <option value="">Sélectionnez un type</option>
              <option value="CERTIFICAT_LOCALISATION">Certificat de localisation</option>
              <option value="BORNAGE">Bornage</option>
              <option value="PIQUETAGE">Piquetage</option>
              <option value="ARPENTAGE">Arpentage</option>
              <option value="LEVE_TOPOGRAFIQUE">Levé topographique</option>
              <option value="IMPLANTATION">Implantation</option>
              <option value="CONTROLE_QUALITE">Contrôle qualité</option>
              <option value="Autre">Autre</option>
            </select>
            
            {/* Champ "Précisez le type" directement sous le type de travail */}
            {travaux[0]?.typeTravail === "Autre" && (
              <div className="mt-3">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Précisez le type</label>
                <input
                  type="text"
                  value={travailAutreTypes[0] || ""}
                  onChange={(e) => setTravailAutreTypes(prev => ({ ...prev, 0: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
                  placeholder="Ex: Relevé cadastral"
                />
              </div>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date souhaitée</label>
            <input 
              type="date" 
              value={travaux[0]?.dateSouhaitee || ""} 
              onChange={(e) => updateTravail(0, 'dateSouhaitee', e.target.value)}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date proposée</label>
            <input 
              type="date" 
              value={travaux[0]?.dateProposee || ""} 
              onChange={(e) => updateTravail(0, 'dateProposee', e.target.value)}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date limite</label>
            <input 
              type="date" 
              value={travaux[0]?.dateLimite || ""} 
              onChange={(e) => updateTravail(0, 'dateLimite', e.target.value)}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
            />
          </div>
        </div>
        
        <div className="mt-6">
          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              checked={travaux[0]?.express || false}
              onChange={(e) => updateTravail(0, 'express', e.target.checked)}
              className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            />
            <label className="ml-3 text-sm font-medium text-gray-900">Travail express</label>
          </div>
        </div>
        
        <div className="mt-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Remarque</label>
          <textarea
            value={travaux[0]?.remarque || ""}
            onChange={(e) => updateTravail(0, 'remarque', e.target.value)}
            className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500 resize-none"
            rows={3}
            placeholder="Ajoutez des détails sur le travail à effectuer..."
          />
        </div>
        
        {/* Description spécifique pour le piquetage */}
        {travaux[0]?.typeTravail === "PIQUETAGE" && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-blue-900 mb-2">Qu'est-ce que le piquetage ?</h4>
                <p className="text-sm text-blue-800 leading-relaxed">
                  Le piquetage consiste à implanter des repères visuels (piquets, bornes, marques) 
                  sur le terrain pour délimiter les limites de propriété, les axes de construction, 
                  ou les points de référence. C'est une étape essentielle avant tout projet de construction 
                  ou d'aménagement.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Onglet Localisation
  const renderLocalisationTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-purple-800 rounded-full flex items-center justify-center">
          <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Localisation</h3>
          <p className="text-sm text-gray-600">Définissez l'emplacement et les informations de localisation</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Adresse</label>
            <div className="relative">
              <AdresseAutocomplete
                onSelect={handleAddressSelect}
                defaultValue={formData.adresse}
              />
            </div>
          </div>
          
          {/* Carte de prévisualisation */}
          {formData.geometrieGeoJson && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Prévisualisation sur la carte</h4>
              <ReadOnlyMap 
                soumission={{
                  id: 0,
                  adresse: formData.adresse,
                  geometrieGeoJson: formData.geometrieGeoJson,
                  etat: formData.etat,
                  contacts: contacts.map(c => ({
                    contact: c,
                    isDemandeur: c.rolePrincipal === 'demandeur'
                  })),
                  travaux: travaux
                }}
                height="300px"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">Lots et Cadastres</h4>
              <button
                type="button"
                onClick={addLotCadastre}
                className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
              >
                <Plus className="h-4 w-4" />
                Ajouter
              </button>
            </div>

            <div className="space-y-4">
              {lotsCadastres.map((lc, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Lot</label>
                    <input
                      type="text"
                      value={lc.lot}
                      onChange={(e) => updateLotCadastre(index, 'lot', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500"
                      placeholder="Ex: LOT-001"
                    />
                  </div>

                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Cadastre</label>
                      <input
                        type="text"
                        value={lc.cadastre}
                        onChange={(e) => updateLotCadastre(index, 'cadastre', e.target.value)}
                        placeholder="Ex: CAD-001"
                        className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500"
                      />
                    </div>
                    {lotsCadastres.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLotCadastre(index)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer cette entrée"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Onglet Infos
  const renderInfosTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-full flex items-center justify-center">
          <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Informations</h3>
          <p className="text-sm text-gray-600">Contacts intervenants et instructions d'accès</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-6">
        <div className="space-y-6">
          {/* Section Contacts Intervenants */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-indigo-900">
                  {contacts.filter(c => !isContactDemandeur(c)).length > 0 
                    ? `✅ ${contacts.filter(c => !isContactDemandeur(c)).length} intervenant(s) ajouté(s)` 
                    : "🔍 Ajouter des intervenants"
                  }
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddContactModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                <Plus className="h-4 w-4" />
                Nouveau contact
              </button>
            </div>

            {isLoadingContacts ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-indigo-100 rounded-full flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
                </div>
                <p className="text-indigo-700 font-medium">Chargement des contacts...</p>
                <p className="text-sm text-indigo-600">Veuillez patienter</p>
              </div>
            ) : existingContacts.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-indigo-200 rounded-xl bg-white">
                <div className="w-16 h-16 mx-auto mb-4 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Users className="h-8 w-8 text-indigo-600" />
                </div>
                <p className="text-indigo-900 font-semibold mb-2">Aucun contact disponible</p>
                <p className="text-sm text-indigo-700">Commencez par créer votre premier contact</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Recherche d'intervenants */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <label className="text-sm font-semibold text-gray-700">Rechercher parmi vos contacts</label>
                  </div>
                  
                  {/* Composant de recherche pour intervenants */}
                  <div className="relative">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Tapez le nom, email ou téléphone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-3 pl-12 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 text-base transition-all duration-200 bg-white"
                      />
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                    </div>
                    
                    {/* Liste des résultats de recherche pour intervenants */}
                    {searchTerm.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-indigo-200 rounded-xl shadow-2xl max-h-80 overflow-y-auto z-20">
                        {filteredContacts.length > 0 ? (
                          filteredContacts.map((contact) => (
                            <div
                              key={contact.id}
                              className="px-4 py-4 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-all duration-200 group"
                              onClick={() => {
                                // Ajouter le contact sélectionné comme intervenant
                                const newContact: ContactWithRoles = {
                                  ...contact,
                                  aFacturer: false,
                                  aContacter: false,
                                  autoriseLivrable: false,
                                  rolePrincipal: 'intervenant'
                                };
                                setContacts(prev => [...prev, newContact]);
                                setSearchTerm("");
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                  {contact.nomComplet.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                  <div className="font-semibold text-gray-900 text-base group-hover:text-indigo-700 transition-colors">
                                    {contact.nomComplet}
                                  </div>
                                  <div className="text-sm text-gray-600 group-hover:text-indigo-600 transition-colors">
                                    {contact.email}
                                  </div>
                                  {contact.telephone && (
                                    <div className="text-xs text-gray-500 group-hover:text-indigo-500 transition-colors">
                                      📞 {contact.telephone}
                                    </div>
                                  )}
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                  <div className="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center">
                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="px-6 py-12 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                              <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33" />
                              </svg>
                            </div>
                            <p className="text-gray-600 font-medium mb-1">Aucun contact trouvé</p>
                            <p className="text-sm text-gray-500">Essayez un autre terme de recherche</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Aide utilisateur améliorée */}
                  <div className="flex items-center gap-2 text-xs text-indigo-600 bg-indigo-50 px-3 py-2 rounded-lg">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Commencez à taper pour rechercher parmi vos contacts existants</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Affichage des intervenants sélectionnés */}
          {contacts.filter(c => !isContactDemandeur(c)).length > 0 && (
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <h4 className="text-lg font-semibold text-gray-900">Intervenants sélectionnés</h4>
              </div>
              
              <div className="space-y-4">
                {contacts.filter(c => !isContactDemandeur(c)).map((contact, index) => (
                  <div key={index} className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-6 shadow-sm">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                          {contact.nomComplet.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h5 className="text-xl font-bold text-gray-900 mb-1">{contact.nomComplet}</h5>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              {contact.email}
                            </span>
                            {contact.telephone && (
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                                {contact.telephone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => removeContact(contacts.findIndex(c => c === contact))}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200 group"
                        title="Retirer cet intervenant"
                      >
                        <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>

                    {/* Rôles de l'intervenant */}
                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Rôles pour cette soumission
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors">
                          <input
                            type="checkbox"
                            checked={contact.aFacturer}
                            onChange={(e) => updateContact(contacts.findIndex(c => c === contact), 'aFacturer', e.target.checked)}
                            className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-all duration-200"
                          />
                          <label className="ml-3 block text-sm font-medium text-gray-900">💰 À facturer</label>
                        </div>
                        <div className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors">
                          <input
                            type="checkbox"
                            checked={contact.aContacter}
                            onChange={(e) => updateContact(contacts.findIndex(c => c === contact), 'aContacter', e.target.checked)}
                            className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-all duration-200"
                          />
                          <label className="ml-3 block text-sm font-medium text-gray-900">📞 À contacter</label>
                        </div>
                        <div className="flex items-center p-3 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors">
                          <input
                            type="checkbox"
                            checked={contact.autoriseLivrable}
                            onChange={(e) => updateContact(contacts.findIndex(c => c === contact), 'autoriseLivrable', e.target.checked)}
                            className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-all duration-200"
                          />
                          <label className="ml-3 block text-sm font-medium text-gray-900">📋 Autorisé à recevoir le livrable</label>
                        </div>
                      </div>
                    </div>

                    {/* Commentaire pour l'intervenant */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                        <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                        </svg>
                        Commentaire spécifique
                      </label>
                      <textarea
                        value={contact.commentaire || ""}
                        onChange={(e) => updateContact(contacts.findIndex(c => c === contact), 'commentaire', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 resize-none transition-all duration-200"
                        rows={3}
                        placeholder="Ajoutez des notes ou instructions spécifiques pour cet intervenant..."
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section Instructions d'accès */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Instructions d'accès</h4>
            <div className="bg-white border-2 border-indigo-200 rounded-xl p-4">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Instructions pour accéder au site</label>
              <textarea
                value={formData.instructionsAcces}
                onChange={(e) => setFormData(prev => ({ ...prev, instructionsAcces: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 resize-none transition-all duration-200"
                rows={4}
                placeholder="Instructions détaillées pour accéder au site (horaires, restrictions, points d'entrée, etc.)..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Onglet Détails
  const renderDetailsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-orange-600 to-orange-800 rounded-full flex items-center justify-center">
          <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Détails</h3>
          <p className="text-sm text-gray-600">Informations complémentaires et fichiers</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Commentaire général</label>
            <textarea
              value={formData.commentaire}
              onChange={(e) => setFormData(prev => ({ ...prev, commentaire: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 resize-none"
              rows={4}
              placeholder="Description générale du projet..."
            />
          </div>
          

          
                     <div>
             <label className="block text-sm font-semibold text-gray-700 mb-2">Fichiers</label>
             
             {/* Zone de drag & drop */}
             <div 
               className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 ${
                 isDragOver 
                   ? 'border-orange-400 bg-orange-50' 
                   : 'border-orange-200 hover:border-orange-300'
               }`}
               onDragOver={handleDragOver}
               onDragLeave={handleDragLeave}
               onDrop={handleDrop}
             >
               <input
                 ref={fileInputRef}
                 type="file"
                 multiple
                 onChange={handleFileSelect}
                 className="hidden"
               />
               <button
                 type="button"
                 onClick={triggerFileInput}
                 className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
               >
                 <Upload className="h-4 w-4" />
                 Sélectionner des fichiers
               </button>
               <p className="text-sm text-gray-600 mt-2">Glissez-déposez ou cliquez pour sélectionner</p>
             </div>

             {/* Liste des fichiers uploadés */}
             {uploadedFiles.length > 0 && (
               <div className="mt-4 space-y-2">
                 <h4 className="text-sm font-semibold text-gray-700">Fichiers sélectionnés ({uploadedFiles.length})</h4>
                 <div className="space-y-2">
                   {uploadedFiles.map((file, index) => (
                     <div key={index} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                           <Upload className="h-4 w-4 text-orange-600" />
                         </div>
                         <div>
                           <p className="text-sm font-medium text-gray-900">{file.name}</p>
                           <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                         </div>
                       </div>
                       <button
                         type="button"
                         onClick={() => removeFile(index)}
                         className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                         title="Supprimer ce fichier"
                       >
                         <X className="h-4 w-4" />
                       </button>
                     </div>
                   ))}
                 </div>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );

  // Onglets
  const tabs = [
    { id: "demandeur", label: "Demandeur", icon: <Users className="h-5 w-5" /> },
    { id: "travaux", label: "Travaux", icon: <RefreshCw className="h-5 w-5" /> },
    { id: "localisation", label: "Localisation", icon: <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
    { id: "infos", label: "Infos", icon: <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
    { id: "details", label: "Détails", icon: <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> }
  ];

  return (
    <ModalWrapper 
      isOpen={isOpen} 
      onClose={onClose} 
      title="" 
      width="max-w-7xl"
    >
      <div className="w-full mx-auto">
        {/* En-tête du modal */}
        <div className="flex items-center gap-4 mb-8 pb-6 border-b-2 border-gray-200">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Nouvelle soumission</h2>
            <p className="text-base text-gray-600 mt-1">Créez une nouvelle soumission de projet</p>
          </div>
        </div>

        {/* Onglets */}
        <div className="flex space-x-1 mb-8 bg-gradient-to-r from-gray-50 to-gray-100 p-2 rounded-2xl border-2 border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-6 py-4 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-105 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </div>
            </button>
          ))}
        </div>

        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          <div>
            {activeTab === "demandeur" && renderDemandeurTab()}
            {activeTab === "travaux" && renderTravauxTab()}
            {activeTab === "localisation" && renderLocalisationTab()}
            {activeTab === "infos" && renderInfosTab()}
            {activeTab === "details" && renderDetailsTab()}
          </div>

          {errors.submit && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}
          
          {/* Boutons d'action */}
          <div className="flex justify-end space-x-4 pt-8 border-t-2 border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-4 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-xl hover:from-emerald-700 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold flex items-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Création en cours...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Créer la soumission
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      {showAddContactModal && (
        <AddContactModal
          isOpen={showAddContactModal}
          onClose={() => setShowAddContactModal(false)}
          onSave={handleAddNewContact}
        />
      )}
    </ModalWrapper>
  );
};

export default AddSoumissionModal;
