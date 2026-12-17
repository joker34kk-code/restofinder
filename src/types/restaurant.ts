export type OsmType = 'node' | 'way' | 'relation';

/** Une ville (ou commune) trouvée via Nominatim. */
export interface City {
  id: string; // ex. "relation/7444"
  name: string; // ex. "Lyon"
  displayName: string; // ex. "Lyon, Métropole de Lyon, Auvergne-Rhône-Alpes, France"
  lat: number;
  lon: number;
  /** [sud, nord, ouest, est] */
  boundingBox: [number, number, number, number];
  osmType: OsmType;
  osmId: number;
  countryCode: string | null;
}

/** Un restaurant tel que récupéré depuis OpenStreetMap. Aucune donnée n'est inventée. */
export interface Restaurant {
  id: string; // ex. "node/123456"
  name: string | null;
  lat: number;
  lon: number;
  amenity: 'restaurant' | 'fast_food';
  cuisine: string[];
  address: string | null;
  openingHours: string | null;
  phone: string | null;
  website: string | null;
  image: string | null;
  tags: Record<string, string>;
}

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';
