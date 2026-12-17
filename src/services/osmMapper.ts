import type { Restaurant } from '../types/restaurant';

/** Élément brut renvoyé par Overpass (requête `out center tags`). */
export interface OsmElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const clean = (value: string | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

function buildAddress(tags: Record<string, string>): string | null {
  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
  const city = [tags['addr:postcode'], tags['addr:city']].filter(Boolean).join(' ');
  return [street, city].filter(Boolean).join(', ') || null;
}

function buildImage(tags: Record<string, string>): string | null {
  const image = clean(tags.image);
  if (image && /^https?:\/\//i.test(image)) return image;

  const commons = clean(tags.wikimedia_commons);
  if (commons?.startsWith('File:')) {
    const fileName = commons.slice('File:'.length);
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=800`;
  }
  return null;
}

/**
 * Transforme un élément OSM en Restaurant.
 * Retourne null si l'élément n'a pas de position exploitable.
 */
export function mapOsmElement(element: OsmElement): Restaurant | null {
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;
  if (typeof lat !== 'number' || typeof lon !== 'number') return null;

  const tags = element.tags ?? {};

  return {
    id: `${element.type}/${element.id}`,
    name: clean(tags.name),
    lat,
    lon,
    amenity: tags.amenity === 'fast_food' ? 'fast_food' : 'restaurant',
    cuisine: (tags.cuisine ?? '').split(';').map((item) => item.trim()).filter(Boolean),
    address: buildAddress(tags),
    openingHours: clean(tags.opening_hours),
    phone: clean(tags.phone) ?? clean(tags['contact:phone']),
    website: clean(tags.website) ?? clean(tags['contact:website']),
    image: buildImage(tags),
    tags,
  };
}
