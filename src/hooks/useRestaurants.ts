import { useCallback, useEffect, useState } from 'react';
import { fetchRestaurants, OverpassError } from '../services/overpass';
import type { City, LoadStatus, Restaurant } from '../types/restaurant';

/** Charge les restaurants de la ville sélectionnée et gère chargement, erreurs et relance. */
export function useRestaurants(city: City | null) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [status, setStatus] = useState<LoadStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!city) {
      setRestaurants([]);
      setStatus('idle');
      setError(null);
      return;
    }

    const controller = new AbortController();
    setStatus('loading');
    setError(null);
    setRestaurants([]);

    fetchRestaurants(city, controller.signal)
      .then((list) => {
        setRestaurants(list);
        setStatus('success');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setStatus('error');
        setError(err instanceof OverpassError ? err.message : 'Une erreur inattendue est survenue.');
      });

    return () => controller.abort();
  }, [city, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { restaurants, status, error, retry };
}
