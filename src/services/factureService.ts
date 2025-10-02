import api from '../services/axios';
import { Facture } from '../types/Facture';

const API_URL = '/factures';

export const getFactures = () => api.get<Facture[]>(API_URL);

export const addFacture = (file: File, client: string, dateEmission: string, dateEcheance: string) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('client', client);
  formData.append('dateEmission', dateEmission);
  formData.append('dateEcheance', dateEcheance);
  
  return api.post<Facture>(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

export const updateFacture = (id: number, data: Facture) => api.put<Facture>(`${API_URL}/${id}`, data);

export const deleteFacture = (id: number) => api.delete(`${API_URL}/${id}`);