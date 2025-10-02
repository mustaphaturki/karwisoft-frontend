import api from "../services/axios";
import { SoumissionDto, SoumissionCreateDto } from "../types/Soumission";
import { isDemandeur } from "../types/SoumissionContact";
import { uploadFilesToSoumission } from './fileService';

// ✅ CORRECTION: Ajout du préfixe /api pour correspondre au backend
const API_URL = '/soumissions';

// Fonction pour transformer la géométrie PostGIS en GeoJSON
const transformGeometryFromBackend = (soumission: any): any => {
  if (soumission.geometry && !soumission.geometrie) {
    // Le backend retourne une géométrie PostGIS, la convertir en GeoJSON
    const geometryString = soumission.geometry;
    
    console.log('🔍 DEBUG - Transformation de géométrie PostGIS:', geometryString);
    
    // Extraire les coordonnées de la chaîne PostGIS "SRID=4326;POINT(-73.586526 45.510723)"
    const pointMatch = geometryString.match(/POINT\(([^)]+)\)/);
    if (pointMatch) {
      const coords = pointMatch[1].split(' ').map(Number);
      console.log('🔍 DEBUG - Coordonnées extraites:', coords);
      soumission.geometrie = {
        type: 'Point',
        coordinates: coords
      };
      console.log('🔍 DEBUG - GeoJSON créé:', soumission.geometrie);
    } else {
      console.warn('🔍 DEBUG - Format de géométrie non reconnu:', geometryString);
    }
  }
  
  // Si la géométrie est déjà au bon format, la laisser telle quelle
  if (soumission.geometrie && !soumission.geometrie.type) {
    console.warn('🔍 DEBUG - Géométrie GeoJSON invalide:', soumission.geometrie);
  }
  
  return soumission;
};

export const getSoumissions = async (): Promise<SoumissionDto[]> => {
  const response = await api.get<SoumissionDto[]>(API_URL);
  // Transformer les géométries de chaque soumission
  return response.data.map(transformGeometryFromBackend);
};

export const getSoumissionById = async (id: number): Promise<SoumissionDto> => {
  const response = await api.get<SoumissionDto>(`${API_URL}/${id}`);
  return transformGeometryFromBackend(response.data);
};

// Fonction pour transformer le format frontend vers le format backend
const transformToBackendFormat = (soumission: SoumissionDto) => {
  console.log('=== DEBUG: Transformation des données ===');
  console.log('geometrieGeoJson:', soumission.geometrieGeoJson);
  console.log('contacts:', soumission.contacts);
  console.log('travaux:', soumission.travaux);
  
  // ✅ Validation des champs requis
  if (!soumission.etat || soumission.etat.trim() === '') {
    throw new Error('etat est requis');
  }
  
  if (!soumission.adresse || soumission.adresse.trim() === '') {
    throw new Error('adresse est requise');
  }
  
  // ✅ Vérifier qu'il y a au moins un contact (au lieu de demandeurId/demandeurNomComplet)
  if (!soumission.contacts || soumission.contacts.length === 0) {
    throw new Error('Au moins un contact est requis');
  }
  
  // ✅ Validation des travaux
  if (!soumission.travaux || soumission.travaux.length === 0) {
    throw new Error('Au moins un travail est requis');
  }
  
  // ✅ Validation de la géométrie
  if (!soumission.geometrieGeoJson) {
    throw new Error('geometrieGeoJson est requise');
  }
  
  // ✅ Transformer les contacts au format attendu par le backend
  const contactsForBackend = soumission.contacts.map((contact: any) => ({
    contact: {
      id: contact.contact?.id,
      nomComplet: contact.contact?.nomComplet || '',
      email: contact.contact?.email || '',
      telephone: contact.contact?.telephone || '',
      adresse: contact.contact?.adresse || '',
      codePostal: contact.contact?.codePostal || '',
      municipalite: contact.contact?.municipalite || '',
      type: contact.contact?.type || ''
    },
    isDemandeur: isDemandeur(contact), // Utiliser la fonction utilitaire isDemandeur
    aContacter: contact.aContacter,
    aFacturer: contact.aFacturer,
    autoriseLivrable: contact.autoriseLivrable,
    commentaire: contact.commentaire || ''
  }));
  
  // ✅ Retourner les données dans le format attendu par le backend
  return {
    etat: soumission.etat,
    remarque: soumission.remarque,
    express: soumission.express,
    adresse: soumission.adresse,
    commentaire: soumission.commentaire,
    geometrieGeoJson: soumission.geometrieGeoJson,
    lots: soumission.lots || [],
    cadastres: soumission.cadastres || [],
    fichiers: soumission.fichiers || [],
    instructionsAcces: soumission.instructionsAcces,
    travaux: soumission.travaux,
    contacts: contactsForBackend
  };
};

