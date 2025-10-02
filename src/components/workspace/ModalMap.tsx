import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

// Configuration Mapbox
mapboxgl.accessToken = 'pk.eyJ1IjoibW9oYW1lZDAwMCIsImEiOiJjbWFoMHN3Y3EwNm01MmxxM3cxdWE1YnhmIn0.YmdTFET4s5euelOO3bTP6w';

interface ModalMapProps {
  initialLat?: number;
  initialLng?: number;
  onPositionChange?: (lat: number, lng: number, address: string) => void;
  height?: string;
}

const ModalMap: React.FC<ModalMapProps> = ({
  initialLat = 45.5017,
  initialLng = -73.5673,
  onPositionChange,
  height = "400px"
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const geocoder = useRef<any>(null);
  const [currentAddress, setCurrentAddress] = useState<string>('');
  const [currentLat, setCurrentLat] = useState<number>(initialLat);
  const [currentLng, setCurrentLng] = useState<number>(initialLng);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Créer la carte
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [initialLng, initialLat],
      zoom: 12
    });

    // Ajouter les contrôles de navigation
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Créer le marqueur initial
    marker.current = new mapboxgl.Marker({ color: '#3B82F6' })
      .setLngLat([initialLng, initialLat])
      .addTo(map.current);

    // Configurer le geocoder
    geocoder.current = new MapboxGeocoder({
      accessToken: mapboxgl.accessToken,
      mapboxgl: mapboxgl,
      placeholder: 'Rechercher une adresse...',
      marker: false,
      countries: 'ca'
    });

    // Ajouter le geocoder à la carte
    map.current.addControl(geocoder.current);

    // Gérer les clics sur la carte
    map.current.on('click', (e) => {
      const { lng, lat } = e.lngLat;
      
      // Mettre à jour la position du marqueur
      if (marker.current) {
        marker.current.setLngLat([lng, lat]);
      }

      // Mettre à jour les coordonnées locales
      setCurrentLat(lat);
      setCurrentLng(lng);

      // Récupérer l'adresse depuis les coordonnées
      fetchAddressFromCoordinates(lng, lat);
    });

    // Gérer les résultats du geocoder
    if (geocoder.current) {
      geocoder.current.on('result', (e: any) => {
        const { center, place_name } = e.result;
        const [lng, lat] = center;
        
        // Mettre à jour la position du marqueur
        if (marker.current) {
          marker.current.setLngLat([lng, lat]);
        }

        // Mettre à jour la carte
        if (map.current) {
          map.current.flyTo({ center: [lng, lat], zoom: 16 });
        }

        // Mettre à jour l'adresse et les coordonnées
        setCurrentAddress(place_name);
        setCurrentLat(lat);
        setCurrentLng(lng);
        
        // Notifier le composant parent
        if (onPositionChange) {
          onPositionChange(lat, lng, place_name);
        }
      });
    }

    // Nettoyage
    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, [initialLat, initialLng, onPositionChange]);

  // Fonction pour récupérer l'adresse depuis les coordonnées
  const fetchAddressFromCoordinates = async (lng: number, lat: number) => {
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}&country=ca`
      );
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const address = data.features[0].place_name;
        setCurrentAddress(address);
        
        // Notifier le composant parent
        if (onPositionChange) {
          onPositionChange(lat, lng, address);
        }
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'adresse:', error);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Localisation sur la carte
        </label>
        <div className="text-xs text-gray-500">
          Cliquez sur la carte ou recherchez une adresse
        </div>
      </div>
      
      {/* Conteneur de la carte */}
      <div 
        ref={mapContainer} 
        className="w-full rounded-lg border border-gray-300 overflow-hidden"
        style={{ height }}
      />
      
      {/* Affichage de l'adresse actuelle */}
      {currentAddress && (
        <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-md">
          <div className="text-xs text-blue-600 font-medium mb-1">Adresse sélectionnée :</div>
          <div className="text-sm text-blue-800">{currentAddress}</div>
        </div>
      )}
      
      {/* Coordonnées */}
      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Latitude</label>
          <input
            value={currentLat.toFixed(6)}
            readOnly
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Longitude</label>
          <input
            value={currentLng.toFixed(6)}
            readOnly
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-sm"
          />
        </div>
      </div>
    </div>
  );
};

export default ModalMap;
