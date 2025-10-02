export interface Client {
    id: number;
    civilite: "M." | "Mme" | "Mlle" | "Autre";
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    adresse: string;
    ville: string;
    codePostal: string;
    pays: string;
    typeClient: "Particulier" | "Professionnel" | "Municipalité" | "Notaire" | "Entreprise";
    nomEntreprise?: string; // si professionnel
    fonction?: string;       // ex. Directeur Technique
    numeroIdentification?: string; // NEQ, TVA, SIRET
    commentaire?: string;
    dateCreation: string;
  }