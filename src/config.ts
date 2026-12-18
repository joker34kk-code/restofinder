/**
 * Configuration centrale de l'application.
 * Les URLs peuvent être surchargées via des variables d'environnement Vite (.env.local),
 * sans modifier le code.
 */
const splitList = (value: string | undefined, fallback: string[]): string[] =>
  value ? value.split(',').map((item) => item.trim()).filter(Boolean) : fallback;

export const CONFIG = {
  nominatimUrl: import.meta.env.VITE_NOMINATIM_URL || 'https://nominatim.openstreetmap.org/search',
  overpassUrls: splitList(import.meta.env.VITE_OVERPASS_URLS, [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
]),
  ]),
  tileUrl: import.meta.env.VITE_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',

  /** Délai côté serveur Overpass (secondes) */
  overpassTimeoutSec: 25,
  /** Délai côté client avant abandon d'une requête (ms) */
  requestTimeoutMs: 30_000,
  /** Pause de saisie avant de lancer la recherche de villes (ms) */
  citySearchDebounceMs: 400,
  citySearchCacheTtlMs: 10 * 60_000,
  restaurantCacheTtlMs: 30 * 60_000,
  maxCacheEntries: 40,
  /** Surface maximale (degrés²) d'une zone analysée : évite de solliciter Overpass pour un pays entier */
  maxSearchAreaDeg2: 4,
  /** Nombre de restaurants affichés par page dans la liste */
  pageSize: 50,
};
