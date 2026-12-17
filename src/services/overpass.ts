import { CONFIG } from '../config';
import type { City, Restaurant } from '../types/restaurant';
import { TTLCache } from '../utils/cache';
import { mapOsmElement, type OsmElement } from './osmMapper';

export class OverpassError extends Error {}

interface OverpassResponse {
  elements?: OsmElement[];
  remark?: string;
}

const cache = new TTLCache<Restaurant[]>(CONFIG.restaurantCacheTtlMs, CONFIG.maxCacheEntries);

const RESTAURANT_FILTER = '["amenity"~"^(restaurant|fast_food)$"]';

/**
 * Construit la requête Overpass QL.
 * Si la ville est une relation OSM, on utilise son « area » (périmètre exact) ;
 * sinon on se limite à la boîte englobante.
 */
export function buildOverpassQuery(city: City): string {
  const [south, north, west, east] = city.boundingBox;
  const scope =
    city.osmType === 'relation'
      ? `area(id:${3_600_000_000 + city.osmId})->.searchArea;\nnwr${RESTAURANT_FILTER}(area.searchArea);`
      : `nwr${RESTAURANT_FILTER}(${south},${west},${north},${east});`;
  return `[out:json][timeout:${CONFIG.overpassTimeoutSec}];\n${scope}\nout center tags;`;
}

/** Crée un signal annulable après un délai, lié au signal parent éventuel. */
function withTimeout(parent: AbortSignal | undefined, ms: number) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), ms);
  const onParentAbort = () => controller.abort();
  parent?.addEventListener('abort', onParentAbort);

  return {
    signal: controller.signal,
    cleanup: () => {
      window.clearTimeout(timer);
      parent?.removeEventListener('abort', onParentAbort);
    },
  };
}

/** Envoie la requête, en basculant sur le serveur suivant si l'un d'eux échoue. */
async function requestOverpass(query: string, parent?: AbortSignal): Promise<OverpassResponse> {
  let lastError: OverpassError | null = null;

  for (const endpoint of CONFIG.overpassUrls) {
    const { signal, cleanup } = withTimeout(parent, CONFIG.requestTimeoutMs);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams({ data: query }),
        signal,
      });

      if (response.status === 429) {
        lastError = new OverpassError('Trop de requêtes envoyées aux serveurs Overpass. Patientez un instant puis réessayez.');
        continue;
      }
      if (!response.ok) {
        lastError = new OverpassError(`Le serveur Overpass a répondu avec l'erreur ${response.status}.`);
        continue;
      }

      const data = (await response.json()) as OverpassResponse;
      if (data.remark?.toLowerCase().includes('error')) {
        throw new OverpassError('La zone est trop dense pour être analysée en une fois. Réessayez ou choisissez une ville plus petite.');
      }
      return data;
    } catch (err) {
      if (parent?.aborted) throw err;
      if (err instanceof OverpassError) throw err;
      lastError =
        err instanceof DOMException && err.name === 'AbortError'
          ? new OverpassError('Le serveur Overpass a mis trop de temps à répondre.')
          : new OverpassError('Impossible de joindre les serveurs OpenStreetMap. Vérifiez votre connexion.');
    } finally {
      cleanup();
    }
  }

  throw lastError ?? new OverpassError('Aucun serveur Overpass n\'est disponible pour le moment.');
}

function compareRestaurants(a: Restaurant, b: Restaurant): number {
  // Les restaurants nommés d'abord, puis tri alphabétique
  if (!a.name !== !b.name) return a.name ? -1 : 1;
  return (a.name ?? '').localeCompare(b.name ?? '', 'fr');
}

/** Récupère les restaurants d'une ville. Résultat mis en cache pour limiter les appels. */
export async function fetchRestaurants(city: City, signal?: AbortSignal): Promise<Restaurant[]> {
  const cached = cache.get(city.id);
  if (cached) return cached;

  const [south, north, west, east] = city.boundingBox;
  if ((north - south) * (east - west) > CONFIG.maxSearchAreaDeg2) {
    throw new OverpassError('Cette zone est trop étendue pour être analysée. Recherchez une ville plus précise.');
  }

  const data = await requestOverpass(buildOverpassQuery(city), signal);

  // Déduplication : un même élément peut apparaître plusieurs fois
  const byId = new Map<string, Restaurant>();
  for (const element of data.elements ?? []) {
    const restaurant = mapOsmElement(element);
    if (restaurant) byId.set(restaurant.id, restaurant);
  }

  const restaurants = [...byId.values()].sort(compareRestaurants);
  cache.set(city.id, restaurants);
  return restaurants;
}
