import { Utilisateur } from "./Utilisateur";

export interface Discussion {
  id: number;
  titre: string;
  baseSurDocument: boolean;
  participants: Utilisateur[];
  documentPath?:string;
}
