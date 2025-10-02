import api from "../services/axios";
import { Utilisateur } from "../types/Utilisateur";


  
export const getCurrentUser = () => {
  return api.get<Utilisateur>('/v1/users/me');
  };
  
export const deleteUsers = async (ids: number[]) => {
  await Promise.all(ids.map((id) => api.delete(`/v1/users/${id}`)));
};