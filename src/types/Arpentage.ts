export interface Arpentage {
    id: number;
    type: TypeArpentage;
    adresse: string;
    longitude: number;
    latitude: number;
    intervenant: string;
    date_creation: string; // ou Date selon ce que vous utilisez
    fichiers?: string[]; // optionnel : pour gérer les fichiers attachés
    map_active?: boolean; // pour gérer l'état du switch dans la colonne "Map"
  }
  
  export type TypeArpentage =
    | 'Implantation'
    | 'Piquetage'
    | 'Bornage'
    | 'Localisation'
    | 'Autre';