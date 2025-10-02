import api from "../services/axios";
import { Maintenance } from "../types/Maintenance";
import { Materiel } from "../types/Materiel";

const API_URL = "/maintenances";

export interface MaterielAvecMaintenance extends Materiel {
  maintenances: Maintenance[];
}

export const getMaterielsWithMaintenances = () =>
  api.get<MaterielAvecMaintenance[]>(`${API_URL}/materiels-with-maintenance`);

export const getMaintenances = () =>
  api.get<Maintenance[]>(API_URL);

export const getMaintenancesByMateriel = (materielId: number) =>
  api.get<Maintenance[]>(`${API_URL}/materiel/${materielId}`);

export const addMaintenance = async (
  maintenance: Omit<Maintenance, "id" | "fichiers"> & { materiel_id: number },
  files: File[]
) => {
  const formData = new FormData();

  formData.append("materielId", maintenance.materiel_id.toString());
  formData.append("dateIntervention", maintenance.date_intervention);
  formData.append("coutIntervention", maintenance.cout_intervention.toString());
  formData.append("typeIntervention", maintenance.type_intervention);
  formData.append("statut", maintenance.statut);
  formData.append("commentaire", maintenance.commentaire);

  if (maintenance.realisee_par)
    formData.append("realiseePar", maintenance.realisee_par);
  if (maintenance.duree !== undefined)
    formData.append("duree", maintenance.duree.toString());

  files.forEach(file => {
    formData.append("files", file);
  });

  return api.post<Maintenance>(API_URL, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const updateMaintenance = async (
  id: number,
  maintenance: Omit<Maintenance, "id" | "fichiers" | "materiel_id">,
  files: File[],
  removedFiles: string[]
) => {
  const formData = new FormData();

  formData.append("dateIntervention", maintenance.date_intervention);
  formData.append("coutIntervention", maintenance.cout_intervention.toString());
  formData.append("typeIntervention", maintenance.type_intervention);
  formData.append("statut", maintenance.statut);

  if (maintenance.commentaire)
    formData.append("commentaire", maintenance.commentaire);

  if (maintenance.realisee_par)
    formData.append("realiseePar", maintenance.realisee_par);

  if (maintenance.duree !== undefined && maintenance.duree !== null)
    formData.append("duree", maintenance.duree.toString());

  files.forEach((file) => {
    formData.append("files", file);
  });

  removedFiles.forEach((fileName) => {
    formData.append("removedFiles", fileName);
  });

  return api.put<Maintenance>(`${API_URL}/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};


export const deleteMaintenance = (id: number) =>
  api.delete(`${API_URL}/${id}`);
