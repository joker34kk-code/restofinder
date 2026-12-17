import { CONFIG } from '../config';
import type { City, OsmType } from '../types/restaurant';
import { TTLCache } from '../utils/cache';

/** Élément brut renvoyé par Nominatim (format jsonv2). */
interface NominatimItem {
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  class: string;
  type: string;
  addresstype?: string;
  osm_type: OsmType;
  osm_id: number;
  boundingbox: [string, string, string, string];
  address?: { country_code?: string };
}

export class GeocodingError extends Error {}

/** Seuls les types « ville » sont proposés (pas les pays, régions ou rues). */
const CITY_TYPES = new Set([
  'city',
  'town',
  'village',
  'hamlet',
  'municipality',
  'borough',
  'suburb',
  'city_district',
]);

const cache = new TTLCache<City[]>(CONFIG.citySearchCacheTtlMs, CONFIG.maxCacheEntries);

function isCity(item: NominatimItem): boolean {
  const kind = item.addresstype ?? item.type;
  return (item.class === 'place' || item.class === 'boundary') && CITY_TYPES.has(kind);
}

function toCity(item: NominatimItem): City {
  const [south, north, west, east] = item.boundingbox.map(Number) as City['boundingBox'];
  return {
    id: `${item.osm_type}/${item.osm_id}`,
    name: item.name || item.display_name.split(',')[0].trim(),
    displayName: item.display_name,
    lat: Number(item.lat),
    lon: Number(item.lon),
    boundingBox: [south, north, west, east],
    osmType: item.osm_type,
    osmId: item.osm_id,
    countryCode: item.address?.country_code?.toUpperCase() ?? null,
  };
}

/** Recherche de villes par nom. Résultats mis en cache pour respecter la politique d'usage de Nominatim. */
export async function searchCities(term: string, signal?: AbortSignal): Promise<City[]> {
  const query = term.trim();
  if (query.length < 2) return [];

  const cacheKey = query.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '10',
    'accept-language': 'fr',
  });

  let response: Response;
  try {
    response = await fetch(`${CONFIG.nominatimUrl}?${params.toString()}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new GeocodingError('Impossible de rechercher les villes. Vérifiez votre connexion puis réessayez.');
  }

  if (response.status === 429) {
    throw new GeocodingError('Trop de recherches envoyées. Patientez quelques secondes.');
  }
  if (!response.ok) {
    throw new GeocodingError(`Le service de recherche a répondu avec l'erreur ${response.status}.`);
  }

  let items: NominatimItem[];
  try {
    items = (await response.json()) as NominatimItem[];
  } catch {
    throw new GeocodingError('Réponse invalide du service de recherche.');
  }

  const seen = new Set<string>();
  const cities: City[] = [];
  for (const item of items) {
    if (!isCity(item)) continue;
    const city = toCity(item);
    if (seen.has(city.id)) continue;
    seen.add(city.id);
    cities.push(city);
  }

  cache.set(cacheKey, cities);
  return cities;
}
