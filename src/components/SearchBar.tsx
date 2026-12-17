import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useCitySearch } from '../hooks/useCitySearch';
import type { City } from '../types/restaurant';

interface SearchBarProps {
  onSelect: (city: City) => void;
}

export default function SearchBar({ onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // La recherche n'est active que pendant la saisie (pas après un choix)
  const { results, status, error } = useCitySearch(open ? query.trim() : '');

  // Ferme les suggestions lors d'un clic en dehors du formulaire
  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!formRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const choose = (city: City) => {
    setQuery(city.name);
    setOpen(false);
    onSelect(city);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'success' && results.length > 0) choose(results[0]);
  };

  const showPanel = open && query.trim().length >= 2;

  return (
    <form ref={formRef} onSubmit={handleSubmit} role="search" className="relative w-full">
      <div className="flex items-center gap-2 rounded-2xl border border-neutral-800 bg-neutral-900 p-1.5 pl-4 transition focus-within:border-orange-500">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5 shrink-0 text-neutral-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="city-search"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(false);
          }}
          placeholder="Rechercher une ville : Lyon, Tokyo, New York…"
          aria-label="Rechercher une ville"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-2 text-base text-white outline-none placeholder:text-neutral-500"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-orange-400"
        >
          Rechercher
        </button>
      </div>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-[1500] mt-2 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 shadow-2xl">
          {status === 'loading' && <p className="px-4 py-3 text-sm text-neutral-400">Recherche en cours…</p>}
          {status === 'error' && <p className="px-4 py-3 text-sm text-orange-400">{error}</p>}
          {status === 'success' && results.length === 0 && (
            <p className="px-4 py-3 text-sm text-neutral-400">Aucune ville trouvée pour « {query.trim()} ».</p>
          )}
          {status === 'success' && results.length > 0 && (
            <ul className="max-h-80 overflow-y-auto">
              {results.map((city) => (
                <li key={city.id}>
                  <button
                    type="button"
                    onClick={() => choose(city)}
                    className="flex w-full flex-col items-start px-4 py-3 text-left transition hover:bg-neutral-800"
                  >
                    <span className="font-medium text-white">{city.name}</span>
                    <span className="line-clamp-1 text-xs text-neutral-400">{city.displayName}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
