export interface TravailDemande {
  type: string;                        // Type de travail demandé (Implantation, Bornage, etc.)
  date_echeance_exigee?: string;       // Date de livraison souhaitée
  date_echeance_proposee?: string;     // Date de livraison proposée
  service_express: boolean;            // Si l'utilisateur demande un service express
  remarque?: string;                   // Remarque complémentaire
}
