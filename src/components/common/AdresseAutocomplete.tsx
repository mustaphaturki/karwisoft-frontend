// src/components/common/AdresseAutocomplete.tsx
import React, { useState, useEffect } from "react";

interface Props {
  onSelect: (adresse: string, lat: number, lon: number) => void;
  defaultValue?: string;
}

const AdresseAutocomplete: React.FC<Props> = ({ onSelect, defaultValue = "" }) => {
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Mettre à jour query quand defaultValue change
  useEffect(() => {
    setQuery(defaultValue);
  }, [defaultValue]);

  useEffect(() => {
    const fetchData = async () => {
      if (query.length < 3) {
        setResults([]);
        setShowResults(false);
        return;
      }
      
      try {
        setIsLoading(true);
        // Utiliser l'API de géocodage Mapbox pour de vraies adresses
        const accessToken = 'pk.eyJ1IjoibW9oYW1lZDAwMCIsImEiOiJjbWFoMHN3Y3EwNm01MmxxM3cxdWE1YnhmIn0.YmdTFET4s5euelOO3bTP6w';
        const response = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?` +
          `access_token=${accessToken}&` +
          `country=CA&` +
          `types=address,poi&` +
          `limit=5&` +
          `language=fr`
        );
        
        if (!response.ok) {
          throw new Error('Erreur lors de la recherche d\'adresses');
        }
        
        const data = await response.json();
        
        if (data.features && data.features.length > 0) {
          const mapboxResults = data.features.map((feature: any) => ({
            display_name: feature.place_name,
            lat: feature.center[1].toString(),
            lon: feature.center[0].toString()
          }));
          
          setResults(mapboxResults);
          setShowResults(true);
        } else {
          setResults([]);
          setShowResults(false);
        }
      } catch (error) {
        console.error('Erreur lors de la recherche d\'adresses:', error);
        // En cas d'erreur, utiliser quelques adresses de fallback
        const fallbackResults = [
          {
            display_name: `${query}, Montréal, QC, Canada`,
            lat: "45.5017",
            lon: "-73.5673"
          },
          {
            display_name: `${query}, Québec, QC, Canada`,
            lat: "46.8139",
            lon: "-71.2080"
          }
        ];
        setResults(fallbackResults);
        setShowResults(true);
      } finally {
        setIsLoading(false);
      }
    };
    
    const timeout = setTimeout(fetchData, 500); // Augmenté à 500ms pour éviter trop de requêtes
    return () => clearTimeout(timeout);
  }, [query]);

  const handleSelect = (item: any) => {
    // Utiliser l'adresse complète de Mapbox
    const fullAddress = item.display_name;
    setQuery(fullAddress);
    setShowResults(false);

    onSelect(fullAddress, parseFloat(item.lat), parseFloat(item.lon));
  };

  // Fermer les suggestions quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.address-autocomplete')) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative address-autocomplete">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query.length >= 3 && setShowResults(true)}
        placeholder="Ex: 150 Rue Laurier, Gatineau"
        className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500 transition-all duration-200"
      />
      {isLoading && query.length >= 3 && (
        <div className="absolute z-20 mt-2 w-full bg-white border-2 border-purple-200 rounded-xl shadow-lg p-4">
          <div className="flex items-center justify-center gap-2 text-purple-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
            <span className="text-sm">Recherche d'adresses...</span>
          </div>
        </div>
      )}
      {!isLoading && showResults && results.length > 0 && (
        <ul className="absolute z-20 mt-2 w-full bg-white border-2 border-purple-200 rounded-xl shadow-lg max-h-60 overflow-auto">
          {results.map((item, index) => (
            <li
              key={index}
              onClick={() => handleSelect(item)}
              className="px-4 py-3 cursor-pointer hover:bg-purple-50 text-sm border-b border-gray-100 last:border-b-0 transition-colors duration-200"
            >
              {item.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdresseAutocomplete;
