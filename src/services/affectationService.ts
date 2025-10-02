import api from "./axios";
import { AffectationMateriel } from "../types/AffectationMateriel";
import { AffectationMaterielDTO } from "../types/AffectationMaterielDTO";

const API_URL = "/affectations";

/** Obtenir toutes les affectations */
export const getAffectations = async (): Promise<AffectationMateriel[]> => {
  const response = await api.get<AffectationMateriel[]>(API_URL);
  return response.data;
};

/** Obtenir une affectation par ID */
export const getAffectationById = async (id: number): Promise<AffectationMateriel> => {
  const response = await api.get<AffectationMateriel>(`${API_URL}/${id}`);
  return response.data;
};

/** Obtenir les affectations par statut */
export const getAffectationsByStatut = async (statut: string): Promise<AffectationMateriel[]> => {
  const response = await api.get<AffectationMateriel[]>(`${API_URL}/statut/${statut}`);
  return response.data;
};

/** Créer une nouvelle affectation */
export const createAffectation = async (
  dto: AffectationMaterielDTO
): Promise<AffectationMateriel> => {
  const response = await api.post<AffectationMateriel>(API_URL, dto);
  return response.data;
};

/** Modifier une affectation existante */
export const updateAffectation = async (
  id: number,
  dto: AffectationMaterielDTO
): Promise<AffectationMateriel> => {
  const response = await api.put<AffectationMateriel>(`${API_URL}/${id}`, dto);
  return response.data;
};

/** Supprimer une affectation */
export const deleteAffectation = async (id: number): Promise<void> => {
  await api.delete(`${API_URL}/${id}`);
};