export const createSoumission = async (soumission: SoumissionDto): Promise<SoumissionDto> => {
  const backendData = transformToBackendFormat(soumission);
  console.log('=== DEBUG: Données envoyées au backend ===');
  console.log('geometrieGeoJson:', backendData.geometrieGeoJson);
  console.log('Données complètes:', JSON.stringify(backendData, null, 2));
  const response = await api.post<SoumissionDto>(API_URL, backendData);
  let createdSoumission = response.data;
  
  console.log('=== DEBUG: Réponse du backend ===');
  console.log('Status:', response.status);
  console.log('Headers:', response.headers);
  console.log('Soumission créée:', createdSoumission);
  console.log('Type de response.data:', typeof createdSoumission);
  console.log('Est-ce un array?', Array.isArray(createdSoumission));
  
  // ✅ AMÉLIORATION: Debug détaillé de la réponse du backend
  console.log('=== DEBUG DÉTAILLÉ DE LA RÉPONSE ===');
  console.log('Travaux dans la réponse:', createdSoumission?.travaux);
  console.log('Nombre de travaux dans la réponse:', createdSoumission?.travaux?.length || 0);
  console.log('Contacts dans la réponse:', createdSoumission?.contacts);
  if (createdSoumission?.contacts) {
    console.log('Contacts aFacturer:', createdSoumission.contacts.filter(c => c.aFacturer).length);
    console.log('Contacts aContacter:', createdSoumission.contacts.filter(c => c.aContacter).length);
    console.log('Contacts autoriseLivrable:', createdSoumission.contacts.filter(c => c.autoriseLivrable).length);
  }
  
  // ✅ CORRECTION: Gestion du cas où le backend retourne un wrapper avec 'soumission'
  if (createdSoumission && typeof createdSoumission === 'object' && 'soumission' in createdSoumission) {
    console.log('⚠️ Le backend a retourné un wrapper avec propriété "soumission"');
    console.log('Wrapper complet:', createdSoumission);
    console.log('Données de soumission:', (createdSoumission as any).soumission);
    
    if ((createdSoumission as any).soumission) {
      createdSoumission = (createdSoumission as any).soumission;
      console.log('✅ Utilisation des données de la propriété "soumission"');
    } else {
      console.error('❌ Propriété "soumission" vide dans le wrapper');
      throw new Error('Le backend a retourné un wrapper avec une propriété soumission vide');
    }
  }
  
  // ✅ CORRECTION: Gestion du cas où le backend retourne un array
  if (Array.isArray(createdSoumission)) {
    console.log('⚠️ Le backend a retourné un array au lieu d\'un objet unique');
    console.log('Nombre d\'éléments dans l\'array:', createdSoumission.length);
    console.log('Premier élément:', createdSoumission[0]);
    
    if (createdSoumission.length > 0) {
      createdSoumission = createdSoumission[0];
      console.log('✅ Utilisation du premier élément de l\'array');
    } else {
      console.error('❌ Array vide retourné par le backend');
      throw new Error('Le backend a retourné un array vide');
    }
  }
  
  console.log('ID dans la réponse:', createdSoumission?.id);
  console.log('geometrieGeoJson dans la réponse:', (createdSoumission as any).geometrieGeoJson);
  
  // ✅ Vérification détaillée de l'ID
  if (!createdSoumission) {
    console.error('❌ Réponse vide du backend');
    throw new Error('Réponse vide du backend');
  }
  
  if (createdSoumission.id === undefined) {
    console.error('❌ ID manquant dans la réponse du backend');
    console.log('Clés disponibles dans response.data:', Object.keys(createdSoumission));
    
    // ✅ WORKAROUND: Essayer de récupérer l'ID depuis différentes propriétés
    const possibleIdKeys = ['id', 'soumissionId', 'soumission_id', 'ID', 'Id'] as const;
    for (const key of possibleIdKeys) {
      const value = (createdSoumission as any)[key];
      if (value && value > 0) {
        console.log(`✅ ID trouvé dans la propriété '${key}':`, value);
        createdSoumission.id = value;
        break;
      }
    }
    
    // Si toujours pas d'ID, lancer l'erreur
    if (!createdSoumission.id || createdSoumission.id <= 0) {
      throw new Error('La soumission n\'a pas d\'ID valide');
    }
  } else if (createdSoumission.id === null) {
    console.error('❌ ID est null dans la réponse du backend');
    throw new Error('ID null dans la réponse du backend');
  } else if (createdSoumission.id <= 0) {
    console.error('❌ ID invalide dans la réponse du backend:', createdSoumission.id);
    throw new Error('ID invalide dans la réponse du backend');
  } else {
    console.log('✅ ID valide reçu:', createdSoumission.id);
  }
  
  // Transformer la géométrie si nécessaire
  createdSoumission = transformGeometryFromBackend(createdSoumission);
  
  return createdSoumission;
};

