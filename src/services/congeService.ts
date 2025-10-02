import api from "../services/axios";
import { Conge, EtatConge } from "../types/Conge";

const API_URL = "/conges";

/**
 * 📥 Demander un congé (avec fichier)
 */
export const demanderConge = (formData: FormData) => {
  return api.post<Conge>(`${API_URL}/demande`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

/**
 * 👁️ Récupérer tous les congés
 */
export const getAllConges = () => api.get<Conge[]>(API_URL);

/**
 * 🔍 Récupérer un congé par ID
 */
export const getCongeById = (id: number) =>
  api.get<Conge>(`${API_URL}/${id}`);

/**
 * 📊 Récupérer les congés par état (DEMANDE, ACCEPTE, REFUSE)
 */
export const getCongesByEtat = (etat: EtatConge) =>
  api.get<Conge[]>(`${API_URL}/etat/${etat}`);

/**
 * ✅ Approuver un congé
 */
export const approuverConge = (id: number) =>
  api.put<Conge>(`${API_URL}/${id}/approuver`);

/**
 * ❌ Refuser un congé
 */
export const refuserConge = (id: number, commentaire?: string) => {
  const params = commentaire ? { commentaire } : {};
  return api.put<Conge>(`${API_URL}/${id}/refuser`, null, { params });
};

/**
 * 🗑️ Supprimer un congé
 */
export const supprimerConge = (id: number) =>
  api.delete(`${API_URL}/${id}`);
