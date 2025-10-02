

export interface SoumissionIntervenantDto {
  soumissionId: number;
  intervenantId: number;
  nomComplet: string;
  typeContact: string;
  contact: string;
  type: string;
  aContacter: boolean;
  aFacturer: boolean;
  autoriseLivrable: boolean;
  commentaire?: string;
  dateAssociation?: string;
}