// Nouvelle fonction pour créer une soumission avec SoumissionCreateDto
export const createSoumissionWithCreateDto = async (soumission: SoumissionCreateDto): Promise<SoumissionDto> => {
  console.log('=== DEBUG: Création avec SoumissionCreateDto ===');
  console.log('🔍 URL de l\'API:', API_URL);
  console.log('🔍 Base URL axios:', (import.meta as any).env?.VITE_API_URL || 'http://localhost:8081/api');
  console.log('🔍 URL complète:', `${(import.meta as any).env?.VITE_API_URL || 'http://localhost:8081/api'}${API_URL}`);
  console.log('🔍 Données complètes:', JSON.stringify(soumission, null, 2));
  console.log('🔍 Type de soumission:', typeof soumission);
  console.log('🔍 Clés de soumission:', Object.keys(soumission));
  
  // Log détaillé de chaque section
  if (soumission.travaux) {
    console.log('🔍 TRAVAUX:', soumission.travaux.length, 'travaux');
    soumission.travaux.forEach((travail, index) => {
      console.log(`🔍 Travail ${index}:`, JSON.stringify(travail, null, 2));
    });
  }
  
  if (soumission.contacts) {
    console.log('🔍 CONTACTS:', soumission.contacts.length, 'contacts');
    soumission.contacts.forEach((contact, index) => {
      console.log(`🔍 Contact ${index}:`, JSON.stringify(contact, null, 2));
    });
  }
  
  if (soumission.geometrieGeoJson) {
    console.log('🔍 GEOMETRIE_GEOJSON:', JSON.stringify(soumission.geometrieGeoJson, null, 2));
  }
  
  console.log('🔍 Début de l\'appel API...');
  const response = await api.post<SoumissionDto>(API_URL, soumission);
  let createdSoumission = response.data;
  
  console.log('=== DEBUG: Réponse du backend ===');
  console.log('🔍 Status:', response.status);
  console.log('🔍 Headers de réponse:', response.headers);
  console.log('🔍 Soumission créée:', createdSoumission);
  console.log('🔍 Type de réponse:', typeof createdSoumission);
  console.log('🔍 Est-ce un array?', Array.isArray(createdSoumission));
  
  // ✅ CORRECTION: Gestion du cas où le backend retourne un wrapper avec 'soumission'
  if (createdSoumission && typeof createdSoumission === 'object' && 'soumission' in createdSoumission) {
    console.log('⚠️ Le backend a retourné un wrapper avec propriété "soumission"');
    console.log('Wrapper complet:', createdSoumission);
    console.log('Données de soumission:', (createdSoumission as any).soumission);
    
    if ((createdSoumission as any).soumission) {
      createdSoumission = (createdSoumission as any).soumission;
      console.log('✅ Utilisation des données de la propriété "soumission"');
    } else {
      console.error('❌ Propriété "soumission" vide dans le wrapper');
      throw new Error('Le backend a retourné un wrapper avec une propriété soumission vide');
    }
  }
  
  // ✅ CORRECTION: Gestion du cas où le backend retourne un array
  if (Array.isArray(createdSoumission)) {
    console.log('⚠️ Le backend a retourné un array au lieu d\'un objet unique');
    if (createdSoumission.length > 0) {
      createdSoumission = createdSoumission[0];
      console.log('✅ Utilisation du premier élément de l\'array');
    } else {
      console.error('❌ Array vide retourné par le backend');
      throw new Error('Le backend a retourné un array vide');
    }
  }
  
  // ✅ Vérification de l'ID
  if (!createdSoumission) {
    console.error('❌ Réponse vide du backend');
    throw new Error('Réponse vide du backend');
  }
  
  if (!createdSoumission.id || createdSoumission.id <= 0) {
    console.error('❌ ID invalide dans la réponse du backend:', createdSoumission.id);
    throw new Error('ID invalide dans la réponse du backend');
  }
  
  console.log('✅ ID valide reçu:', createdSoumission.id);
  
  // Transformer la géométrie si nécessaire
  createdSoumission = transformGeometryFromBackend(createdSoumission);
  
  return createdSoumission;
};

