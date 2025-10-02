import api from "../services/axios"; // Ton axios configuré
import { Contrat } from "../types/Contrat"; // À créer si pas encore fait (type Contrat)

const API_URL = "/contrats";

// 🟢 Get All Contrats
export const getContrats = () => {
  return api.get<Contrat[]>(API_URL);
};

// 🟢 Add Contrat
export const addContrat = (contrat: Omit<Contrat, 'id'>, file: File) => {
  const formData = new FormData();
  formData.append("employeId", contrat.employe.id.toString());
  formData.append("poste", contrat.poste);
  formData.append("dateDebut", contrat.dateDebut);
  if (contrat.dateFin) {
    formData.append("dateFin", contrat.dateFin);
  }
  formData.append("type", contrat.type);
  formData.append("salaire", contrat.salaire.toString());
  formData.append("file", file);

  return api.post<Contrat>(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// 🟢 Update Contrat
export const updateContrat = (contrat: Contrat, file?: File) => {
  const formData = new FormData();
  formData.append("employeId", contrat.employe.id.toString());
  formData.append("poste", contrat.poste);
  formData.append("dateDebut", contrat.dateDebut);
  if (contrat.dateFin) {
    formData.append("dateFin", contrat.dateFin);
  }
  formData.append("type", contrat.type);
  formData.append("salaire", contrat.salaire.toString());
  if (file) {
    formData.append("file", file);
  }

  return api.put<Contrat>(`${API_URL}/${contrat.id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// 🗑️ Delete Contrat
export const deleteContrat = (id: number) => {
  return api.delete(`${API_URL}/${id}`);
};