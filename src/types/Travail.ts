export interface TravailDto {
  id?: number;
  typeTravail: string;
  dateSouhaitee: string; // LocalDate sera représenté comme string en TypeScript
  dateProposee: string;
  dateLimite: string;
  express: boolean;
  remarque: string;
  soumissionId: number;
}