export const createSoumissionWithFiles = async (soumission: SoumissionDto, files: File[]): Promise<SoumissionDto> => {
  const backendData = transformToBackendFormat(soumission);
  console.log('=== DEBUG: Données envoyées au backend (avec fichiers) ===');
  console.log('geometrieGeoJson:', backendData.geometrieGeoJson);
  console.log('Nombre de fichiers:', files.length);
  console.log('Données complètes:', JSON.stringify(backendData, null, 2));
  
  try {
    console.log('🔍 DEBUG - Appel à api.post pour créer la soumission...');
    // Créer d'abord la soumission sans fichiers
    const response = await api.post<SoumissionDto>(API_URL, backendData);
    let createdSoumission = response.data;
    
    console.log('=== DEBUG: Réponse du backend ===');
    console.log('Status:', response.status);
    console.log('Headers:', response.headers);
    console.log('Soumission créée:', createdSoumission);
    console.log('Type de createdSoumission:', typeof createdSoumission);
    console.log('Est-ce un array?', Array.isArray(createdSoumission));
    
    // ✅ AMÉLIORATION: Debug détaillé de la réponse du backend
    console.log('=== DEBUG DÉTAILLÉ DE LA RÉPONSE (avec fichiers) ===');
    console.log('Travaux dans la réponse:', createdSoumission?.travaux);
    console.log('Nombre de travaux dans la réponse:', createdSoumission?.travaux?.length || 0);
    console.log('Contacts dans la réponse:', createdSoumission?.contacts);
    if (createdSoumission?.contacts) {
      console.log('Contacts aFacturer:', createdSoumission.contacts.filter(c => c.aFacturer).length);
      console.log('Contacts aContacter:', createdSoumission.contacts.filter(c => c.aContacter).length);
      console.log('Contacts autoriseLivrable:', createdSoumission.contacts.filter(c => c.autoriseLivrable).length);
    }
    
    // ✅ CORRECTION: Gestion du cas où le backend retourne un wrapper avec 'soumission'
    if (createdSoumission && typeof createdSoumission === 'object' && 'soumission' in createdSoumission) {
      console.log('⚠️ Le backend a retourné un wrapper avec propriété "soumission"');
      console.log('Wrapper complet:', createdSoumission);
      console.log('Données de soumission:', (createdSoumission as any).soumission);
      
      if ((createdSoumission as any).soumission) {
        createdSoumission = (createdSoumission as any).soumission;
        console.log('✅ Utilisation des données de la propriété "soumission"');
      } else {
        console.error('❌ Propriété "soumission" vide dans le wrapper');
        throw new Error('Le backend a retourné un wrapper avec une propriété soumission vide');
      }
    }
    
    // ✅ CORRECTION: Gestion du cas où le backend retourne un array
    if (Array.isArray(createdSoumission)) {
      console.log('⚠️ Le backend a retourné un array au lieu d\'un objet unique');
      console.log('Nombre d\'éléments dans l\'array:', createdSoumission.length);
      console.log('Premier élément:', createdSoumission[0]);
      
      if (createdSoumission.length > 0) {
        createdSoumission = createdSoumission[0];
        console.log('✅ Utilisation du premier élément de l\'array');
      } else {
        console.error('❌ Array vide retourné par le backend');
        throw new Error('Le backend a retourné un array vide');
      }
    }
    
    console.log('ID dans la réponse:', createdSoumission?.id);
    console.log('geometrieGeoJson dans la réponse:', (createdSoumission as any).geometrieGeoJson);
    
    // ✅ Vérification détaillée de l'ID
    if (!createdSoumission) {
      console.error('❌ Réponse vide du backend');
      throw new Error('Réponse vide du backend');
    }
    
    // ✅ WORKAROUND: Essayer de récupérer l'ID depuis différentes propriétés
    if (!createdSoumission.id || createdSoumission.id <= 0) {
      console.log('🔍 DEBUG - ID non trouvé dans la propriété "id", recherche dans d\'autres propriétés...');
      console.log('Clés disponibles dans createdSoumission:', Object.keys(createdSoumission));
      
      const possibleIdKeys = ['id', 'soumissionId', 'soumission_id', 'ID', 'Id'] as const;
      for (const key of possibleIdKeys) {
        const value = (createdSoumission as any)[key];
        if (value && value > 0) {
          console.log(`✅ ID trouvé dans la propriété '${key}':`, value);
          createdSoumission.id = value;
          break;
        }
      }
      
      // Si toujours pas d'ID, lancer l'erreur
      if (!createdSoumission.id || createdSoumission.id <= 0) {
        console.error('❌ Aucun ID valide trouvé dans la réponse du backend');
        throw new Error('La soumission n\'a pas d\'ID valide');
      }
    } else if (createdSoumission.id === null) {
      console.error('❌ ID est null dans la réponse du backend');
      throw new Error('ID null dans la réponse du backend');
    } else if (createdSoumission.id <= 0) {
      console.error('❌ ID invalide dans la réponse du backend:', createdSoumission.id);
      throw new Error('ID invalide dans la réponse du backend');
    } else {
      console.log('✅ ID valide reçu:', createdSoumission.id);
    }
    
    // Transformer la géométrie si nécessaire
    createdSoumission = transformGeometryFromBackend(createdSoumission);
    
    // Upload des fichiers si présents
    if (files.length > 0 && createdSoumission.id) {
      console.log('🔍 DEBUG - Début de l\'upload des fichiers...');
      try {
        const uploadResult = await uploadFilesToSoumission(createdSoumission.id, files);
        console.log('✅ Fichiers uploadés:', uploadResult);
      } catch (uploadError) {
        console.error('🔍 DEBUG - Erreur lors de l\'upload des fichiers:', uploadError);
        // Ne pas faire échouer toute la soumission si l'upload échoue
        console.log('⚠️ Upload échoué mais soumission créée avec succès');
      }
    }
    
    return createdSoumission;
  } catch (error) {
    console.error('🔍 DEBUG - Erreur lors de la création de la soumission avec fichiers:', error);
    throw error;
  }
};

