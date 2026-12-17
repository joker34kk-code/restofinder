import { useState } from 'react';
import type { Restaurant } from '../types/restaurant';
import { amenityLabel, formatCuisine, NON_RENSEIGNE } from '../utils/format';

interface RestaurantCardProps {
  restaurant: Restaurant;
  selected: boolean;
  onClick: () => void;
}

export default function RestaurantCard({ restaurant, selected, onClick }: RestaurantCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const { name, amenity, cuisine, address, image } = restaurant;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
        selected ? 'border-orange-500 bg-orange-500/10' : 'border-neutral-800 bg-neutral-900 hover:border-neutral-600'
      }`}
    >
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-800 text-2xl">
        {image && !imageFailed ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">🍽️</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-white">{name ?? NON_RENSEIGNE}</p>
        <p className="truncate text-sm text-orange-400">
          {cuisine.length > 0 ? formatCuisine(cuisine) : amenityLabel(amenity)}
        </p>
        <p className="truncate text-xs text-neutral-500">{address ?? NON_RENSEIGNE}</p>
      </div>
    </button>
  );
}
