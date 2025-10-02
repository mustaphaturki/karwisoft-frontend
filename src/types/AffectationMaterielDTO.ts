export interface AffectationMaterielDTO {
  materielId: number;
  employeId: number;
  dateDebut: string;
  dateFin?: string;
  commentaire: string;
  statut: string; // en majuscules strictes : "PLANIFIER", "EN_COURS", "TERMINE"
}