export const updateSoumission = async (id: number, soumission: SoumissionDto): Promise<SoumissionDto> => {
  const backendData = transformToBackendFormat(soumission);
  const response = await api.put<SoumissionDto>(`${API_URL}/${id}`, backendData);
  return transformGeometryFromBackend(response.data);
};

// Nouvelle fonction pour mettre à jour avec SoumissionCreateDto (sans id)
export const updateSoumissionWithCreateDto = async (id: number, soumission: SoumissionCreateDto): Promise<SoumissionDto> => {
  console.log('=== DEBUG: Mise à jour avec SoumissionCreateDto ===');
  console.log('ID de la soumission:', id);
  console.log('Données de mise à jour:', JSON.stringify(soumission, null, 2));
  
  // Debug: Vérifier qu'il n'y a pas de champ 'id' dans les données
  if ('id' in soumission) {
    console.error('❌ ERREUR: Le champ "id" est présent dans soumission!');
    console.error('❌ soumission.id:', (soumission as any).id);
  } else {
    console.log('✅ SUCCÈS: Aucun champ "id" trouvé dans soumission');
  }
  
  // Debug: Vérifier la structure des travaux
  if (soumission.travaux) {
    soumission.travaux.forEach((travail, index) => {
      if ('id' in travail) {
        console.error(`❌ ERREUR: Travail ${index} contient un champ "id":`, travail);
      }
    });
  }
  
  // Debug: Vérifier la structure des contacts
  if (soumission.contacts) {
    soumission.contacts.forEach((contact: any, index: number) => {
      if ('id' in contact) {
        console.error(`❌ ERREUR: Contact ${index} contient un champ "id":`, contact);
      }
    });
  }
  
  const response = await api.put<SoumissionDto>(`${API_URL}/${id}`, soumission);
  return transformGeometryFromBackend(response.data);
};

export const deleteSoumission = async (id: number): Promise<void> => {
  await api.delete(`${API_URL}/${id}`);
};

/**
 * Supprime un contact d'une soumission
 * Endpoint: DELETE /api/soumissions/{soumissionId}/contacts/{contactId}
 */
