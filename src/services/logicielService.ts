import api from "../services/axios";
import { Logiciel } from "../types/Logiciel";

const API_URL = "/logiciels";

// 📥 Récupérer tous les logiciels
export const getLogiciels = () => api.get<Logiciel[]>(API_URL);

// ➕ Ajouter un logiciel
export const addLogiciel = async (
  logiciel: Omit<Logiciel, "id" | "fichiers">,
  files: File[]
) => {
  const formData = new FormData();

  formData.append("nom", logiciel.nom);
  formData.append("date_achat", logiciel.date_achat);
  formData.append("garantie", logiciel.garantie);
  formData.append("support", logiciel.support);
  formData.append("informations", logiciel.informations);

  files.forEach((file) => {
    formData.append("files", file);
  });

  return api.post<Logiciel>(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
export const updateLogiciel = async (
  id: number,
  logiciel: Omit<Logiciel, "fichiers">,
  files: File[],
  removedFiles: string[]
) => {
  const formData = new FormData();

  formData.append("nom", logiciel.nom);
  formData.append("date_achat", logiciel.date_achat);
  formData.append("garantie", logiciel.garantie);
  formData.append("support", logiciel.support);
  formData.append("informations", logiciel.informations);

  files.forEach((file) => {
    formData.append("files", file);
  });

  removedFiles.forEach((fileName) => {
    formData.append("removedFiles", fileName);
  });

  return api.put<Logiciel>(`${API_URL}/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// 🗑️ Supprimer un logiciel
export const deleteLogiciel = async (id: number) => {
  return api.delete(`${API_URL}/${id}`);
};
