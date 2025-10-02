export type TypeIntervention =
  | "Remplacement batterie"
  | "Réglage optique"
  | "Nettoyage lentilles"
  | "Changement câble"
  | "Réparation antenne"
  | "Mise à jour firmware"
  | "Révision complète"
  | "Changement moteur" 
  | string;
  

export type StatutIntervention = "Planifiée" | "En cours" | "Terminée" | "Urgente";

export interface Maintenance {
  id: number;
  materiel_id: number;
  date_intervention: string;
  cout_intervention: number;
  type_intervention: TypeIntervention;
  statut: StatutIntervention;
  commentaire: string;
  realisee_par?: string;
  duree?: number;
  fichiers: string[];
}