export const deleteContactFromSoumission = async (soumissionId: number, contactId: number): Promise<void> => {
  try {
    console.log('🔍 DEBUG - Suppression d\'un contact de la soumission:', { soumissionId, contactId });
    await api.delete(`${API_URL}/${soumissionId}/contacts/${contactId}`);
    console.log('🔍 DEBUG - Contact supprimé avec succès de la soumission');
  } catch (error) {
    console.error('🔍 DEBUG - Erreur lors de la suppression du contact:', error);
    throw error;
  }
};

// Nouvelles méthodes de recherche correspondant au contrôleur
export const getSoumissionsByEtat = async (etat: string): Promise<SoumissionDto[]> => {
  const response = await api.get<SoumissionDto[]>(`${API_URL}/etat/${etat}`);
  return response.data.map(transformGeometryFromBackend);
};

export const getSoumissionsByDemandeur = async (demandeurId: number): Promise<SoumissionDto[]> => {
  const response = await api.get<SoumissionDto[]>(`${API_URL}/demandeur/${demandeurId}`);
  return response.data.map(transformGeometryFromBackend);
};

export const getExpressSoumissions = async (): Promise<SoumissionDto[]> => {
  const response = await api.get<SoumissionDto[]>(`${API_URL}/express`);
  return response.data.map(transformGeometryFromBackend);
};

export const getSoumissionsByTypeTravail = async (typeTravail: string): Promise<SoumissionDto[]> => {
  const response = await api.get<SoumissionDto[]>(`${API_URL}/type/${typeTravail}`);
  return response.data.map(transformGeometryFromBackend);
};

export const getSoumissionsByAdresse = async (adresse: string): Promise<SoumissionDto[]> => {
  const response = await api.get<SoumissionDto[]>(`${API_URL}/adresse?adresse=${encodeURIComponent(adresse)}`);
  return response.data.map(transformGeometryFromBackend);
};

export const getSoumissionsByDateLimite = async (date: string): Promise<SoumissionDto[]> => {
  const response = await api.get<SoumissionDto[]>(`${API_URL}/date-limite?date=${encodeURIComponent(date)}`);
  return response.data.map(transformGeometryFromBackend);
};

export const getSoumissionsByDateSouhaitee = async (startDate: string, endDate: string): Promise<SoumissionDto[]> => {
  const response = await api.get<SoumissionDto[]>(`${API_URL}/date-souhaitee?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`);
  return response.data.map(transformGeometryFromBackend);
};

export const getSoumissionWithDemandeur = async (id: number): Promise<SoumissionDto> => {
  const response = await api.get<SoumissionDto>(`${API_URL}/${id}/with-demandeur`);
  return transformGeometryFromBackend(response.data);
};

// Méthodes de test et debug
export const testSoumissions = async (): Promise<string> => {
  const response = await api.get<string>(`${API_URL}/test`);
  return response.data;
};

export const testGeometry = async (testData: any): Promise<any> => {
  const response = await api.post<any>(`${API_URL}/test-geometry`, testData);
  return response.data;
};

export const testGeometrySimple = async (testData: any): Promise<any> => {
  const response = await api.post<any>(`${API_URL}/test-geometry-simple`, testData);
  return response.data;
};

export const debugDatabase = async (): Promise<any> => {
  const response = await api.get<any>(`${API_URL}/debug/database`);
  return response.data;
};

