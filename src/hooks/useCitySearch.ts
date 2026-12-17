import { useEffect, useState } from 'react';
import { CONFIG } from '../config';
import { GeocodingError, searchCities } from '../services/nominatim';
import type { City, LoadStatus } from '../types/restaurant';

/**
 * Recherche de villes avec anti-rebond : la requête ne part qu'après une courte pause
 * de saisie, et une requête devenue obsolète est annulée.
 */
export function useCitySearch(term: string) {
  const [results, setResults] = useState<City[]>([]);
  const [status, setStatus] = useState<LoadStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const query = term.trim();
    if (query.length < 2) {
      setResults([]);
      setStatus('idle');
      setError(null);
      return;
    }

    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    const timer = window.setTimeout(() => {
      searchCities(query, controller.signal)
        .then((cities) => {
          setResults(cities);
          setStatus('success');
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          setResults([]);
          setStatus('error');
          setError(err instanceof GeocodingError ? err.message : 'Une erreur inattendue est survenue.');
        });
    }, CONFIG.citySearchDebounceMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  return { results, status, error };
}
