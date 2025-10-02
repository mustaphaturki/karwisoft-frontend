export interface ContactDto {
  id: number;
  nomComplet: string;
  email: string;
  telephone: string;
  adresse: string;
  codePostal: string;
  municipalite: string;
  type: string; // Profession/métier du contact (notaire, courtier, géomètre, etc.)
}
