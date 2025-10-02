import api from "../services/axios";
import { Formation } from "../types/Formation";

const API_URL = "/formations";

// 🟢 Get All Formations
export const getFormations = () => api.get<Formation[]>(API_URL);

// 🟢 Add Formation
export const addFormation = (titre: string, formateur: string, dateFormation: string, files: File[]) => {
  const formData = new FormData();
  formData.append('titre', titre);
  formData.append('formateur', formateur);
  formData.append('dateFormation', dateFormation);
  files.forEach((file) => formData.append('files', file));
  
  return api.post<Formation>(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
};

// 🟢 Update Formation (nouvelle version)
export const updateFormation = (
  id: number,
  titre: string,
  formateur: string,
  dateFormation: string,
  existingFiles: string[],
  files: File[]
) => {
  const formData = new FormData();
  formData.append('titre', titre);
  formData.append('formateur', formateur);
  formData.append('dateFormation', dateFormation);

  existingFiles.forEach(fileName => {
    formData.append('existingFiles', fileName); // ⭐ on ajoute les anciens fichiers
  });

  files.forEach(file => {
    formData.append('files', file); // ⭐ on ajoute les nouveaux fichiers
  });

  return api.put<Formation>(`${API_URL}/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
};

// 🗑️ Delete Formation
export const deleteFormation = (id: number) => api.delete(`${API_URL}/${id}`);
