import { SoumissionContactDto, SoumissionContactCreateDto } from './SoumissionContact';

// Type pour les travaux de création (sans ID) - correspond à TravailCreateDto Java
export interface TravailCreateDto {
  typeTravail: string;
  dateSouhaitee: string; // LocalDate
  dateProposee: string; // LocalDate
  dateLimite: string; // LocalDate
  express: boolean;
  remarque: string;
}

// DTO de création correspondant exactement au backend Java
export interface SoumissionCreateDto {
  etat: string;
  remarque: string;
  express: boolean;
  adresse: string;
  commentaire: string;
  
  // ✅ CORRECTION : Le backend utilise bien 'geometrieGeoJson'
  geometrieGeoJson: Record<string, any>; // Correspond à Map<String, Object> geometrieGeoJson en Java
  
  lots: string[];
  cadastres: string[];
  fichiers: string[];
  instructionsAcces: string;
  
  // Travaux simplifiés
  travaux: TravailCreateDto[];
  
  // Contacts unifiés (demandeur + intervenants)
  contacts: SoumissionContactCreateDto[]; // Correspond à List<SoumissionContactDto> contacts en Java
}

// DTO de lecture correspondant exactement au modèle JPA
export interface SoumissionDto {
  id: number;
  etat: string;
  remarque: string;
  express: boolean;
  adresse: string;
  commentaire: string;
  
  // ✅ CORRECTION : Le backend utilise bien 'geometrieGeoJson'
  geometrieGeoJson: Record<string, any>; // Correspond à Map<String, Object> geometrieGeoJson en Java
  
  // Collections
  lots: string[];
  cadastres: string[];
  fichiers: string[];
  instructionsAcces: string;
  
  // Relations
  travaux: TravailCreateDto[]; // Travail[] JPA - RELATION GARDÉE !
  contacts: SoumissionContactDto[]; // Correspond à List<SoumissionContactDto> contacts en Java
}