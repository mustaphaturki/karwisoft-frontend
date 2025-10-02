import api from "./axios";
import { Employe, NewEmploye } from "../types/Employe";

const API_URL = "/employes";

export const getEmployes = () => api.get<Employe[]>(API_URL);

export const addEmploye = async (employe: NewEmploye) => {
  const formData = new FormData();
  
  formData.append("prenom", employe.prenom);
  formData.append("nom", employe.nom);
  formData.append("dateNaissance", employe.dateNaissance);
  formData.append("adressePerso", employe.adressePerso);
  formData.append("cellulairePerso", employe.cellulairePerso);
  formData.append("urgence", employe.urgence);
  formData.append("posteActuel", employe.posteActuel);
  formData.append("salaireActuel", employe.salaireActuel.toString());
  formData.append("adressePro", employe.adressePro);
  formData.append("cellulairePro", employe.cellulairePro);
  formData.append("badgeId", employe.badgeId);

  employe.documents.forEach(file => {
    formData.append("files", file);
  });

  return api.post<Employe>(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
};


export const updateEmploye = async (id: number, formData: FormData) => {
  return api.put<Employe>(`${API_URL}/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};


export const deleteEmploye = async (id: number) => {
  return api.delete(`${API_URL}/${id}`);
};
