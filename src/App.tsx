import { useState } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import MapView from './components/MapView';
import RestaurantDetail from './components/RestaurantDetail';
import RestaurantList from './components/RestaurantList';
import SearchBar from './components/SearchBar';
import { useRestaurants } from './hooks/useRestaurants';
import type { City } from './types/restaurant';

type MobileTab = 'list' | 'map';

export default function App() {
  const [city, setCity] = useState<City | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<MobileTab>('list');
  const { restaurants, status, error, retry } = useRestaurants(city);

  const selected = restaurants.find((restaurant) => restaurant.id === selectedId) ?? null;

  const handleCitySelect = (next: City) => {
    setCity(next);
    setSelectedId(null);
    setTab('list');
  };

  return (
    <div className="flex h-dvh flex-col bg-neutral-950 text-white">
      <header
        className="border-b border-neutral-800 px-4 pb-4 md:px-6"
        style={{ paddingTop: 'max(env(safe-area-inset-top), 1rem)' }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-xl" aria-hidden="true">
              🍽️
            </span>
            <div>
              <h1 className="text-lg font-bold leading-tight">
                Resto<span className="text-orange-500">Finder</span>
              </h1>
              <p className="text-xs text-neutral-400">Les restaurants de n'importe quelle ville</p>
            </div>
          </div>
          <div className="w-full md:max-w-xl">
            <SearchBar onSelect={handleCitySelect} />
          </div>
        </div>
      </header>

      {/* Bascule Liste / Carte sur mobile */}
      <nav className="grid grid-cols-2 border-b border-neutral-800 md:hidden">
        {(['list', 'map'] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`py-3 text-sm font-semibold transition ${
              tab === value ? 'border-b-2 border-orange-500 text-orange-400' : 'text-neutral-500'
            }`}
          >
            {value === 'list' ? 'Liste' : 'Carte'}
          </button>
        ))}
      </nav>

      <main className="relative flex min-h-0 flex-1">
        <section
          className={`${
            tab === 'map' ? 'hidden' : 'flex'
          } min-h-0 w-full flex-col overflow-y-auto md:flex md:w-[380px] md:shrink-0 md:border-r md:border-neutral-800`}
        >
          <RestaurantList
            key={city?.id ?? 'none'}
            city={city}
            restaurants={restaurants}
            status={status}
            error={error}
            selectedId={selectedId}
            onSelect={(id) => setSelectedId(id)}
            onRetry={retry}
          />
        </section>

        <section className={`${tab === 'list' ? 'hidden md:block' : 'block'} relative min-w-0 flex-1`}>
          <MapView
            city={city}
            restaurants={restaurants}
            selectedId={selectedId}
            onSelect={(id) => setSelectedId(id)}
            refreshKey={tab}
          />
        </section>
      </main>

      <RestaurantDetail
        key={selected?.id ?? 'none'}
        restaurant={selected}
        onClose={() => setSelectedId(null)}
      />
      <SpeedInsights />
    </div>
  );
}
