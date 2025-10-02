import { Materiel } from "./Materiel";
import { Employe } from "./Employe";

export interface AffectationMateriel {
  id: number;
  materiel: Materiel;
  employe: Employe;
  dateDebut: string;
  dateFin?: string;
  commentaire?: string;
  statut: "PLANIFIER" | "EN_COURS" | "TERMINE";
}
