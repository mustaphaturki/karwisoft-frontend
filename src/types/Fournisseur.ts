import { Materiel } from "./Materiel";
import { Logiciel} from "./Logiciel";
import { Vehicule } from "./Vehicule";

export interface Fournisseur {
  id: number;
  nomFournisseur: string;
  nomRepresentant: string;
  prenomRepresentant: string;
  emailRepresentant: string;
  telephoneRepresentant: string;
  siteweb: string;
  materiels: Materiel[];
  logiciels: Logiciel[];
  vehicules: Vehicule[];
}
