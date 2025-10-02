import api from '../services/axios';
import { OffreEmploi } from '../types/OffreEmploi';

const API_URL = '/offres';

export const getOffres = () => api.get<OffreEmploi[]>(API_URL);

export const addOffre = (
  poste: string,
  lieu: string,
  description: string,
  datePublication: string,
  statut: OffreEmploi['statut'],
  file?: File | null
) => {
  const formData = new FormData();
  formData.append('poste', poste);
  formData.append('lieu', lieu);
  formData.append('description', description);
  formData.append('datePublication', datePublication);
  formData.append('statut', statut);

  if (file) {
    formData.append('file', file); // correspond à @RequestParam("file")
  }

  return api.post<OffreEmploi>(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

export const updateOffre = (id: number, formData: FormData) => {
  return api.put<OffreEmploi>(`${API_URL}/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

export const deleteOffre = (id: number) => api.delete(`${API_URL}/${id}`);
