export interface Vehicule {
    id: number;
    immatriculation: string;
    marque: string;
    modele: string;
    annee: string;
    documents: string[];
    kilometrage: number;
    date_assurance: string;
    notification_assurance: string;
    date_fin_immatriculation :string;
    remarque: string;
  }