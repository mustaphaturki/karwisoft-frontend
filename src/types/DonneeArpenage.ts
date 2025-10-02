export type DonneeArpenageType = 'cl' | 'cp';

export interface DonneeArpenageFeature {
  type: 'Feature';
  properties: {
    type: DonneeArpenageType;
    nom?: string;       // pour les limites
    id_point?: string;  // pour les points
  };
  geometry: {
    type: 'LineString' | 'Point';
    coordinates: number[][] | number[]; // dépend du type
  };
}

export interface DonneeArpenageGeoJSON {
  type: 'FeatureCollection';
  features: DonneeArpenageFeature[];
}
