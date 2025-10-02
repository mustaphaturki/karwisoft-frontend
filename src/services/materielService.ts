// services/materielService.ts
import api from "../services/axios";
import { Materiel } from "../types/Materiel";
import { Maintenance } from "../types/Maintenance";

const API_URL = "/materiels";

/** Récupère tous les matériels */
export const getMateriels = () => api.get<Materiel[]>(API_URL);

/** Ajoute un matériel avec fichiers */
export const addMateriel = async (
  materiel: Omit<Materiel, "id" | "documents">,
  files: File[]
) => {
  const formData = new FormData();

  formData.append("nom", materiel.nom);
  formData.append("prix", materiel.prix.toString());
  formData.append("etat", materiel.etat);
  formData.append("consommables", materiel.consommables);
  formData.append("remarque", materiel.remarque);
  formData.append("categorie", materiel.categorie);

  files.forEach((file) => {
    formData.append("files", file);
  });

  return api.post<Materiel>(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

/** Modifie un matériel avec gestion de fichiers */
export const updateMateriel = async (
  id: number,
  materiel: Omit<Materiel, "documents">,
  files: File[],
  removedFiles: string[]
) => {
  const formData = new FormData();

  formData.append("nom", materiel.nom);
  formData.append("prix", materiel.prix.toString());
  formData.append("etat", materiel.etat);
  formData.append("consommables", materiel.consommables);
  formData.append("remarque", materiel.remarque);
  formData.append("categorie", materiel.categorie);

  files.forEach((file) => {
    formData.append("files", file);
  });

  removedFiles.forEach((fileName) => {
    formData.append("removedFiles", fileName);
  });

  return api.put<Materiel>(`${API_URL}/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

/** Supprime un matériel */
export const deleteMateriel = async (id: number) =>
  api.delete(`${API_URL}/${id}`);

/** Type enrichi : matériel + maintenances */
export interface MaterielAvecMaintenance extends Materiel {
  maintenances: Maintenance[];
}

