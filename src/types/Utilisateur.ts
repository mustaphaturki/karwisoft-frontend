export type Role = 'ADMIN' | 'TECHNICIEN' | 'SECRETAIRE' | 'GEOMETRE';

export interface Utilisateur {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  imagePath?: string;
}