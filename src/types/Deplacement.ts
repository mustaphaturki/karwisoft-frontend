    export interface Deplacement {
        id: number;
        employe_id: number;
        vehicule_id: number;
        date_debut: string;
        date_fin: string;
        km_parcourus: number;
        employe_nom:string;
        lieu_depart: string;
        lieu_arrivee: string;
        commentaire?: string;
        montant_calculé?: number;
    }
    