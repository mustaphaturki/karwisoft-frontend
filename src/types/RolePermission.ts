export interface RolePermission {
    id: number;
    nom: string;
    modules: {
      workspace: boolean;
      clients: boolean;
      materiel: boolean;
      admin: boolean;
      compta: boolean;
    };
  }
  