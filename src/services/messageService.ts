
import api from "../services/axios";
import { Message } from "../types/Message";

const API_URL = "/messages";

/** 🔍 Obtenir tous les messages d'une discussion */
export const getMessagesByDiscussion = (discussionId: number) =>
  api.get<Message[]>(`${API_URL}/discussion/${discussionId}`);

/** 📩 Envoyer un message (avec ou sans fichier joint) */
export const sendMessage = async (
  contenu: string,
  discussionId: number,
  expediteurId: number,
  fichier?: File
) => {
  const formData = new FormData();
  formData.append("contenu", contenu);
  formData.append("discussionId", String(discussionId));
  formData.append("expediteurId", String(expediteurId));
  if (fichier) {
    formData.append("fichier", fichier);
  }

  return api.post<Message>(`${API_URL}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

/** ❌ Supprimer un message */
export const deleteMessage = (id: number) => {
  return api.delete(`${API_URL}/${id}`);
};
