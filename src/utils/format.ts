import type { Restaurant } from '../types/restaurant';

/** Libellé affiché lorsqu'une information est absente d'OpenStreetMap */
export const NON_RENSEIGNE = 'Non renseigné';

export function amenityLabel(amenity: Restaurant['amenity']): string {
  return amenity === 'fast_food' ? 'Restauration rapide' : 'Restaurant';
}

export function formatCuisine(cuisine: string[]): string {
  return cuisine.map((item) => item.replace(/_/g, ' ')).join(', ');
}

/** Ajoute https:// si le site est renseigné sans protocole. */
export function toHref(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function directionsUrl(lat: number, lon: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(value);
}
