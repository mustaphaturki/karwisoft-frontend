interface PolygonData {
  id: number;
  coordinates: [number, number][][]; // Format GeoJSON Polygon
  label: string;
  color?: string;
}
 

export default PolygonData;