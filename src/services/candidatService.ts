import api from '../services/axios';
import { Candidat } from '../types/Candidat';

const API_URL = '/candidats';

export const getCandidats = () => api.get<Candidat[]>(API_URL);

export const addCandidat = (formData: FormData) => {
  return api.post<Candidat>(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const updateCandidat = (id: number, formData: FormData) => {
  return api.put<Candidat>(`${API_URL}/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const deleteCandidat = (id: number) => api.delete(`${API_URL}/${id}`);
