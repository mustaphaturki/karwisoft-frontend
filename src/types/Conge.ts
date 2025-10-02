import { Employe } from "./Employe";

// 🎯 Les états possibles du traitement d'un congé
export type EtatConge = 'DEMANDE' | 'ACCEPTE' | 'REFUSE';

export interface Conge {
  id: number;
  dateDebut: string;
  dateFin: string;
  type: string;                 // ex: "Congé annuel", "Congé maladie"
  commentaire?: string;
  etat: EtatConge;             // ✅ Nouvel attribut représentant l’état (ex: DEMANDE)
  document?: string;           // chemin ou nom du fichier joint
  employe: Employe;
}

export interface NewCongeFormData {
  employeId: number;
  dateDebut: string;
  dateFin: string;
  type: string;
  commentaire?: string;
  document?: File;             // fichier optionnel (PDF, justificatif...)
}
