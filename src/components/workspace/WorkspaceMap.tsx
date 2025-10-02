import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import * as turf from '@turf/turf';

import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';

import MarkerData from '../../types/MarkerData';
import type { FeatureCollection, Geometry, GeoJsonProperties } from 'geojson';
import LayerControl from './LayerControl';

mapboxgl.accessToken = 'pk.eyJ1IjoibW9oYW1lZDAwMCIsImEiOiJjbWFoMHN3Y3EwNm01MmxxM3cxdWE1YnhmIn0.YmdTFET4s5euelOO3bTP6w';

interface WorkspaceMapProps {
  markers: MarkerData[];
  soumissions?: any[]; // Ajouter la prop soumissions
  onAddMarker?: (newMarker: MarkerData) => void;
  lastMarkerAdded?: MarkerData;
  setSelectedPosition?: (position: { lat: number; lng: number } | null) => void;
  setSelectedAddress?: (address: string) => void;
  onAddClick?: () => void; // Ajouter cette prop
}

const WorkspaceMap: React.FC<WorkspaceMapProps> = ({ 
  markers, 
  soumissions,
  onAddMarker, 
  lastMarkerAdded,
  setSelectedPosition,
  setSelectedAddress,
  onAddClick
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const drawRef = useRef<MapboxDraw | null>(null);
  const markerInstancesRef = useRef<mapboxgl.Marker[]>([]);
  const pressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startPos = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const searchMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const lastDrawnFeatureRef = useRef<GeoJSON.Feature | null>(null);

  const [mapStyle, setMapStyle] = useState("mapbox://styles/mapbox/streets-v12");
  const [roundedArea, setRoundedArea] = useState<number | null>(null);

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

  // Fonction pour valider et nettoyer les coordonnées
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

  // Fonction pour créer un GeoJSON valide
  const createValidGeoJSON = (soumissions: any[]) => {
    console.log('🔍 DEBUG - Types de géométries trouvés:');
    soumissions.forEach((s, index) => {
      if (s.geometrieGeoJson) {
        console.log(`  Soumission ${index}: ${s.geometrieGeoJson.type}`);
      }
    });

    const features = soumissions.map(s => {
      if (!s.geometrieGeoJson || !s.geometrieGeoJson.type || !s.geometrieGeoJson.coordinates) {
        console.warn('Soumission invalide:', s);
        return null;
      }

      const geometryType = normalizeGeometryType(s.geometrieGeoJson.type);
      const coordinates = cleanCoordinates(s.geometrieGeoJson.coordinates);

      console.log(`🔍 DEBUG - Géométrie normalisée: ${s.geometrieGeoJson.type} → ${geometryType}`);

      return {
        type: 'Feature' as const,
        geometry: {
          type: geometryType as any,
          coordinates: coordinates
        },
        properties: {
          id: s.id,
          description: s.description || '',
          type: geometryType,
          demandeurNomComplet: s.contacts?.find((c: any) => c.isDemandeur)?.contact?.nomComplet || 'Non défini',
          typeTravail: s.travaux?.[0]?.typeTravail || 'Non défini',
          adresse: s.adresse,
          etat: s.etat
        }
      };
    }).filter(feature => feature !== null);

    const result = {
      type: 'FeatureCollection' as const,
      features: features
    };

    console.log('🔍 DEBUG - Répartition finale des géométries:');
    const typeCounts = features.reduce((acc: any, feature) => {
      const type = feature.geometry.type;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});
    console.log('  Types:', typeCounts);

    return result;
  };



  const handleSettingsClick = (markerData: MarkerData) => {
            setSelectedPosition?.({ lat: markerData.position[0], lng: markerData.position[1] });
        setSelectedAddress?.(markerData.label);
    // Supprimer les références au modal
  };



  const toggleLayerVisibility = (layerId: string, visible: boolean) => {
    const map = mapRef.current;
    if (!map) return;
    
    if (map.getLayer(layerId)) {
      const visibility = visible ? 'visible' : 'none';
      map.setLayoutProperty(layerId, 'visibility', visibility);
    }
  };

  // Initialisation de la carte
  useEffect(() => {
    if (!mapRef.current && mapContainerRef.current) {
      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: mapStyle,
        center: [-73.5673, 45.5017],
        zoom: 12,
      });
      mapRef.current = map;

      map.addControl(new mapboxgl.NavigationControl(), 'top-right');

      const geocoder = new MapboxGeocoder({
        accessToken: mapboxgl.accessToken,
        mapboxgl,
        marker: false,
        placeholder: 'Rechercher un lieu...'
      });
      map.addControl(geocoder, 'top-left');

      setTimeout(() => {
        const geocoderEl = document.querySelector('.mapboxgl-ctrl-geocoder') as HTMLElement;
        const suggestions = document.querySelector('.suggestions-wrapper') as HTMLElement;

        if (geocoderEl) geocoderEl.style.zIndex = '99999';
        if (suggestions) suggestions.style.zIndex = '99999';
      }, 0);

                    geocoder.on('result', (e: any) => {
         const coords = e.result.center;

         if (searchMarkerRef.current) {
           searchMarkerRef.current.remove();
         }

         const newSearchMarker = new mapboxgl.Marker()
           .setLngLat(coords)
           .setPopup(new mapboxgl.Popup().setHTML(`<strong>${e.result.place_name}</strong>`))
           .addTo(map);

         searchMarkerRef.current = newSearchMarker;

         setSelectedPosition?.({ lat: coords[1], lng: coords[0] });
         setSelectedAddress?.(e.result.place_name);

         // Supprimé la création automatique de soumission
         // onAddMarker?.({
         //   id: Date.now(),
         //   position: [coords[1], coords[0]],
         //   label: e.result.place_name,
         //   type: 'Recherche'
         // });
       });

      const draw = new MapboxDraw({
        displayControlsDefault: false,
        controls: { point: true, polygon: true, line_string: true, trash: true },
      });
      drawRef.current = draw;
      map.addControl(draw, 'top-right');

             map.on('draw.create', (e: any) => {
         if (e.features && e.features.length > 0) {
           lastDrawnFeatureRef.current = e.features[0];
           
           // Créer le bouton flottant pour créer une soumission
           const createButton = document.createElement('div');
           createButton.innerHTML = `
             <div style="
               position: absolute;
               top: 20px;
               left: 50%;
               transform: translateX(-50%);
               background: linear-gradient(135deg, #007cbf 0%, #0056b3 100%);
               color: white;
               padding: 12px 24px;
               border-radius: 25px;
               font-weight: 600;
               font-size: 14px;
               cursor: pointer;
               box-shadow: 0 8px 25px rgba(0, 123, 191, 0.3);
               border: none;
               z-index: 1000;
               transition: all 0.3s ease;
               font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
             " onmouseover="this.style.transform='translateX(-50%) translateY(-2px)'; this.style.boxShadow='0 12px 30px rgba(0, 123, 191, 0.4)'" onmouseout="this.style.transform='translateX(-50%) translateY(0)'; this.style.boxShadow='0 8px 25px rgba(0, 123, 191, 0.3)'">
               ✅ Créer une soumission
             </div>
           `;
           
           // Ajouter le bouton à la carte
           map.getContainer().appendChild(createButton);
           
           // Supprimer le bouton après 10 secondes ou au clic
           const removeButton = () => {
             if (createButton.parentNode) {
               createButton.parentNode.removeChild(createButton);
             }
           };
           
           // Clic sur le bouton - Ouvre le modal avec la géométrie et l'adresse
           createButton.addEventListener('click', async () => {
             const feature = lastDrawnFeatureRef.current;
             if (feature) {
               const center = turf.center(feature);
               const lat = center.geometry.coordinates[1];
               const lng = center.geometry.coordinates[0];
               
               // Mettre à jour la position
               setSelectedPosition?.({ lat, lng });
               
               // Récupérer l'adresse réelle via géocodage inverse
               try {
                 const res = await fetch(
                   `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`
                 );
                 const data = await res.json();
                 const realAddress = data?.features?.[0]?.place_name || 'Adresse non trouvée';
                 setSelectedAddress?.(realAddress);
               } catch (error) {
                 console.error('Erreur reverse geocoding:', error);
                 setSelectedAddress?.('Adresse non trouvée');
               }
               
               // Ouvrir le modal avec la géométrie complète
               if (onAddClick) {
                 onAddClick();
               }
             }
             removeButton();
           });
           
           // Auto-suppression après 10 secondes
           setTimeout(removeButton, 10000);
         }
       });

      map.on('draw.update', (e: any) => {
        if (e.features && e.features.length > 0) {
          const updatedFeature = e.features[0];
          lastDrawnFeatureRef.current = updatedFeature;

          const area = turf.area(updatedFeature);
          setRoundedArea(Math.round(area * 100) / 100);

          const center = turf.center(updatedFeature);
          const lat = center.geometry.coordinates[1];
          const lng = center.geometry.coordinates[0];
          setSelectedPosition?.({ lat, lng });

          fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`)
            .then(res => res.json())
            .then(data => {
              const address = data?.features?.[0]?.place_name || 'Zone mise à jour';
              setSelectedAddress?.(address);
            })
            .catch(err => {
              console.error('Erreur reverse geocoding:', err);
              setSelectedAddress?.('Zone mise à jour');
            });
        }
      });

      map.on('draw.delete', () => setRoundedArea(null));

      map.on('style.load', async () => {
        const resArp = await fetch('/data/donnees_arpenage.geojson');
        const donneesArp: FeatureCollection<Geometry, GeoJsonProperties> = await resArp.json();

        map.addSource('donnees_arpenage', { type: 'geojson', data: donneesArp });

        map.addLayer({
          id: 'cl-layer',
          type: 'line',
          source: 'donnees_arpenage',
          filter: ['==', ['get', 'type'], 'cl'],
          paint: { 'line-color': '#e63946', 'line-width': 2 },
        });

        map.addLayer({
          id: 'cp-layer',
          type: 'circle',
          source: 'donnees_arpenage',
          filter: ['==', ['get', 'type'], 'cp'],
          paint: { 'circle-radius': 5, 'circle-color': '#1d3557' },
        });

        map.addSource('dossier_universgeo', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: {
                  num_dossier_arp: 'A-001',
                  num_dossier_geo: 'G-101'
                },
                geometry: {
                  type: 'Point',
                  coordinates: [-73.5678, 45.5012]
                }
              }
            ]
          }
        });

        map.addLayer({
          id: 'dossier_universgeo-layer',
          type: 'symbol',
          source: 'dossier_universgeo',
          layout: {
            'text-field': ['concat', 'ARP: ', ['get', 'num_dossier_arp'], '\nGEO: ', ['get', 'num_dossier_geo']],
            'text-size': 12,
            'text-anchor': 'top'
          },
          paint: {
            'text-color': '#000000'
          }
        });

        // Ajouter les sources et couches pour les soumissions
        console.log('🔍 DEBUG - Vérification des soumissions:', { soumissions, length: soumissions?.length });
        if (soumissions && soumissions.length > 0) {
          console.log('🔍 DEBUG - Ajout des soumissions à la carte:', soumissions.length);
          
          try {
            const geoJsonData = createValidGeoJSON(soumissions);
            console.log('🔍 DEBUG - GeoJSON créé:', geoJsonData);
            
            // Séparer les features par type
            const points = geoJsonData.features.filter(f => f.geometry.type === 'Point');
            const polygons = geoJsonData.features.filter(f => f.geometry.type === 'Polygon');
            const lines = geoJsonData.features.filter(f => f.geometry.type === 'LineString');

            console.log('🔍 DEBUG - Répartition par type:', {
              points: points.length,
              polygons: polygons.length,
              lines: lines.length
            });

            // Source pour les points avec clustering
            if (points.length > 0) {
              const pointsGeoJSON = {
                type: 'FeatureCollection' as const,
                features: points
              };

              map.addSource('soumissions-points', {
                type: 'geojson',
                data: pointsGeoJSON,
                cluster: true,
                clusterMaxZoom: 14,
                clusterRadius: 50
              });

              map.addLayer({
                id: 'soumissions-points-layer',
                type: 'circle',
                source: 'soumissions-points',
                filter: ['!', ['has', 'point_count']],
                paint: {
                  'circle-radius': 6,
                  'circle-color': '#007cbf',
                  'circle-stroke-width': 2,
                  'circle-stroke-color': '#ffffff',
                  'circle-opacity': 0.8
                }
              });

              // Couche pour les clusters
              map.addLayer({
                id: 'clusters',
                type: 'circle',
                source: 'soumissions-points',
                filter: ['has', 'point_count'],
                paint: {
                  'circle-color': '#ff6b6b',
                  'circle-radius': [
                    'step',
                    ['get', 'point_count'],
                    20, 100,
                    30, 750,
                    40
                  ],
                  'circle-opacity': 0.8
                }
              });

              map.addLayer({
                id: 'cluster-count',
                type: 'symbol',
                source: 'soumissions-points',
                filter: ['has', 'point_count'],
                layout: {
                  'text-field': '{point_count_abbreviated}',
                  'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
                  'text-size': 12
                }
              });
            }

            // Source pour les polygones
            if (polygons.length > 0) {
              const polygonsGeoJSON = {
                type: 'FeatureCollection' as const,
                features: polygons
              };

              map.addSource('soumissions-polygons', {
                type: 'geojson',
                data: polygonsGeoJSON
              });

              map.addLayer({
                id: 'soumissions-polygons-fill',
                type: 'fill',
                source: 'soumissions-polygons',
                paint: {
                  'fill-color': '#ff6b6b',
                  'fill-opacity': 0.4,
                  'fill-outline-color': '#ff4757'
                }
              });

              map.addLayer({
                id: 'soumissions-polygons-border',
                type: 'line',
                source: 'soumissions-polygons',
                paint: {
                  'line-color': '#ff4757',
                  'line-width': 2
                }
              });
            }

            // Source pour les lignes
            if (lines.length > 0) {
              const linesGeoJSON = {
                type: 'FeatureCollection' as const,
                features: lines
              };

              map.addSource('soumissions-lines', {
                type: 'geojson',
                data: linesGeoJSON
              });

              map.addLayer({
                id: 'soumissions-lines-layer',
                type: 'line',
                source: 'soumissions-lines',
                paint: {
                  'line-color': '#2ed573',
                  'line-width': 4,
                  'line-opacity': 0.8
                }
              });
            }

            // Debug des filtres
            console.log('🔍 DEBUG - Vérification des filtres:');
            map.on('sourcedata', (e) => {
              if (e.sourceId === 'soumissions-all') {
                console.log('🔍 DEBUG - Source data loaded');
                // Vérifier les features par type
                map.querySourceFeatures('soumissions-all').forEach(feature => {
                  console.log(`🔍 DEBUG - Feature: ${feature.geometry.type}, Properties:`, feature.properties);
                });
              }
            });

            // Fonction réutilisable pour créer le popup
            const createSoumissionPopup = (properties: any, buttonId: string) => {
              const popupContent = document.createElement('div');
              popupContent.innerHTML = `
                <div style="
                  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
                  border-radius: 16px;
                  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                  border: 1px solid #e2e8f0;
                  overflow: hidden;
                  min-width: 320px;
                  max-width: 400px;
                ">
                  <div style="
                    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
                    padding: 20px;
                    color: white;
                    position: relative;
                  ">
                    <h3 style="
                      margin: 0;
                      font-size: 18px;
                      font-weight: 700;
                      letter-spacing: -0.025em;
                    ">Soumission #${properties.id}</h3>
                    <div style="
                      position: absolute;
                      top: 16px;
                      right: 16px;
                      width: 8px;
                      height: 8px;
                      background: #10b981;
                      border-radius: 50%;
                      border: 2px solid rgba(255, 255, 255, 0.3);
                    "></div>
                  </div>
                  
                  <div style="padding: 20px;">
                    <div style="margin-bottom: 16px;">
                      <div style="
                        display: flex;
                        align-items: center;
                        margin-bottom: 8px;
                        color: #64748b;
                        font-size: 12px;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                      ">👤 Demandeur</div>
                      <div style="
                        color: #1e293b;
                        font-weight: 600;
                        font-size: 14px;
                      ">${properties.demandeurNomComplet || 'Non défini'}</div>
                    </div>
                    
                    <div style="margin-bottom: 16px;">
                      <div style="
                        display: flex;
                        align-items: center;
                        margin-bottom: 8px;
                        color: #64748b;
                        font-size: 12px;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                      ">🔧 Type de travail</div>
                      <div style="
                        color: #1e293b;
                        font-weight: 600;
                        font-size: 14px;
                      ">${properties.typeTravail || 'Non défini'}</div>
                    </div>
                    
                    <div style="margin-bottom: 16px;">
                      <div style="
                        display: flex;
                        align-items: center;
                        margin-bottom: 8px;
                        color: #64748b;
                        font-size: 12px;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                      ">📍 Adresse</div>
                      <div style="
                        color: #1e293b;
                        font-weight: 500;
                        font-size: 14px;
                        line-height: 1.4;
                      ">${properties.adresse || 'Non définie'}</div>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                      <div style="
                        display: flex;
                        align-items: center;
                        margin-bottom: 8px;
                        color: #64748b;
                        font-size: 12px;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                      ">📊 État</div>
                      <div style="
                        display: inline-flex;
                        align-items: center;
                        padding: 4px 12px;
                        background: ${properties.etat === 'EN_COURS' ? '#fef3c7' : properties.etat === 'TERMINE' ? '#d1fae5' : '#fee2e2'};
                        color: ${properties.etat === 'EN_COURS' ? '#92400e' : properties.etat === 'TERMINE' ? '#065f46' : '#991b1b'};
                        border-radius: 20px;
                        font-size: 12px;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                      ">${properties.etat || 'N/A'}</div>
                    </div>
                    
                    <button id="${buttonId}" style="
                      width: 100%;
                      background: linear-gradient(135deg, #007cbf 0%, #0056b3 100%);
                      color: white;
                      border: none;
                      padding: 12px 20px;
                      border-radius: 10px;
                      font-size: 14px;
                      font-weight: 600;
                      cursor: pointer;
                      transition: all 0.2s ease;
                      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                    ">📋 Voir les détails</button>
                  </div>
                </div>
              `;
              
              // Ajouter l'événement de clic sur le bouton
              const viewDetailsBtn = popupContent.querySelector(`#${buttonId}`);
              if (viewDetailsBtn) {
                viewDetailsBtn.addEventListener('click', () => {
                  window.location.href = `/workspace/soumissions/${properties.id}`;
                });
              }
              
              return popupContent;
            };

            // Ajouter les événements de clic
            map.on('click', 'soumissions-points-layer', (e) => {
              if (e.features && e.features[0]) {
                const feature = e.features[0];
                const properties = feature.properties;
                
                if (properties) {
                  const popupContent = createSoumissionPopup(properties, 'viewDetailsBtn1');
                  
                  new mapboxgl.Popup({
                    offset: 25,
                    closeButton: true,
                    closeOnClick: false,
                    maxWidth: 'none'
                  })
                  .setDOMContent(popupContent)
                  .setLngLat(e.lngLat)
                  .addTo(map);
                }
              }
            });

            map.on('click', 'soumissions-polygons-fill', (e) => {
              if (e.features && e.features[0]) {
                const feature = e.features[0];
                const properties = feature.properties;
                
                if (properties) {
                  const popupContent = createSoumissionPopup(properties, 'viewDetailsBtn2');
                  
                  new mapboxgl.Popup({
                    offset: 25,
                    closeButton: true,
                    closeOnClick: false,
                    maxWidth: 'none'
                  })
                  .setDOMContent(popupContent)
                  .setLngLat(e.lngLat)
                  .addTo(map);
                }
              }
            });

            map.on('click', 'soumissions-lines-layer', (e) => {
              if (e.features && e.features[0]) {
                const feature = e.features[0];
                const properties = feature.properties;
                
                if (properties) {
                  const popupContent = createSoumissionPopup(properties, 'viewDetailsBtn3');
                  
                  new mapboxgl.Popup({
                    offset: 25,
                    closeButton: true,
                    closeOnClick: false,
                    maxWidth: 'none'
                  })
                  .setDOMContent(popupContent)
                  .setLngLat(e.lngLat)
                  .addTo(map);
                }
              }
            });



            // Curseur pointer pour les éléments cliquables
            map.on('mouseenter', 'soumissions-points-layer', () => {
              map.getCanvas().style.cursor = 'pointer';
            });

            map.on('mouseleave', 'soumissions-points-layer', () => {
              map.getCanvas().style.cursor = '';
            });

            map.on('mouseenter', 'soumissions-polygons-fill', () => {
              map.getCanvas().style.cursor = 'pointer';
            });

            map.on('mouseleave', 'soumissions-polygons-fill', () => {
              map.getCanvas().style.cursor = '';
            });

            map.on('mouseenter', 'soumissions-lines-layer', () => {
              map.getCanvas().style.cursor = 'pointer';
            });

            map.on('mouseleave', 'soumissions-lines-layer', () => {
              map.getCanvas().style.cursor = '';
            });

            console.log('✅ DEBUG - Sources et couches ajoutées avec succès');
          } catch (error) {
            console.error('❌ DEBUG - Erreur lors de l\'ajout des soumissions:', error);
          }
        }
      });

      map.getCanvas().addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        startPos.current = { x: e.clientX, y: e.clientY };
        moved.current = false;

        pressTimerRef.current = setTimeout(async () => {
          if (!moved.current && startPos.current) {
            const rect = map.getCanvas().getBoundingClientRect();
            const x = startPos.current.x - rect.left;
            const y = startPos.current.y - rect.top;
            const lngLat = map.unproject([x, y]);

            setSelectedPosition?.({ lat: lngLat.lat, lng: lngLat.lng });
            
            // Récupérer l'adresse réelle du point dessiné
            try {
              const res = await fetch(
                `https://api.mapbox.com/geocoding/v5/mapbox.places/${lngLat.lng},${lngLat.lat}.json?access_token=${mapboxgl.accessToken}`
              );
              const data = await res.json();
              const realAddress = data?.features?.[0]?.place_name || 'Adresse non trouvée';
              setSelectedAddress?.(realAddress);

              onAddMarker?.({
                id: Date.now(),
                position: [lngLat.lat, lngLat.lng],
                label: realAddress,
                type: 'Autre'
              });
            } catch (error) {
              console.error('Reverse geocoding failed:', error);
              setSelectedAddress?.('Adresse non trouvée');
              
              onAddMarker?.({
                id: Date.now(),
                position: [lngLat.lat, lngLat.lng],
                label: 'Adresse non trouvée',
                type: 'Autre'
              });
            }
          }
        }, 800);
      });

      map.getCanvas().addEventListener('mousemove', (e) => {
        if (!startPos.current) return;
        const dx = Math.abs(e.clientX - startPos.current.x);
        const dy = Math.abs(e.clientY - startPos.current.y);
        if (dx > 5 || dy > 5) {
          moved.current = true;
          if (pressTimerRef.current) {
            clearTimeout(pressTimerRef.current);
            pressTimerRef.current = null;
          }
        }
      });

      ['mouseup', 'mouseleave'].forEach(event => {
        map.getCanvas().addEventListener(event, () => {
          if (pressTimerRef.current) {
            clearTimeout(pressTimerRef.current);
            pressTimerRef.current = null;
          }
          startPos.current = null;
        });
      });

      // Gestion des marqueurs déplaçables
      map.on('load', () => {
        markerInstancesRef.current.forEach(marker => {
          marker.setDraggable(true);
          marker.on('dragend', async (e) => {
            const newLngLat = e.target.getLngLat();
            const newPosition = { lat: newLngLat.lat, lng: newLngLat.lng };
            
            setSelectedPosition?.(newPosition);

            try {
              const res = await fetch(
                `https://api.mapbox.com/geocoding/v5/mapbox.places/${newLngLat.lng},${newLngLat.lat}.json?access_token=${mapboxgl.accessToken}`
              );
              const data = await res.json();
              setSelectedAddress?.(data?.features?.[0]?.place_name || 'Position mise à jour');
            } catch (error) {
              console.error('Reverse geocoding failed:', error);
              setSelectedAddress?.('Position mise à jour');
            }
          });
        });
      });
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [mapStyle]);

  // Mise à jour des marqueurs
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    
    // Supprimer les anciens marqueurs
    markerInstancesRef.current.forEach(marker => marker.remove());
    markerInstancesRef.current = [];

    // Ajouter les nouveaux marqueurs
    markers.forEach(markerData => {
      const el = document.createElement('img');
      el.src = markerData.type === 'Autre'
        ? 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
        : 'http://maps.google.com/mapfiles/ms/icons/red-dot.png';
      el.style.width = '32px';
      el.style.height = '32px';
      el.style.objectFit = 'contain';
      el.style.cursor = 'pointer';

      const popupNode = document.createElement('div');
      popupNode.innerHTML = `
        <div style="
          position: relative;
          font-family: 'Segoe UI', sans-serif;
          background: linear-gradient(to bottom right, #ffffff, #f3f4f6);
          padding: 24px 28px;
          border-radius: 18px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          min-width: 280px;
          max-width: 340px;
          transition: all 0.3s ease;
        ">
          <button style="
            position: absolute;
            top: 14px;
            right: 14px;
            background: #e5e7eb;
            border: none;
            border-radius: 6px;
            padding: 6px 8px;
            font-size: 16px;
            cursor: pointer;
            transition: background 0.2s;
          " onmouseover="this.style.background='#d1d5db'" onmouseout="this.style.background='#e5e7eb'">⚙️</button>

          <div style="
            font-weight: 800;
            font-size: 20px;
            color: #1f2937;
            margin-bottom: 10px;
            text-transform: capitalize;
          ">
            ${markerData.type}
          </div>

          <div style="
            font-size: 16px;
            color: #374151;
            line-height: 1.5;
          ">
            ${markerData.label}
          </div>
        </div>
      `;

      const settingsBtn = popupNode.querySelector('button');
      settingsBtn?.addEventListener('click', () => handleSettingsClick(markerData));

      const mapMarker = new mapboxgl.Marker(el)
        .setLngLat([markerData.position[1], markerData.position[0]])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setDOMContent(popupNode))
        .addTo(map);

      mapMarker.setDraggable(true);
      mapMarker.on('dragend', async (e: any) => {
        const newLngLat = e.target.getLngLat();
        
        setSelectedPosition?.({ lat: newLngLat.lat, lng: newLngLat.lng });

        try {
          const res = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${newLngLat.lng},${newLngLat.lat}.json?access_token=${mapboxgl.accessToken}`
          );
          const data = await res.json();
          setSelectedAddress?.(data?.features?.[0]?.place_name || 'Position mise à jour');
        } catch (error) {
          console.error('Reverse geocoding failed:', error);
          setSelectedAddress?.('Position mise à jour');
        }
      });

      markerInstancesRef.current.push(mapMarker);
    });
  }, [markers]);

  // Centrer sur le dernier marqueur ajouté
  useEffect(() => {
    if (mapRef.current && lastMarkerAdded) {
      mapRef.current.flyTo({
        center: [lastMarkerAdded.position[1], lastMarkerAdded.position[0]],
        zoom: 15,
        speed: 1.5,
        curve: 1.2,
        essential: true,
      });
    }
  }, [lastMarkerAdded]);

  // Gestion des raccourcis clavier
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key && e.key.toLowerCase() === 'a' && e.altKey) {
        const feature = lastDrawnFeatureRef.current;

        if (feature) {
          // Utiliser la géométrie complète au lieu du centre
          const geometry = feature.geometry;
          console.log("🔍 DEBUG - Géométrie dessinée:", geometry);
          
          // Pour l'adresse, on utilise quand même le centre
          const center = turf.center(feature);
          const lat = center.geometry.coordinates[1];
          const lng = center.geometry.coordinates[0];
          setSelectedPosition?.({ lat, lng });

          fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`)
            .then(res => res.json())
            .then((data) => {
              const address = data?.features?.[0]?.place_name || 'Zone dessinée';
              setSelectedAddress?.(address);
              
              // Appeler onAddClick pour ouvrir le modal
              if (onAddClick) {
                onAddClick();
              }
            })
            .catch(err => {
              console.error('Erreur reverse geocoding', err);
              setSelectedAddress?.('Zone dessinée');
              
              // Appeler onAddClick pour ouvrir le modal
              if (onAddClick) {
                onAddClick();
              }
            });
        } else {
          alert("Aucun dessin trouvé. Veuillez dessiner avant d'appuyer sur A.");
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onAddClick]);

  return (
    <div className="relative h-[200px] sm:h-[250px] md:h-[350px] lg:h-[450px] xl:h-[550px] 2xl:h-[600px] w-full rounded-xl overflow-hidden shadow-2xl border border-gray-200 bg-white map-wrapper">
      <div ref={mapContainerRef} className="h-full w-full" />
      
      <LayerControl
        onToggleLayer={toggleLayerVisibility}
        groups={[
          {
            title: '📂 données_arpenage',
            layers: [
              { 
                id: 'cl-layer', 
                label: 'Limites cadastrales', 
                icon: 'layers', 
                color: 'text-blue-600',
                visible: true
              },
              { 
                id: 'cp-layer', 
                label: 'Points de bornage', 
                icon: 'target', 
                color: 'text-red-600',
                visible: true 
              },
            ],
          },
          {
            title: '📁 dossiers_arp',
            layers: [
              { 
                id: 'dossier_arp-layer',
                label: 'Dossiers ARP', 
                icon: 'folder', 
                color: 'text-green-600',
                visible: true 
              }
            ],
          },
          {
            title: '📁 dossiers_geo',
            layers: [
              { 
                id: 'dossier_geo-layer',
                label: 'Dossiers GEO', 
                icon: 'folder', 
                color: 'text-purple-600',
                visible: true 
              }
            ],
          }
        ]}
      />

      <select
        className="absolute top-4 right-15 z-[9999] bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg text-sm border border-gray-300"
        value={mapStyle}
        onChange={(e) => setMapStyle(e.target.value)}
      >
        <option value="mapbox://styles/mapbox/streets-v12">🗺️ Carte standard</option>
        <option value="mapbox://styles/mapbox/outdoors-v12">🗻 Terrain & Relief</option>
        <option value="mapbox://styles/mapbox/satellite-streets-v12">🛰️ Satellite + Routes</option>
        <option value="mapbox://styles/mapbox/dark-v11">🌒 Mode sombre</option>
      </select>

      {roundedArea && (
        <div className="absolute bottom-4 left-4 bg-white p-3 rounded shadow text-sm z-50">
          <strong>{roundedArea}</strong> m²
        </div>
      )}
    </div>
  );
};

export default WorkspaceMap;
