import { useEffect, useState, type ReactNode } from 'react';
import type { Restaurant } from '../types/restaurant';
import {
  amenityLabel,
  directionsUrl,
  formatCuisine,
  NON_RENSEIGNE,
  toHref,
  toTelHref,
} from '../utils/format';

interface RestaurantDetailProps {
  restaurant: Restaurant | null;
  onClose: () => void;
}

/** Fiche détaillée : panneau latéral sur ordinateur, feuille du bas sur mobile. */
export default function RestaurantDetail({ restaurant, onClose }: RestaurantDetailProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!restaurant) return null;

  const { id, name, amenity, cuisine, address, openingHours, phone, website, image, lat, lon } = restaurant;

  return (
    <aside
      role="dialog"
      aria-label="Fiche du restaurant"
      className="fixed inset-x-0 bottom-0 z-[2000] max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-neutral-800 bg-neutral-950 shadow-2xl md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[420px] md:rounded-none md:border-l md:border-t-0"
    >
      {image && !imageFailed && (
        <img
          src={image}
          alt={name ?? 'Photo du restaurant'}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-56 w-full object-cover"
        />
      )}

      <div className="space-y-6 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">{amenityLabel(amenity)}</p>
            <h2 className="mt-1 break-words text-2xl font-bold">{name ?? NON_RENSEIGNE}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fiche"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-neutral-300 transition hover:bg-neutral-700 hover:text-white"
          >
            ✕
          </button>
        </div>

        <a
          href={directionsUrl(lat, lon)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center rounded-xl bg-orange-500 px-4 py-3 font-semibold text-black transition hover:bg-orange-400"
        >
          Itinéraire
        </a>

        <dl className="grid gap-5">
          <Field label="Cuisine">{cuisine.length > 0 ? formatCuisine(cuisine) : undefined}</Field>
          <Field label="Adresse">{address}</Field>
          <Field label="Horaires">{openingHours}</Field>
          <Field label="Téléphone">
            {phone && (
              <a href={toTelHref(phone)} className="text-orange-400 underline underline-offset-4">
                {phone}
              </a>
            )}
          </Field>
          <Field label="Site web">
            {website && (
              <a
                href={toHref(website)}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-orange-400 underline underline-offset-4"
              >
                {website}
              </a>
            )}
          </Field>
        </dl>

        <a
          href={`https://www.openstreetmap.org/${id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center text-xs text-neutral-500 underline underline-offset-4 hover:text-neutral-300"
        >
          Voir la fiche sur OpenStreetMap
        </a>
      </div>
    </aside>
  );
}

function Field({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wider text-neutral-500">{label}</dt>
      <dd className="mt-1 break-words text-neutral-100">
        {children ?? <span className="text-neutral-500">{NON_RENSEIGNE}</span>}
      </dd>
    </div>
  );
}
