export interface OffreEmploi {
  id: number;
  poste: string;
  lieu: string;
  description: string;
  document: string;
  filePath: string;
  datePublication: string; 
  statut: 'Publiée' | 'Brouillon' | 'Archivée';
}
