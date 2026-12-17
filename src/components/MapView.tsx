import { useEffect } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { CONFIG } from '../config';
import type { City, Restaurant } from '../types/restaurant';

// Styles déclarés une seule fois : des références stables évitent des redessins inutiles
const MARKER_STYLE = { color: '#0a0a0a', weight: 2, fillColor: '#f97316', fillOpacity: 1 };
const SELECTED_STYLE = { ...MARKER_STYLE, color: '#ffffff' };

interface MapViewProps {
  city: City | null;
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Change lorsque la carte redevient visible (mobile) : force le recalcul de sa taille */
  refreshKey: string;
}

export default function MapView({ city, restaurants, selectedId, onSelect, refreshKey }: MapViewProps) {
  const selected = restaurants.find((restaurant) => restaurant.id === selectedId) ?? null;

  return (
    <div className="absolute inset-0">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        minZoom={2}
        worldCopyJump
        preferCanvas
        className="map-dark h-full w-full"
      >
        <TileLayer
          url={CONFIG.tileUrl}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributeurs'
        />

        <MapController
          city={city}
          selectedLat={selected?.lat ?? null}
          selectedLon={selected?.lon ?? null}
          refreshKey={refreshKey}
        />

        {restaurants.map((restaurant) => {
          const isSelected = restaurant.id === selectedId;
          return (
            <CircleMarker
              key={restaurant.id}
              center={[restaurant.lat, restaurant.lon]}
              radius={isSelected ? 10 : 6}
              pathOptions={isSelected ? SELECTED_STYLE : MARKER_STYLE}
              eventHandlers={{ click: () => onSelect(restaurant.id) }}
            />
          );
        })}
      </MapContainer>
    </div>
  );
}

interface MapControllerProps {
  city: City | null;
  selectedLat: number | null;
  selectedLon: number | null;
  refreshKey: string;
}

/** Composant interne : pilote la carte (cadrage sur la ville, centrage sur le restaurant choisi). */
function MapController({ city, selectedLat, selectedLon, refreshKey }: MapControllerProps) {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize();
  }, [map, refreshKey]);

  useEffect(() => {
    if (!city) return;
    const [south, north, west, east] = city.boundingBox;
    map.fitBounds(
      [
        [south, west],
        [north, east],
      ],
      { padding: [24, 24], maxZoom: 15 },
    );
  }, [map, city]);

  useEffect(() => {
    if (selectedLat === null || selectedLon === null) return;
    map.panTo([selectedLat, selectedLon]);
  }, [map, selectedLat, selectedLon]);

  return null;
}
