import { EmployeHistory } from "./EmployeHistory";

export interface Employe {
  id: number;
  prenom: string;
  nom: string;
  dateNaissance: string;
  adressePerso: string;
  cellulairePerso: string;
  urgence: string;
  posteActuel: string;
  salaireActuel: number;
  adressePro: string;
  cellulairePro: string;
  badgeId: string;
  joursCongeRestants: number ;
  documents: string[];
  historique: EmployeHistory[];
}

export type EmployeRef = {
  id: number;
};
export interface NewEmploye {
  prenom: string;
  nom: string;
  dateNaissance: string;
  adressePerso: string;
  cellulairePerso: string;
  urgence: string;
  posteActuel: string;
  salaireActuel: number;
  adressePro: string;
  cellulairePro: string;
  badgeId: string;
  documents: File[];
}