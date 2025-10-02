import { Employe } from "./Employe";
export interface Evaluation {
  id: number;
  employe: Employe; // 🟢 L'employé est un objet
  objectif: string;
  pointsAmelioration: string;
  date: string; // date ISO (YYYY-MM-DD)
  document: string; // nom du fichier
  type: string; // "Annuelle", "Semestrielle", etc.
}

export const evaluationTypes = [
  { value: "Annuelle", label: "Annuelle", color: "purple" },
  { value: "Semestrielle", label: "Semestrielle", color: "green" },
  { value: "Trimestrielle", label: "Trimestrielle", color: "yellow" },
  { value: "Exceptionnelle", label: "Exceptionnelle", color: "blue" }
];