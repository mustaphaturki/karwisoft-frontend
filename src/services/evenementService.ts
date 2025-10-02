import api from "../services/axios";
import { Evenement } from "../types/Evenement";

const API_URL = "/evenements";

export const getEvenements = () => api.get<Evenement[]>(API_URL);

export const addEvenement = async (
  evenement: Omit<Evenement, "id" | "document">,
  document?: File
) => {
  const formData = new FormData();

  formData.append("title", evenement.title);
  formData.append("dateDebut", evenement.dateDebut);
  formData.append("dateFin", evenement.dateFin);

  if (evenement.commentaire) formData.append("commentaire", evenement.commentaire);
  if (evenement.category) formData.append("category", evenement.category);
  if (evenement.localisation) formData.append("localisation", evenement.localisation);
  if (evenement.participants) formData.append("participants", evenement.participants);
  if (document) formData.append("document", document);

  return api.post<Evenement>(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const updateEvenement = async (
  id: number,
  evenement: Omit<Evenement, "document">,
  document?: File
) => {
  const formData = new FormData();

  formData.append("title", evenement.title);
  formData.append("dateDebut", evenement.dateDebut);
  formData.append("dateFin", evenement.dateFin);

  if (evenement.commentaire) formData.append("commentaire", evenement.commentaire);
  if (evenement.category) formData.append("category", evenement.category);
  if (evenement.localisation) formData.append("localisation", evenement.localisation);
  if (evenement.participants) formData.append("participants", evenement.participants);
  if (document) formData.append("document", document);

  return api.put<Evenement>(`${API_URL}/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const deleteEvenement = async (id: number) => {
  return api.delete(`${API_URL}/${id}`);
};
