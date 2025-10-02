import api from '../services/axios';
import { Devis } from '../types/Devis';

const API_URL = '/devis';

export const getDevis = () => api.get<Devis[]>(API_URL);

export const addDevis = (file: File, client: string, dateEmission: string, montant: number) => {

  const formData = new FormData();
  formData.append('file', file);
  formData.append('client', client);
  formData.append('dateEmission', dateEmission);
  formData.append('montant', montant.toString());
  
  return api.post<Devis>(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

export const updateDevis = (id: number, data: FormData) =>
  api.put(`/devis/${id}`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const deleteDevis = (id: number) => api.delete(`${API_URL}/${id}`);