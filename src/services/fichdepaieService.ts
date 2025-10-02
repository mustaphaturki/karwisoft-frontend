import api from '../services/axios';
import { FichePaie } from '../types/FichePaie';

const API_URL = '/fichedepaies';

export const getFichePaie = () => api.get<FichePaie[]>(API_URL);

export const addFichePaie = (file: File, employe: string, dateDebut: string, dateFin: string) => {

  const formData = new FormData();
  formData.append('file', file);
  formData.append('employe', employe);
  formData.append('dateDebut', dateDebut);
  formData.append('dateFin',dateFin);
  
  return api.post<FichePaie>(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};


export const updateFichePaie = (id: number, data: FormData) =>
  api.put(`/fichedepaies/${id}`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const deleteFichePaie = (id: number) => api.delete(`${API_URL}/${id}`);