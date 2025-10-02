import api from './axios';
import { ContactDto } from '../types/Contact';
import { SoumissionContactDto } from '../types/SoumissionContact';

// === GESTION DES CONTACTS ===

export const createContact = (contactDto: Omit<ContactDto, 'id'>) => 
  api.post<ContactDto>('/contacts', contactDto);

export const updateContact = (id: number, contactDto: ContactDto) => 
  api.put<ContactDto>(`/contacts/${id}`, contactDto);

export const deleteContact = (id: number) => 
  api.delete(`/contacts/${id}`);

export const getContactById = (id: number) => 
  api.get<ContactDto>(`/contacts/${id}`);

export const getAllContacts = () => 
  api.get<ContactDto[]>('/contacts');

export const getContactsByType = (type: string) => 
  api.get<ContactDto[]>(`/contacts/type/${type}`);

// === GESTION DES SOUMISSIONS CONTACTS ===

export const associateContactToSoumission = (
  soumissionId: number, 
  contactId: number, 
  roles: {
    aContacter?: boolean;
    aFacturer?: boolean;
    autoriseLivrable?: boolean;
    commentaire?: string;
  }
) => {
  const params = new URLSearchParams();
  params.append('contactId', contactId.toString());
  params.append('aContacter', (roles.aContacter || false).toString());
  params.append('aFacturer', (roles.aFacturer || false).toString());
  params.append('autoriseLivrable', (roles.autoriseLivrable || false).toString());
  if (roles.commentaire) {
    params.append('commentaire', roles.commentaire);
  }
  
  return api.post<SoumissionContactDto>(
    `/contacts/soumission/${soumissionId}/associate?${params.toString()}`
  );
};

export const getContactsBySoumission = (soumissionId: number) => 
  api.get<SoumissionContactDto[]>(`/contacts/soumission/${soumissionId}`);

export const getContactsAContacterBySoumission = (soumissionId: number) => 
  api.get<SoumissionContactDto[]>(`/contacts/soumission/${soumissionId}/a-contacter`);

export const getContactsAFacturerBySoumission = (soumissionId: number) => 
  api.get<SoumissionContactDto[]>(`/contacts/soumission/${soumissionId}/a-facturer`);

export const getContactsAutoriseLivrableBySoumission = (soumissionId: number) => 
  api.get<SoumissionContactDto[]>(`/contacts/soumission/${soumissionId}/autorise-livrable`);

// === INTERVENTIONS D'UN CONTACT ===

export const getInterventionsByContact = (contactId: number) => 
  api.get<SoumissionContactDto[]>(`/contacts/${contactId}/interventions`);
