import { Employe } from "./Employe";

export interface Contrat {
  id: number;
  poste: string;
  dateDebut: string; // format YYYY-MM-DD
  dateFin?: string;  // format YYYY-MM-DD or undefined
  type: "CDI" | "CDD"; // Enum type
  salaire: number;
  document: string;
  employe: Employe;
}