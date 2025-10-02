export interface Evenement {
  id: number;
  title: string;
  dateDebut: string;
  dateFin: string;
  commentaire?: string;
  category?: string;
  localisation?: string;
  participants?: string;
  documentPath?: string; // 👈 ajouter cette ligne
}