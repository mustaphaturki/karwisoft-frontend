import { ContactDto } from './Contact';

export interface SoumissionContactDto {
  // Informations de la soumission (AJOUTÉ)
  soumissionId: number;
  soumissionEtat: string;
  soumissionAdresse: string;
  soumissionCommentaire: string;

  // Informations du contact
  contact: ContactDto;

  // Rôles unifiés pour tous les contacts
  aContacter: boolean;
  aFacturer: boolean;
  autoriseLivrable: boolean;

  // Champ explicite pour déterminer le rôle
  isDemandeur: boolean; // true = demandeur, false = intervenant

  // Informations supplémentaires
  commentaire?: string;
  dateAssociation: string;
}

// Type spécial pour la création (format attendu par le backend)
export interface SoumissionContactCreateDto {
  // Informations du contact
  contact: ContactDto;

  // Rôles unifiés pour tous les contacts
  aContacter: boolean;
  aFacturer: boolean;
  autoriseLivrable: boolean;

  // Champ explicite pour déterminer le rôle
  isDemandeur: boolean; // true = demandeur, false = intervenant

  // Informations supplémentaires
  commentaire?: string;
}

// Méthodes utilitaires (équivalentes aux méthodes Java)
export const isDemandeur = (sc: SoumissionContactDto): boolean => {
  return sc.aContacter && !sc.aFacturer && sc.autoriseLivrable;
};

export const getTypeRole = (sc: SoumissionContactDto): string => {
  if (isDemandeur(sc)) {
    return "DEMANDEUR";
  } else if (sc.aFacturer) {
    return "INTERVENANT_FACTURABLE";
  } else if (sc.autoriseLivrable) {
    return "INTERVENANT_LIVRABLE";
  } else if (sc.aContacter) {
    return "CONTACT";
  } else {
    return "AUTRE";
  }
};
