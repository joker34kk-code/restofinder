import { useState } from 'react';
import { CONFIG } from '../config';
import type { City, LoadStatus, Restaurant } from '../types/restaurant';
import { formatCount } from '../utils/format';
import RestaurantCard from './RestaurantCard';

interface RestaurantListProps {
  city: City | null;
  restaurants: Restaurant[];
  status: LoadStatus;
  error: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRetry: () => void;
}

export default function RestaurantList({
  city,
  restaurants,
  status,
  error,
  selectedId,
  onSelect,
  onRetry,
}: RestaurantListProps) {
  // Pagination simple pour garder l'interface fluide sur les grandes villes
  const [limit, setLimit] = useState<number>(CONFIG.pageSize);

  if (!city) {
    return (
      <Message
        title="Commencez par chercher une ville"
        text="Les restaurants référencés dans OpenStreetMap apparaîtront ici et sur la carte."
      />
    );
  }

  if (status === 'idle' || status === 'loading') {
    return <Loading label={`Recherche des restaurants à ${city.name}…`} />;
  }

  if (status === 'error') {
    return <ErrorState message={error ?? 'Une erreur inattendue est survenue.'} onRetry={onRetry} />;
  }

  if (restaurants.length === 0) {
    return (
      <Message
        title="Aucun restaurant trouvé"
        text={`OpenStreetMap ne référence aucun restaurant dans la zone de « ${city.name} ».`}
      />
    );
  }

  const visible = restaurants.slice(0, limit);
  const remaining = restaurants.length - visible.length;

  return (
    <div className="flex flex-col">
      <div className="sticky top-0 z-10 border-b border-neutral-800 bg-neutral-950/95 px-4 py-3 backdrop-blur">
        <p className="font-semibold">
          {formatCount(restaurants.length)} restaurant{restaurants.length > 1 ? 's' : ''} à {city.name}
        </p>
        <p className="text-xs text-neutral-500">Source : OpenStreetMap</p>
      </div>

      <ul className="flex flex-col gap-2 p-3">
        {visible.map((restaurant) => (
          <li key={restaurant.id}>
            <RestaurantCard
              restaurant={restaurant}
              selected={restaurant.id === selectedId}
              onClick={() => onSelect(restaurant.id)}
            />
          </li>
        ))}
      </ul>

      {remaining > 0 && (
        <div className="p-3 pt-0">
          <button
            type="button"
            onClick={() => setLimit((n) => n + CONFIG.pageSize)}
            className="w-full rounded-xl border border-neutral-700 py-3 text-sm font-medium transition hover:border-orange-500 hover:text-orange-400"
          >
            Afficher plus ({formatCount(remaining)} restants)
          </button>
        </div>
      )}
    </div>
  );
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
      <p className="text-lg font-semibold">{title}</p>
      <p className="max-w-xs text-sm text-neutral-400">{text}</p>
    </div>
  );
}

function Loading({ label }: { label: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-orange-500" />
      <p className="text-sm text-neutral-400">{label}</p>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="p-4">
      <div className="rounded-2xl border border-orange-500/40 bg-orange-500/10 p-5">
        <p className="font-semibold text-orange-400">La recherche a échoué</p>
        <p className="mt-1 text-sm text-neutral-300">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-orange-400"
        >
          Réessayer
        </button>
      </div>
    </div>
  );
}
