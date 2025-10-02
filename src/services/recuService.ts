import api from '../services/axios';
import { Recu } from '../types/Recu';

const API_URL = '/recus';

export const getRecus = () => api.get<Recu[]>(API_URL);

export const addRecu = (file: File, client: string, datePaiement: string, montant: number) => {

  const formData = new FormData();
  formData.append('file', file);
  formData.append('client', client);
  formData.append('datePaiement', datePaiement);
  formData.append('montant', montant.toString());
  
     return api.post<Recu>(`${API_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }  });
};

      export const updateRecu = (id: number, data: FormData) =>
        api.put(`/recus/${id}`, data, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        
export const deleteRecu = (id: number) => api.delete(`${API_URL}/${id}`);