import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

mapboxgl.accessToken = 'pk.eyJ1IjoibW9oYW1lZDAwMCIsImEiOiJjbWFoMHN3Y3EwNm01MmxxM3cxdWE1YnhmIn0.YmdTFET4s5euelOO3bTP6w';

interface ReadOnlyMapProps {
  soumission: any;
  height?: string;
}

const ReadOnlyMap: React.FC<ReadOnlyMapProps> = ({ 
  soumission,
  height = '300px'
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapStyle, setMapStyle] = useState("mapbox://styles/mapbox/streets-v12");

  // Fonction pour normaliser le type de géométrie
  const normalizeGeometryType = (type: string) => {
    const typeMap: { [key: string]: string } = {
      'POINT': 'Point',
      'POINTS': 'Point',
      'POLYGON': 'Polygon',
      'POLYGONS': 'Polygon',
      'LINESTRING': 'LineString',
      'LINESTRINGS': 'LineString',
      'MULTIPOINT': 'MultiPoint',
      'MULTIPOLYGON': 'MultiPolygon',
      'MULTILINESTRING': 'MultiLineString'
    };
    return typeMap[type.toUpperCase()] || type;
  };

  // Fonction pour nettoyer les coordonnées
  const cleanCoordinates = (coords: any): any => {
    if (Array.isArray(coords)) {
      return coords.map(coord => {
        if (Array.isArray(coord)) {
          return cleanCoordinates(coord);
        }
        return typeof coord === 'string' ? parseFloat(coord) : coord;
      });
    }
    return coords;
  };

  // Fonction pour créer un GeoJSON à partir de la soumission
  const createGeoJSON = (soumission: any) => {
    if (!soumission.geometrieGeoJson || !soumission.geometrieGeoJson.type || !soumission.geometrieGeoJson.coordinates) {
      return null;
    }

    const geometryType = normalizeGeometryType(soumission.geometrieGeoJson.type);
    const coordinates = cleanCoordinates(soumission.geometrieGeoJson.coordinates);

    return {
      type: 'FeatureCollection' as const,
      features: [{
        type: 'Feature' as const,
        geometry: {
          type: geometryType as any,
          coordinates: coordinates
        },
        properties: {
          id: soumission.id,
          adresse: soumission.adresse,
          etat: soumission.etat,
          demandeurNomComplet: soumission.contacts?.find((c: any) => c.isDemandeur)?.contact?.nomComplet || 'Non défini',
          typeTravail: soumission.travaux?.[0]?.typeTravail || 'Non défini'
        }
      }]
    };
  };

  // Fonction pour calculer le centre et le zoom appropriés
  const getCenterAndZoom = (geoJson: any) => {
    if (!geoJson || !geoJson.features || geoJson.features.length === 0) {
      return { center: [-73.5673, 45.5017], zoom: 12 };
    }

    const feature = geoJson.features[0];
    const geometry = feature.geometry;

    switch (geometry.type) {
      case 'Point':
        return {
          center: geometry.coordinates,
          zoom: 16
        };
      case 'Polygon':
        // Calculer le centre du polygone
        const coords = geometry.coordinates[0];
        const lngs = coords.map((coord: number[]) => coord[0]);
        const lats = coords.map((coord: number[]) => coord[1]);
        const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
        const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
        return {
          center: [centerLng, centerLat],
          zoom: 15
        };
      case 'LineString':
        // Calculer le centre de la ligne
        const lineCoords = geometry.coordinates;
        const midIndex = Math.floor(lineCoords.length / 2);
        return {
          center: lineCoords[midIndex],
          zoom: 15
        };
      default:
        return { center: [-73.5673, 45.5017], zoom: 12 };
    }
  };

  useEffect(() => {
    // Nettoyer la carte existante si elle existe
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    if (mapContainerRef.current && soumission) {
      const geoJson = createGeoJSON(soumission);
      const { center, zoom } = getCenterAndZoom(geoJson);

      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: mapStyle,
        center: center,
        zoom: zoom,
        interactive: true, // Permettre zoom et pan
      });
      mapRef.current = map;

      // Ajouter les contrôles de navigation
      map.addControl(new mapboxgl.NavigationControl(), 'top-right');

      map.on('style.load', () => {
        if (geoJson) {
          // Ajouter la source
          map.addSource('soumission-geometry', {
            type: 'geojson',
            data: geoJson
          });

          const feature = geoJson.features[0];
          const geometryType = feature.geometry.type;

          // Ajouter les couches selon le type de géométrie
          switch (geometryType) {
            case 'Point':
              map.addLayer({
                id: 'soumission-point',
                type: 'circle',
                source: 'soumission-geometry',
                paint: {
                  'circle-radius': 10,
                  'circle-color': '#007cbf',
                  'circle-stroke-width': 3,
                  'circle-stroke-color': '#ffffff',
                  'circle-opacity': 0.8
                }
              });
              break;

            case 'Polygon':
              // Remplissage du polygone
              map.addLayer({
                id: 'soumission-polygon-fill',
                type: 'fill',
                source: 'soumission-geometry',
                paint: {
                  'fill-color': '#007cbf',
                  'fill-opacity': 0.4
                }
              });
              // Contour du polygone
              map.addLayer({
                id: 'soumission-polygon-stroke',
                type: 'line',
                source: 'soumission-geometry',
                paint: {
                  'line-color': '#007cbf',
                  'line-width': 3
                }
              });
              break;

            case 'LineString':
              map.addLayer({
                id: 'soumission-line',
                type: 'line',
                source: 'soumission-geometry',
                paint: {
                  'line-color': '#007cbf',
                  'line-width': 4,
                  'line-opacity': 0.8
                }
              });
              break;
          }

          // Ajouter un popup au clic
          map.on('click', `soumission-${geometryType.toLowerCase()}${geometryType === 'Point' ? '' : geometryType === 'Polygon' ? '-fill' : ''}`, (e) => {
            const coordinates = geometryType === 'Point' 
              ? feature.geometry.coordinates.slice() 
              : e.lngLat;

            new mapboxgl.Popup()
              .setLngLat(coordinates)
              .setHTML(`
                <div style="font-family: Inter, sans-serif; padding: 8px;">
                  <h4 style="margin: 0 0 8px 0; color: #1f2937;">Soumission #${feature.properties.id}</h4>
                  <p style="margin: 4px 0; font-size: 12px; color: #6b7280;">
                    <strong>Demandeur:</strong> ${feature.properties.demandeurNomComplet}
                  </p>
                  <p style="margin: 4px 0; font-size: 12px; color: #6b7280;">
                    <strong>Type:</strong> ${feature.properties.typeTravail}
                  </p>
                  <p style="margin: 4px 0; font-size: 12px; color: #6b7280;">
                    <strong>État:</strong> ${feature.properties.etat}
                  </p>
                </div>
              `)
              .addTo(map);
          });

          // Curseur pointer
          map.on('mouseenter', `soumission-${geometryType.toLowerCase()}${geometryType === 'Point' ? '' : geometryType === 'Polygon' ? '-fill' : ''}`, () => {
            map.getCanvas().style.cursor = 'pointer';
          });

          map.on('mouseleave', `soumission-${geometryType.toLowerCase()}${geometryType === 'Point' ? '' : geometryType === 'Polygon' ? '-fill' : ''}`, () => {
            map.getCanvas().style.cursor = '';
          });
        }
      });
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [soumission, mapStyle, soumission?.adresse, soumission?.geometrieGeoJson]);

  if (!soumission?.geometrieGeoJson) {
    return (
      <div className="flex items-center justify-center bg-gray-100 rounded-xl border border-gray-200" style={{ height }}>
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-2">🗺️</div>
          <p>Aucune géométrie disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg border border-gray-200" style={{ height }}>
      <div ref={mapContainerRef} className="h-full w-full" />
      
      {/* Sélecteur de style de carte */}
      <select
        className="absolute top-2 right-2 z-10 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-md text-xs border border-gray-300"
        value={mapStyle}
        onChange={(e) => setMapStyle(e.target.value)}
      >
        <option value="mapbox://styles/mapbox/streets-v12">🗺️ Standard</option>
        <option value="mapbox://styles/mapbox/outdoors-v12">🗻 Terrain</option>
        <option value="mapbox://styles/mapbox/satellite-streets-v12">🛰️ Satellite</option>
        <option value="mapbox://styles/mapbox/dark-v11">🌒 Sombre</option>
      </select>

      {/* Indicateur du type de géométrie */}
      <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg shadow-md text-xs font-medium text-gray-700">
        {soumission.geometrieGeoJson?.type === 'Point' && '📍 Point'}
        {soumission.geometrieGeoJson?.type === 'Polygon' && '🔲 Zone'}
        {soumission.geometrieGeoJson?.type === 'LineString' && '📏 Ligne'}
      </div>
    </div>
  );
};

export default ReadOnlyMap;
