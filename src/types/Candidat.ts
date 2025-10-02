import { OffreEmploi } from "./OffreEmploi";

export interface Candidat {
  id: number;
  nom: string;
  prenom: string;
  offreEmploi: OffreEmploi;  // 👈 ici c’est un object complet
  note: number | null;
  commentaires: string;
  document: string;         // fichier ajouté
  filePath: string;         // chemin d'accès ajouté
  dateCandidature: string;
  statut: "En cours" | "En attente" | "Accepté" | "Rejeté";
}