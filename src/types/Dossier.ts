export interface Dossier {
    id: number;
    code: string; // ex : UG-3-1
    date_dossier: string; // ex : 2022-11-30
    pourcentage: number; // ex : 20
  
    // Informations générales
    proprietaire: string;
    avancement: string; // ex : "Signé"
    date_acceptation: string;
    date_contractuelle: string;
    date_livraison?: string;
    minute: string;
    date_minute: string;
    cadastre: string;
    numero_plan?: string;
    remarque?: string;
    note?: string;
  
    // Recherche
    agent_recherche: string;
    etat_recherche: 'En cours' | 'Finalisé' | 'A corriger';
  
    // Calcul
    agent_calcul: string;
    etat_calcul: 'En cours' | 'Finalisé' | 'A corriger';
  
    // Plan
    agent_plan: string;
    etat_plan: 'En cours' | 'Finalisé' | 'A corriger';
  
    // Rapport
    agent_rapport: string;
    etat_rapport: 'En cours' | 'Finalisé' | 'A corriger';
  
    // État levé
    etat_leve: 'A lever' | 'Levé' | 'A reprendre';
  
    // Arpenteur
    arpenteur: string;
  }