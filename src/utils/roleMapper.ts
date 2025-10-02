import { Role } from '../types/Utilisateur';

export const displayToRole = (val: string): Role => {
  switch (val) {
    case 'Géomètre':
      return 'GEOMETRE';
    case 'Technicien':
      return 'TECHNICIEN';
    case 'Secretaire':
      return 'SECRETAIRE';
    case 'Admin':
      return 'ADMIN';
    default:
      return 'GEOMETRE';
  }
};

export const roleToDisplay = (role: Role): string => {
  switch (role) {
    case 'GEOMETRE':
      return 'Géomètre';
    case 'TECHNICIEN':
      return 'Technicien';
    case 'SECRETAIRE':
      return 'Secretaire';
    case 'ADMIN':
      return 'Admin';
  }
};
