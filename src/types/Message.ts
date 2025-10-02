import { Discussion } from "./Discussion";
import { Utilisateur } from "./Utilisateur";

export interface Message {
  id: number;
  contenu: string;
  dateEnvoi: string;
  fichierJoint?: string;
  expediteur: Utilisateur;
  discussion: Pick<Discussion, "id" | "titre" | "baseSurDocument">;
}
