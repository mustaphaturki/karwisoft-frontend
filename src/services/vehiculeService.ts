import api from "../services/axios";
import { Vehicule } from "../types/Vehicule";

const API_URL = "/vehicules";

export const getVehicules = () => api.get<Vehicule[]>(API_URL);

export const addVehicule = async (vehicule: Omit<Vehicule, 'id' | 'documents'>, files: File[]) => {
  const formData = new FormData();
  
  formData.append('immatriculation', vehicule.immatriculation);
  formData.append('marque', vehicule.marque);
  formData.append('modele', vehicule.modele);
  formData.append('annee', vehicule.annee);
  formData.append('kilometrage', vehicule.kilometrage.toString());
  formData.append('date_assurance', vehicule.date_assurance);
  formData.append('notification_assurance', vehicule.notification_assurance);
  formData.append('date_fin_immatriculation', vehicule.date_fin_immatriculation);
  formData.append('remarque', vehicule.remarque);

  files.forEach(file => {
    formData.append('files', file);
  });

  return api.post<Vehicule>(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
};

export const updateVehicule = async (id: number, vehicule: Omit<Vehicule, 'documents'>, files: File[]) => {
  const formData = new FormData();
  
  formData.append('immatriculation', vehicule.immatriculation);
  formData.append('marque', vehicule.marque);
  formData.append('modele', vehicule.modele);
  formData.append('annee', vehicule.annee);
  formData.append('kilometrage', vehicule.kilometrage.toString());
  formData.append('date_assurance', vehicule.date_assurance);
  formData.append('notification_assurance', vehicule.notification_assurance);
  formData.append('date_fin_immatriculation', vehicule.date_fin_immatriculation);
  formData.append('remarque', vehicule.remarque);

  files.forEach(file => {
    formData.append('files', file);
  });

  return api.put<Vehicule>(`${API_URL}/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const deleteVehicule = async (id: number) => {
  return api.delete(`${API_URL}/${id}`);
};