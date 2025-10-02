import api from "../services/axios";
import { Fournisseur } from '../types/Fournisseur';
import { FournisseurDTO } from '../types/FournisseurDTO';

const API_URL = '/fournisseurs';

export const getFournisseurs = async (): Promise<Fournisseur[]> => {
  const response = await api.get<Fournisseur[]>(API_URL);
  return response.data;
};

export const getFournisseurById = async (id: number): Promise<Fournisseur> => {
  const response = await api.get<Fournisseur>(`${API_URL}/${id}`);
  return response.data;
};

export const createFournisseur = async (fournisseur: FournisseurDTO): Promise<Fournisseur> => {
  const response = await api.post<Fournisseur>(API_URL, fournisseur);
  return response.data;
};

export const updateFournisseur = async (id: number, fournisseur: FournisseurDTO): Promise<Fournisseur> => {
  const response = await api.put<Fournisseur>(`${API_URL}/${id}`, fournisseur);
  return response.data;
};

export const deleteFournisseur = async (id: number): Promise<void> => {
  await api.delete(`${API_URL}/${id}`);
};
