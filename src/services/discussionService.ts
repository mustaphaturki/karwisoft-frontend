import api from "../services/axios";
import { Discussion } from "../types/Discussion";

const API_URL = "/discussions";

/** 🔄 Récupérer toutes les discussions de l'utilisateur connecté */
export const getMyDiscussions = () => {
  return api.get<Discussion[]>(`${API_URL}/me`);
};

export const createDiscussion = (
  titre: string,
  baseSurDocument: boolean,
  participantIds: number[],
  file?: File
) => {
  const formData = new FormData();
  const data = JSON.stringify({ titre, baseSurDocument, participantIds });
  formData.append("data", data);
  if (file) formData.append("file", file);

  return api.post("/discussions", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};


/** 🔍 Récupérer une discussion par ID */
export const getDiscussionById = (id: number) => {
  return api.get<Discussion>(`${API_URL}/${id}`);
};