// Fonction de test simple pour comparer les données
export const testSimpleSoumission = async (): Promise<any> => {
  console.log('🧪 TEST SIMPLE: Création d\'une soumission basique');
   
  const simpleSoumission: SoumissionCreateDto = {
    etat: "EN_ATTENTE",
    remarque: "Test simple",
    express: false,
    adresse: "123 Test Street, Test City",
    commentaire: "Test simple",
    geometrieGeoJson: {
      type: "Point",
      coordinates: [-73.5673, 45.5017]
    },
    lots: [],
    cadastres: [],
    fichiers: [],
    instructionsAcces: "Test simple",
    
    // Travail minimal
    travaux: [
      {
        typeTravail: "Certificat de localisation",
        express: false,
        remarque: "Test simple",
        dateSouhaitee: new Date().toISOString(),
        dateProposee: new Date().toISOString(),
        dateLimite: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    
    // Contact minimal
    contacts: [
      {
        contact: {
          id: 1,
          nomComplet: "Test Simple",
          email: "test@simple.com",
          telephone: "514-555-0000",
          adresse: "123 Test Street",
          codePostal: "H1A 1A1",
          municipalite: "Test City",
          type: "PROPRIETAIRE"
        },
        isDemandeur: true,
        aContacter: false,
        aFacturer: false,
        autoriseLivrable: false,
        commentaire: "Test simple"
      }
    ]
  };

  try {
    console.log('🧪 TEST SIMPLE: Appel de la fonction de création...');
    const result = await createSoumissionWithCreateDto(simpleSoumission);
    console.log('✅ TEST SIMPLE: Résultat de la création:', result);
    return result;
  } catch (error: any) {
    console.error('❌ TEST SIMPLE: Erreur lors de la création:', error);
    console.error('🔍 Type d\'erreur:', error.constructor.name);
    console.error('🔍 Message d\'erreur:', error.message);
    
    if (error.response) {
      console.error('🔍 Réponse d\'erreur:', error.response);
      console.error('🔍 Status d\'erreur:', error.response.status);
      console.error('🔍 Données d\'erreur:', error.response.data);
    }
    
    throw error;
  }
};

export const testSoumissionWithRelations = async (): Promise<any> => {
  console.log('🧪 TEST: Création d\'une soumission avec travaux et contacts');
   
  const testSoumission: SoumissionCreateDto = {
    etat: "EN_ATTENTE",
    remarque: "Test de création avec relations",
    express: false,
    adresse: "123 Test Street, Test City",
    commentaire: "Commentaire de test",
    geometrieGeoJson: {
      type: "Point",
      coordinates: [-73.5673, 45.5017]
    },
    lots: ["LOT-TEST-001"],
    cadastres: ["CAD-TEST-001"],
    fichiers: [],
    instructionsAcces: "Instructions de test",
    
    // ✅ TEST: Travaux avec données complètes
    travaux: [
      {
        typeTravail: "Certificat de localisation",
        express: false,
        remarque: "Test travail 1",
        dateSouhaitee: new Date().toISOString(),
        dateProposee: new Date().toISOString(),
        dateLimite: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // +30 jours
      },
      {
        typeTravail: "Borgnage",
        express: true,
        remarque: "Test travail 2 express",
        dateSouhaitee: new Date().toISOString(),
        dateProposee: new Date().toISOString(),
        dateLimite: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // +7 jours
      }
    ],
    
    // ✅ TEST: Contacts avec données complètes
    contacts: [
      {
        contact: {
          id: 1,
          nomComplet: "Test Contact 1",
          email: "contact1@test.com",
          telephone: "514-555-0123",
          adresse: "123 Test Street, Test City",
          codePostal: "H1A 1A1",
          municipalite: "Test City",
          type: "CONSTRUCTEUR"
        },
        isDemandeur: true,
        aContacter: false,
        aFacturer: true,
        autoriseLivrable: false,
        commentaire: "Test contact 1"
      },
      {
        contact: {
          id: 2,
          nomComplet: "Test Contact 2", 
          email: "contact2@test.com",
          telephone: "514-555-0124",
          adresse: "456 Test Street, Test City",
          codePostal: "H1A 1A2",
          municipalite: "Test City",
          type: "ARCHITECTE"
        },
        isDemandeur: false,
        aContacter: true,
        aFacturer: false,
        autoriseLivrable: false,
        commentaire: "Test contact 2"
      }
    ]
  };

  try {
    console.log('🧪 TEST: Appel de la fonction de création...');
    const result = await createSoumissionWithCreateDto(testSoumission);
    console.log('✅ TEST: Résultat de la création:', result);
    return result;
  } catch (error: any) {
    console.error('❌ TEST: Erreur lors de la création:', error);
    console.error('🔍 Type d\'erreur:', error.constructor.name);
    console.error('🔍 Message d\'erreur:', error.message);
    
    if (error.response) {
      console.error('🔍 Réponse d\'erreur:', error.response);
      console.error('🔍 Status d\'erreur:', error.response.status);
      console.error('🔍 Headers d\'erreur:', error.response.headers);
      console.error('🔍 Données d\'erreur:', error.response.data);
    }
    
    if (error.request) {
      console.error('🔍 Requête d\'erreur:', error.request);
    }
    
    console.error('🔍 Configuration de l\'erreur:', error.config);
    throw error;
  }
};


export const getSoumissionFiles = async (soumissionId: number): Promise<any> => {
  const response = await api.get<any>(`${API_URL}/${soumissionId}/files`);
  return response.data;
};

export const deleteSoumissionFile = async (soumissionId: number, fileName: string): Promise<any> => {
  const response = await api.delete<any>(`${API_URL}/${soumissionId}/files/${fileName}`);
  return response.data;
};

export const downloadFile = async (fileName: string): Promise<Blob> => {
  const response = await api.get(`/soumissions/files/${fileName}`, {
    responseType: 'blob'
  });
  return response.data;
};

// Nouvelle fonction pour télécharger un fichier avec l'ID de soumission
export const downloadSoumissionFile = async (soumissionId: number, fileName: string): Promise<Blob> => {
  // Essayer d'abord avec l'ID de soumission
  try {
    console.log("🔍 DEBUG soumissionService - Téléchargement fichier:", fileName);
    console.log("🔍 DEBUG soumissionService - ID soumission:", soumissionId);
    console.log("🔍 DEBUG soumissionService - URL:", `/soumissions/${soumissionId}/files/${fileName}`);
    
    const response = await api.get(`/soumissions/${soumissionId}/files/${fileName}`, {
      responseType: 'blob'
    });
    
    console.log("✅ DEBUG soumissionService - Réponse reçue:");
    console.log("✅ DEBUG soumissionService - Status:", response.status);
    console.log("✅ DEBUG soumissionService - Headers:", response.headers);
    console.log("✅ DEBUG soumissionService - Data type:", typeof response.data);
    console.log("✅ DEBUG soumissionService - Data size:", response.data.size);
    
    return response.data;
  } catch (error: any) {
    console.error('🚨 DEBUG soumissionService - Erreur avec endpoint principal:', error);
    console.error('🚨 DEBUG soumissionService - Status:', error.response?.status);
    
    // Si erreur 403 ou 404, essayer l'endpoint sans ID de soumission
    if (error.response?.status === 403 || error.response?.status === 404) {
      try {
        console.log("🔄 DEBUG soumissionService - Essai endpoint alternatif:", `/soumissions/files/${fileName}`);
        
        const response = await api.get(`/soumissions/files/${fileName}`, {
          responseType: 'blob'
        });
        
        console.log("✅ DEBUG soumissionService - Endpoint alternatif réussi!");
        return response.data;
      } catch (alternativeError: any) {
        console.error('🚨 DEBUG soumissionService - Endpoint alternatif échoué aussi:', alternativeError);
        
        // Essayer encore un autre endpoint possible
        try {
          console.log("🔄 DEBUG soumissionService - Essai endpoint:", `/files/${fileName}`);
          
          const response = await api.get(`/files/${fileName}`, {
            responseType: 'blob'
          });
          
          console.log("✅ DEBUG soumissionService - Troisième endpoint réussi!");
          return response.data;
        } catch (thirdError: any) {
          console.error('🚨 DEBUG soumissionService - Tous les endpoints ont échoué');
          console.error('🚨 DEBUG soumissionService - Erreur originale:', error);
          console.error('🚨 DEBUG soumissionService - URL tentée:', `/soumissions/${soumissionId}/files/${fileName}`);
          console.error('🚨 DEBUG soumissionService - Status:', error.response?.status);
          console.error('🚨 DEBUG soumissionService - Status Text:', error.response?.statusText);
          console.error('🚨 DEBUG soumissionService - Data:', error.response?.data);
          throw error;
        }
      }
    } else {
      // Pour les autres erreurs, ne pas essayer d'alternatives
      throw error;
    }
  }
};

// Méthodes utilitaires
export const getSoumissionStatistics = async (): Promise<any> => {
  // Cette méthode pourrait être ajoutée au backend si nécessaire
  const allSoumissions = await getSoumissions();
  
  const statistics = {
    total: allSoumissions.length,
    express: allSoumissions.filter(s => s.express).length,
    pending: allSoumissions.filter(s => s.etat === 'EN_ATTENTE').length,
    inProgress: allSoumissions.filter(s => s.etat === 'EN_COURS').length,
    completed: allSoumissions.filter(s => s.etat === 'TERMINEE').length,
  };
  
  return statistics;
};

// Méthodes de recherche avancée
export const searchSoumissions = async (params: {
  etat?: string;
  demandeurId?: number;
  express?: boolean;
  typeTravail?: string;
  adresse?: string;
  dateLimite?: string;
  startDate?: string;
  endDate?: string;
}): Promise<SoumissionDto[]> => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      queryParams.append(key, value.toString());
    }
  });
  
  const response = await api.get<SoumissionDto[]>(`${API_URL}/search?${queryParams.toString()}`);
  return response.data.map(transformGeometryFromBackend);
};