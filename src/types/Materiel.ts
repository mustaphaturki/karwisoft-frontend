import { Maintenance } from "./Maintenance";

export interface Materiel {
  id: number;
  nom: string;
  prix: number;
  etat: string;
  consommables: string;
  remarque: string;
  categorie: string;
  documents?: string[];
}

export interface MaterielAvecMaintenance extends Materiel {
  maintenances: Maintenance[];
}
